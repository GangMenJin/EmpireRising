const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(10000);
  });

  const core = (await page.evaluate(() => window.__coreBattle.state())).cores.find((entry) => entry.faction === "gang");
  await page.evaluate(({ x, y }) => window.__coreBattle.placeWall({ x, y }, { x: x + 180, y }), { x: core.x - 185, y: core.y + 115 });
  const housePoints = [0, 1, 2, 3, 4].map((index, slot) => ({
    x: core.x - 250 + (slot % 3) * 100,
    y: core.y - 118 + Math.floor(slot / 3) * 84
  }));
  for (const point of housePoints) {
    if (!(await page.evaluate(({ x, y }) => window.__coreBattle.placeBuilding("house", x, y), point))) {
      throw new Error("house placement failed at population cap");
    }
  }
  await page.waitForTimeout(120);
  await page.evaluate(() => window.__coreBattle.setPopulationToCap());
  const populationBeforeHouse = await page.evaluate(() => window.__coreBattle.state());
  const lastHousePoint = { x: core.x + 92, y: core.y - 118 };
  const lastHousePlaced = await page.evaluate(({ x, y }) => window.__coreBattle.placeBuilding("house", x, y), lastHousePoint);
  await page.waitForTimeout(100);
  const state = await page.evaluate(() => window.__coreBattle.state());
  const housePopulation = state.buildings
    .filter((building) => building.type === "house" && building.faction === "gang" && building.active)
    .length;
  if (housePopulation !== 6) throw new Error(`houses were not counted in population: ${housePopulation}`);
  if (state.populationCap < 60) throw new Error("unlimited houses did not keep raising the population cap");
  if (!lastHousePlaced) throw new Error("house could not be built at population cap");
  if (populationBeforeHouse.population !== populationBeforeHouse.populationCap) throw new Error("population was not exactly at its cap before the house");
  const capBlocked = await page.evaluate(() => {
    const before = window.__coreBattle.state();
    window.__coreBattle.grantResources(10000);
    return {
      canHouse: !document.querySelector('[data-build="house"]').classList.contains("is-disabled"),
      population: before.population,
      cap: before.populationCap
    };
  });
  if (!capBlocked.canHouse) throw new Error("house became unavailable at population cap");
  const disabled = await page.locator('[data-build="house"]').evaluate((element) => element.classList.contains("is-disabled"));
  if (disabled) throw new Error("house card was disabled at population cap");
  console.log(JSON.stringify({
    populationBeforeHouse: populationBeforeHouse.population,
    capBeforeHouse: populationBeforeHouse.populationCap,
    population: state.population,
    cap: state.populationCap,
    houses: state.houseCount,
    disabled,
    capBlocked,
    errors
  }, null, 2));
  await browser.close();
  if (errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
