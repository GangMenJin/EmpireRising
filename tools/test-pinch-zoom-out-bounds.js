const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(120);
  await page.evaluate(() => window.__coreBattle.setCameraZoomAt(0.55, 100, 100));
  await page.waitForTimeout(120);
  const result = await page.evaluate(() => {
    const view = window.__coreBattle.getCameraView();
    const world = window.__coreBattle.buildingRules().world;
    const anchor = window.__coreBattle.screenToWorld(100, 100);
    return {
      view,
      world,
      anchor,
      withinBounds: view.x >= -0.001 && view.y >= -0.001
        && view.x + view.width <= world.width + 0.001 && view.y + view.height <= world.height + 0.001
    };
  });
  const passed = Math.abs(result.view.zoom - 0.55) < 0.001 && result.withinBounds && errors.length === 0;
  console.log(JSON.stringify({ passed, result, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
