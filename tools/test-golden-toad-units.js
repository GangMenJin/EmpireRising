const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(180);

  const result = await page.evaluate(async () => {
    const battle = window.__coreBattle;
    const hitEvents = [];
    window.addEventListener("corebattle:hit", (event) => hitEvents.push(event.detail));
    const before = battle.state();
    const player = before.cores.find((core) => core.faction === "gang");
    const enemyCore = before.cores.find((core) => core.faction === "fur");
    battle.setDemolishMode(true);
    const coreBeforeGolden = battle.demolishCore("fur");
    const coreAfterBlocked = battle.state().cores.find((core) => core.faction === "fur");
    const afterNine = battle.triggerDemolishToggle(9);
    const afterTen = battle.triggerDemolishToggle(1);
    const unitId = battle.spawnUnit("fur", "scout", enemyCore.x + 70, enemyCore.y, {});
    const alliedId = battle.spawnUnit("gang", "wall", player.x + 70, player.y, {});
    const targetUnit = battle.state().units.find((unit) => unit.id === unitId);
    battle.damageActor("unit", alliedId, 12, "fur");
    const unitFirst = battle.demolishUnit(unitId);
    const unitSecond = battle.demolishUnit(unitId);
    const stateAfterUnit = battle.state();
    return {
      coreBeforeGolden,
      coreBlocked: coreAfterBlocked.active && coreAfterBlocked.hp === 1600,
      afterNine,
      afterTen,
      buttonText: document.querySelector("#demolishButton span").textContent,
      targetUnit,
      unitFirst,
      unitSecond,
      unitDead: stateAfterUnit.units.find((unit) => unit.id === unitId)?.dead,
      unitRemoved: !stateAfterUnit.units.some((unit) => unit.id === unitId),
      hitEvents
    };
  });

  const passed = !result.coreBeforeGolden
    && result.coreBlocked
    && !result.afterNine.goldenCicada && result.afterNine.clicks === 9
    && result.afterTen.goldenCicada && result.afterTen.clicks === 10
    && result.buttonText === "\u91d1\u87fe"
    && result.unitFirst && !result.unitSecond
    && (result.unitDead === true || result.unitRemoved)
    && result.hitEvents.some((event) => event.kind === "unit")
    && errors.length === 0;

  console.log(JSON.stringify({ passed, result, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
