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
    window.__coreBattle.grantResources(10000);
  });
  const initial = await page.evaluate(() => window.__coreBattle.state());
  const core = initial.cores.find((entry) => entry.faction === "gang");
  const points = [
    { x: core.x - 170, y: core.y + 65 },
    { x: core.x - 95, y: core.y + 110 },
    { x: core.x - 20, y: core.y + 75 },
    { x: core.x + 55, y: core.y + 120 }
  ];
  const bent = await page.evaluate((wallPoints) => window.__coreBattle.placeWallPoints(wallPoints), points);
  if (!bent.ok || bent.building.points.length !== 4) fail("bent wall was not stored as a polyline");
  const directLength = Math.hypot(points[3].x - points[0].x, points[3].y - points[0].y);
  if (!(bent.building.wallLength > directLength + 10)) fail("bent wall length is not polyline length");

  const enemyUnits = [];
  for (let index = 0; index < 4; index += 1) {
    const id = await page.evaluate(({ x, y }) => window.__coreBattle.spawnUnit("fur", "claw", x, y), {
      x: bent.building.points[0].x - 45,
      y: bent.building.points[0].y + (index - 1.5) * 7
    });
    enemyUnits.push(id);
  }
  await page.evaluate(() => {
    for (let index = 0; index < 100; index += 1) window.__coreBattle.combatTick(0.05);
  });
  const afterAttack = await page.evaluate(() => window.__coreBattle.state());
  const wallAfter = afterAttack.buildings.find((entry) => entry.id === bent.building.id);
  const enemyTargetedWall = afterAttack.units.filter((unit) => enemyUnits.includes(unit.id) && unit.target?.id === bent.building.id).length;
  if (!(wallAfter.hp < wallAfter.maxHp)) fail("enemy melee did not attack blocking wall");

  const ownWall = await page.evaluate(({ x, y }) => window.__coreBattle.placeWallPoints([
    { x, y },
    { x: x + 75, y: y - 45 },
    { x: x + 150, y }
  ]), { x: core.x - 180, y: core.y - 90 });
  if (!ownWall.ok) fail("own wall placement failed");
  const combatBefore = await page.evaluate(() => window.__coreBattle.state());
  const enemyBefore = combatBefore.units.find((unit) => unit.faction === "fur" && !unit.dead);
  const ownWallPoint = ownWall.building.points[1];
  const playerUnitId = await page.evaluate(({ x, y, enemyId }) => {
    const target = window.__coreBattle.state().units.find((unit) => unit.id === enemyId);
    return window.__coreBattle.spawnUnit("gang", "wall", x, y, { target });
  }, { x: ownWallPoint.x - 70, y: ownWallPoint.y, enemyId: enemyBefore.id });
  await page.evaluate(() => {
    for (let index = 0; index < 60; index += 1) window.__coreBattle.combatTick(0.05);
  });
  const afterOwnWall = await page.evaluate(() => window.__coreBattle.state());
  const ownWallAfter = afterOwnWall.buildings.find((entry) => entry.id === ownWall.building.id);
  const playerAfter = afterOwnWall.units.find((unit) => unit.id === playerUnitId);
  if (ownWallAfter.hp !== ownWallAfter.maxHp) fail("own wall blocked or damaged own melee unit");
  if (!playerAfter || playerAfter.dead) fail("player melee unit did not advance through own wall");

  console.log(JSON.stringify({
    bent: { points: bent.building.points.length, length: bent.building.wallLength, directLength },
    enemyWave: { wallHp: wallAfter.hp, maxHp: wallAfter.maxHp, targetedWall: enemyTargetedWall },
    ownWall: { hp: ownWallAfter.hp, maxHp: ownWallAfter.maxHp, playerAdvanced: Boolean(playerAfter) && !playerAfter.dead },
    errors
  }, null, 2));
  await page.screenshot({ path: "verify-bent-wall-melee.png", fullPage: true });
  await browser.close();
  if (errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
