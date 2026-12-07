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


APP_ROOT = Path(__file__).resolve().parent
APP_TITLE = "\u809b\u95e8\u7d27\uff1a\u5e1d\u56fd\u5d1b\u8d77"
APP_VERSION = "20261207-13"
DEBUG = os.environ.get("CORE_BATTLE_DEBUG") == "1" or "--debug" in sys.argv
PUBLIC_ASSETS = {"/", "/index.html", "/game.js", "/styles.css", "/lucide.min.js"}
GPU_FLAGS = "--enable-gpu-rasterization"
SOFTWARE_FLAGS = "--disable-gpu --disable-gpu-compositing"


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
    QEvent, QFile, QIODevice, QObject, QPoint, QSize, Qt, QTimer, QUrl, QVariantAnimation, Signal, Slot,
)
from PySide6.QtGui import QColor, QKeySequence  # noqa: E402
from PySide6.QtWebChannel import QWebChannel  # noqa: E402
from PySide6.QtWebEngineCore import QWebEnginePage, QWebEngineScript, QWebEngineSettings  # noqa: E402
from PySide6.QtWebEngineWidgets import QWebEngineView  # noqa: E402
from PySide6.QtWidgets import QApplication, QMainWindow  # noqa: E402

from desktop_panels import GamePanel, IconSet, NotificationStack, PlacementWindow, StatusWindow  # noqa: E402


class LocalAssetHandler(SimpleHTTPRequestHandler):
    def log_message(self, format_string: str, *args: object) -> None:
        if DEBUG:
            super().log_message(format_string, *args)

    def send_head(self):
        if urlsplit(self.path).path not in PUBLIC_ASSETS:
            self.send_error(404)
            return None
        if self.path.split("?", 1)[0] == "/":
            self.path = "/index.html"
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
    command = Signal(str, str)
    hud = Signal(dict)
    icons = Signal(dict)
    notice = Signal(str, str)
    core_hit = Signal(int)
    notices_cleared = Signal()

    @Slot("QVariantMap")
    def syncHud(self, state: dict) -> None:
        self.hud.emit(state)

    @Slot("QVariantMap")
    def loadIcons(self, definitions: dict) -> None:
        self.icons.emit(definitions)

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


class BattleWindow(QMainWindow):
    def __init__(self, server: AssetServer, debug: bool = DEBUG) -> None:
        super().__init__()
        self.setWindowTitle(f"{APP_TITLE} \u00b7 \u6218\u573a")
        self.setMinimumSize(640, 345)
        self.nominal_size = QSize(1160, 590)
        self.health_ratio = 1.0
        self.applying_size = False
        self.initial_arrangement = False
        self.software_fallback = False
        self.closing = False
        self.last_received_strength = 0
        self.shake_anchor: QPoint | None = None
        self.shake_magnitude = 0
        self.shake_animation = QVariantAnimation(self)
        self.shake_animation.setDuration(150)
        self.shake_animation.setStartValue(0.0)
        self.shake_animation.setEndValue(1.0)
        self.shake_animation.valueChanged.connect(self._move_shake)
        self.shake_animation.finished.connect(self._finish_shake)
        self.health_timer = QTimer(self, interval=100, singleShot=True)
        self.health_timer.timeout.connect(self._apply_health_size)
        self.visual_timer = QTimer(self, interval=1100, singleShot=True)
        self.visual_timer.timeout.connect(self._check_rendered_frame)
        self.empty_frames = 0
        self.verified_frame = False

        self.view = QWebEngineView(self)
        self.setCentralWidget(self.view)
        self.icons = IconSet()
        self.status_window = StatusWindow(self, self.icons)
        self.placement_window = PlacementWindow(self, self.icons)
        self.panels = (self.status_window, self.placement_window)
        for panel in self.panels:
            panel.setAttribute(Qt.WidgetAttribute.WA_ShowWithoutActivating)
        self.notices = NotificationStack(self, self.view)
        self._build_menu()

        page = self.view.page()
        page.setBackgroundColor(QColor("#111511"))
        settings = page.settings()
        settings.setAttribute(QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled, GPU_MODE != "software")
        settings.setAttribute(QWebEngineSettings.WebAttribute.WebGLEnabled, GPU_MODE != "software")
        self.bridge = DesktopBridge(self)
        self.bridge.hud.connect(self._sync_hud)
        self.bridge.icons.connect(self.icons.load)
        self.bridge.notice.connect(self.notices.post)
        self.bridge.notices_cleared.connect(self.notices.clear)
        self.bridge.core_hit.connect(self.trigger_hit_shake)
        for panel in self.panels:
            panel.command.connect(self.bridge.command.emit)
        self.channel = QWebChannel(page)
        self.channel.registerObject("desktopBridge", self.bridge)
        page.setWebChannel(self.channel)
        page.scripts().insert(channel_script())
        page.renderProcessTerminated.connect(self._renderer_terminated)
        page.loadFinished.connect(self._page_loaded)
        self.view.load(QUrl(f"http://127.0.0.1:{server.port}/index.html" + ("?debug=1" if debug else "")))

    def _build_menu(self) -> None:
        self.menuBar().setStyleSheet(
            "QMenuBar { color: #ebe7d9; background: #1c231e; } "
            "QMenuBar::item { padding: 4px 12px; } "
            "QMenuBar::item:selected { background: #354438; }"
        )
        menu = self.menuBar().addMenu("\u7a97\u53e3")
        arrange = menu.addAction("\u91cd\u6392\u6240\u6709\u7a97\u53e3", self.arrange_windows)
        arrange.setShortcut(QKeySequence("F8"))
        arrange.setShortcutContext(Qt.ShortcutContext.ApplicationShortcut)
        menu.addAction("\u663e\u793a\u72b6\u6001\u680f", lambda: self._show_panel(self.status_window))
        menu.addAction("\u663e\u793a\u653e\u7f6e\u680f", lambda: self._show_panel(self.placement_window))
        fullscreen = menu.addAction("\u5168\u5c4f\u6218\u573a", self._toggle_fullscreen)
        fullscreen.setShortcut(QKeySequence("F11"))
        fullscreen.setShortcutContext(Qt.ShortcutContext.ApplicationShortcut)

    def _show_panel(self, panel: GamePanel) -> None:
        panel.show()
        panel.raise_()

    def _toggle_fullscreen(self) -> None:
        if self.isFullScreen():
            self.showNormal()
            for panel, visible in zip(self.panels, self.panels_before_fullscreen):
                panel.setVisible(visible)
        else:
            self._finish_shake()
            self.panels_before_fullscreen = [panel.isVisible() for panel in self.panels]
            for panel in self.panels:
                panel.hide()
            self.showFullScreen()

    def showEvent(self, event) -> None:
        super().showEvent(event)
        if not self.initial_arrangement:
            self.initial_arrangement = True
            QTimer.singleShot(0, self.arrange_windows)

    def arrange_windows(self) -> None:
        self._finish_shake()
        if self.isMaximized() or self.isFullScreen():
            self.showNormal()
        area = self.screen().availableGeometry().adjusted(8, 8, -8, -8)
        top, bottom = self.panels
        for panel in self.panels:
            panel.show()

        def frame_padding(widget):
            return widget.frameGeometry().size() - widget.size()

        gap = 8
        width = min(1320, area.width() - max(frame_padding(widget).width() for widget in (self, *self.panels)))
        top.resize(width, top.height())
        bottom.resize(width, bottom.height())
        battle_height = (area.height() - top.frameGeometry().height() - bottom.frameGeometry().height()
                         - frame_padding(self).height() - gap * 2)
        self.nominal_size = QSize(width, min(800, battle_height)).expandedTo(self.minimumSize())
        self._apply_health_size(force=True)
        group_height = (top.frameGeometry().height() + self.nominal_size.height() + frame_padding(self).height()
                        + bottom.frameGeometry().height() + gap * 2)
        x = area.x() + max(0, (area.width() - width - frame_padding(self).width()) // 2)
        y = area.y() + max(0, (area.height() - group_height) // 2)
        top.move(x, y)
        y += top.frameGeometry().height() + gap
        self.move(x, y)
        y += self.nominal_size.height() + frame_padding(self).height() + gap
        bottom.move(x, y)
        if not area.contains(bottom.frameGeometry()):
            bottom.move(area.x(), max(area.y(), area.bottom() - bottom.frameGeometry().height() + 1))
        self.notices.reflow()
        self.notices.fill()

    def _sync_hud(self, state: dict) -> None:
        self.status_window.sync(state)
        self.placement_window.sync(state)
        hp = max(0.0, min(1.0, state.get("health", 1.0)))
        if hp != self.health_ratio:
            self.health_ratio = hp
            if not self.health_timer.isActive():
                self.health_timer.start()

    def _health_scale(self) -> float:
        return 0.72 + 0.28 * self.health_ratio

    def _apply_health_size(self, force: bool = False) -> None:
        if self.isMinimized() or self.isMaximized() or self.isFullScreen():
            return
        scale = self._health_scale()
        target = QSize(round(self.nominal_size.width() * scale), round(self.nominal_size.height() * scale))
        target = target.expandedTo(self.minimumSize())
        if not force and 0 < self.health_ratio < 1:
            delta = max(abs(self.width() - target.width()), abs(self.height() - target.height()))
            if delta < 4:
                return
        if self.size() == target:
            return
        self.applying_size = True
        try:
            self.resize(target)
        finally:
            self.applying_size = False

    def resizeEvent(self, event) -> None:
        super().resizeEvent(event)
        if self.initial_arrangement and not (self.applying_size or self.isMaximized()
                                             or self.isFullScreen() or self.isMinimized()):
            scale = self._health_scale()
            self.nominal_size = QSize(round(self.width() / scale), round(self.height() / scale))
        self.notices.reflow()

    def moveEvent(self, event) -> None:
        super().moveEvent(event)
        if self.shake_anchor is None:
            self.notices.reflow()

    def changeEvent(self, event) -> None:
        super().changeEvent(event)
        if event.type() == QEvent.Type.WindowStateChange:
            self._finish_shake()
            if not self.isMinimized():
                QTimer.singleShot(0, self.notices.fill)
                if not self.isMaximized() and not self.isFullScreen():
                    QTimer.singleShot(0, self._apply_health_size)

    def event(self, event) -> bool:
        if event.type() == QEvent.Type.NonClientAreaMouseButtonPress:
            self._finish_shake()
        return super().event(event)

    @Slot(int)
    def trigger_hit_shake(self, strength: int) -> None:
        self.last_received_strength = strength
        if (self.shake_anchor is not None or not self.isVisible() or self.isMinimized()
                or self.isMaximized() or self.isFullScreen() or QApplication.mouseButtons()):
            return
        self.shake_anchor = self.pos()
        self.shake_magnitude = min(12, 4 + strength // 12)
        self.shake_animation.start()

    def _move_shake(self, progress: float) -> None:
        if self.shake_anchor is not None:
            wave = self.shake_magnitude * (1 - progress)
            self.move(self.shake_anchor + QPoint(round(wave * math.sin(progress * 16)),
                                                 round(wave * math.sin(progress * 10) * 0.42)))

    def _finish_shake(self) -> None:
        self.shake_animation.stop()
        if self.shake_anchor is not None:
            self.move(self.shake_anchor)
            self.shake_anchor = None
            self.notices.reflow()

    def _page_loaded(self, ok: bool) -> None:
        if ok and GPU_MODE != "software" and not self.verified_frame:
            self.visual_timer.start()

    def _check_rendered_frame(self) -> None:
        if not self.isVisible() or self.isMinimized():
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
        self.visual_timer.stop()
        self.health_timer.stop()
        self._finish_shake()
        self.notices.clear()
        for panel in self.panels:
            panel.close()
        super().closeEvent(event)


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
        window.show()
        result = app.exec()
        if window.software_fallback:
            subprocess.Popen([sys.executable, str(APP_ROOT / "desktop_app.py"), "--software", *sys.argv[1:]],
                             cwd=APP_ROOT)
        return result
    finally:
        server.stop()


if __name__ == "__main__":
    raise SystemExit(main())
