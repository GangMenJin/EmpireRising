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
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));

  const start = await page.evaluate(() => {
    const title = document.querySelector("#startTitle").getBoundingClientRect();
    const deploy = document.querySelector("#deployButton").getBoundingClientRect();
    return {
      title: title.toJSON(),
      deploy: deploy.toJSON(),
      noOverflowX: document.documentElement.scrollWidth <= innerWidth,
      noOverflowY: document.documentElement.scrollHeight <= innerHeight
    };
  });
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(700);
    const core = window.__coreBattle.state().cores.find((entry) => entry.faction === "gang");
    const spot = window.__coreBattle.aiBannerSpot("gang", 4);
    window.__coreBattle.centerCamera(core.x / window.__coreBattle.buildingRules().world.width, core.y / window.__coreBattle.buildingRules().world.height);
    const placed = window.__coreBattle.placeBuilding("banner", spot.x, spot.y);
    return { placed };
  });
  await page.waitForTimeout(350);

  const play = await page.evaluate(() => {
    const badge = document.querySelector("#territoryBadge");
    const header = document.querySelector("header.topbar").getBoundingClientRect();
    const badgeRect = badge.getBoundingClientRect();
    const rail = document.querySelector("#factionRail").getBoundingClientRect();
    const level = document.querySelector(".resource-panel").getBoundingClientRect();
    return {
      title: document.title,
      badgeVisible: badge.classList.contains("is-visible"),
      badgeText: badge.textContent,
      badge: badgeRect.toJSON(),
      header: header.toJSON(),
      rail: rail.toJSON(),
      level: level.toJSON(),
      badgeInViewport: badgeRect.left >= 0 && badgeRect.right <= innerWidth && badgeRect.top >= 0,
      noBadgeHeaderOverlap: badgeRect.top >= header.bottom - 1,
      noOverflowX: document.documentElement.scrollWidth <= innerWidth,
      noOverflowY: document.documentElement.scrollHeight <= innerHeight
    };
  });
  await page.screenshot({ path: "verify-mobile-territory-layout.png", fullPage: true });
  const passed = start.title.width < 390 && start.noOverflowX && start.noOverflowY &&
    play.title.includes("\u5E1D\u56FD\u5D1B\u8D77") && play.badgeVisible && play.badgeText.includes("\u65D7\u5E1C\u5854 1") &&
    play.badgeInViewport && play.noBadgeHeaderOverlap && play.noOverflowX && play.noOverflowY && errors.length === 0;
  console.log(JSON.stringify({ passed, start, play, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
