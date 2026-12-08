"""Browser regression checks for desktop mouse and mobile touch controls."""

import math
import os
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "desktop"))

from desktop_app import APP_ROOT, AssetServer


def save(page, name):
    if output := os.environ.get("CORE_BATTLE_TEST_ARTIFACTS"):
        folder = Path(output)
        folder.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=folder / f"browser-{name}.png")


def deploy(page, url, touch=False):
    page.goto(url, wait_until="domcontentloaded")
    save(page, "mobile-start" if touch else "desktop-start")
    button = page.locator("#deployButton")
    if touch:
        button.tap()
    else:
        button.click()
    expect(page.locator("#startScreen")).to_be_hidden()
    return page.locator("#gameCanvas")


def assert_canvas(page, budget):
    assert page.locator("#gameCanvas").evaluate("""(canvas, budget) => {
        if (canvas.width * canvas.height > budget) return false;
        const ctx = canvas.getContext("2d");
        const colors = new Set();
        for (let row = 1; row < 8; row++) {
            for (let column = 1; column < 8; column++) {
                colors.add([...ctx.getImageData(canvas.width * column / 8, canvas.height * row / 8, 1, 1).data].join(","));
            }
        }
        return colors.size > 8;
    }""", budget), "Canvas was blank or exceeded its resolution budget"


def home_core_position(page):
    return page.evaluate("""() => {
        const game = window.__coreBattle;
        const core = game.state().cores.find(({ faction }) => faction === "gang");
        return game.worldToScreen(core.x, core.y);
    }""")


def test_mouse(page, url):
    canvas = deploy(page, url)
    population = page.evaluate("window.__coreBattle.state().population")
    page.locator(".unit-card").first.click()
    assert page.evaluate("window.__coreBattle.state().population") > population
    page.evaluate("window.__coreBattle.centerCamera(0.5, 0.5)")
    bounds = canvas.bounding_box()
    x, y = bounds["x"] + bounds["width"] * 0.52, bounds["y"] + bounds["height"] * 0.46
    before = page.evaluate("window.__coreBattle.getCameraView()")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 110, y - 50, steps=6)
    page.mouse.up()
    after = page.evaluate("window.__coreBattle.getCameraView()")
    assert abs(after["x"] - before["x"] - 110) < 2 and abs(after["y"] - before["y"] - 50) < 2
    page.evaluate("window.__coreBattle.centerCamera(0.16, 0.52)")
    box = canvas.bounding_box()
    home = home_core_position(page)
    x, y = box["x"] + home["x"], box["y"] + home["y"]
    page.mouse.move(x, y)
    hover = page.locator("#battleHover")
    expect(hover).to_be_visible()
    expect(hover).to_have_attribute("data-kind", "core")
    expect(hover).to_contain_text("1600/1600")

    anchor = page.evaluate("([x, y]) => window.__coreBattle.screenToWorld(x, y)", [home["x"], home["y"]])
    page.mouse.wheel(0, -160)
    page.wait_for_function("window.__coreBattle.getCameraView().zoom > 1.1")
    zoom = page.evaluate("window.__coreBattle.getCameraView().zoom")
    after = page.evaluate("([x, y]) => window.__coreBattle.screenToWorld(x, y)", [home["x"], home["y"]])
    assert math.dist(anchor.values(), after.values()) < 2, "Wheel zoom lost the point under the cursor"
    expect(hover).to_have_attribute("data-kind", "core")
    save(page, "desktop-hover")

    # A middle-button drag moves the camera without issuing a rally order.
    before = page.evaluate("window.__coreBattle.getCameraView()")
    page.mouse.down(button="middle")
    page.mouse.move(x - 120, y - 60, steps=7)
    page.mouse.up(button="middle")
    after = page.evaluate("window.__coreBattle.getCameraView()")
    assert abs(after["x"] - before["x"] - 120 / zoom) < 2
    assert abs(after["y"] - before["y"] - 60 / zoom) < 2
    expect(page.locator("#orderReadout")).not_to_have_class("order-readout has-order")

    house = page.locator('[data-build="house"]')
    house.click()
    expect(hover).to_be_hidden()
    point = page.evaluate("""() => {
        const game = window.__coreBattle;
        const core = game.state().cores.find(({ faction }) => faction === "gang");
        for (const offset of [135, 165, 195]) {
            if (game.canPlaceBuilding("house", core.x + offset, core.y + 75).ok) {
                return game.worldToScreen(core.x + offset, core.y + 75);
            }
        }
        throw new Error("No suitable test building plot");
    }""")
    page.mouse.move(box["x"] + point["x"], box["y"] + point["y"])
    expect(canvas).to_have_css("cursor", "crosshair")
    page.mouse.click(box["x"] + point["x"], box["y"] + point["y"])
    assert page.evaluate("window.__coreBattle.state().houseCount === 1")
    page.mouse.click(box["x"] + point["x"], box["y"] + point["y"], button="right")
    expect(house).not_to_have_class("build-card is-active")
    expect(page.locator("#placementHint")).to_be_hidden()
    assert_canvas(page, 2_600_000)


def test_touch(context, page, url):
    canvas = deploy(page, url, touch=True)
    card = page.locator(".unit-card").first
    card.hover()
    expect(card).to_have_css("background-color", "rgb(48, 56, 44)")
    card.tap()
    expect(card).to_have_css("background-color", "rgb(39, 46, 37)")
    expect(page.locator("html[data-mouse-hover]")).to_have_count(0)

    page.evaluate("window.__coreBattle.centerCamera(0.16, 0.52)")
    box = canvas.bounding_box()
    home = home_core_position(page)
    core_x, core_y = box["x"] + home["x"], box["y"] + home["y"]
    page.mouse.move(core_x, core_y)
    hover = page.locator("#battleHover")
    expect(hover).to_have_attribute("data-kind", "core")
    expect(hover).to_be_visible()
    page.touchscreen.tap(core_x, core_y)
    expect(hover).to_be_hidden()

    y = box["y"] + box["height"] * 0.47
    x = box["x"] + box["width"] * 0.52
    page.touchscreen.tap(x, y)
    expect(page.locator("#orderReadout")).to_have_class("order-readout has-order")
    expect(page.locator("#battleHover")).to_be_hidden()
    cdp = context.new_cdp_session(page)

    def touch(kind, points):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
            {"x": x, "y": y, "id": index} for index, (x, y) in enumerate(points)
        ]})

    zoom = page.evaluate("window.__coreBattle.getCameraView().zoom")
    touch("touchStart", [(x - 40, y), (x + 40, y)])
    for step in range(1, 5):
        half = 40 + step * 15
        touch("touchMove", [(x - half, y), (x + half, y)])
    touch("touchEnd", [])
    page.wait_for_function("zoom => window.__coreBattle.getCameraView().zoom > zoom * 1.4", arg=zoom)
    expect(page.locator("#battleHover")).to_be_hidden()
    assert_canvas(page, 2_600_000)
    save(page, "mobile-battle")


def test_red_result(page, url, *, fallback=False):
    canvas = deploy(page, url)
    if fallback:
        page.evaluate("() => { Element.prototype.requestFullscreen = () => Promise.reject(new TypeError()); }")
    page.locator("#demolishButton").click()
    bounds = canvas.bounding_box()
    target = home_core_position(page)
    page.mouse.click(bounds["x"] + target["x"], bounds["y"] + target["y"])
    screen = page.locator("#endScreen")
    expect(screen).to_have_class("modal-screen end-screen is-core-demolished is-open")
    expect(screen).to_have_css("scrollbar-width", "none")
    if not fallback:
        page.wait_for_function("document.fullscreenElement?.id === 'endScreen'")
    assert screen.evaluate("""element => {
      const { x, y, width, height } = element.getBoundingClientRect();
      const copy = element.querySelector(".result-copy").getBoundingClientRect();
      const button = element.querySelector("#playAgainButton").getBoundingClientRect();
      return x === 0 && y === 0 && width === innerWidth && height === innerHeight &&
             copy.bottom < button.top && button.bottom <= innerHeight;
    }""")
    save(page, "red-result-fallback" if fallback else "red-result")
    page.locator("#playAgainButton").click()
    expect(page.locator("#startScreen")).to_be_visible()
    page.wait_for_function("document.fullscreenElement === null")


if __name__ == "__main__":
    server = AssetServer(APP_ROOT)
    server.start()
    url = f"http://127.0.0.1:{server.port}/game?debug=1"
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            errors = []
            desktop = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
            desktop.on("pageerror", lambda error: errors.append(str(error)))
            test_mouse(desktop, url)
            test_red_result(desktop, url)
            desktop.close()
            context = browser.new_context(viewport={"width": 390, "height": 844},
                                          device_scale_factor=3, has_touch=True, is_mobile=True)
            mobile = context.new_page()
            mobile.on("pageerror", lambda error: errors.append(str(error)))
            test_touch(context, mobile, url)
            test_red_result(mobile, url, fallback=True)
            browser.close()
            assert not errors, errors
        print("Mouse hover, zoom, post-deploy panning, touch gestures and fullscreen/fallback passed.")
    finally:
        server.stop()
