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
    window.__coreBattle.grantResources(2500);
  });
  const before = await page.evaluate(() => window.__coreBattle.state());
  const core = before.cores.find((entry) => entry.faction === "gang");
  const shortWall = await page.evaluate(({ x, y }) => window.__coreBattle.placeWall({ x, y }, { x: x + 90, y }), { x: core.x - 170, y: core.y + 105 });
  const longWall = await page.evaluate(({ x, y }) => window.__coreBattle.placeWall({ x, y }, { x: x + 270, y }), { x: core.x - 170, y: core.y + 175 });
  if (!shortWall.ok || !longWall.ok) fail("wall placement failed");
  if (!(longWall.building.cost > shortWall.building.cost)) fail("longer wall did not cost more");
  if (!(longWall.building.maxHp > shortWall.building.maxHp)) fail("longer wall did not gain durability");

  await page.evaluate(() => window.__coreBattle.grantResources(1800));
  const resourceBefore = (await page.evaluate(() => window.__coreBattle.state())).resource;
  await page.evaluate(() => window.__coreBattle.grantResources(1200));
  const resourceAfter = (await page.evaluate(() => window.__coreBattle.state())).resource;
  if (resourceAfter <= 999 || resourceAfter < resourceBefore + 1200) fail("player economy remained capped");

  const gameCanvas = page.locator("#gameCanvas");
  const box = await gameCanvas.boundingBox();
  await gameCanvas.click({ position: { x: Math.min(520, box.width - 30), y: 280 } });
  const ordered = await page.evaluate(() => window.__coreBattle.state());
  const playerUnitsAfterOrder = ordered.units.filter((unit) => unit.faction === "gang" && !unit.isMiner);
  const enemyOrders = ordered.units.filter((unit) => unit.faction !== "gang" && unit.assignedTarget?.owner === "gang");
  if (!playerUnitsAfterOrder.length || !playerUnitsAfterOrder.every((unit) => unit.assignedTarget?.owner === "gang")) fail("player order ownership missing");
  if (enemyOrders.length) fail("enemy reused player-owned order");
  if (!playerUnitsAfterOrder.every((unit, index, all) => index === 0 || unit.assignedTarget !== all[0].assignedTarget)) fail("player units share mutable order objects");

  await page.evaluate(() => {
    window.__coreBattle.setFactionResources("fur", 800);
    for (let index = 0; index < 12; index += 1) window.__coreBattle.aiTick(2);
  });
  const aiEconomy = (await page.evaluate(() => window.__coreBattle.state())).ai.fur.economy;
  if (!(aiEconomy > 0)) fail("AI economy did not update");

  await page.evaluate(() => window.__coreBattle.setLevel(2));
  await page.locator('[data-build="wall"]').click();
  await page.waitForTimeout(80);
  const previewState = await page.evaluate(() => ({
    hint: document.querySelector("#placementHint").textContent,
    buildHint: document.querySelector("#buildHint").textContent,
    active: document.querySelector('[data-build="wall"]').classList.contains("is-active")
  }));
  await page.mouse.move(box.x + 360, box.y + 280);
  await page.mouse.down();
  await page.mouse.move(box.x + 520, box.y + 320, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  const draggedState = await page.evaluate(() => window.__coreBattle.state());
  const draggedWalls = draggedState.buildings.filter((building) => building.type === "wall" && building.faction === "gang");
  if (!previewState.active || !`${previewState.hint}${previewState.buildHint}`.includes("拖")) fail("wall drawing instruction missing");
  if (draggedWalls.length < 3) fail("drag drawing did not create a wall");

  const report = {
    walls: { short: shortWall.building, long: longWall.building, draggedCount: draggedWalls.length },
    economy: { resourceBefore, resourceAfter, aiEconomy },
    ownership: { playerOrders: playerUnitsAfterOrder.length, enemyLeaks: enemyOrders.length },
    previewState,
    errors
  };
  console.log(JSON.stringify(report, null, 2));
  await page.screenshot({ path: "verify-wall-economy-ownership.png", fullPage: true });
  await browser.close();
  if (errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
