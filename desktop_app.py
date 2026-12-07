"""PySide6 desktop shell for the canvas battle game."""

from __future__ import annotations

import os
import sys
import threading
import time
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


APP_ROOT = Path(__file__).resolve().parent
APP_TITLE = "\u809b\u95e8\u7d27\uff1a\u5e1d\u56fd\u5d1b\u8d77"
APP_VERSION = "20261207-12"
GPU_PREFERENCE_FILE = APP_ROOT / ".gpu_compositing_disabled"
GPU_FLAGS = (
    "--enable-gpu "
    "--enable-gpu-rasterization "
    "--ignore-gpu-blocklist "
    "--enable-accelerated-2d-canvas"
)
SOFTWARE_FLAGS = "--disable-gpu --disable-gpu-compositing"


def enable_gpu_defaults() -> None:
    """Configure Chromium before QtWebEngine is imported."""
    force_gpu = "--enable-gpu" in sys.argv or os.environ.get("CORE_BATTLE_FORCE_GPU") == "1"
    software_mode = (
        "--software" in sys.argv
        or os.environ.get("CORE_BATTLE_SOFTWARE") == "1"
        or (GPU_PREFERENCE_FILE.exists() and not force_gpu)
    )
    if software_mode:
        os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = SOFTWARE_FLAGS
    else:
        # ANGLE/D3D11 handles Windows drivers more reliably than forcing desktop OpenGL.
        os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = GPU_FLAGS
    os.environ["QTWEBENGINE_DISABLE_SANDBOX"] = "1"
    os.environ.pop("QT_OPENGL", None)


enable_gpu_defaults()

if os.environ.get("CORE_BATTLE_DEBUG") and hasattr(sys, "stderr") and sys.stderr is not None:
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from PySide6.QtCore import QEasingCurve, QFile, QIODevice, QObject, QPoint, QPropertyAnimation, Qt, QUrl, Signal, Slot, QTimer  # noqa: E402
from PySide6.QtGui import QColor  # noqa: E402
from PySide6.QtWebChannel import QWebChannel  # noqa: E402
from PySide6.QtWebEngineCore import QWebEngineScript, QWebEngineSettings  # noqa: E402
from PySide6.QtWebEngineWidgets import QWebEngineView  # noqa: E402
from PySide6.QtWidgets import QApplication, QMainWindow  # noqa: E402


class LocalAssetHandler(SimpleHTTPRequestHandler):
    def log_message(self, format_string: str, *args: object) -> None:
        if os.environ.get("CORE_BATTLE_DEBUG"):
            super().log_message(format_string, *args)

    def end_headers(self) -> None:
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cross-Origin-Resource-Policy", "cross-origin")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class AssetServer:
    def __init__(self, root: Path) -> None:
        self.root = root
        handler = partial(LocalAssetHandler, directory=str(root))
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.port = self.httpd.server_address[1]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True, name="game-assets")

    def start(self) -> None:
        self.thread.start()

    def stop(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()

    def available(self) -> bool:
        return self.port > 0


class DesktopBridge(QObject):
    hit_received = Signal(int)

    @Slot(int)
    def reportHit(self, strength: int) -> None:
        try:
            self.hit_received.emit(max(1, min(130, int(strength))))
        except (TypeError, ValueError):
            self.hit_received.emit(1)


def load_webchannel_script() -> str:
    source = QFile(":/qtwebchannel/qwebchannel.js")
    if not source.open(QIODevice.OpenModeFlag.ReadOnly):
        raise RuntimeError("Qt WebChannel JavaScript resource is unavailable")
    try:
        return bytes(source.readAll()).decode("utf-8")
    finally:
        source.close()


class BattleWindow(QMainWindow):
    def __init__(self, server: AssetServer) -> None:
        super().__init__()
        self.setWindowTitle(APP_TITLE)
        self.setMinimumSize(920, 620)
        self.resize(1440, 900)
        self.setStyleSheet("QMainWindow { background: #111511; }")

        self.shake_animation = QPropertyAnimation(self, b"pos", self)
        self.shake_animation.setDuration(34)
        self.shake_animation.setEasingCurve(QEasingCurve.Type.OutQuad)
        self.shake_anchor: QPoint | None = None
        self.shake_step = 0
        self.shake_points: list[QPoint] = []
        self.shake_connected = False
        self.bridge_ready = False
        self.retry_timer = QTimer(self)
        self.retry_timer.setSingleShot(True)
        self.retry_timer.timeout.connect(lambda: self._install_hit_bridge(True))
        self.visual_check_timer = QTimer(self)
        self.visual_check_timer.setSingleShot(True)
        self.visual_check_timer.timeout.connect(self._check_rendered_frame)
        self.visual_retry_done = False
        self.last_shake_at = 0.0
        self.force_gpu = "--software" not in sys.argv and "--disable-gpu" not in sys.argv

        self.view = QWebEngineView(self)
        self.setCentralWidget(self.view)
        page = self.view.page()
        profile = page.profile()
        self.channel_script = QWebEngineScript()
        self.channel_script.setName("core-battle-desktop-channel")
        self.channel_script.setInjectionPoint(QWebEngineScript.InjectionPoint.DocumentCreation)
        self.channel_script.setWorldId(QWebEngineScript.ScriptWorldId.MainWorld)
        self.channel_script.setRunsOnSubFrames(False)
        self.hit_bridge_source = """
(() => {
  const transport = window.qt && qt.webChannelTransport;
  if (!transport || typeof QWebChannel !== 'function') return;
  new QWebChannel(transport, (channel) => {
    const bridge = channel.objects.desktopBridge;
    if (!bridge) return;
    window.__coreBattleDesktopBridge = bridge;
    window.addEventListener('corebattle:hit', (event) => {
      const strength = Number((event.detail && event.detail.strength) || 1);
      bridge.reportHit(strength);
    });
    window.__desktopShakeInstalled = true;
  });
})();
"""
        self.channel_script.setSourceCode(
            load_webchannel_script() + self.hit_bridge_source
        )
        profile.scripts().insert(self.channel_script)
        settings = page.settings()
        settings.setAttribute(QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.WebGLEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.ScrollAnimatorEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.FullScreenSupportEnabled, True)
        page.setBackgroundColor(QColor("#111511"))
        page.fullScreenRequested.connect(self._handle_fullscreen)
        page.renderProcessTerminated.connect(self._renderer_terminated)

        self.bridge = DesktopBridge()
        self.bridge.hit_received.connect(self.trigger_hit_shake)
        self.channel = QWebChannel(page)
        self.channel.registerObject("desktopBridge", self.bridge)
        page.setWebChannel(self.channel)
        page.loadFinished.connect(self._on_page_loaded)

        self.view.load(QUrl(f"http://127.0.0.1:{server.port}/index.html?debug=1"))

    def _install_hit_bridge(self, ok: bool) -> None:
        if not ok:
            return
        self.view.page().runJavaScript(
            load_webchannel_script() + "\n" + self.hit_bridge_source,
        )
        self.view.page().runJavaScript(
            "Boolean(window.__coreBattleDesktopBridge && window.__desktopShakeInstalled)",
            0,
            self._on_bridge_script_finished,
        )

    def _on_bridge_script_finished(self, ready: bool) -> None:
        if self.retry_timer.isActive():
            self.retry_timer.stop()
        self.bridge_ready = bool(ready)
        if not self.bridge_ready:
            self.retry_timer.start(650)

    def _on_page_loaded(self, ok: bool) -> None:
        self._install_hit_bridge(ok)
        if ok:
            self.visual_check_timer.start(1800)
            self.view.page().runJavaScript(
                "document.documentElement.dataset.desktopShell = 'pyside6';"
            )
            settings = self.view.page().settings()
            accelerated = settings.testAttribute(QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled)
            webgl = settings.testAttribute(QWebEngineSettings.WebAttribute.WebGLEnabled)
            self.last_gpu_settings = bool(accelerated and webgl)
            if os.environ.get("CORE_BATTLE_DEBUG"):
                self.view.page().runJavaScript(
                    "JSON.stringify({ready:Boolean(window.__coreBattle),scripts:[...document.scripts].map(s=>s.src),href:location.href})",
                    0,
                    lambda value: print(f"desktop probe: {value}", file=sys.stderr, flush=True),
                )

    def _check_rendered_frame(self) -> None:
        if self.visual_retry_done:
            return
        image = self.view.grab().toImage()
        width, height = image.width(), image.height()
        colors = set()
        max_luminance = 0.0
        if width and height:
            for row in range(1, 24):
                for column in range(1, 30):
                    color = image.pixelColor(width * column // 30, height * row // 24)
                    colors.add(color.rgba())
                    max_luminance = max(max_luminance, (color.red() + color.green() + color.blue()) / 3)
        if len(colors) > 18 and max_luminance > 40:
            return
        if os.environ.get("CORE_BATTLE_SOFTWARE") == "1" or "--software" in sys.argv:
            return
        self.visual_retry_done = True
        GPU_PREFERENCE_FILE.write_text("GPU compositing produced an empty frame.\n", encoding="ascii")
        os.environ["CORE_BATTLE_SOFTWARE"] = "1"
        launcher = APP_ROOT / "run_desktop.bat"
        subprocess.Popen(["cmd.exe", "/c", str(launcher), "--software"], cwd=APP_ROOT)
        self.close()

    def _handle_fullscreen(self, request) -> None:
        request.accept()
        if request.toggleOn():
            self.showFullScreen()
        else:
            self.showNormal()

    def _renderer_terminated(self, status, exit_code) -> None:
        if self.force_gpu:
            self.force_gpu = False
            print(
                f"GPU renderer stopped ({status}, {exit_code}); use --software after restart if it repeats.",
                file=sys.stderr,
            )

    @Slot(int)
    def trigger_hit_shake(self, strength: int) -> None:
        self.last_received_strength = strength
        current = time.monotonic()
        if current - self.last_shake_at < 0.045 or self.shake_anchor is not None:
            return
        self.last_shake_at = current
        self.shake_anchor = self.pos()
        magnitude = 2 if strength < 8 else 3 if strength < 22 else 4
        x, y = self.shake_anchor.x(), self.shake_anchor.y()
        self.shake_points = [
            QPoint(x + magnitude, y),
            QPoint(x - magnitude, y + 1),
            QPoint(x + max(1, magnitude - 2), y - 1),
            self.shake_anchor,
        ]
        self.shake_step = 0
        self._run_shake_step()

    def _run_shake_step(self) -> None:
        if self.shake_anchor is None or self.shake_step >= len(self.shake_points):
            if self.shake_anchor is not None:
                self.move(self.shake_anchor)
            self.shake_anchor = None
            return
        target = self.shake_points[self.shake_step]
        self.shake_step += 1
        self.shake_animation.stop()
        self.shake_animation.setStartValue(self.pos())
        self.shake_animation.setEndValue(target)
        if not self.shake_connected:
            self.shake_animation.finished.connect(self._run_shake_step)
            self.shake_connected = True
        self.shake_animation.start()

    def closeEvent(self, event) -> None:
        self.shake_animation.stop()
        super().closeEvent(event)


def main() -> int:
    QApplication.setApplicationName("Core Battle Desktop")
    QApplication.setApplicationVersion(APP_VERSION)
    QApplication.setAttribute(Qt.ApplicationAttribute.AA_ShareOpenGLContexts, True)
    app = QApplication(sys.argv)
    app.setOrganizationName("CoreBattle")

    server = AssetServer(APP_ROOT)
    server.start()
    window = BattleWindow(server)
    window.show()
    try:
        return app.exec()
    finally:
        server.stop()


if __name__ == "__main__":
    raise SystemExit(main())
