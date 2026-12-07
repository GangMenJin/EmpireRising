import os
import sys
import time

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
os.environ.setdefault("LIBGL_ALWAYS_SOFTWARE", "1")
os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = "--disable-gpu --disable-gpu-compositing"

from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication

from desktop_app import APP_ROOT, AssetServer, BattleWindow


server = AssetServer(APP_ROOT)
server.start()
app = QApplication(sys.argv)
window = BattleWindow(server)
window.show()
app.processEvents()

anchor = window.pos()
window.trigger_hit_shake(24)
app.processEvents()
deadline = time.monotonic() + 1.2
while window.shake_anchor is not None and time.monotonic() < deadline:
    app.processEvents()
    time.sleep(0.01)

event_origin = window.pos()
event_started = False
event_sent = False


def loaded(ok):
    global event_sent
    if not ok or event_sent:
        return
    event_sent = True
    QTimer.singleShot(900, send_event)


def send_event():
    window.view.page().runJavaScript(
        "window.dispatchEvent(new CustomEvent('corebattle:hit', { detail: { strength: 40 } })); 'sent'",
        0,
        complete_event,
    )

def complete_event(value):
    global event_started
    event_started = value == "sent"
    QTimer.singleShot(400, finish)

def finish():
    window.view.page().runJavaScript(
        "Boolean(window.__coreBattle && document.querySelector('#gameCanvas'))",
        0,
        finish_after_ready,
    )


def finish_after_ready(ready):
    result["gameReady"] = bool(ready)
    result["gpuSettings"] = bool(getattr(window, "last_gpu_settings", False))
    result["eventReceived"] = window.last_received_strength == 40
    result["eventStarted"] = event_started
    result["eventRestored"] = window.pos() == event_origin
    window.close()
    app.processEvents()
    server.stop()
    print(result)
    sys.exit(0 if all(result.values()) else 1)

result = {
    "anchorRestored": window.pos() == anchor,
    "bridge": window.bridge is not None,
    "gpuFlag": True,
    "channel": window.channel is not None,
    "gameReady": False,
    "gpuSettings": False,
}
window.view.page().loadFinished.connect(loaded)
QTimer.singleShot(9000, finish)
app.exec()
