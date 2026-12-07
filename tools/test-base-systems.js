const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/?debug=1", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').tap();
  await page.locator("#deployButton").tap();
  await page.waitForTimeout(200);

  const initial = await page.evaluate(() => window.__coreBattle.state());
  await page.evaluate(() => window.__coreBattle.grantResources(739));
  await page.locator("#levelButton").click();
  await page.locator("#levelButton").click();
  const upgraded = await page.evaluate(() => window.__coreBattle.state());

  const placed = await page.evaluate(() => {
    window.__coreBattle.grantResources(900);
    const core = window.__coreBattle.state().cores.find((entry) => entry.faction === "gang");
    return {
      house: window.__coreBattle.placeBuilding("house", core.x + 95, core.y - 10),
      tower: window.__coreBattle.placeBuilding("tower", core.x - 100, core.y - 20),
      mine: window.__coreBattle.placeBuilding("mine", core.x + 15, core.y + 145)
    };
  });
  await page.waitForTimeout(200);
  const built = await page.evaluate(() => window.__coreBattle.state());

  const beforeDrag = built.camera;
  await page.mouse.move(780, 390);
  await page.mouse.down();
  await page.mouse.move(650, 330, { steps: 8 });
  await page.mouse.up();
  const afterDrag = (await page.evaluate(() => window.__coreBattle.state())).camera;

  const beforeSecondDrag = await page.evaluate(() => window.__coreBattle.state());
  await page.mouse.move(760, 360);
  await page.mouse.down();
  await page.mouse.move(880, 310, { steps: 8 });
  await page.mouse.up();
  const afterSecondDrag = (await page.evaluate(() => window.__coreBattle.state()));

  const touchDrags = await page.evaluate(() => {
    const source = document.querySelector("#gameCanvas");
    const rect = source.getBoundingClientRect();
    const drag = (pointerId, startX, startY, endX, endY, cancel = false) => {
      source.dispatchEvent(new PointerEvent("pointerdown", {
        bubbles: true, cancelable: true, pointerId, pointerType: "touch", isPrimary: true,
        clientX: rect.left + startX, clientY: rect.top + startY, button: 0
      }));
      for (let step = 1; step <= 6; step += 1) {
        const amount = step / 6;
        source.dispatchEvent(new PointerEvent("pointermove", {
          bubbles: true, cancelable: true, pointerId, pointerType: "touch", isPrimary: true,
          clientX: rect.left + startX + (endX - startX) * amount,
          clientY: rect.top + startY + (endY - startY) * amount, button: 0
        }));
      }
      source.dispatchEvent(new PointerEvent(cancel ? "pointercancel" : "pointerup", {
        bubbles: true, cancelable: true, pointerId, pointerType: "touch", isPrimary: true,
        clientX: rect.left + endX, clientY: rect.top + endY, button: 0
      }));
    };
    const before = window.__coreBattle.state().camera;
    drag(51, 520, 350, 300, 170);
    const once = window.__coreBattle.state().camera;
    drag(52, 280, 390, 520, 250);
    const twice = window.__coreBattle.state().camera;
    drag(53, 540, 210, 410, 150, true);
    const recovered = window.__coreBattle.state().camera;
    drag(54, 400, 300, 610, 420);
    const afterCancel = window.__coreBattle.state().camera;
    return { before, once, twice, recovered, afterCancel };
  });

  const beforeSampling = await page.evaluate(() => ({ ...window.__coreBattle.state(), units: window.__coreBattle.state().units.map(({ x, y, faction }) => ({ x, y, faction })) }));
  await page.waitForTimeout(1200);
  const afterSampling = await page.evaluate(() => ({ ...window.__coreBattle.state(), units: window.__coreBattle.state().units.map(({ x, y, faction }) => ({ x, y, faction })) }));
  const pix = await page.evaluate(() => {
    const source = document.querySelector("#gameCanvas");
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext("2d");
    context.drawImage(source, 0, 0);
    return context.getImageData(0, 0, canvas.width, canvas.height).data.reduce((sum, value, index) => sum + (index % 4 === 3 ? value : 0), 0);
  });

  const buildings = Object.fromEntries(["house", "tower", "mine"].map((type) => [type, built.buildings.filter((building) => building.type === type && building.faction === "gang" && building.active).length]));
  const miner = built.units.find((unit) => unit.faction === "gang" && unit.isMiner);
  const houseCard = await page.locator('[data-build="house"]').evaluate((element) => element.classList.contains("is-disabled"));
  const passed = initial.level === 1 && initial.populationCap === 15 && upgraded.level === 3 && upgraded.populationCap === 25 &&
    buildings.house === 1 && buildings.tower === 1 && buildings.mine === 1 && built.houseCount === 1 && built.towerCount === 1 && built.mineCount === 1 &&
    Boolean(miner) && !houseCard && beforeDrag.x !== afterDrag.x && beforeDrag.y !== afterDrag.y &&
    beforeSecondDrag.camera.x !== afterSecondDrag.camera.x && beforeSampling.timer === afterSampling.timer &&
    beforeSampling.gameState === "playing" && afterSampling.gameState === "playing" && pix > 0 &&
    JSON.stringify(touchDrags.once) !== JSON.stringify(touchDrags.before) &&
    JSON.stringify(touchDrags.twice) !== JSON.stringify(touchDrags.once) &&
    JSON.stringify(touchDrags.afterCancel) !== JSON.stringify(touchDrags.recovered);
  console.log(JSON.stringify({ passed, initial: { level: initial.level, populationCap: initial.populationCap }, upgraded: { level: upgraded.level, populationCap: upgraded.populationCap }, placed, buildings, miner: Boolean(miner), houseCard, camera: { beforeDrag, afterDrag, beforeSecondDrag: beforeSecondDrag.camera, afterSecondDrag: afterSecondDrag.camera, touchDrags }, sample: { before: beforeSampling.units, after: afterSampling.units, timer: beforeSampling.timer }, pix, errors }, null, 2));
  await page.screenshot({ path: "verify-base-systems.png", fullPage: true });
  await browser.close();
  if (!passed || errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
