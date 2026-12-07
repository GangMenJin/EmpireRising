const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 850 }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

  await page.goto(url, { waitUntil: "networkidle" });
  const initialDifficulty = await page.evaluate(() => ({
    selected: document.querySelector(".difficulty-option.is-selected")?.dataset.difficulty,
    description: document.querySelector("#difficultyDescription").textContent
  }));
  await page.locator('[data-difficulty="deadlock"]').click();
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(250);

  const setAllAiEconomy = (amount) => page.evaluate((value) => {
    for (const faction of ["fur", "thanos"]) window.__coreBattle.setFactionResources(faction, value);
  }, amount);

  await page.evaluate(() => {
    for (let step = 0; step < 2400; step += 1) {
      for (const faction of ["fur", "thanos"]) window.__coreBattle.setFactionResources(faction, 500);
      window.__coreBattle.aiTick(1 / 30);
      window.__coreBattle.economyTick(1 / 30);
    }
  });
  await page.waitForTimeout(150);

  const state = await page.evaluate(() => window.__coreBattle.state());
  const aiIds = ["fur", "thanos"];
  const aiLevels = Object.fromEntries(aiIds.map((id) => [id, state.ai[id].level]));
  const aiMiners = Object.fromEntries(aiIds.map((id) => [id, state.ai[id].miners]));
  const aiBuildings = state.buildings.filter((building) => building.active && aiIds.includes(building.faction));
  const hasHouse = aiIds.every((id) => aiBuildings.some((building) => building.faction === id && building.type === "house"));
  const hasTower = aiIds.every((id) => aiBuildings.some((building) => building.faction === id && building.type === "tower"));
  const hasMine = aiIds.some((id) => aiBuildings.some((building) => building.faction === id && building.type === "mine"));
  const allInZones = await page.evaluate((entries) => entries.every((building) =>
    window.__coreBattle.insideTerritory(building.faction, building.x, building.y, building.radius)),
  aiBuildings.map(({ faction, x, y, radius }) => ({ faction, x, y, radius })));

  await setAllAiEconomy(160);
  await page.waitForTimeout(100);
  const ordered = await page.evaluate(() => {
    const before = document.querySelector("#gameCanvas").getBoundingClientRect();
    const map = document.querySelector("#orderReadout");
    return { before: map.textContent, rect: { left: before.left, top: before.top } };
  });
  const canvas = page.locator("#gameCanvas");
  await canvas.click({ position: { x: 330, y: 250 }, button: "right" });
  await page.waitForTimeout(80);
  const afterRightClick = await page.evaluate(() => ({
    order: document.querySelector("#orderValue").textContent,
    toast: document.querySelector("#toast").textContent
  }));
  await canvas.click({ position: { x: 330, y: 250 } });
  await page.waitForTimeout(80);
  const afterLeftClick = await page.evaluate(() => document.querySelector("#orderValue").textContent);

  const selectedAiMine = state.units.find((unit) => unit.faction === "fur" && unit.isMiner && unit.miningNode)
    || state.units.find((unit) => unit.faction === "thanos" && unit.isMiner && unit.miningNode);
  const passed = initialDifficulty.selected === "firm" && state.difficulty === "deadlock" &&
    aiLevels.fur >= 2 && aiLevels.thanos >= 2 && hasHouse && hasTower &&
    hasMine && aiMiners.fur >= 1 && aiMiners.thanos >= 1 && allInZones &&
    Boolean(selectedAiMine?.miningNode.isOwnedMine) &&
    aiIds.every((id) => state.units.some((unit) => unit.faction === id && unit.isMiner && unit.miningNode?.isOwnedMine)) &&
    afterRightClick.order === "自由迎战" && (afterLeftClick.startsWith("集结") || afterLeftClick.startsWith("我方集结"));
  console.log(JSON.stringify({
    passed,
    initialDifficulty,
    difficulty: state.difficulty,
    aiLevels,
    aiMiners,
    aiBuildings: aiBuildings.map(({ faction, type, x, y }) => ({ faction, type, x, y })),
    allInZones,
    selectedAiMine: selectedAiMine ? { faction: selectedAiMine.faction, miningNode: selectedAiMine.miningNode } : null,
    rightClick: { before: ordered.before, ...afterRightClick },
    leftClick: afterLeftClick,
    errors
  }, null, 2));
  await page.screenshot({ path: "verify-ai-economy.png", fullPage: true });
  await browser.close();
  if (!passed || errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
