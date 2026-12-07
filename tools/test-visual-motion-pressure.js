const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('[data-difficulty="deadlock"]').click();
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(1800);
    const home = window.__coreBattle.state().cores.find((c) => c.faction === "gang");
    for (let i = 0; i < 6; i += 1) {
      window.__coreBattle.spawnUnit("fur", i % 3 === 0 ? "howler" : "claw", home.x - 185 + i * 13, home.y - 70 + i * 24);
    }
    window.__coreBattle.attackCore("gang", home.maxHp * 0.72, "fur");
  });
  await page.waitForTimeout(40);

  const before = await page.evaluate(() => {
    const canvas = document.querySelector("#gameCanvas");
    const context = canvas.getContext("2d");
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let signature = 2166136261;
    for (let i = 0; i < data.length; i += 197) {
      signature ^= data[i];
      signature = Math.imul(signature, 16777619);
    }
    return {
      signature: signature >>> 0,
      crisis: Number(getComputedStyle(document.querySelector("#crisisOverlay")).opacity),
      vignetteAnimation: getComputedStyle(document.querySelector(".canvas-vignette")).animationName,
      lowClass: document.querySelector('[data-status="gang"]').classList.contains("is-low"),
      battlePressure: window.__coreBattle.state().battlePressure
    };
  });
  await page.waitForTimeout(1150);
  const after = await page.evaluate(() => {
    const canvas = document.querySelector("#gameCanvas");
    const context = canvas.getContext("2d");
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let colored = 0;
    let signature = 2166136261;
    for (let i = 0; i < data.length; i += 197) {
      if (data[i] !== data[i + 1] || data[i + 1] !== data[i + 2]) colored += 1;
      signature ^= data[i];
      signature = Math.imul(signature, 16777619);
    }
    return {
      signature: signature >>> 0,
      colored,
      crisis: Number(getComputedStyle(document.querySelector("#crisisOverlay")).opacity),
      vignetteOpacity: Number(getComputedStyle(document.querySelector(".canvas-vignette")).opacity),
      hitClass: document.querySelector('[data-status="gang"]').classList.contains("is-hit"),
      pressureClass: document.querySelector("#battleStage").classList.contains("is-under-pressure"),
      battlePressure: window.__coreBattle.state().battlePressure
    };
  });
  await page.screenshot({ path: "verify-visual-motion-pressure.png", fullPage: true });
  const passed = before.signature !== after.signature && after.colored > 300
    && before.vignetteAnimation === "fieldBreathe" && before.lowClass
    && before.lowClass && after.crisis > 0.2 && after.pressureClass && after.battlePressure > before.battlePressure
    && errors.length === 0;
  console.log(JSON.stringify({ passed, before, after, errors }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
