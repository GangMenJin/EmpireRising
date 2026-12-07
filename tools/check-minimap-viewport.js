const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(500);
  const report = await page.evaluate(async () => {
    const map = document.querySelector("#miniMap");
    const box = document.querySelector("#minimapViewport");
    const mapRect = map.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    const state = window.__coreBattle.state();
    const world = window.__coreBattle.buildingRules().world;
    return {
      camera: state.camera,
      map: { left: mapRect.left, top: mapRect.top, width: mapRect.width, height: mapRect.height },
      viewportBox: { left: boxRect.left, top: boxRect.top, width: boxRect.width, height: boxRect.height },
      expected: { left: mapRect.left + state.camera.x / world.width * mapRect.width, top: mapRect.top + state.camera.y / world.height * mapRect.height, width: boxRect.width, height: boxRect.height }
    };
  });
  const dx = Math.abs(report.viewportBox.left - report.expected.left);
  const dy = Math.abs(report.viewportBox.top - report.expected.top);
  const passed = dx < 2 && dy < 2;
  console.log(JSON.stringify({ passed, dx, dy, ...report, errors }, null, 2));
  await browser.close();
  if (!passed || errors.length) process.exit(1);
})().catch((error) => { console.error(error); process.exit(1); });
