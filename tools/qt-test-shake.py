"""Exercise the Windows desktop shell with a real WebEngine page."""

import os
from pathlib import Path
import sys
import time
from urllib.error import HTTPError
from urllib.request import urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from desktop_app import APP_ROOT, GPU_MODE, AssetServer, BattleWindow, QApplication, Qt
from PySide6.QtCore import QSize
from PySide6.QtTest import QTest
from PySide6.QtWebEngineCore import QWebEngineSettings


def wait_for(check, message, timeout=6000):
    deadline = time.monotonic() + timeout / 1000
    while time.monotonic() < deadline:
        value = check()
        if value:
            return value
        QTest.qWait(16)
    raise AssertionError(message)


def test(window, server):
    page = window.view.page()
    settings = page.settings()
    accelerated = QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled
    assert settings.testAttribute(accelerated) == (GPU_MODE != "software")

    def js(source):
        values = []
        page.runJavaScript(source, 0, values.append)
        wait_for(lambda: values, f"JavaScript did not respond: {source}")
        return values[0]

    wait_for(lambda: window.icons.icons.get("pause"), "Native UI did not receive Lucide icons")
    assert js("Boolean(window.__coreBattle && document.documentElement.dataset.desktopShell)")
    top, deck = window.panels
    wait_for(lambda: all(panel.isVisible() for panel in window.panels), "Panel windows did not show")
    assert top.isWindow() and deck.isWindow()
    assert top.frameGeometry().bottom() < window.frameGeometry().top()
    assert window.frameGeometry().bottom() < deck.frameGeometry().top()
    assert not top.pause.icon().isNull()
    top.close()
    assert top.isHidden()
    window.arrange_windows()
    assert top.isVisible()

    try:
        urlopen(f"http://127.0.0.1:{server.port}/.git/config", timeout=3).close()
    except HTTPError as error:
        assert error.code == 404
    else:
        raise AssertionError("The asset server exposed Git configuration")

    js("document.querySelector('#deployButton').click()")
    wait_for(lambda: deck.units[0].isEnabled(), "Placement controls are disabled after deployment")
    full_size = window.size()
    population = js("window.__coreBattle.state().population")
    QTest.mouseClick(deck.units[0], Qt.MouseButton.LeftButton)
    wait_for(lambda: js("window.__coreBattle.state().population") > population, "Native deploy did not reach the game")
    QTest.mouseClick(top.pause, Qt.MouseButton.LeftButton)
    wait_for(lambda: js("window.__coreBattle.state().gameState") == "paused", "Native pause command failed")
    QTest.mouseClick(top.pause, Qt.MouseButton.LeftButton)
    wait_for(lambda: deck.units[0].isEnabled(), "Native resume command failed")
    QTest.qWait(500)

    window.notices.clear()
    for _ in range(2):
        QTest.mouseClick(deck.builds[1], Qt.MouseButton.LeftButton)

    def test_notices():
        matches = [notice for notice in window.notices.visible if notice.text() == "\u7bad\u5854\u9700\u8981 2 \u7ea7"]
        return matches if len(matches) == 2 else None

    first, second = wait_for(test_notices, "Each notice should have its own window")
    assert first.isWindow() and second.isWindow() and first is not second
    assert not first.frameGeometry().intersects(second.frameGeometry())
    assert first.windowFlags() & Qt.WindowType.WindowDoesNotAcceptFocus

    image = window.view.grab().toImage()
    colors = {image.pixel(x * image.width() // 9, y * image.height() // 7)
              for x in range(1, 9) for y in range(1, 7)}
    assert len(colors) > 8 and not window.software_fallback, "Battlefield rendered blank"

    if output := os.environ.get("CORE_BATTLE_TEST_ARTIFACTS"):
        folder = Path(output)
        folder.mkdir(parents=True, exist_ok=True)
        for name, panel in zip(("battlefield", "status", "placement", "notice"), (window, top, deck, first)):
            assert panel.grab().save(str(folder / f"qt-{name}.png"))

    wait_for(lambda: first not in window.notices.visible and second not in window.notices.visible,
             "Notices did not expire")
    js('window.__coreBattle.attackCore("fur", 50, "gang")')
    assert window.last_received_strength == 0 and window.size() == full_size
    anchor = window.pos()
    status_geometry, deck_geometry = top.frameGeometry(), deck.frameGeometry()
    js('window.__coreBattle.attackCore("gang", 900, "fur")')
    wait_for(lambda: window.pos() != anchor, "Native battlefield never moved after the player core was hit")
    wait_for(lambda: window.shake_anchor is None, "Window shake never finished")
    assert window.last_received_strength == 130 and window.pos() == anchor
    assert window.size().width() < full_size.width() and window.size().height() < full_size.height()
    assert (top.frameGeometry(), deck.frameGeometry()) == (status_geometry, deck_geometry)

    js('window.__coreBattle.attackCore("gang", 10000, "fur")')
    floor_size = window.minimumSize()
    expected = QSize(round(full_size.width() * 0.72), round(full_size.height() * 0.72))
    wait_for(lambda: window.size() == expected.expandedTo(floor_size), "Critical HP did not hit the size floor")
    QTest.mouseClick(top.restart, Qt.MouseButton.LeftButton)
    wait_for(lambda: window.size() == full_size and js("window.__coreBattle.state().gameState") == "start",
             "Restart did not restore the battlefield size")
    assert not window.notices.visible and not window.notices.pending
    print(f"Native windows, commands, notices and core damage passed ({GPU_MODE}); {len(colors)} sampled colors.")


if __name__ == "__main__":
    QApplication.setAttribute(Qt.ApplicationAttribute.AA_ShareOpenGLContexts, True)
    app = QApplication([sys.argv[0]])
    server = AssetServer(APP_ROOT)
    server.start()
    window = BattleWindow(server, debug=True)
    window.show()
    try:
        test(window, server)
    finally:
        window.close()
        app.processEvents()
        server.stop()
