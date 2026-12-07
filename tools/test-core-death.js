const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(250);
  const canvas = page.locator("#gameCanvas");
  const box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width * 0.72, y: box.height * 0.7 } });
  await page.waitForTimeout(100);
  await page.evaluate(() => window.__coreBattle.damageCore("gang", 1595));
  await page.waitForTimeout(80);
  const before = await page.evaluate(() => ({
    ...window.__coreBattle.state(),
    displayed: document.querySelector('[data-status="gang"] [data-core-hp]').textContent
  }));
  const unitsBefore = before.units.filter((unit) => unit.faction === "gang").length;
  await page.locator(".unit-card").first().evaluate((element) => element.click());
  await page.waitForTimeout(80);
  await page.evaluate(() => window.__coreBattle.damageCore("gang", 30));
  await page.waitForTimeout(180);
  const after = await page.evaluate(() => ({
    ...window.__coreBattle.state(),
    displayed: document.querySelector('[data-status="gang"] [data-core-hp]').textContent,
    endOpen: document.querySelector("#endScreen").classList.contains("is-open"),
    endTitle: document.querySelector("#endTitle").textContent,
    unitDisabled: document.querySelector(".unit-card").classList.contains("is-disabled")
  }));
  await page.locator(".unit-card").first().evaluate((element) => element.click());
  await page.waitForTimeout(80);
  const unitsAfterClick = await page.evaluate(() => window.__coreBattle.state().units.filter((unit) => unit.faction === "gang").length);
  const playerCore = after.cores.find((core) => core.faction === "gang");
  const passed = before.displayed === "5" && playerCore.hp === 0 && playerCore.active === false && after.displayed === "0" && after.endOpen && after.unitDisabled && unitsAfterClick === unitsBefore + 1;
  await page.evaluate(() => document.querySelector("#playAgainButton").click());
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(200);
  const aiDeath = await page.evaluate(() => {
    const furUnitsBefore = window.__coreBattle.state().units.filter((unit) => unit.faction === "fur").length;
    window.__coreBattle.damageCore("fur", 1600);
    window.__coreBattle.chargeSkill("fur", 100);
    window.__coreBattle.economyTick(0.1);
    const afterEconomy = window.__coreBattle.state();
    return {
      furUnitsBefore,
      furUnitsAfter: afterEconomy.units.filter((unit) => unit.faction === "fur").length,
      gameState: afterEconomy.gameState,
      furSkill: afterEconomy.skills.fur,
      furCore: afterEconomy.cores.find((core) => core.faction === "fur")
    };
  });
  const furUnitsAfter = aiDeath.furUnitsAfter;
  const aiSkillBlocked = aiDeath.gameState === "playing" && aiDeath.furCore.hp === 0 && !aiDeath.furCore.active &&
    aiDeath.furSkill === 100 && aiDeath.furUnitsAfter === aiDeath.furUnitsBefore;
  await page.evaluate(() => document.querySelector("#playAgainButton").click());
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(180);
  const twoCoreVictory = await page.evaluate(() => {
    window.__coreBattle.attackCore("fur", 9999, "gang");
    const afterFirst = window.__coreBattle.state().gameState;
    window.__coreBattle.attackCore("thanos", 9999, "gang");
    return {
      afterFirst,
      final: window.__coreBattle.state().gameState,
      endOpen: document.querySelector("#endScreen").classList.contains("is-open"),
      title: document.querySelector("#endTitle").textContent
    };
  });
  const twoCoreWin = twoCoreVictory.afterFirst === "playing" && twoCoreVictory.final === "ended" && twoCoreVictory.endOpen;
  console.log(JSON.stringify({ passed: passed && aiSkillBlocked && twoCoreWin, unitsBefore, unitsAfterClick, aiSkillBlocked, twoCoreVictory, furUnitsBefore: aiDeath.furUnitsBefore, furUnitsAfter, before: { displayed: before.displayed, state: before.gameState }, after: { displayed: after.displayed, hp: playerCore.hp, active: playerCore.active, endOpen: after.endOpen, endTitle: after.endTitle, unitDisabled: after.unitDisabled }, errors }, null, 2));
  await page.screenshot({ path: "verify-core-death.png", fullPage: true });
  await browser.close();
  if (!passed || !aiSkillBlocked || !twoCoreWin || errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
