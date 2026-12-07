const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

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

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(180);

  const canvasBox = await page.locator("#gameCanvas").boundingBox();
  const centerX = canvasBox.x + canvasBox.width / 2;
  const centerY = canvasBox.y + canvasBox.height / 2;
  const before = await page.evaluate(({ cx, cy }) => {
    const rect = document.querySelector("#gameCanvas").getBoundingClientRect();
    const local = { x: cx - rect.left, y: cy - rect.top };
    return {
      view: window.__coreBattle.getCameraView(),
      anchor: window.__coreBattle.screenToWorld(local.x, local.y),
      minimap: document.querySelector("#minimapViewport").getBoundingClientRect()
    };
  }, { cx: centerX, cy: centerY });

  const client = await context.newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: centerX - 45, y: centerY },
      { x: centerX + 45, y: centerY }
    ]
  });
  await page.waitForTimeout(60);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [
      { x: centerX - 125, y: centerY },
      { x: centerX + 125, y: centerY }
    ]
  });
  await page.waitForTimeout(120);
  const during = await page.evaluate(({ cx, cy }) => {
    const rect = document.querySelector("#gameCanvas").getBoundingClientRect();
    return {
      view: window.__coreBattle.getCameraView(),
      anchor: window.__coreBattle.screenToWorld(cx - rect.left, cy - rect.top),
      minimap: document.querySelector("#minimapViewport").getBoundingClientRect()
    };
  }, { cx: centerX, cy: centerY });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(120);

  const after = await page.evaluate(() => ({
    view: window.__coreBattle.getCameraView(),
    minimap: document.querySelector("#minimapViewport").getBoundingClientRect(),
    state: window.__coreBattle.state(),
    coreScreen: (() => {
      const state = window.__coreBattle.state();
      const core = state.cores.find((entry) => entry.faction === "gang");
      const local = window.__coreBattle.worldToScreen(core.x, core.y);
      const rect = document.querySelector("#gameCanvas").getBoundingClientRect();
      return { x: rect.left + local.x, y: rect.top + local.y };
    })()
  }));
  await page.locator("#demolishButton").tap();
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: after.coreScreen.x, y: after.coreScreen.y }]
  });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(100);
  const coordinateTap = await page.evaluate(() => window.__coreBattle.state().coreDemolition);
  const anchorDrift = Math.hypot(during.anchor.x - before.anchor.x, during.anchor.y - before.anchor.y);
  const zoomedIn = during.view.zoom > before.view.zoom * 1.8;
  const viewportShrank = during.view.width < before.view.width * 0.6 && during.view.height < before.view.height * 0.6;
  const minimapShrank = during.minimap.width < before.minimap.width * 0.7;
  const stableAfterRelease = Math.abs(after.view.zoom - during.view.zoom) < 0.001;
  const clickAccurate = coordinateTap?.faction === "gang" && coordinateTap?.count === 1;
  const passed = zoomedIn && viewportShrank && minimapShrank && stableAfterRelease && anchorDrift < 2 && clickAccurate && errors.length === 0;
  console.log(JSON.stringify({ passed, zoomedIn, viewportShrank, minimapShrank, stableAfterRelease, anchorDrift, clickAccurate, coordinateTap, before, during, after: { view: after.view, minimap: after.minimap }, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
