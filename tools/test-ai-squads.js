const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(250);
  const initialPositions = await page.evaluate(() => Object.fromEntries(window.__coreBattle.state().units.filter((unit) => !unit.isMiner && unit.faction !== "gang").map((unit) => [unit.id, { x: unit.x, y: unit.y }])));
  await page.evaluate(() => {
    for (const faction of ["fur", "thanos"]) window.__coreBattle.setFactionResources(faction, 540);
    for (let step = 0; step < 480; step += 1) {
      window.__coreBattle.aiTick(1 / 30);
      window.__coreBattle.combatTick(1 / 30);
      if (step % 180 === 0) {
        for (const faction of ["fur", "thanos"]) window.__coreBattle.setFactionResources(faction, 540);
      }
    }
  });
  const result = await page.evaluate(() => ({ state: window.__coreBattle.state(), tactics: window.__coreBattle.aiTactics() }));
  const moved = result.state.units.filter((unit) => !unit.isMiner && unit.faction !== "gang").filter((unit) => {
    const start = initialPositions[unit.id];
    return start && Math.hypot(unit.x - start.x, unit.y - start.y) > 50;
  }).length;
  const threatResult = await page.evaluate(() => {
    window.__coreBattle.testThreat("fur", "gang");
    window.__coreBattle.combatTick(1 / 30);
    return { state: window.__coreBattle.state(), tactics: window.__coreBattle.aiTactics() };
  });
  const summary = {};
  for (const id of ["fur", "thanos"]) {
    const units = result.state.units.filter((unit) => unit.faction === id && !unit.isMiner);
    const tactics = result.tactics[id];
    summary[id] = {
      units: units.length,
      moved: units.filter((unit) => {
        const start = initialPositions[unit.id];
        return start && Math.hypot(unit.x - start.x, unit.y - start.y) > 50;
      }).length,
      assigned: units.filter((unit) => unit.aiSquad).length,
      squads: tactics.squads.map((squad) => ({ id: squad.id, phase: squad.phase, members: squad.members, target: squad.target, targetKind: squad.targetKind }))
    };
  }
  console.log(JSON.stringify({ summary, errors }, null, 2));
  await page.screenshot({ path: "verify-ai-squads.png", fullPage: true });
  await browser.close();
  const passed = ["fur", "thanos"].every((id) => summary[id].units >= 2 && summary[id].assigned >= 1 && summary[id].moved >= 1 && summary[id].squads.some((squad) => squad.phase === "attack"));
  const threatRegistered = threatResult.tactics.fur.threat?.faction === "gang";
  const responders = threatResult.state.units.filter((unit) => unit.faction === "fur" && !unit.isMiner && unit.threatPoint?.faction === "gang").length;
  console.log(JSON.stringify({ threatRegistered, responders, threat: threatResult.tactics.fur.threat }, null, 2));
  if (!passed || !threatRegistered || responders < 1 || errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
