const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('[data-difficulty="deadlock"]').click();
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(4000);
  });

  const wall = await page.evaluate(() => {
    const core = window.__coreBattle.state().cores.find((entry) => entry.faction === "gang");
    const fur = window.__coreBattle.state().cores.find((entry) => entry.faction === "fur");
    const angle = Math.atan2(fur.y - core.y, fur.x - core.x);
    const cx = core.x + Math.cos(angle) * 175;
    const cy = core.y + Math.sin(angle) * 175;
    const nx = Math.cos(angle + Math.PI / 2);
    const ny = Math.sin(angle + Math.PI / 2);
    const placed = window.__coreBattle.placeWallPoints([
      { x: cx - nx * 150, y: cy - ny * 150 },
      { x: cx, y: cy },
      { x: cx + nx * 150, y: cy + ny * 150 }
    ]);
    return { ...placed, cx, cy, angle };
  });
  if (!wall.ok) throw new Error(`wall placement failed: ${wall.reason || "unknown"}`);

  const setup = await page.evaluate(({ cx, cy, angle }) => {
    const ids = [];
    for (let i = 0; i < 7; i += 1) {
      const side = (i - 3) * 18;
      const x = cx - Math.cos(angle) * 150 + Math.cos(angle + Math.PI / 2) * side;
      const y = cy - Math.sin(angle) * 150 + Math.sin(angle + Math.PI / 2) * side;
      ids.push(window.__coreBattle.spawnUnit("fur", i % 3 === 0 ? "howler" : "claw", x, y));
    }
    window.__coreBattle.setFactionResources("fur", 500);
    return { ids };
  }, wall);
  const wallSetup = await page.evaluate((id) => {
    const entry = window.__coreBattle.state().buildings.find((building) => building.id === id);
    return { maxHp: entry.maxHp, segments: entry.wallSegments.length };
  }, wall.building.id);

  await page.evaluate(() => {
    for (let i = 0; i < 900; i += 1) {
      window.__coreBattle.aiTick(1 / 30);
      window.__coreBattle.combatTick(1 / 30);
    }
  });
  const result = await page.evaluate(({ id, ids }) => {
    const state = window.__coreBattle.state();
    const entry = state.buildings.find((building) => building.id === id);
    const attackers = state.units.filter((unit) => ids.includes(unit.id) && !unit.dead);
    return {
      wallActive: entry.active,
      wallHp: entry.hp,
      wallMaxHp: entry.maxHp,
      segments: entry.wallSegments.length,
      activeSegments: entry.wallSegments.filter((segment) => segment.active).length,
      attackersAlive: attackers.length,
      targetingWall: attackers.filter((unit) => unit.target?.id === id).length,
      squads: window.__coreBattle.aiTactics().fur.squads.length
    };
  }, { id: wall.building.id, ids: setup.ids });

  const passed = wallSetup.maxHp >= 900 && wallSetup.segments >= 5 && result.wallHp < result.wallMaxHp
    && result.squads >= 1 && errors.length === 0;
  console.log(JSON.stringify({ passed, setup: { ...setup, ...wallSetup }, result, errors }, null, 2));
  await page.screenshot({ path: "verify-strengthened-ai-wall-break.png", fullPage: true });
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
