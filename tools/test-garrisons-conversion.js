const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(220);
  const initial = await page.evaluate(() => window.__coreBattle.state());
  const rules = await page.evaluate(() => window.__coreBattle.buildingRules());
  const core = initial.cores.find((entry) => entry.faction === "gang");
  const mineX = core.x + 120;
  const mineY = core.y + 30;
  const guardX = core.x + 65;
  const guardY = core.y - 70;
  const wallX = core.x - 75;
  const wallY = core.y + 85;
  const bannerX = core.x - 125;
  const bannerY = core.y - 25;
  const minePlaced = await page.evaluate(({ x, y }) => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(900);
    return window.__coreBattle.placeBuilding("mine", x, y);
  }, { x: mineX, y: mineY });
  const guardPlaced = await page.evaluate(({ x, y }) => {
    window.__coreBattle.grantResources(300);
    return window.__coreBattle.placeBuilding("guardTower", x, y);
  }, { x: guardX, y: guardY });
  const wallPlaced = await page.evaluate(({ x, y }) => {
    window.__coreBattle.grantResources(260);
    return window.__coreBattle.placeBuilding("wall", x, y);
  }, { x: wallX, y: wallY });
  const bannerPlaced = await page.evaluate(({ x, y }) => {
    window.__coreBattle.grantResources(260);
    return window.__coreBattle.placeBuilding("banner", x, y);
  }, { x: bannerX, y: bannerY });
  await page.waitForTimeout(120);
  const built = await page.evaluate(() => window.__coreBattle.state());
  const mine = built.buildings.find((entry) => entry.type === "mine" && entry.faction === "gang");
  const guardTower = built.buildings.find((entry) => entry.type === "guardTower" && entry.faction === "gang");
  const mineMiners = built.units.filter((unit) => unit.homeBuildingId === mine?.id && unit.isMiner);
  const guards = built.units.filter((unit) => unit.homeBuildingId === guardTower?.id && unit.isGuard && !unit.dead);
  const banner = built.buildings.find((entry) => entry.type === "banner" && entry.faction === "gang");
  const buildingPopulation = built.buildings.filter((building) => building.faction === "gang" && building.active && ["mine", "guardTower", "wall", "banner"].includes(building.type))
    .reduce((sum, building) => sum + 2, 0);
  const garrisonPopulation = mineMiners.concat(guards).reduce((sum, unit) => sum + unit.population, 0);
  const bonuses = await page.evaluate(({ x, y }) => ({
    inside: window.__coreBattle.factionBonuses("gang", x, y),
    outside: window.__coreBattle.factionBonuses("gang", 0, 0)
  }), { x: bannerX, y: bannerY });
  const casualty = mineMiners[0];
  await page.evaluate(({ id }) => window.__coreBattle.damageActor("unit", id, 10000), { id: casualty.id });
  await page.evaluate(() => window.__coreBattle.combatTick(19));
  const atNineteen = await page.evaluate(({ buildingId }) => {
    const state = window.__coreBattle.state();
    return {
      alive: state.units.filter((unit) => unit.homeBuildingId === buildingId && unit.isMiner && !unit.dead).length,
      respawns: state.buildings.find((entry) => entry.id === buildingId)?.garrisonRespawn || []
    };
  }, { buildingId: mine.id });
  await page.evaluate(() => window.__coreBattle.combatTick(1.1));
  const atTwenty = await page.evaluate(({ buildingId }) => window.__coreBattle.state().units.filter((unit) => unit.homeBuildingId === buildingId && unit.isMiner && !unit.dead).length, { buildingId: mine.id });
  const coreDestruction = await page.evaluate(() => {
    const before = window.__coreBattle.state();
    const defeatedUnits = before.units.filter((unit) => unit.faction === "fur").length;
    const defeatedBuildings = before.buildings.filter((building) => building.faction === "fur").length;
    window.__coreBattle.attackCore("fur", 5000, "gang");
    const after = window.__coreBattle.state();
    return {
      defeatedUnits,
      defeatedBuildings,
      furUnits: after.units.filter((unit) => unit.faction === "fur").length,
      furBuildings: after.buildings.filter((building) => building.faction === "fur").length,
      convertedUnits: after.units.filter((unit) => unit.convertedFrom === "fur").length,
      convertedBuildings: after.buildings.filter((building) => building.convertedFrom === "fur").length,
      gameState: after.gameState,
      coreActive: after.cores.find((entry) => entry.faction === "fur")?.active
    };
  });
  const passed = minePlaced && guardPlaced && wallPlaced && bannerPlaced && mineMiners.length === 5 && guards.length === 5
    && mineMiners.every((unit) => unit.population === 0) && guards.every((unit) => unit.population === 0)
    && atNineteen.alive === 4 && atNineteen.respawns.length === 1 && atTwenty === 5
    && buildingPopulation === 8 && garrisonPopulation === 0
    && bonuses.inside.banner && Math.abs(bonuses.inside.attackMultiplier - 1.15) < 0.001
    && Math.abs(bonuses.inside.speedMultiplier - 1.15) < 0.001 && !bonuses.outside.banner
    && coreDestruction.furUnits === coreDestruction.defeatedUnits
    && coreDestruction.furBuildings === coreDestruction.defeatedBuildings
    && coreDestruction.convertedUnits === 0 && coreDestruction.convertedBuildings === 0
    && coreDestruction.gameState === "playing" && coreDestruction.coreActive === false;
  console.log(JSON.stringify({
    passed, rules, minePlaced, guardPlaced, wallPlaced, bannerPlaced,
    counts: { mineMiners: mineMiners.length, guards: guards.length, atNineteen, atTwenty },
    population: { total: built.population, buildingPopulation, garrisonPopulation, unitPopulation: mineMiners.map((unit) => unit.population) },
    banner: { id: banner?.id || null, bonuses },
    coreDestruction, errors
  }, null, 2));
  await page.screenshot({ path: "verify-garrisons-conversion.png", fullPage: true });
  await browser.close();
  if (!passed || errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
