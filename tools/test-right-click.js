const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1100, height: 760 }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(250);

  const result = await page.evaluate(() => {
    const canvas = document.querySelector("#gameCanvas");
    const stage = document.querySelector("#battleStage");
    const rect = canvas.getBoundingClientRect();
    let menuPrevented = false;
    const menu = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 });
    canvas.dispatchEvent(menu);
    menuPrevented = menu.defaultPrevented;
    const before = window.__coreBattle.state();
    canvas.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true, cancelable: true, pointerId: 91, pointerType: "mouse",
      button: 2, buttons: 2, clientX: rect.left + 430, clientY: rect.top + 250
    }));
    canvas.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true, cancelable: true, pointerId: 91, pointerType: "mouse",
      button: 2, buttons: 2, clientX: rect.left + 600, clientY: rect.top + 360
    }));
    canvas.dispatchEvent(new PointerEvent("pointerup", {
      bubbles: true, cancelable: true, pointerId: 91, pointerType: "mouse",
      button: 2, buttons: 0, clientX: rect.left + 600, clientY: rect.top + 360
    }));
    const afterRight = window.__coreBattle.state();
    canvas.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true, cancelable: true, pointerId: 92, pointerType: "mouse",
      button: 0, buttons: 1, clientX: rect.left + 700, clientY: rect.top + 300
    }));
    canvas.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true, cancelable: true, pointerId: 92, pointerType: "mouse",
      button: 0, buttons: 1, clientX: rect.left + 620, clientY: rect.top + 250
    }));
    canvas.dispatchEvent(new PointerEvent("pointerup", {
      bubbles: true, cancelable: true, pointerId: 92, pointerType: "mouse",
      button: 0, buttons: 0, clientX: rect.left + 620, clientY: rect.top + 250
    }));
    const afterLeft = window.__coreBattle.state();
    return {
      menuPrevented,
      stageHasListener: Boolean(stage),
      rightKeptCamera: before.camera.x === afterRight.camera.x && before.camera.y === afterRight.camera.y,
      leftMovedCamera: afterLeft.camera.x !== afterRight.camera.x || afterLeft.camera.y !== afterRight.camera.y,
      rightOrder: document.querySelector("#orderValue").textContent,
      camera: { before: before.camera, afterRight: afterRight.camera, afterLeft: afterLeft.camera }
    };
  });

  const passed = result.menuPrevented && result.rightKeptCamera && result.leftMovedCamera;
  console.log(JSON.stringify({ passed, ...result, errors }, null, 2));
  await browser.close();
  if (!passed || errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
