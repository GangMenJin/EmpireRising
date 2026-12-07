const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(500);
  const initial = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const rules = window.__coreBattle.buildingRules();
    const core = state.cores.find((entry) => entry.faction === "gang");
    const territory = window.__coreBattle.territory("gang");
    const inside = { x: core.x + territory[0].rx * 0.55, y: core.y };
    const outside = { x: core.x + territory[0].rx * 2.5, y: core.y };
    return {
      world: rules.world,
      title: document.title,
      startTitle: document.querySelector("#startTitle").textContent,
      core: { x: core.x, y: core.y },
      territory,
      inside,
      outside,
      insideAllowed: window.__coreBattle.insideTerritory("gang", inside.x, inside.y, 25),
      outsideAllowed: window.__coreBattle.insideTerritory("gang", outside.x, outside.y, 25),
      canvas: { width: document.querySelector("#gameCanvas").width, height: document.querySelector("#gameCanvas").height }
    };
  });
  await page.evaluate(() => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(1600);
  });
  const placement = await page.evaluate((data) => {
    const insidePoint = data.inside;
    const outsidePoint = data.outside;
    const center = { x: data.core.x + data.territory[0].rx * 0.72, y: data.core.y + data.territory[0].ry * 0.18 };
    const houseInside = window.__coreBattle.placeBuilding("house", insidePoint.x, insidePoint.y);
    const houseOutside = window.__coreBattle.placeBuilding("house", outsidePoint.x, outsidePoint.y);
    const banner = window.__coreBattle.placeBuilding("banner", center.x, center.y);
    const bannerOutside = window.__coreBattle.canPlaceBuilding("banner", outsidePoint.x, outsidePoint.y);
    const insideSafe = window.__coreBattle.insideTerritory("gang", center.x, center.y, 0);
    return { houseInside, houseOutside, banner, bannerOutside, center, insideSafe, state: window.__coreBattle.state() };
  }, initial);
  const aiExpansion = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const core = state.cores.find((entry) => entry.faction === "fur");
    const spot = window.__coreBattle.aiBannerSpot("fur", 4);
    const before = window.__coreBattle.territory("fur").length;
    const allowed = window.__coreBattle.canAiPlaceBuilding("fur", "banner", spot.x, spot.y);
    return { before, allowed, spot, distanceFromCore: Math.hypot(spot.x - core.x, spot.y - core.y) };
  });
  const aiBuilt = await page.evaluate((spot) => {
    window.__coreBattle.setFactionResources("fur", 2000);
    const levelState = window.__coreBattle.aiTactics();
    return {
      allowed: window.__coreBattle.canAiPlaceBuilding("fur", "banner", spot.x, spot.y),
      target: spot
    };
  }, aiExpansion.spot);
  await page.waitForTimeout(220);
  const visual = await page.evaluate(() => {
    const canvas = document.querySelector("#gameCanvas");
    const context = canvas.getContext("2d");
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let colored = 0;
    let signature = 2166136261;
    for (let i = 0; i < pixels.length; i += 64) {
      if (pixels[i] !== pixels[i + 1] || pixels[i + 1] !== pixels[i + 2]) colored += 1;
      signature ^= pixels[i];
      signature = Math.imul(signature, 16777619);
    }
    const badge = document.querySelector("#territoryBadge");
    return {
      colored,
      signature: signature >>> 0,
      badgeVisible: badge.classList.contains("is-visible"),
      badgeText: badge.textContent,
      badgeRect: badge.getBoundingClientRect().toJSON()
    };
  });
  await page.screenshot({ path: "verify-territory-map-expansion.png", fullPage: true });
  const area = initial.world.width * initial.world.height;
  const expectedArea = 2200 * 1320 * 5;
  const mapIsFiveX = Math.abs(area - expectedArea) / expectedArea < 0.01;
  const titlePassed = initial.title.includes("\u5E1D\u56FD\u5D1B\u8D77") && initial.startTitle.includes("\u5E1D\u56FD\u5D1B\u8D77");
  const territoryRules = initial.insideAllowed && !initial.outsideAllowed;
  const placementRules = placement.houseInside && !placement.houseOutside && placement.banner
    && !placement.bannerOutside.ok && placement.insideSafe;
  const aiRules = aiExpansion.before === 1 && aiExpansion.allowed && aiBuilt.allowed;
  const rendered = visual.colored > 500 && visual.signature !== 0 && visual.badgeVisible && visual.badgeText.includes("\u65D7\u5E1C\u5854 1");
  const passed = mapIsFiveX && titlePassed && territoryRules && placementRules && aiRules && rendered && errors.length === 0;
  console.log(JSON.stringify({ passed, mapIsFiveX, titlePassed, territoryRules, placementRules, aiRules, rendered,
    initial: { world: initial.world, territory: initial.territory, insideAllowed: initial.insideAllowed, outsideAllowed: initial.outsideAllowed },
    placement: { houseInside: placement.houseInside, houseOutside: placement.houseOutside, banner: placement.banner,
      bannerOutside: placement.bannerOutside, insideSafe: placement.insideSafe },
    aiExpansion: { ...aiExpansion, builtCheck: aiBuilt },
    visual, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
