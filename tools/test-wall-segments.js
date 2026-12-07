const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const exe = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

(async () => {
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(250);
  await page.evaluate(() => window.__coreBattle.setLevel(3));
  await page.evaluate(() => window.__coreBattle.grantResources(1000));
  const wall = await page.evaluate(() => {
    const center = window.__coreBattle.state().cores.find((core) => core.faction === "gang");
    const x = center.x + 95;
    const y = center.y - 115;
    return window.__coreBattle.placeWallPoints([
      { x, y },
      { x: x + 130, y },
      { x: x + 130, y: y - 120 }
    ]).building;
  });
  if (!wall || !Array.isArray(wall.wallSegments) || wall.wallSegments.length < 4) {
    throw new Error("Wall did not initialize segmented state");
  }
  const before = await page.evaluate((id) => {
    const building = window.__coreBattle.state().buildings.find((entry) => entry.id === id);
    const targetIndex = 4;
    return {
      resource: window.__coreBattle.state().resource,
      activeCount: building.wallSegments.filter((segment) => segment.active).length,
      segment: building.wallSegments[targetIndex],
      segmentIndex: targetIndex
    };
  }, wall.id);
  const attacked = await page.evaluate(({ id, segment, segmentIndex }) => {
    window.__coreBattle.damageActor("building", id, 999, "fur", {
      x: (segment.x1 + segment.x2) / 2,
      y: (segment.y1 + segment.y2) / 2
    });
    const building = window.__coreBattle.state().buildings.find((entry) => entry.id === id);
    return {
      active: building.active,
      activeCount: building.wallSegments.filter((entry) => entry.active).length,
      states: building.wallSegments.map((entry) => entry.active),
      targetInactive: building.wallSegments[segmentIndex].active === false
    };
  }, { id: wall.id, segment: before.segment, segmentIndex: before.segmentIndex });
  const resourceBeforeDemolish = await page.evaluate(({ id }) => {
    const building = window.__coreBattle.state().buildings.find((entry) => entry.id === id);
    const remaining = building.wallSegments.filter((entry) => entry.active)[0];
    return {
      resource: window.__coreBattle.state().resource,
      segment: remaining
    };
  }, { id: wall.id });
  const demolished = await page.evaluate(({ id, segment }) => {
    const ok = window.__coreBattle.demolishBuilding(id, {
      x: (segment.x1 + segment.x2) / 2,
      y: (segment.y1 + segment.y2) / 2
    });
    const building = window.__coreBattle.state().buildings.find((entry) => entry.id === id);
    return {
      ok,
      resource: window.__coreBattle.state().resource,
      active: building.active,
      activeCount: building.wallSegments.filter((entry) => entry.active).length
    };
  }, { id: wall.id, segment: resourceBeforeDemolish.segment });
  const toast = await page.locator("#toast").textContent();
  const fullyDestroyed = await page.evaluate(({ id }) => {
    const building = window.__coreBattle.state().buildings.find((entry) => entry.id === id);
    for (const segment of building.wallSegments.filter((entry) => entry.active)) {
      window.__coreBattle.damageActor("building", id, 9999, "fur", {
        x: (segment.x1 + segment.x2) / 2,
        y: (segment.y1 + segment.y2) / 2
      });
    }
    const finalWall = window.__coreBattle.state().buildings.find((entry) => entry.id === id);
    return { active: finalWall.active, hp: finalWall.hp, activeCount: finalWall.wallSegments.filter((entry) => entry.active).length };
  }, { id: wall.id });
  const ended = await page.evaluate(() => {
    window.__coreBattle.attackCore("fur", 9999, "gang");
    window.__coreBattle.attackCore("thanos", 9999, "gang");
    return window.__coreBattle.state().gameState;
  });
  const passed = attacked.active && attacked.targetInactive && attacked.activeCount === before.activeCount - 1
    && demolished.ok && demolished.active && demolished.activeCount === attacked.activeCount - 1
    && demolished.resource > resourceBeforeDemolish.resource && /\d+/.test(toast)
    && !fullyDestroyed.active && fullyDestroyed.hp === 0 && fullyDestroyed.activeCount === 0
    && ended === "ended" && errors.length === 0;
  console.log(JSON.stringify({ passed, wallId: wall.id, before: before.activeCount, attacked, demolished, fullyDestroyed, toast, ended, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
