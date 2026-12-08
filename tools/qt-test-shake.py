"""Exercise the desktop shell with real Qt windows and WebEngine input."""

import os
from pathlib import Path
import sys
import time
from urllib.error import HTTPError
from urllib.request import urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "desktop"))

from desktop_app import APP_ROOT, GPU_MODE, AssetServer, BattleWindow, QApplication, Qt
from PySide6.QtCore import QEasingCurve, QPoint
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


def js(view, source):
    values = []
    view.page().runJavaScript(source, 0, values.append)
    wait_for(lambda: values, f"JavaScript did not respond: {source}")
    return values[0]


def click(view, selector):
    x, y = js(view, f"""JSON.stringify((() => {{
        const button = document.querySelector({selector!r});
        button.scrollIntoView({{block: 'nearest', inline: 'nearest'}});
        const rect = button.getBoundingClientRect();
        return [rect.x + rect.width / 2, rect.y + rect.height / 2];
    }})())""").strip("[]").split(",")
    zoom = view.zoomFactor()
    pos = QPoint(round(float(x) * zoom), round(float(y) * zoom))
    QTest.mouseClick(view.focusProxy() or view, Qt.MouseButton.LeftButton, pos=pos)


def save(name, widget):
    if output := os.environ.get("CORE_BATTLE_TEST_ARTIFACTS"):
        folder = Path(output)
        folder.mkdir(parents=True, exist_ok=True)
        assert widget.grab().save(str(folder / f"qt-{GPU_MODE}-{name}.png"))


def test_window_controls(window, *, tool=True, titled=True):
    assert window.isWindow() and window.parentWidget() is None
    assert window.windowType() == (Qt.WindowType.Tool if tool else Qt.WindowType.Window)
    flags = window.windowFlags()
    assert bool(flags & Qt.WindowType.WindowTitleHint) == titled
    assert bool(flags & Qt.WindowType.FramelessWindowHint) != titled
    assert not flags & (Qt.WindowType.WindowMinMaxButtonsHint | Qt.WindowType.WindowCloseButtonHint
                        | Qt.WindowType.WindowSystemMenuHint)
    if titled:
        assert window.windowTitle() and window.windowHandle().frameMargins().top() > 0
    assert not window.close() and window.isVisible()
    if sys.platform == "win32":
        import ctypes
        from ctypes import wintypes

        handle = int(window.winId())
        user32 = ctypes.windll.user32
        user32.GetWindow.argtypes = [wintypes.HWND, wintypes.UINT]
        user32.GetWindow.restype = wintypes.HWND
        user32.GetWindowLongW.argtypes = [wintypes.HWND, ctypes.c_int]
        user32.SendMessageW.argtypes = [wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM]
        assert not user32.GetWindow(handle, 4)  # GW_OWNER
        assert bool(user32.GetWindowLongW(handle, -20) & 0x80) == tool  # WS_EX_TOOLWINDOW
        style = user32.GetWindowLongW(handle, -16)
        assert (style & 0x00C00000 == 0x00C00000) == titled  # WS_CAPTION
        assert not style & 0x000B0000  # WS_SYSMENU, WS_MINIMIZEBOX, WS_MAXIMIZEBOX
        before = window.frameGeometry()
        for command in (0xF000, 0xF010, 0xF020, 0xF030, 0xF060):
            user32.SendMessageW(handle, 0x0112, command, 0)
            assert window.isVisible() and not window.isMinimized() and not window.isMaximized()
            assert window.frameGeometry() == before


def test(window, server):
    view = window.view
    menu = window.start_window
    top, deck = window.panels
    pause = window.pause_window
    accelerated = QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled
    scrollbars = QWebEngineSettings.WebAttribute.ShowScrollBars
    assert view.page().settings().testAttribute(accelerated) == (GPU_MODE != "software")
    wait_for(lambda: all(panel.ready for panel in window.html_windows.values()), "HTML windows did not mount")
    assert js(view, "Boolean(window.__coreBattle && document.documentElement.dataset.desktopShell)")
    assert view.url().path() == "/game" and all(panel.url().path() == "/desktop-panel"
                                               for panel in window.html_windows.values())
    assert menu.isVisible() and not window.isVisible() and view.window() is menu
    assert menu.isWindow() and menu.parentWidget() is None
    assert not top.isVisible() and not deck.isVisible() and not pause.isVisible()
    assert js(view, "!!document.querySelector('#startScreen .control-guide svg')")
    assert view.settings().testAttribute(scrollbars)
    assert js(view, "getComputedStyle(document.querySelector('#startScreen')).overflowY === 'auto'")
    assert all(not panel.settings().testAttribute(scrollbars) for panel in window.html_windows.values())
    for host in (menu, window):
        assert not host.windowIcon().isNull()
        assert host.windowFlags() & Qt.WindowType.WindowTitleHint
        assert host.windowHandle().frameMargins().top() > 0
    menu_size = menu.frameSize()
    save("start", menu)

    try:
        urlopen(f"http://127.0.0.1:{server.port}/.git/config", timeout=3).close()
    except HTTPError as error:
        assert error.code == 404
    else:
        raise AssertionError("The asset server exposed Git configuration")

    click(view, "#deployButton")
    wait_for(lambda: window.phase == "playing" and all(panel.isVisible() for panel in window.panels),
             "Combat windows did not show")
    assert not menu.isVisible() and menu.centralWidget() is None and view.window() is window
    assert not view.settings().testAttribute(scrollbars)
    wait_for(lambda: window.resize_animation.state() == window.resize_animation.State.Stopped
             and window.frameGeometry() == window.frame_target and window.frameSize() != menu_size,
             "The battlefield did not settle after deployment")
    full_size = window.frameSize()
    assert full_size.width() < menu_size.width() and full_size.height() < menu_size.height()
    center = window.frameGeometry().center()
    area = window.screen().availableGeometry()
    assert (center - area.center()).manhattanLength() <= 3, (center, area)
    assert area.contains(top.frameGeometry()) and area.contains(deck.frameGeometry())
    assert top.frameGeometry().bottom() < window.frameGeometry().top()
    assert window.frameGeometry().bottom() < deck.frameGeometry().top()
    test_window_controls(top)
    test_window_controls(deck)
    assert js(top, """document.querySelectorAll('.faction-status svg').length === 3 &&
        document.querySelector('.topbar').getBoundingClientRect().bottom <= innerHeight + 1 &&
        !document.querySelector('.top-actions')""")
    assert js(deck, """document.querySelectorAll('.unit-card svg').length === 4 &&
        document.querySelector('.command-deck').getBoundingClientRect().bottom <= innerHeight + 1""")

    def state(prop):
        return js(view, f"window.__coreBattle.state().{prop}")

    population = state("population")
    deck.activateWindow()
    click(deck, ".unit-card")
    wait_for(lambda: state("population") > population, "HTML deploy did not reach the game")
    js(view, "window.__coreBattle.centerCamera(0.5, 0.5)")
    x_before = state("camera.x")
    # Do not focus the battlefield manually: this is the first drag after clicking the deck.
    host = view.focusProxy() or view
    start = QPoint(view.width() // 2, view.height() // 2)
    end = start - QPoint(85, 35)
    QTest.mousePress(host, Qt.MouseButton.LeftButton, Qt.KeyboardModifier.NoModifier, start)
    QTest.mouseMove(host, end, 40)
    QTest.mouseRelease(host, Qt.MouseButton.LeftButton, Qt.KeyboardModifier.NoModifier, end)
    wait_for(lambda: state("camera.x") > x_before + 60, "Cannot drag the battlefield after deploying")
    assert not js(view, "document.querySelector('#orderReadout').classList.contains('has-order')")
    save("status", top)
    save("placement", deck)

    window.notices.clear()
    for _ in range(2):
        click(deck, '[data-build="tower"]')
    notices = wait_for(lambda: list(window.notices.visible) if len(window.notices.visible) == 2 else None,
                       "Each notice should have its own window")
    first, second = notices
    test_window_controls(first, titled=False)
    assert not first.frameGeometry().intersects(second.frameGeometry())
    assert first.windowFlags() & Qt.WindowType.WindowTransparentForInput
    assert first.frameGeometry().topRight() == window.notices.bounds().topRight()
    rect, mask = first.rect(), first.mask()
    radius = rect.height() // 2
    assert rect.width() >= 2 * rect.height()
    for corner in (rect.topLeft(), rect.topRight(), rect.bottomLeft(), rect.bottomRight()):
        assert not mask.contains(corner), corner
    assert mask.contains(QPoint(radius, 0)) and mask.contains(QPoint(rect.right() - radius, 0))
    assert mask.contains(QPoint(2, radius)) and mask.contains(QPoint(rect.right() - 2, radius))
    notice_rect = first.frameGeometry()
    save("notice", first)

    pause_frames = []
    window.pause_animation.valueChanged.connect(lambda _: pause_frames.append(pause.frameGeometry()))

    def assert_pause_motion(*, growing):
        wait_for(lambda: len({frame.height() for frame in pause_frames}) >= 3, "Pause window did not animate")
        wait_for(lambda: window.pause_animation.state() == window.pause_animation.State.Stopped,
                 "Pause window did not settle")
        assert (pause_frames[0].height() < pause_frames[-1].height()) == growing, pause_frames
        assert all((frame.center() - area.center()).manhattanLength() <= 3 for frame in pause_frames)
        pause_frames.clear()

    for animation in (window.pause_animation, window.resize_animation):
        assert animation.duration() >= 320
        assert animation.easingCurve().type() == QEasingCurve.Type.OutCubic
        assert animation.easingCurve().valueForProgress(0.25) > 0.25

    QTest.keyClick(deck.focusProxy() or deck, Qt.Key.Key_P)
    wait_for(lambda: pause.isVisible() and window.phase == "paused", "Pause shortcut in the HTML deck did not work")
    assert not window.isVisible() and not top.isVisible() and not deck.isVisible() and not first.isVisible()
    test_window_controls(pause, tool=False)
    assert_pause_motion(growing=True)
    assert pause.frameSize().width() <= 430 and pause.frameSize().height() < menu_size.height()
    assert (pause.frameGeometry().center() - area.center()).manhattanLength() <= 2
    paused_time = state("elapsed")

    click(pause, ".control-guide summary")
    assert_pause_motion(growing=True)
    assert js(pause, """(() => {
        const screen = document.querySelector('#pauseScreen');
        const button = document.querySelector('#pauseRestartButton');
        return screen.querySelector('details').open && getComputedStyle(screen).scrollbarWidth === 'none' &&
            button.getBoundingClientRect().bottom <= innerHeight;
    })()""")
    save("pause-controls", pause)
    click(pause, ".control-guide summary")
    assert_pause_motion(growing=False)
    QTest.qWait(1150)
    assert state("elapsed") == paused_time
    save("pause", pause)
    click(pause, "[data-sound-toggle]")
    wait_for(lambda: js(pause, "!!document.querySelector('[data-sound-toggle] svg.lucide-volume-x')"),
             "Pause sound control did not update")
    click(pause, "#resumeButton")
    wait_for(lambda: window.pause_closing, "Pause window skipped its closing animation")
    assert not window.isVisible() and not deck.isVisible()
    assert state("elapsed") == paused_time
    assert_pause_motion(growing=False)
    wait_for(lambda: window.isVisible() and deck.isVisible() and not pause.isVisible(), "Controls did not restore")
    assert first.isVisible() and first.frameGeometry() == notice_rect
    assert state("elapsed") - paused_time < 0.8

    window.showMinimized()
    wait_for(lambda: not top.isVisible() and not deck.isVisible() and not first.isVisible(),
             "Minimizing the main window left auxiliary windows open")
    minimized_time = state("elapsed")
    QTest.qWait(1150)
    assert state("elapsed") == minimized_time and state("gameState") == "playing"
    window.showNormal()
    wait_for(lambda: top.isVisible() and deck.isVisible(), "Restoring the main window did not restore the bars")
    assert not pause.isVisible() and first.isVisible() and first.frameGeometry() == notice_rect
    wait_for(lambda: window.frameGeometry() == window.frame_target
             and window.resize_animation.state() == window.resize_animation.State.Stopped,
             "The restored battlefield did not settle")

    def battlefield_colors():
        image = view.grab().toImage()
        if image.isNull():
            return None
        colors = {image.pixel(x * image.width() // 9, y * image.height() // 7)
                  for x in range(1, 9) for y in range(1, 7)}
        return colors if len(colors) > 8 else None

    colors = wait_for(battlefield_colors, "The restored battlefield did not paint", timeout=3000)
    assert not window.software_fallback
    save("battlefield", window)

    window.notices.clear()
    window.notices.post("feed", "\u91d1\u87fe\u89c9\u9192\uff1a\u4e00\u6b21\u94f2\u9664"
                        "\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u4e0e\u654c\u65b9\u6838\u5fc3")
    stationary = next(iter(window.notices.visible))
    assert stationary.heightForWidth(stationary.width()) <= stationary.height(), "Long notice was clipped"
    notice_rect = stationary.frameGeometry()
    full_size = window.frameSize()
    center = window.frameGeometry().center()
    js(view, 'window.__coreBattle.attackCore("fur", 50, "gang")')
    assert window.last_received_strength == 0 and window.frameSize() == full_size, (
        window.last_received_strength, window.frameSize(), full_size)
    top_rect, deck_rect = top.frameGeometry(), deck.frameGeometry()

    motion = []

    def record_shake(_):
        if window.shake_anchor is not None and window.pos() != window.shake_anchor:
            motion.append("shake")

    def record_resize(current, _):
        if current == window.resize_animation.State.Running:
            motion.append("resize")

    window.shake_animation.valueChanged.connect(record_shake)
    window.resize_animation.stateChanged.connect(record_resize)
    js(view, 'window.__coreBattle.attackCore("gang", 900, "fur")')
    wait_for(lambda: "shake" in motion, "Battlefield did not shake after core damage")
    wait_for(lambda: "resize" in motion, "Health resize should animate after the shake")
    assert motion.index("shake") < motion.index("resize"), motion
    assert window.resize_animation.easingCurve().type() == QEasingCurve.Type.OutCubic
    wait_for(lambda: window.resize_animation.state() == window.resize_animation.State.Stopped, "Resize did not settle")
    assert window.last_received_strength == 130
    assert (window.frameGeometry().center() - center).manhattanLength() <= 2
    assert window.frameSize().width() < full_size.width() and window.frameSize().height() < full_size.height()
    assert top.frameGeometry().y() > top_rect.y() and deck.frameGeometry().y() < deck_rect.y()
    assert stationary.frameGeometry() == notice_rect

    QTest.keyClick(host, Qt.Key.Key_Escape)
    wait_for(lambda: pause.isVisible() and window.pause_animation.state() == window.pause_animation.State.Stopped,
             "Pause from the battlefield failed")
    click(pause, "#pauseRestartButton")
    wait_for(lambda: window.phase == "start" and menu.isVisible() and menu.frameSize() == menu_size,
             "Restart did not restore the menu")
    assert view.window() is menu and view.settings().testAttribute(scrollbars)
    assert not window.isVisible() and not top.isVisible() and not deck.isVisible() and not window.notices.visible

    click(view, "#deployButton")
    wait_for(lambda: window.phase == "playing", "Could not deploy again")
    js(view, 'window.__coreBattle.demolishCore("gang")')
    wait_for(lambda: window.phase == "demolished" and window.isFullScreen(), "The red result was not fullscreen")
    assert window.geometry().size() == window.screen().geometry().size()
    assert not any(panel.isVisible() for panel in window.panels)
    wait_for(lambda: js(view, """(() => {
        const end = document.querySelector('#endScreen');
        const bounds = end.getBoundingClientRect();
        const caption = end.querySelector('.fullscreen-caption').getBoundingClientRect();
        return end.classList.contains('is-core-demolished') && caption.height > 0 &&
            Math.abs(bounds.width - innerWidth) <= 1 && Math.abs(bounds.height - innerHeight) <= 1 &&
            getComputedStyle(end).scrollbarWidth === 'none' &&
            caption.bottom <= end.querySelector('.end-content').getBoundingClientRect().top;
    })()"""), "The red result did not fill the WebEngine viewport")

    def red_frame():
        frame = view.grab().toImage()
        if frame.isNull():
            return False
        colors = [frame.pixelColor(frame.width() * x // 9, frame.height() * y // 7)
                  for x in range(1, 9) for y in range(1, 7)]
        reds = [color.rgb() for color in colors if color.red() > 2 * color.green() + 50]
        return len(reds) >= 42 and len(set(reds)) > 6

    wait_for(red_frame, "The desktop fullscreen result did not paint")
    save("red-result", window)
    click(view, "#playAgainButton")
    wait_for(lambda: not window.isFullScreen() and menu.isVisible(), "Red screen did not return to start")
    assert not window.isVisible() and view.window() is menu
    assert menu.close() and window.closing and not menu.isVisible()
    print(f"Start window, scrollbars, eased pause, camera and fullscreen passed ({GPU_MODE}); "
          f"{len(colors)} sampled colors.")


if __name__ == "__main__":
    QApplication.setAttribute(Qt.ApplicationAttribute.AA_ShareOpenGLContexts, True)
    app = QApplication([sys.argv[0]])
    server = AssetServer(APP_ROOT)
    server.start()
    window = BattleWindow(server, debug=True)
    window.show_start()
    try:
        test(window, server)
    finally:
        window.close()
        app.processEvents()
        server.stop()
