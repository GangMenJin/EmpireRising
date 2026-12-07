const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

function signature(values) {
  let hash = 2166136261;
  for (let index = 0; index < values.length; index += 97) {
    hash ^= values[index];
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const errors = [];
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
    await page.goto(url, { waitUntil: "networkidle" });
    await page.locator('.faction-card[data-faction="gang"]').click();
    await page.locator("#deployButton").click();
    await page.waitForTimeout(1600);
    const samples = await page.evaluate(async () => {
      const canvas = document.querySelector("#gameCanvas");
      const context = canvas.getContext("2d");
      const rect = canvas.getBoundingClientRect();
      const sample = () => {
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let hash = 2166136261;
        for (let index = 0; index < pixels.length; index += 97) {
          hash ^= pixels[index];
          hash = Math.imul(hash, 16777619);
        }
        const state = window.__coreBattle.state();
        const units = state.units.filter((unit) => !unit.dead).map((unit) => [unit.faction, unit.x, unit.y]);
        return { hash: hash >>> 0, camera: state.camera, units, timer: document.querySelector("#timerValue").textContent };
      };
      const startX = rect.left + rect.width * 0.7;
      const startY = rect.top + rect.height * 0.5;
      canvas.dispatchEvent(new PointerEvent("pointerdown", {
        bubbles: true, cancelable: true, pointerId: 71, pointerType: "touch", isPrimary: true,
        clientX: startX, clientY: startY, button: 0
      }));
      const result = [sample()];
      for (let step = 1; step <= 12; step += 1) {
        canvas.dispatchEvent(new PointerEvent("pointermove", {
          bubbles: true, cancelable: true, pointerId: 71, pointerType: "touch", isPrimary: true,
          clientX: startX - step * 15, clientY: startY - step * 4, button: 0
        }));
        await new Promise((resolve) => requestAnimationFrame(resolve));
        result.push(sample());
      }
      canvas.dispatchEvent(new PointerEvent("pointerup", {
        bubbles: true, cancelable: true, pointerId: 71, pointerType: "touch", isPrimary: true,
        clientX: startX - 180, clientY: startY - 48, button: 0
      }));
      for (let step = 0; step < 4; step += 1) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        result.push(sample());
      }
      return result;
    });
    const cameraFrames = new Set(samples.slice(0, 13).map((sample) => `${sample.camera.x}:${sample.camera.y}`)).size;
    const pixelFrames = new Set(samples.slice(0, 13).map((sample) => sample.hash)).size;
    const finalMotion = JSON.stringify(samples[12].units) !== JSON.stringify(samples[16].units);
    const viewportBeforeResize = await page.evaluate(() => window.__coreBattle.state().camera);
    await page.setViewportSize(viewport.name === "mobile" ? { width: 390, height: 760 } : { width: 1280, height: 820 });
    await page.waitForTimeout(240);
    const viewportAfterResize = await page.evaluate(() => window.__coreBattle.state().camera);
    const movedAfterResize = await page.evaluate(async () => {
      const canvas = document.querySelector("#gameCanvas");
      const rect = canvas.getBoundingClientRect();
      const before = window.__coreBattle.state().camera;
      canvas.dispatchEvent(new PointerEvent("pointerdown", {
        bubbles: true, cancelable: true, pointerId: 72, pointerType: "touch", isPrimary: true,
        clientX: rect.left + rect.width * 0.55, clientY: rect.top + rect.height * 0.5, button: 0
      }));
      canvas.dispatchEvent(new PointerEvent("pointermove", {
        bubbles: true, cancelable: true, pointerId: 72, pointerType: "touch", isPrimary: true,
        clientX: rect.left + rect.width * 0.35, clientY: rect.top + rect.height * 0.42, button: 0
      }));
      canvas.dispatchEvent(new PointerEvent("pointerup", {
        bubbles: true, cancelable: true, pointerId: 72, pointerType: "touch", isPrimary: true,
        clientX: rect.left + rect.width * 0.35, clientY: rect.top + rect.height * 0.42, button: 0
      }));
      const after = window.__coreBattle.state().camera;
      return before.x !== after.x || before.y !== after.y;
    });
    console.log(JSON.stringify({ viewport: viewport.name, cameraFrames, pixelFrames, finalMotion, movedAfterResize, resizeCamera: { before: viewportBeforeResize, after: viewportAfterResize }, timers: [samples[12].timer, samples[16].timer] }, null, 2));
    if (cameraFrames < 8 || pixelFrames < 8 || !finalMotion || !movedAfterResize) {
      errors.push(`${viewport.name}: camera or battle animation stalled`);
    }
    await context.close();
  }
  console.log(JSON.stringify({ errors }, null, 2));
  await browser.close();
  if (errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
