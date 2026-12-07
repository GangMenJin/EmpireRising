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
  await page.waitForTimeout(160);
  const result = await page.evaluate(() => {
    window.__coreBattle.attackCore("fur", 2000, "gang");
    if (window.__coreBattle.state().gameState === "ended") {
      return { endedTooEarly: true, title: document.querySelector("#endTitle").textContent };
    }
    window.__coreBattle.attackCore("thanos", 2000, "gang");
    const state = window.__coreBattle.state();
    return {
      endedTooEarly: false,
      state: state.gameState,
      title: document.querySelector("#endTitle").textContent,
      eyebrow: document.querySelector("#endEyebrow").textContent,
      open: document.querySelector("#endScreen").classList.contains("is-open"),
      red: document.querySelector("#endScreen").classList.contains("is-core-demolished"),
      standing: state.cores.filter((core) => core.active).map((core) => core.faction)
    };
  });
  const passed = !result.endedTooEarly && result.state === "ended" && result.open && !result.red
    && result.title === "\u6218\u573a\u5f52\u4f60" && result.standing.join(",") === "gang" && errors.length === 0;
  console.log(JSON.stringify({ passed, result, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
