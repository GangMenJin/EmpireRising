const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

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
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`${viewport.name} console: ${message.text()}`);
    });
    page.on("pageerror", (error) => errors.push(`${viewport.name} page: ${error.message}`));
    await page.goto(url, { waitUntil: "networkidle" });
    await page.screenshot({ path: `preview-${viewport.name}-start.png`, fullPage: true });
    const startMetrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      cards: document.querySelectorAll(".faction-card").length,
      selected: document.querySelector(".faction-card.is-selected")?.dataset.faction,
      visible: !!document.querySelector(".start-screen.is-open")
    }));
    await page.locator(".faction-card[data-faction=\"fur\"]").click();
    await page.locator("#deployButton").click();
    await page.waitForTimeout(2600);
    const battleMetrics = await page.evaluate(() => ({
      canvas: { width: document.querySelector("#gameCanvas").width, height: document.querySelector("#gameCanvas").height },
      units: document.querySelectorAll(".unit-card").length,
      playerLabel: document.querySelector("#playerFactionLabel").textContent,
      coreRows: document.querySelectorAll(".faction-status").length,
      startClosed: !document.querySelector(".start-screen.is-open")
    }));
    await page.locator(".unit-card").first().click();
    await page.locator(".unit-card").nth(2).click();
    await page.waitForTimeout(500);
    await page.locator("#skillButton").evaluate((element) => {
      document.querySelector("#skillCharge").textContent = "100%";
      document.querySelector("#skillSweep").style.transform = "scaleX(1)";
      element.classList.add("is-ready");
      element.classList.remove("is-disabled");
    });
    await page.screenshot({ path: `preview-${viewport.name}-battle.png`, fullPage: true });
    const touchCamera = await page.evaluate(async () => {
      if (!window.__coreBattle) return null;
      const canvas = document.querySelector("#gameCanvas");
      const rect = canvas.getBoundingClientRect();
      const before = window.__coreBattle.state().camera;
      const startX = rect.left + rect.width * 0.58;
      const startY = rect.top + rect.height * 0.48;
      const endX = startX - 80;
      const endY = startY - 35;
      canvas.dispatchEvent(new PointerEvent("pointerdown", {
        bubbles: true, pointerId: 41, pointerType: "touch", isPrimary: true,
        clientX: startX, clientY: startY, button: 0
      }));
      for (let step = 1; step <= 8; step += 1) {
        const ratio = step / 8;
        canvas.dispatchEvent(new PointerEvent("pointermove", {
          bubbles: true, pointerId: 41, pointerType: "touch", isPrimary: true,
          clientX: startX + (endX - startX) * ratio,
          clientY: startY + (endY - startY) * ratio, button: 0
        }));
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      canvas.dispatchEvent(new PointerEvent("pointerup", {
        bubbles: true, pointerId: 41, pointerType: "touch", isPrimary: true,
        clientX: endX, clientY: endY, button: 0
      }));
      const after = window.__coreBattle.state().camera;
      return { before, after, moved: before.x !== after.x || before.y !== after.y };
    });
    const activeMetrics = await page.evaluate(() => ({
      resource: document.querySelector("#resourceValue").textContent,
      timer: document.querySelector("#timerValue").textContent,
      army: document.querySelector("#populationValue").textContent
    }));
    console.log(JSON.stringify({ viewport: viewport.name, startMetrics, battleMetrics, activeMetrics, touchCamera }, null, 2));
    await context.close();
  }
  console.log(JSON.stringify({ errors }, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
