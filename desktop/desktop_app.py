"""PySide6 desktop shell for the canvas battle game."""

from __future__ import annotations

import math
import os
import subprocess
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


DESKTOP_ROOT = Path(__file__).resolve().parent
APP_ROOT = DESKTOP_ROOT.parent
GAME_ROOT = APP_ROOT / "docs" / "play"
APP_TITLE = "\u809b\u95e8\u7d27\uff1a\u5e1d\u56fd\u5d1b\u8d77"
APP_VERSION = "20261208"
DEBUG = os.environ.get("CORE_BATTLE_DEBUG") == "1" or "--debug" in sys.argv
GAME_PAGE = "docs/game.html"
PANEL_PATH = "/desktop-panel"
PUBLIC_ASSETS = {
    "/": GAME_PAGE,
    "/game": GAME_PAGE,
    PANEL_PATH: "desktop/desktop_panel.html",
    **{f"/play/{name}": f"docs/play/{name}" for name in (
        "game.js", "styles.css", "lucide.min.js", "mark.svg", "mouse-hover.js",
    )},
}
GPU_FLAGS = "--enable-gpu-rasterization"
SOFTWARE_FLAGS = "--disable-gpu --disable-gpu-compositing"
RESIZE_DURATION = 360


def configure_webengine() -> str:
    """Select the renderer before importing WebEngine; never persist an automatic fallback."""
    extra = os.environ.get("QTWEBENGINE_CHROMIUM_FLAGS", "")
    if ("--software" in sys.argv or "--disable-gpu" in sys.argv
            or os.environ.get("CORE_BATTLE_SOFTWARE") == "1"
            or "--disable-gpu" in extra.split()):
        mode, flags = "software", SOFTWARE_FLAGS
    elif "--enable-gpu" in sys.argv or os.environ.get("CORE_BATTLE_FORCE_GPU") == "1":
        mode, flags = "forced", f"{GPU_FLAGS} --ignore-gpu-blocklist"
    else:
        mode, flags = "auto", GPU_FLAGS
    # Keep Qt's native graphics backend and Chromium's driver checks in auto mode.
    os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = f"{extra} {flags}".strip()
    return mode


GPU_MODE = configure_webengine()

from PySide6.QtCore import (  # noqa: E402
    QEasingCurve, QEvent, QFile, QIODevice, QObject, QPoint, QRect, QSignalBlocker, QSize, Qt, QTimer, QUrl,
    QVariantAnimation,
    Signal, Slot,
)
from PySide6.QtGui import QColor, QIcon  # noqa: E402
from PySide6.QtWebChannel import QWebChannel  # noqa: E402
from PySide6.QtWebEngineCore import QWebEnginePage, QWebEngineScript, QWebEngineSettings  # noqa: E402
from PySide6.QtWebEngineWidgets import QWebEngineView  # noqa: E402
from PySide6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget  # noqa: E402

from desktop_panels import HtmlWindow, NotificationStack, SC_MOVE, SC_SIZE, system_command  # noqa: E402


class LocalAssetHandler(SimpleHTTPRequestHandler):
    def log_message(self, format_string: str, *args: object) -> None:
        if DEBUG:
            super().log_message(format_string, *args)

    def send_head(self):
        asset = PUBLIC_ASSETS.get(urlsplit(self.path).path)
        if asset is None:
            self.send_error(404)
            return None
        self.path = "/" + asset
        return super().send_head()

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class AssetServer:
    def __init__(self, root: Path) -> None:
        handler = partial(LocalAssetHandler, directory=str(root))
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.port = self.httpd.server_address[1]
        self.thread = threading.Thread(
            target=self.httpd.serve_forever, kwargs={"poll_interval": 0.1}, daemon=True, name="game-assets",
        )

    def start(self) -> None:
        self.thread.start()

    def stop(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()


class DesktopBridge(QObject):
    session = Signal(str, float)
    panel = Signal(str, int, int)
    suspended = Signal(bool)
    notice = Signal(str, str)
    core_hit = Signal(int)
    notices_cleared = Signal()

    @Slot(str, float)
    def syncSession(self, phase: str, health: float) -> None:
        self.session.emit(phase, health)

    @Slot(str, int, int)
    def reportPanel(self, name: str, css_width: int, css_height: int) -> None:
        self.panel.emit(name, css_width, css_height)

    @Slot(str, str)
    def notify(self, kind: str, text: str) -> None:
        if text.strip():
            self.notice.emit(kind, text)

    @Slot()
    def clearNotices(self) -> None:
        self.notices_cleared.emit()

    @Slot(int)
    def reportCoreHit(self, strength: int) -> None:
        self.core_hit.emit(max(1, min(130, strength)))


def channel_script() -> QWebEngineScript:
    source = QFile(":/qtwebchannel/qwebchannel.js")
    if not source.open(QIODevice.OpenModeFlag.ReadOnly):
        raise RuntimeError("Qt WebChannel JavaScript resource is unavailable")
    library = bytes(source.readAll()).decode("utf-8")
    source.close()
    script = QWebEngineScript()
    script.setName("core-battle-desktop-channel")
    script.setInjectionPoint(QWebEngineScript.InjectionPoint.DocumentReady)
    script.setWorldId(QWebEngineScript.ScriptWorldId.MainWorld)
    script.setRunsOnSubFrames(False)
    script.setSourceCode(library + f"""
(() => {{
  if (!window.qt?.webChannelTransport) return;
  new QWebChannel(window.qt.webChannelTransport, (channel) => {{
    window.__coreBattleDesktopBridge = channel.objects.desktopBridge;
    window.__coreBattleSoftwareRendering = {str(GPU_MODE == "software").lower()};
    window.dispatchEvent(new Event("corebattle:desktop-ready"));
  }});
}})();
""")
    return script


def frame_animation(parent, apply) -> QVariantAnimation:
    animation = QVariantAnimation(parent)
    animation.setDuration(RESIZE_DURATION)
    animation.setEasingCurve(QEasingCurve.Type.OutCubic)
    animation.valueChanged.connect(apply)
    return animation


def animate_between(animation: QVariantAnimation, current: QRect, target: QRect) -> None:
    animation.stop()
    with QSignalBlocker(animation):
        animation.setStartValue(current)
        animation.setEndValue(target)
        animation.setCurrentTime(0)
    animation.start()


class GameFrame(QMainWindow):
    def set_frame(self, frame: QRect) -> None:
        padding = self.frameSize() - self.size()
        target = (frame.size() - padding).expandedTo(QSize(1, 1))
        if self.size() != target:
            self.resize(target)
        if self.pos() != frame.topLeft():
            self.move(frame.topLeft())

    def nativeEvent(self, event_type, message):
        if system_command(event_type, message) in (SC_MOVE, SC_SIZE):
            return True, 0
        return super().nativeEvent(event_type, message)


class StartWindow(GameFrame):
    exit_requested = Signal()

    def closeEvent(self, event) -> None:
        super().closeEvent(event)
        if self.centralWidget() is not None:
            self.exit_requested.emit()


class BattleWindow(GameFrame):
    def __init__(self, server: AssetServer, debug: bool = DEBUG) -> None:
        super().__init__()
        self.setWindowTitle(f"{APP_TITLE} \u00b7 \u6218\u573a")
        self.setWindowIcon(QIcon(str(GAME_ROOT / "mark.svg")))
        self.base_url = f"http://127.0.0.1:{server.port}"
        self.phase = "start"
        self.health_ratio = 1.0
        self.suspended = False
        self.software_fallback = False
        self.closing = False
        self.layout_screen = None
        self.panel_requests = set()
        self.last_received_strength = 0
        self.shake_anchor: QPoint | None = None
        self.shake_magnitude = 0
        self.shake_animation = QVariantAnimation(self)
        self.shake_animation.setDuration(150)
        self.shake_animation.setStartValue(0.0)
        self.shake_animation.setEndValue(1.0)
        self.shake_animation.valueChanged.connect(self._move_shake)
        self.shake_animation.finished.connect(self._finish_shake)
        self.resize_animation = frame_animation(self, self._apply_frame)
        self.pause_animation = frame_animation(self, self._apply_pause_frame)
        self.pause_animation.finished.connect(self._finish_pause_resize)
        self.pause_closing = False
        self.frame_target = QRect()
        self.panel_format = (0, 0, 0)
        self.layout_timer = QTimer(self, singleShot=True)
        self.layout_timer.timeout.connect(self._layout_windows)
        self.health_timer = QTimer(self, interval=100, singleShot=True)
        self.health_timer.timeout.connect(self._layout_windows)
        self.visual_timer = QTimer(self, interval=1100, singleShot=True)
        self.visual_timer.timeout.connect(self._check_rendered_frame)
        self.empty_frames = 0
        self.verified_frame = False

        self.start_window = StartWindow()
        self.start_window.setWindowTitle(APP_TITLE)
        self.start_window.setWindowIcon(self.windowIcon())
        self.start_window.setAttribute(Qt.WidgetAttribute.WA_QuitOnClose, False)
        self.start_window.exit_requested.connect(self.close)
        self.surface = QWidget(self.start_window)
        self.surface.setStyleSheet("background: #151a15;")
        self.surface_layout = QVBoxLayout(self.surface)
        self.surface_layout.setContentsMargins(0, 0, 0, 0)
        self.view = QWebEngineView(self.surface)
        self.surface_layout.addWidget(self.view)
        self.start_window.setCentralWidget(self.surface)
        self.status_window = HtmlWindow("\u6218\u573a\u72b6\u6001", 97)
        self.placement_window = HtmlWindow("\u6218\u672f\u653e\u7f6e\u680f", 165)
        self.pause_window = HtmlWindow(f"{APP_TITLE} \u00b7 \u6218\u573a\u6682\u505c", 286, tool=False)
        self.pause_window.setWindowIcon(self.windowIcon())
        self.panels = (self.status_window, self.placement_window)
        self.html_windows = {"status": self.status_window, "placement": self.placement_window, "pause": self.pause_window}
        self.notices = NotificationStack(self)

        page = self.view.page()
        page.setBackgroundColor(QColor("#111511"))
        settings = page.settings()
        settings.setAttribute(QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled, GPU_MODE != "software")
        settings.setAttribute(QWebEngineSettings.WebAttribute.WebGLEnabled, GPU_MODE != "software")
        settings.setAttribute(QWebEngineSettings.WebAttribute.JavascriptCanOpenWindows, True)
        self.bridge = DesktopBridge(self)
        self.bridge.session.connect(self._sync_session)
        self.bridge.panel.connect(self._sync_panel)
        self.bridge.notice.connect(self.notices.post)
        self.bridge.notices_cleared.connect(self.notices.clear)
        self.bridge.core_hit.connect(self.trigger_hit_shake)
        self.channel = QWebChannel(page)
        self.channel.registerObject("desktopBridge", self.bridge)
        page.setWebChannel(self.channel)
        page.scripts().insert(channel_script())
        page.newWindowRequested.connect(self._open_panel)
        page.renderProcessTerminated.connect(self._renderer_terminated)
        page.loadFinished.connect(self._page_loaded)
        self.view.load(QUrl(f"{self.base_url}/game" + ("?debug=1" if debug else "")))
        self.winId()
        self.start_window.winId()
        self.windowHandle().screenChanged.connect(self._scene_screen_changed)
        self.start_window.windowHandle().screenChanged.connect(self._scene_screen_changed)
        self._scene_screen_changed()
        self._layout_windows()

    def _open_panel(self, request) -> None:
        url = request.requestedUrl()
        name = url.query().removeprefix("panel=")
        if (not self.closing and name in self.html_windows and name not in self.panel_requests
                and url == QUrl(f"{self.base_url}{PANEL_PATH}?panel={name}")):
            self.panel_requests.add(name)
            request.openIn(self.html_windows[name].page())

    def _sync_panel(self, name: str, css_width: int, css_height: int) -> None:
        window = self.html_windows.get(name)
        if window is None or name not in self.panel_requests:
            return
        first = not window.ready
        window.ready = True
        # Hidden popups may initially report their Chromium default viewport size.
        current_width = abs(window.width() - css_width * window.zoomFactor()) <= 4
        if current_width and css_height > 0 and window.css_height != css_height:
            window.css_height = css_height
        elif not first:
            return
        if first and self.phase == "paused" and window is self.pause_window:
            self._present_phase()
        else:
            self.layout_timer.start(0)

    def _sync_session(self, phase: str, health: float) -> None:
        health = max(0.0, min(1.0, health))
        previous_phase = self.phase
        health_changed = self.health_ratio != health
        self.phase, self.health_ratio = phase, health
        if phase != previous_phase:
            self.view.settings().setAttribute(QWebEngineSettings.WebAttribute.ShowScrollBars, phase == "start")
            if phase == "demolished":
                self.resize_animation.stop()
                self._stop_shake()
                self.surface.setStyleSheet("background: #8f0504;")
                self.view.page().setBackgroundColor(QColor("#8f0504"))
                self.surface_layout.setContentsMargins(0, 0, 0, 0)
                self._present_phase()
                self._restore_demolished()
                return
            if previous_phase == "demolished":
                self.surface.setStyleSheet("background: #151a15;")
                self.view.page().setBackgroundColor(QColor("#111511"))
                if self.isFullScreen():
                    self.hide()
                    self.setWindowState(Qt.WindowState.WindowNoState)
            self._present_phase()
        elif health_changed and phase in ("playing", "ended") and not self.health_timer.isActive():
            self.health_timer.start()

    def _present_phase(self) -> None:
        if self.closing:
            return
        if self.phase != "playing" or self.isMinimized():
            for panel in self.panels:
                panel.hide()
        if self.phase not in ("playing", "ended") or self.isMinimized():
            self.notices.set_active(False)
        if self.isMinimized() and self.phase != "start":
            self.resize_animation.stop()
            if self.pause_window.isVisible():
                self._hide_pause()
            return

        if self.phase == "paused":
            self.resize_animation.stop()
            self._stop_shake()
            self.hide()
            if not self.pause_window.ready:
                return
            if not self.pause_window.isVisible():
                self._apply_pause_frame(self._compact_pause_frame(self._pause_frame()))
                self.pause_window.show()
                self.pause_window.activateWindow()
                self.pause_window.setFocus()
            self._layout_windows()
            return
        if self.pause_window.isVisible():
            if not self.pause_closing:
                self.pause_closing = True
                self.pause_window.setEnabled(False)
                self._animate_pause_frame(self._compact_pause_frame(self.pause_window.frameGeometry()))
            return

        if self.phase == "start":
            self.resize_animation.stop()
            self._stop_shake()
            self.hide()
            if self.centralWidget() is self.surface:
                self.start_window.setCentralWidget(self.takeCentralWidget())
            host = self.start_window
        else:
            if self.start_window.centralWidget() is self.surface:
                self.start_window.hide()
                self.setCentralWidget(self.start_window.takeCentralWidget())
                self.start_window.close()
                if self.isMaximized():
                    self.setWindowState(Qt.WindowState.WindowNoState)
            host = self

        self._scene_screen_changed()
        if not host.isVisible():
            self._layout_windows()
            host.show()
            host.activateWindow()
            self.view.setFocus()
        self.notices.set_active(self.phase in ("playing", "ended"))
        self._layout_windows()

    def show_start(self) -> None:
        self._present_phase()

    def _scene_screen_changed(self, *_args) -> None:
        host = self.start_window if self.phase == "start" else self
        self._watch_screen(host.screen())

    def _watch_screen(self, screen) -> None:
        if screen == self.layout_screen:
            return
        if self.layout_screen is not None:
            self.layout_screen.availableGeometryChanged.disconnect(self._screen_geometry_changed)
        self.layout_screen = screen
        if screen is not None:
            screen.availableGeometryChanged.connect(self._screen_geometry_changed)
        self._screen_geometry_changed()

    def _screen_geometry_changed(self) -> None:
        self.notices.reflow()
        self.layout_timer.start(0)

    def _layout_windows(self) -> None:
        host = self.start_window if self.phase == "start" else self
        if host.isMinimized() or self.closing or self.pause_closing:
            return
        area = host.screen().availableGeometry().adjusted(12, 12, -12, -12)
        menu = QRect(QPoint(), QSize(min(1360, area.width()), min(752, area.height())))
        menu.moveCenter(area.center())
        maximized = host.isMaximized() or host.isFullScreen()
        playing = self.phase == "playing"
        gap = 8

        if self.phase == "demolished":
            return
        if self.phase == "paused":
            if self.pause_window.isVisible():
                self._animate_pause_frame(self._pause_frame())
            return

        panel_width = min(area.width(), max(800, min(1160, round(menu.width() * 0.86))))
        zoom = max(0.7, min(1.0, panel_width / 800, area.height() / 740))
        for panel in self.panels:
            if abs(panel.zoomFactor() - zoom) > 0.001:
                panel.setZoomFactor(zoom)
        top_height, deck_height = (
            max(1, math.ceil(panel.css_height * zoom)) + panel.frame_padding.height() for panel in self.panels
        )
        panel_format = (panel_width, top_height, deck_height)
        format_changed = self.panel_format != panel_format
        self.panel_format = panel_format
        if self.phase == "start":
            for panel, height in zip(self.panels, (top_height, deck_height)):
                panel.set_frame_size(QSize(panel_width, height))
            self._apply_pause_frame(self._pause_frame())
            self.surface_layout.setContentsMargins(0, 0, 0, 0)
            if not maximized:
                host.set_frame(menu)
            return

        if maximized:
            surface = QRect(self.surface.mapToGlobal(QPoint()), self.surface.size())
            safe_area = area.intersected(surface)
            self.surface_layout.setContentsMargins(
                0, safe_area.top() - surface.top() + top_height + gap if playing else 0,
                0, surface.bottom() - safe_area.bottom() + deck_height + gap if playing else 0,
            )
            top_y, deck_y = safe_area.top(), safe_area.bottom() - deck_height + 1
            self._position_panels(safe_area.center().x(), top_y, deck_y)
        else:
            self.surface_layout.setContentsMargins(0, 0, 0, 0)
            # Leave room for both bars at full health, then shrink around the same center.
            safe_area = area.adjusted(0, top_height + gap, 0, -deck_height - gap)
            centered_height = area.height() - 2 * (max(top_height, deck_height) + gap)
            frame_height = self.frameGeometry().height() - self.height()
            full_height = min(590 + frame_height, round(menu.height() * 0.85),
                              max(min(285 + frame_height, safe_area.height()), centered_height))
            full_width = min(panel_width, round(menu.width() * 0.86))
            center_y = max(safe_area.top() + (full_height - 1) // 2,
                           min(area.center().y(), safe_area.bottom() - full_height // 2))
            scale = 0.72 + 0.28 * self.health_ratio
            minimum_height = min(345 + frame_height, round(full_height * 0.85))
            frame = QRect(QPoint(), QSize(max(min(640, full_width), round(full_width * scale)),
                                         max(minimum_height, round(full_height * scale))))
            frame.moveCenter(QPoint(area.center().x(), center_y))
            if self.shake_anchor is not None:
                return
            self._animate_frame(frame, refresh=format_changed)

    def _pause_frame(self) -> QRect:
        area = self.screen().availableGeometry().adjusted(12, 12, -12, -12)
        height = self.pause_window.css_height + 24 + self.pause_window.frame_padding.height()
        frame = QRect(QPoint(), QSize(min(430, area.width()), min(height, area.height())))
        frame.moveCenter(area.center())
        return frame

    @staticmethod
    def _compact_pause_frame(frame: QRect) -> QRect:
        compact = QRect(QPoint(), QSize(frame.width(), max(1, round(frame.height() * 0.86))))
        compact.moveCenter(frame.center())
        return compact

    def _animate_pause_frame(self, frame: QRect) -> None:
        animation = self.pause_animation
        if animation.state() == QVariantAnimation.State.Running and frame == animation.endValue():
            return
        current = self.pause_window.frameGeometry()
        if current != frame:
            animate_between(animation, current, frame)
        else:
            animation.stop()
            self._finish_pause_resize()

    def _apply_pause_frame(self, frame: QRect) -> None:
        self.pause_window.set_frame_size(frame.size())
        if self.pause_window.pos() != frame.topLeft():
            self.pause_window.move(frame.topLeft())

    def _finish_pause_resize(self) -> None:
        if self.pause_closing:
            self._hide_pause()
            self._present_phase()

    def _hide_pause(self) -> None:
        self.pause_animation.stop()
        self.pause_window.hide()
        self.pause_window.setEnabled(True)
        self.pause_closing = False

    def _position_panels(self, center_x: int, top_y: int, deck_y: int) -> None:
        width, top_height, deck_height = self.panel_format
        x = center_x - (width - 1) // 2
        geometries = (QRect(x, top_y, width, top_height), QRect(x, deck_y, width, deck_height))
        area = self.screen().availableGeometry()
        can_show = self.phase == "playing" and self.isVisible() and all(area.contains(rect) for rect in geometries)
        for panel, geometry in zip(self.panels, geometries):
            if panel.frameGeometry() != geometry:
                panel.set_frame_size(geometry.size())
                panel.move(geometry.topLeft())
            if can_show and panel.ready:
                panel.show()
                if self.isMaximized():
                    panel.raise_()
            else:
                panel.hide()

    def _animate_frame(self, frame: QRect, *, refresh: bool = False) -> None:
        current = self.frameGeometry()
        if not self.isVisible() or frame == current:
            self.resize_animation.stop()
            self.frame_target = frame
            self._apply_frame(frame)
            return
        if refresh:
            self._apply_frame(current)
        if frame == self.frame_target and self.resize_animation.state() == QVariantAnimation.State.Running:
            return
        if QApplication.mouseButtons():
            self.layout_timer.start(70)
            return
        self.frame_target = frame
        delta = max(abs(current.width() - frame.width()), abs(current.height() - frame.height()),
                    abs(current.x() - frame.x()), abs(current.y() - frame.y()))
        self.resize_animation.stop()
        if delta < 4:
            if self.health_ratio in (0.0, 1.0) or refresh:
                self._apply_frame(frame)
            return
        animate_between(self.resize_animation, current, frame)

    def _apply_frame(self, frame: QRect) -> None:
        if self.resize_animation.state() == QVariantAnimation.State.Running and QApplication.mouseButtons():
            self.resize_animation.stop()
            self.layout_timer.start(70)
            return
        if not self.isMinimized() and not self.isMaximized() and not self.isFullScreen():
            self.set_frame(frame)
            if self.phase == "playing":
                _, top_height, _ = self.panel_format
                self._position_panels(frame.center().x(), frame.top() - 8 - top_height, frame.bottom() + 9)

    def showEvent(self, event) -> None:
        super().showEvent(event)
        self.layout_timer.start(0)

    def resizeEvent(self, event) -> None:
        super().resizeEvent(event)
        if self.isMaximized() and self.phase == "playing":
            self.layout_timer.start(0)

    def changeEvent(self, event) -> None:
        super().changeEvent(event)
        if event.type() == QEvent.Type.WindowStateChange:
            self.resize_animation.stop()
            self._stop_shake()
            minimized = self.isMinimized()
            if minimized != self.suspended:
                self.suspended = minimized
                self.bridge.suspended.emit(minimized)
            if minimized:
                self._present_phase()
            elif self.phase == "demolished" and not self.isFullScreen():
                QTimer.singleShot(0, self._restore_demolished)
            else:
                QTimer.singleShot(0, self._present_phase)
        elif event.type() == QEvent.Type.ActivationChange and self.isActiveWindow() and self.isMaximized():
            self.layout_timer.start(0)

    def _restore_demolished(self) -> None:
        if self.phase == "demolished" and not self.isMinimized() and not self.closing:
            self.showFullScreen()
            self.raise_()
            self.activateWindow()

    @Slot(int)
    def trigger_hit_shake(self, strength: int) -> None:
        self.last_received_strength = strength
        if (self.shake_anchor is not None or not self.isVisible() or self.isMinimized()
                or self.isMaximized() or self.isFullScreen() or QApplication.mouseButtons()):
            return
        self.resize_animation.stop()
        self.shake_anchor = self.pos()
        self.shake_magnitude = min(12, 4 + strength // 12)
        self.shake_animation.start()

    def _move_shake(self, progress: float) -> None:
        if self.shake_anchor is not None:
            wave = self.shake_magnitude * (1 - progress)
            self.move(self.shake_anchor + QPoint(round(wave * math.sin(progress * 16)),
                                                 round(wave * math.sin(progress * 10) * 0.42)))

    def _finish_shake(self) -> None:
        self._stop_shake()
        self._layout_windows()

    def _stop_shake(self) -> None:
        self.shake_animation.stop()
        if self.shake_anchor is not None:
            anchor = self.shake_anchor
            self.shake_anchor = None
            if not self.isMinimized() and not self.isMaximized():
                self.move(anchor)

    def _page_loaded(self, ok: bool) -> None:
        if ok and GPU_MODE != "software" and not self.verified_frame:
            self.visual_timer.start()

    def _check_rendered_frame(self) -> None:
        if not self.view.isVisible() or self.view.window().isMinimized():
            self.visual_timer.start()
            return
        # Startup only: never read back the live canvas during the frame loop.
        image = self.view.grab().toImage()
        if image.isNull():
            return
        colors = {
            image.pixel(x * image.width() // 11, y * image.height() // 9)
            for x in range(1, 11) for y in range(1, 9)
        }
        if len(colors) > 8:
            self.verified_frame = True
        elif self.empty_frames == 0:
            self.empty_frames += 1
            self.visual_timer.start()
        else:
            self._fallback("the WebEngine surface rendered two empty startup frames")

    def _renderer_terminated(self, status, exit_code: int) -> None:
        if status != QWebEnginePage.RenderProcessTerminationStatus.NormalTerminationStatus:
            self._fallback(f"WebEngine renderer stopped ({status}, {exit_code})")

    def _fallback(self, reason: str) -> None:
        if GPU_MODE == "software" or self.software_fallback or self.closing:
            return
        if sys.stderr is not None:
            print(f"Switching to software rendering: {reason}.", file=sys.stderr, flush=True)
        self.software_fallback = True
        self.close()

    def closeEvent(self, event) -> None:
        self.closing = True
        self.resize_animation.stop()
        self.pause_animation.stop()
        self.layout_timer.stop()
        self.visual_timer.stop()
        self.health_timer.stop()
        self._stop_shake()
        self.notices.clear()
        self.start_window.hide()
        for window in self.html_windows.values():
            window.hide()
        super().closeEvent(event)
        QApplication.instance().quit()


def main() -> int:
    QApplication.setApplicationName("Core Battle Desktop")
    QApplication.setApplicationVersion(APP_VERSION)
    QApplication.setAttribute(Qt.ApplicationAttribute.AA_ShareOpenGLContexts, True)
    app = QApplication(sys.argv)
    app.setOrganizationName("CoreBattle")
    server = AssetServer(APP_ROOT)
    server.start()
    try:
        window = BattleWindow(server)
        window.show_start()
        result = app.exec()
        if window.software_fallback:
            subprocess.Popen([sys.executable, str(DESKTOP_ROOT / "desktop_app.py"), "--software", *sys.argv[1:]],
                             cwd=DESKTOP_ROOT)
        return result
    finally:
        server.stop()


if __name__ == "__main__":
    raise SystemExit(main())
