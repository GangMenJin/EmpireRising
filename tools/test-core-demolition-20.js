const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(180);
  await page.locator("#demolishButton").click();

  const progress = await page.evaluate(() => {
    for (let index = 0; index < 12; index += 1) window.__coreBattle.demolishCore("fur");
    const afterTwelve = window.__coreBattle.state();
    for (let index = 0; index < 7; index += 1) window.__coreBattle.demolishCore("fur");
    const afterNineteen = window.__coreBattle.state();
    const reset = window.__coreBattle.demolishCore("thanos");
    const afterSwitch = window.__coreBattle.state();
    for (let index = 0; index < 18; index += 1) window.__coreBattle.demolishCore("thanos");
    const beforeFinal = window.__coreBattle.state();
    const finalStrike = window.__coreBattle.demolishCore("thanos");
    const final = window.__coreBattle.state();
    return {
      afterTwelve: {
        state: afterTwelve.gameState,
        progress: afterTwelve.coreDemolition,
        core: afterTwelve.cores.find((entry) => entry.faction === "fur")
      },
      afterNineteen: {
        state: afterNineteen.gameState,
        progress: afterNineteen.coreDemolition,
        core: afterNineteen.cores.find((entry) => entry.faction === "fur")
      },
      reset,
      afterSwitch: {
        state: afterSwitch.gameState,
        progress: afterSwitch.coreDemolition,
        fur: afterSwitch.cores.find((entry) => entry.faction === "fur"),
        thanos: afterSwitch.cores.find((entry) => entry.faction === "thanos")
      },
      beforeFinal: {
        state: beforeFinal.gameState,
        progress: beforeFinal.coreDemolition,
        core: beforeFinal.cores.find((entry) => entry.faction === "thanos")
      },
      finalStrike,
      final: {
        state: final.gameState,
        progress: final.coreDemolition,
        thanos: final.cores.find((entry) => entry.faction === "thanos"),
        standing: final.cores.filter((entry) => entry.active).map((entry) => entry.faction),
        endOpen: document.querySelector("#endScreen").classList.contains("is-open"),
        title: document.querySelector("#endTitle").textContent
      }
    };
  });

  const nineteenHeld = progress.afterTwelve.state === "playing" && progress.afterTwelve.progress?.count === 12
    && progress.afterNineteen.state === "playing" && progress.afterNineteen.progress?.count === 19
    && progress.afterNineteen.core.active && progress.afterNineteen.core.hp === 1600;
  const switched = progress.reset && progress.afterSwitch.progress?.faction === "thanos"
    && progress.afterSwitch.progress?.count === 1 && progress.afterSwitch.fur.active
    && progress.afterSwitch.thanos.active && progress.afterSwitch.thanos.hp === 1600;
  const finalHeld = progress.beforeFinal.state === "playing" && progress.beforeFinal.progress?.count === 19
    && progress.beforeFinal.core.active && progress.beforeFinal.core.hp === 1600;
  const destroyed = progress.finalStrike && progress.final.state === "playing" && progress.final.progress === null
    && !progress.final.thanos.active && progress.final.thanos.hp === 0
    && progress.final.standing.join(",") === "gang,fur" && !progress.final.endOpen;
  const passed = nineteenHeld && switched && finalHeld && destroyed && errors.length === 0;
  console.log(JSON.stringify({ passed, nineteenHeld, switched, finalHeld, destroyed, progress, errors }, null, 2));
  await page.screenshot({ path: "verify-core-demolition-20.png", fullPage: true });
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
