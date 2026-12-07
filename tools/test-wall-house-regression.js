const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

function fail(message) {
  throw new Error(message);
}

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(5000);
  });

  const core = (await page.evaluate(() => window.__coreBattle.state())).cores.find((entry) => entry.faction === "gang");
  await page.evaluate(({ x, y }) => window.__coreBattle.placeWall({ x, y }, { x: x + 180, y }), { x: core.x - 185, y: core.y + 115 });
  const housePoint = await page.evaluate(({ x, y }) => {
    const world = window.__coreBattle.buildingRules().world;
    return { x: Math.max(40, Math.min(world.width - 40, x + 150)), y: Math.max(40, Math.min(world.height - 40, y - 105)) };
  }, core);

  const firstHouse = await page.evaluate(({ x, y }) => window.__coreBattle.placeBuilding("house", x, y), housePoint);
  await page.waitForTimeout(100);
  const populated = await page.evaluate(() => window.__coreBattle.state());
  const nearCap = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const beforePopulation = state.population;
    const spent = Math.max(0, state.populationCap - state.population);
    let remaining = spent;
    const unitIds = state.units.filter((unit) => unit.faction === "gang" && !unit.isMiner).map((unit) => unit.id);
    for (const unitId of unitIds) {
      if (remaining <= 0) break;
      window.__coreBattle.damageUnit(unitId, 100000);
      remaining -= 1;
    }
    window.__coreBattle.grantResources(10000);
    return { ...window.__coreBattle.state(), beforePopulation, spent };
  });
  if (!firstHouse) fail("house placement failed while population was full");
  if (populated.houseCount !== 1 || populated.buildings.filter((building) => building.type === "house" && building.faction === "gang").length !== 1) fail("house was not built");
  if (populated.population < populated.populationCap - nearCap.spent) fail("population setup unexpectedly failed");

  const houseCardDisabled = await page.locator('[data-build="house"]').evaluate((element) => element.classList.contains("is-disabled"));
  if (houseCardDisabled) fail("house remained disabled at population cap");

  await page.evaluate(() => window.__coreBattle.centerCamera(0.2, 0.5));
  await page.locator('[data-build="wall"]').click();
  await page.waitForTimeout(80);
  const canvas = page.locator("#gameCanvas");
  const box = await canvas.boundingBox();
  const cameraBeforeDrag = await page.evaluate(() => window.__coreBattle.state().camera);
  await page.mouse.move(box.x + 320, box.y + 250);
  await page.mouse.down();
  await page.mouse.move(box.x + 500, box.y + 300, { steps: 10 });
  const cameraDuringDrag = await page.evaluate(() => window.__coreBattle.state().camera);
  await page.mouse.up();
  await page.waitForTimeout(100);
  const afterDrag = await page.evaluate(() => window.__coreBattle.state());
  if (cameraDuringDrag.x !== cameraBeforeDrag.x || cameraDuringDrag.y !== cameraBeforeDrag.y) fail("wall drawing moved the camera");
  if (afterDrag.buildings.filter((building) => building.type === "wall" && building.faction === "gang").length < 2) fail("drag did not add a wall");

  await page.evaluate(() => window.__coreBattle.setFactionResources("fur", 800));
  await page.evaluate(() => {
    for (let index = 0; index < 12; index += 1) window.__coreBattle.aiTick(2);
  });
  const aiEconomy = (await page.evaluate(() => window.__coreBattle.state())).ai.fur.economy;
  if (!(aiEconomy > 0)) fail("AI economy did not update");

  console.log(JSON.stringify({
    house: {
      count: populated.houseCount,
      population: nearCap.population,
      cap: populated.populationCap,
      cardDisabled: houseCardDisabled
    },
    wall: {
      cameraBeforeDrag,
      cameraDuringDrag,
      count: afterDrag.buildings.filter((building) => building.type === "wall" && building.faction === "gang").length
    },
    aiEconomy,
    errors
  }, null, 2));
  await page.screenshot({ path: "verify-wall-house-regression.png", fullPage: true });
  await browser.close();
  if (errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
