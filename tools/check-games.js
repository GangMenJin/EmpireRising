const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const results = [];
  for (const faction of ["gang", "fur", "thanos"]) {
    const context = await browser.newContext({ viewport: { width: 1100, height: 760 }, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.__coreBattle), null, { timeout: 15000 });
    await page.locator(`.faction-card[data-faction="${faction}"]`).tap();
    await page.locator("#deployButton").tap();
    await page.waitForTimeout(1600);
    for (const index of [0, 1, 2, 3]) {
      await page.locator(".unit-card").nth(index).tap();
      await page.waitForTimeout(160);
    }
    await page.locator("#skillButton").tap();
    await page.waitForTimeout(100);
    await page.locator("#pauseButton").tap();
    const paused = await page.locator("#pauseScreen").evaluate((element) => element.classList.contains("is-open"));
    await page.locator("#resumeButton").tap();
    await page.waitForTimeout(150);
    await page.locator("#gameCanvas").tap({ position: { x: 650, y: 250 } });
    const state = await page.evaluate(() => ({
      label: document.querySelector("#playerFactionLabel").textContent,
      order: document.querySelector("#orderValue").textContent,
      units: document.querySelector("#populationValue").textContent,
      resource: document.querySelector("#resourceValue").textContent,
      skill: document.querySelector("#skillCharge").textContent
    }));
    await page.screenshot({ path: `verify-${faction}.png`, fullPage: true });
    results.push({ faction, paused, state, errors });
    await context.close();
  }
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
