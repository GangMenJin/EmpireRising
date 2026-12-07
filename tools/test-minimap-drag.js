const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const errors = [];
  const results = [];
  for (const viewport of [
    { name: "desktop", width: 1440, height: 900, touch: false },
    { name: "mobile", width: 390, height: 844, touch: true }
  ]) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      hasTouch: viewport.touch,
      isMobile: viewport.touch
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(`${viewport.name}: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`${viewport.name}: ${message.text()}`);
    });
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.__coreBattle));
    await page.locator('.faction-card[data-faction="gang"]').click();
    await page.locator("#deployButton").click();
    await page.waitForTimeout(500);
    const result = await page.evaluate(async () => {
      const map = document.querySelector("#miniMap");
      const rect = map.getBoundingClientRect();
      const point = (x, y) => ({ clientX: rect.left + rect.width * x, clientY: rect.top + rect.height * y });
      const emit = (type, pointerId, x, y) => map.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId, pointerType: "touch", isPrimary: true,
        button: 0, ...point(x, y)
      }));
      const before = window.__coreBattle.state().camera;
      emit("pointerdown", 81, 0.08, 0.08);
      let maxX = 0;
      let maxY = 0;
      for (let step = 1; step <= 12; step += 1) {
        const amount = step / 12;
        emit("pointermove", 81, 0.08 + amount * 0.84, 0.08 + amount * 0.84);
        const camera = window.__coreBattle.state().camera;
        maxX = Math.max(maxX, camera.x);
        maxY = Math.max(maxY, camera.y);
      }
      emit("pointerup", 81, 0.92, 0.92);
      const far = window.__coreBattle.state().camera;
      emit("pointerdown", 82, 0.92, 0.92);
      emit("pointermove", 82, 0.12, 0.12);
      emit("pointerup", 82, 0.12, 0.12);
      const near = window.__coreBattle.state().camera;
      return { before, maxX, maxY, far, near, map: { width: rect.width, height: rect.height } };
    });
    const passed = result.maxX > result.before.x && result.maxY > result.before.y &&
      result.far.x > result.before.x && result.far.y > result.before.y &&
      result.near.x < result.far.x && result.near.y < result.far.y;
    results.push({ viewport: viewport.name, passed, ...result });
    if (!passed) errors.push(`${viewport.name}: minimap drag did not cover the map`);
    await page.screenshot({ path: `verify-minimap-${viewport.name}.png`, fullPage: true });
    await context.close();
  }
  console.log(JSON.stringify({ results, errors }, null, 2));
  await browser.close();
  if (errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
