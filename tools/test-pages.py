"""Check the static GitHub Pages site and its download at a project subpath."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def test(browser, root_url):
    for name, width, height in (("desktop", 1440, 900), ("mobile", 390, 844), ("narrow", 320, 620)):
        page = browser.new_page(viewport={"width": width, "height": height})
        problems = []
        page.on("pageerror", lambda error: problems.append(str(error)))
        page.on("response", lambda response: problems.append(response.url) if response.status >= 400 else None)
        page.goto(root_url)
        assert page.locator(".intro-image").evaluate("img => img.complete && img.naturalWidth === 1200")
        assert page.locator(".action.primary svg").count() == 1
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert page.locator("#controls").bounding_box()["y"] < height
        if output := os.environ.get("CORE_BATTLE_TEST_ARTIFACTS"):
            page.screenshot(path=Path(output) / f"pages-{name}.png", full_page=True)

        if name == "desktop":
            with page.expect_download() as download:
                page.locator(".intro a[download]").click()
            with ZipFile(download.value.path()) as source:
                assert source.testzip() is None
                for filename in ("desktop/run_desktop.bat", "docs/play/index.html", "LICENSE"):
                    assert f"empire-rising/{filename}" in source.namelist()

        page.locator(".action.primary").click()
        assert page.url.endswith("/docs/play/index.html")
        if name != "desktop":
            assert page.locator(".faction-card").first.evaluate("""card => {
                const icon = card.querySelector(".faction-emblem").getBoundingClientRect();
                const check = card.querySelector(".selection-mark").getBoundingClientRect();
                return icon.right < check.left;
            }""")
        page.locator("#deployButton").click()
        expect(page.locator("#startScreen")).to_be_hidden()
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
        assert not problems, problems
        page.close()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                test(browser, f"http://127.0.0.1:{server.server_port}/docs/")
                browser.close()
        finally:
            server.shutdown()
    print("Pages guide, Windows ZIP, and browser layout passed at desktop and mobile sizes.")
