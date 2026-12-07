const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(450);

  const overlay = page.locator("#crisisOverlay");
  const initial = await page.evaluate(() => ({
    crisis: Number(document.querySelector("#crisisOverlay").style.getPropertyValue("--crisis") || 0),
    opacity: Number(getComputedStyle(document.querySelector("#crisisOverlay")).opacity)
  }));

  await page.evaluate(() => window.__coreBattle.attackCore("gang", 800, "fur"));
  await page.waitForTimeout(650);
  const wounded = await page.evaluate(() => ({
    crisis: window.__coreBattle.state().crisisLevel,
    displayed: Number(document.querySelector("#crisisOverlay").style.getPropertyValue("--crisis")),
    opacity: Number(getComputedStyle(document.querySelector("#crisisOverlay")).opacity)
  }));

  await page.evaluate(() => window.__coreBattle.attackCore("gang", 480, "fur"));
  await page.waitForTimeout(650);
  const critical = await page.evaluate(() => ({
    crisis: window.__coreBattle.state().crisisLevel,
    displayed: Number(document.querySelector("#crisisOverlay").style.getPropertyValue("--crisis")),
    opacity: Number(getComputedStyle(document.querySelector("#crisisOverlay")).opacity),
    isCritical: document.querySelector("#crisisOverlay").classList.contains("is-critical")
  }));

  const core = await page.evaluate(() => {
    const home = window.__coreBattle.state().cores.find((entry) => entry.faction === "gang");
    const world = window.__coreBattle.buildingRules().world;
    window.__coreBattle.centerCamera(home.x / world.width, home.y / world.height);
    return home;
  });
  await page.waitForTimeout(220);
  const canvasBox = await page.locator("#gameCanvas").boundingBox();
  const camera = await page.evaluate(() => window.__coreBattle.state().camera);
  const point = {
    x: canvasBox.x + core.x - camera.x,
    y: canvasBox.y + core.y - camera.y
  };
  await page.locator("#demolishButton").tap();
  const client = await context.newCDPSession(page);
  for (let strike = 0; strike < 20; strike += 1) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: point.x, y: point.y }]
    });
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(700);

  const result = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const home = state.cores.find((entry) => entry.faction === "gang");
    const screen = document.querySelector("#endScreen");
    const styles = getComputedStyle(screen);
    const title = document.querySelector("#endTitle").textContent;
    const button = document.querySelector("#playAgainButton");
    return {
      gameState: state.gameState,
      coreActive: home.active,
      coreHp: home.hp,
      endOpen: screen.classList.contains("is-open"),
      redScreen: screen.classList.contains("is-core-demolished"),
      backgroundImage: styles.backgroundImage,
      backgroundColor: styles.backgroundColor,
      title,
      crisis: Number(document.querySelector("#crisisOverlay").style.getPropertyValue("--crisis") || 0),
      buttonVisible: button.getBoundingClientRect().width > 0 && button.getBoundingClientRect().height > 0,
      buttonInViewport: button.getBoundingClientRect().bottom <= window.innerHeight
    };
  });
  await page.screenshot({ path: "verify-crisis-core-demolish-mobile.png", fullPage: true });
  await page.locator("#playAgainButton").tap();
  await page.waitForTimeout(250);
  const afterReturn = await page.evaluate(() => ({
    startOpen: document.querySelector("#startScreen").classList.contains("is-open"),
    endOpen: document.querySelector("#endScreen").classList.contains("is-open"),
    redScreen: document.querySelector("#endScreen").classList.contains("is-core-demolished")
  }));

  const crisisRises = initial.crisis < 0.04 && wounded.crisis > 0.3 && critical.crisis > wounded.crisis + 0.15;
  const opacityCapped = critical.opacity <= 0.72;
  const demolishPassed = result.gameState === "ended" && !result.coreActive && result.coreHp === 0
    && result.endOpen && result.redScreen && /red|rgb\(/.test(result.backgroundImage + result.backgroundColor)
    && result.title === "\u6838\u5fc3\u5df2\u62c6\u9664" && result.crisis < 0.01 && result.buttonVisible && result.buttonInViewport;
  const returnPassed = afterReturn.startOpen && !afterReturn.endOpen && !afterReturn.redScreen;
  const passed = crisisRises && opacityCapped && demolishPassed && returnPassed && errors.length === 0;
  console.log(JSON.stringify({
    passed, initial, wounded, critical, crisisRises, opacityCapped, result, afterReturn,
    demolishPassed, returnPassed, errors
  }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
