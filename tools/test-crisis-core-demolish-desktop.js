const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const world = window.__coreBattle.buildingRules().world;
    const core = state.cores.find((entry) => entry.faction === "gang");
    window.__coreBattle.centerCamera(core.x / world.width, core.y / world.height);
  });
  await page.waitForTimeout(150);
  await page.locator("#demolishButton").click();
  const canvas = page.locator("#gameCanvas");
  const box = await canvas.boundingBox();
  const target = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const core = state.cores.find((entry) => entry.faction === "gang");
    return { x: core.x - state.camera.x, y: core.y - state.camera.y };
  });
  for (let strike = 0; strike < 20; strike += 1) await page.mouse.click(box.x + target.x, box.y + target.y);
  await page.waitForTimeout(650);
  const result = await page.evaluate(() => {
    const button = document.querySelector("#playAgainButton");
    const card = document.querySelector(".end-screen .result-copy");
    const buttonRect = button.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    return {
      gameState: window.__coreBattle.state().gameState,
      title: document.querySelector("#endTitle").textContent,
      redScreen: document.querySelector("#endScreen").classList.contains("is-core-demolished"),
      buttonInViewport: buttonRect.top >= 0 && buttonRect.bottom <= innerHeight,
      noOverlap: buttonRect.top >= cardRect.bottom + 12,
      bodyOverflowX: document.documentElement.scrollWidth <= innerWidth,
      bodyOverflowY: document.documentElement.scrollHeight <= innerHeight
    };
  });
  await page.screenshot({ path: "verify-crisis-core-demolish-desktop.png", fullPage: true });
  await page.locator("#playAgainButton").click();
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(200);
  const normalResult = await page.evaluate(() => {
    window.__coreBattle.damageCore("gang", 2000);
    const screen = document.querySelector("#endScreen");
    return {
      open: screen.classList.contains("is-open"),
      redScreen: screen.classList.contains("is-core-demolished"),
      cardDisplay: getComputedStyle(document.querySelector(".end-screen .end-content")).display,
      title: document.querySelector("#endTitle").textContent
    };
  });
  const passed = result.gameState === "ended" && result.title === "\u6838\u5fc3\u5df2\u62c6\u9664"
    && result.redScreen && result.buttonInViewport && result.noOverlap
    && result.bodyOverflowX && result.bodyOverflowY
    && normalResult.open && !normalResult.redScreen && normalResult.cardDisplay === "flex"
    && errors.length === 0;
  console.log(JSON.stringify({ passed, result, normalResult, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
