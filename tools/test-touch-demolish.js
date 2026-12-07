const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__coreBattle.setLevel(2);
    window.__coreBattle.grantResources(1000);
  });
  const placement = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const world = window.__coreBattle.buildingRules().world;
    const core = state.cores.find((entry) => entry.faction === "gang");
    const x = core.x + 105;
    const y = core.y - 115;
    window.__coreBattle.centerCamera(x / world.width, y / world.height);
    const wall = window.__coreBattle.placeWallPoints([
      { x: x - 75, y },
      { x: x, y },
      { x, y: y - 70 }
    ]).building;
    return { id: wall.id, segments: wall.wallSegments };
  });
  await page.waitForTimeout(100);
  await page.locator("#demolishButton").tap();
  await page.waitForTimeout(80);
  const box = await page.locator("#gameCanvas").boundingBox();
  const segment = placement.segments[1];
  const camera = await page.evaluate(() => window.__coreBattle.state().camera);
  const target = {
    x: box.x + (segment.x1 + segment.x2) / 2 - camera.x,
    y: box.y + (segment.y1 + segment.y2) / 2 - camera.y
  };
  const client = await context.newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: target.x, y: target.y }]
  });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(250);
  const result = await page.evaluate((id) => {
    const state = window.__coreBattle.state();
    const wall = state.buildings.find((entry) => entry.id === id);
    return {
      active: wall?.active,
      activeCount: wall?.wallSegments.filter((entry) => entry.active).length,
      totalCount: wall?.wallSegments.length,
      toast: document.querySelector("#toast").textContent,
      demolishMode: document.querySelector("#demolishButton").classList.contains("is-active")
    };
  }, placement.id);
  const passed = result.active && result.activeCount === result.totalCount - 1
    && /\d+/.test(result.toast) && errors.length === 0;
  console.log(JSON.stringify({ passed, before: placement.segments.length, result, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
