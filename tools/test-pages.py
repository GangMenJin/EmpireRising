"""Check the static GitHub Pages site and its download at a project subpath."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def send_head(self):
        # GitHub Pages serves extensionless links to existing .html files directly.
        request = urlsplit(self.path)
        target = Path(self.translate_path(self.path))
        if not request.path.endswith("/") and not target.suffix and not target.exists():
            if target.with_suffix(".html").is_file():
                self.path = request._replace(path=request.path + ".html").geturl()
        return super().send_head()


def test(browser, root_url):
    for name, width, height, faction in (
        ("desktop", 1440, 900, "gang"),
        ("mobile", 390, 844, "fur"),
        ("narrow", 320, 620, "thanos"),
    ):
        has_touch = name != "desktop"
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=has_touch)
        problems = []
        page.on("pageerror", lambda error: problems.append(str(error)))
        page.on("response", lambda response: problems.append(response.url) if response.status >= 400 else None)
        page.goto(root_url)
        assert page.url == f"{root_url}/"
        assert page.locator(".intro-image").evaluate("img => img.complete && img.naturalWidth === 1200")
        assert page.locator(".action.primary svg").count() == 1
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert page.locator("#controls").bounding_box()["y"] < height
        if output := os.environ.get("CORE_BATTLE_TEST_ARTIFACTS"):
            page.screenshot(path=Path(output) / f"pages-{name}.png", full_page=True)

        windows = page.locator('[data-scroll-target="windows"]')
        windows.hover()
        expect(windows).to_have_css("color", "rgb(232, 194, 116)")
        if has_touch:
            windows.tap()
            expect(windows).to_have_css("color", "rgb(197, 203, 189)")
            expect(page.locator("html[data-mouse-hover]")).to_have_count(0)
        else:
            windows.click()
        expect(page.locator("#windows")).to_be_focused()
        expect(page.locator("#windows-title")).to_be_in_viewport()
        expect(page).to_have_url(f"{root_url}/")
        page.locator('[data-scroll-target="controls"]').press("Enter")
        expect(page.locator("#controls")).to_be_focused()
        expect(page.locator("#controls-title")).to_be_in_viewport()
        expect(page).to_have_url(f"{root_url}/")
        page.locator(".wordmark").press("Enter")
        expect(page.locator("#top")).to_be_focused()
        page.wait_for_function("window.scrollY === 0")
        expect(page).to_have_url(f"{root_url}/")

        if name == "desktop":
            with page.expect_download() as download:
                page.locator(".intro a[download]").click()
            with ZipFile(download.value.path()) as source:
                assert source.testzip() is None
                assert "empire-rising/desktop/run_desktop.bat" in source.namelist()
                for filename in (
                    "LICENSE", "README.md", "THIRD_PARTY_NOTICES.md",
                    "docs/game.html", "docs/play/game.js", "docs/play/lucide.LICENSE", "docs/play/mouse-hover.js",
                ):
                    bundled = source.read(f"empire-rising/{filename}")
                    assert bundled == (ROOT / filename).read_bytes().replace(b"\r\n", b"\n"), filename

        play = page.locator("#play-link")
        expect(play).to_have_attribute("href", "game")
        with page.expect_response(f"{root_url}/game") as navigation:
            play.click()
        assert navigation.value.status == 200 and navigation.value.request.redirected_from is None
        assert page.url == f"{root_url}/game"
        expect(page.locator("#startScreen")).to_have_css("overflow-y", "auto")
        expect(page.locator("#startScreen")).to_have_css("scrollbar-width", "auto")
        if name != "desktop":
            assert page.locator(".faction-card").first.evaluate("""card => {
                const icon = card.querySelector(".faction-emblem").getBoundingClientRect();
                const check = card.querySelector(".selection-mark").getBoundingClientRect();
                return icon.right < check.left;
            }""")
        page.locator(f'.faction-card[data-faction="{faction}"]').click()
        page.locator("#deployButton").click()
        expect(page.locator("#startScreen")).to_be_hidden()
        expect(page.locator(".unit-card .unit-glyph svg")).to_have_count(4)
        assert page.evaluate("""() => {
            const rect = selector => document.querySelector(selector).getBoundingClientRect();
            const stage = rect(".battle-stage"), deck = rect(".command-deck");
            const army = rect(".army-panel"), skill = rect(".skill-panel");
            const button = rect("#pauseButton"), glyph = rect("#pauseButton svg");
            return stage.bottom <= deck.top && deck.bottom <= innerHeight + 1 &&
                (army.right <= skill.left || army.bottom <= skill.top) &&
                Math.abs(button.x + button.width / 2 - glyph.x - glyph.width / 2) < 1 &&
                Math.abs(button.y + button.height / 2 - glyph.y - glyph.height / 2) < 1;
        }""")
        # Locked builds still respond to pointer clicks with an explanation.
        page.locator('[data-build="tower"]').click(force=True)
        toast = page.locator("#toast.show")
        expect(toast).to_be_visible()
        for notice in (toast, page.locator("#battleCallout")):
            assert notice.evaluate("""element => {
                const { width, height, left, right } = element.getBoundingClientRect();
                return parseFloat(getComputedStyle(element).borderTopLeftRadius) >= height / 2 &&
                    width > 2 * height && left >= 0 && right <= innerWidth;
            }"""), "Battle notice did not render as a capsule"
        page.locator("#pauseButton").click()
        pause = page.locator("#pauseScreen")
        expect(pause).to_be_visible()
        expect(pause).to_have_css("scrollbar-width", "none")
        page.locator("#pauseScreen .control-guide summary").click()
        assert pause.evaluate("""screen => screen.clientWidth === innerWidth &&
            screen.querySelector('#pauseRestartButton').getBoundingClientRect().bottom <= innerHeight""")
        page.locator("#resumeButton").click()
        expect(pause).to_be_hidden()
        assert not problems, problems
        page.close()


def test_local_files(browser):
    page = browser.new_page()
    index_url = (ROOT / "docs" / "index.html").as_uri()
    page.goto(f"{index_url}?entry=local#windows")
    expect(page).to_have_url(f"{index_url}?entry=local")
    expect(page.locator("#windows")).to_be_focused()
    expect(page.locator("#windows-title")).to_be_in_viewport()
    page.locator("#play-link").click()
    assert page.url.endswith("/docs/game.html")
    expect(page.locator("#deployButton svg")).to_be_visible()
    page.close()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                test(browser, f"http://127.0.0.1:{server.server_port}/docs")
                test_local_files(browser)
                browser.close()
        finally:
            server.shutdown()
    print("Extensionless Pages route, local HTML, Windows ZIP and responsive game passed.")
