const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

const wait = (page, milliseconds) => page.waitForTimeout(milliseconds);

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 850 }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__coreBattle));
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await wait(page, 100);

  await page.evaluate(() => {
    window.__coreBattle.setLevel(3);
    window.__coreBattle.grantResources(2400);
    for (const faction of ["fur", "thanos"]) window.__coreBattle.setFactionResources(faction, 0);
    window.__coreBattle.checkVictory(false);
  });

  const buildMode = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const core = state.cores.find((entry) => entry.faction === "gang");
    const territory = window.__coreBattle.territory("gang")[0];
    window.__coreBattle.centerCamera(core.x / window.__coreBattle.buildingRules().world.width,
      core.y / window.__coreBattle.buildingRules().world.height);
    const points = [
      { x: core.x + territory.rx * 0.48, y: core.y - territory.ry * 0.18 },
      { x: core.x + territory.rx * 0.58, y: core.y + territory.ry * 0.12 }
    ];
    const rect = document.querySelector("#gameCanvas").getBoundingClientRect();
    const camera = window.__coreBattle.state().camera;
    return { points: points.map((point) => ({ x: point.x - camera.x + rect.left, y: point.y - camera.y + rect.top })) };
  });
  await page.locator('[data-build="banner"]').click();
  const armed = await page.evaluate(() => ({
    active: document.querySelector('[data-build="banner"]').classList.contains("is-active"),
    hint: document.querySelector("#placementHint").textContent
  }));
  for (const point of buildMode.points) await page.mouse.click(point.x, point.y);
  await wait(page, 80);
  const placedTwice = await page.evaluate(() => ({
    active: document.querySelector('[data-build="banner"]').classList.contains("is-active"),
    count: window.__coreBattle.state().buildings.filter((entry) => entry.active && entry.type === "banner" && entry.faction === "gang").length
  }));
  await page.locator('[data-build="banner"]').click();
  const disarmed = await page.evaluate(() => ({
    active: document.querySelector('[data-build="banner"]').classList.contains("is-active"),
    hintVisible: document.querySelector("#placementHint").classList.contains("is-visible")
  }));

  const placement = await page.evaluate(() => {
    const state = window.__coreBattle.state();
    const core = state.cores.find((entry) => entry.faction === "gang");
    const territory = window.__coreBattle.territory("gang")[0];
    const inside = { x: core.x - territory.rx * 0.28, y: core.y + territory.ry * 0.48 };
    const edge = { x: core.x + territory.rx * 0.87, y: core.y + territory.ry * 0.18 };
    const outside = { x: core.x + territory.rx * 1.95, y: core.y };
    const insideCheck = window.__coreBattle.canPlaceBuilding("banner", inside.x, inside.y);
    const edgeCheck = window.__coreBattle.canPlaceBuilding("banner", edge.x, edge.y);
    const outsideCheck = window.__coreBattle.canPlaceBuilding("banner", outside.x, outside.y);
    const placed = true;
    window.__coreBattle.refreshConsole();
    const after = window.__coreBattle.state();
    const banners = after.buildings
      .filter((entry) => entry.active && entry.type === "banner")
      .map((entry) => ({ id: entry.id, faction: entry.faction, x: entry.x, y: entry.y }));
    return { inside, edge, outside, insideCheck, edgeCheck, outsideCheck, placed, banners };
  });

  const capture = await page.evaluate(async () => {
    const waitForSnapshot = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const before = window.__coreBattle.state();
    const banner = before.buildings.find((entry) => entry.active && entry.type === "banner" && entry.faction === "gang");
    if (!banner) return { missingBanner: true };
    window.__coreBattle.invalidateTerritoryControl();
    await waitForSnapshot();
    const ownerBefore = window.__coreBattle.recordTerritoryOwnerAt(banner.x, banner.y);
    const beforeControl = window.__coreBattle.territoryControl(true);
    const captured = window.__coreBattle.captureBanner(banner.id, "fur");
    window.__coreBattle.invalidateTerritoryControl();
    await waitForSnapshot();
    const ownerAfter = window.__coreBattle.recordTerritoryOwnerAt(banner.x, banner.y);
    const afterControl = window.__coreBattle.territoryControl(true);
    window.__coreBattle.refreshConsole();
    const after = window.__coreBattle.state();
    const updated = after.buildings.find((entry) => entry.id === banner.id);
    return {
      banner,
      ownerBefore,
      ownerAfter,
      beforeControl,
      afterControl,
      captured,
      updated,
      badge: document.querySelector("#territoryBadge").textContent,
      gameState: after.gameState
    };
  });

  const victory = await page.evaluate(async () => {
    const waitForSnapshot = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const before = window.__coreBattle.state();
    if (before.gameState !== "playing") return { preEnded: true, state: before.gameState };
    const rules = window.__coreBattle.buildingRules();
    const world = rules.world;
    const target = rules.control.target;
    const step = rules.control.step;
    const occupiedBefore = window.__coreBattle.territoryControl(true).occupied;
    const spacing = step * 4;
    let added = 0;

    for (let y = spacing / 2; y < world.height && added < 240; y += spacing) {
      for (let x = spacing / 2; x < world.width && added < 240; x += spacing) {
        const alternate = Math.round(y / spacing) % 2 ? spacing / 2 : 0;
        const point = { x: x + alternate, y };
        if (!window.__coreBattle.insideTerritory("fur", point.x, point.y, 0)) continue;
        window.__coreBattle.addBannerForTest("fur", point.x, point.y);
        added += 1;
      }
    }

    window.__coreBattle.invalidateTerritoryControl();
    await waitForSnapshot();
    const beforeCheck = window.__coreBattle.territoryControl(true);
    window.__coreBattle.checkVictory();
    const state = window.__coreBattle.state();
    return {
      state: state.gameState,
      title: document.querySelector("#endTitle").textContent,
      eyebrow: document.querySelector("#endEyebrow").textContent,
      visible: document.querySelector("#endScreen").classList.contains("is-open"),
      added,
      occupiedBefore,
      beforeCheck,
      target,
      currentControl: window.__coreBattle.territoryControl(true)
    };
  });

  await page.screenshot({ path: "verify-banner-control.png", fullPage: true });
  const placementOk = placement.insideCheck.ok && placement.edgeCheck.ok && !placement.outsideCheck.ok
    && placement.placed && placement.banners.length === 2 && placement.banners.every((entry) => entry.faction === "gang");
  const buildModeOk = armed.active && armed.hint.includes("\u65d7\u5e1c") && placedTwice.active
    && placedTwice.count === 2 && !disarmed.active && !disarmed.hintVisible;
  const captureOk = !capture.missingBanner && capture.updated?.id === placement.banners[0]?.id
    && capture.captured?.faction === "fur" && capture.captured.active && capture.updated?.faction === "fur"
    && capture.updated.hp > 0;
  const territoryTransfer = capture.ownerBefore === "gang" && capture.ownerAfter === "fur"
    && capture.afterControl.counts.fur > capture.beforeControl.counts.fur
    && capture.afterControl.shares.fur.share < capture.afterControl.target;
  const territoryWin = !victory.preEnded && victory.state === "ended" && victory.visible
    && victory.eyebrow === "TERRITORY ASCENDANCY" && victory.title.includes("\u7EDF\u6CBB\u5927\u9646")
    && victory.beforeCheck.shares.fur.share >= victory.target;
  const passed = placementOk && buildModeOk && captureOk && territoryTransfer && territoryWin && errors.length === 0;

  console.log(JSON.stringify({
    passed,
    placementOk,
    buildModeOk,
    buildMode: { armed, placedTwice, disarmed },
    captureOk,
    territoryTransfer,
    territoryWin,
    placement,
    capture: {
      ...capture,
      beforeControl: capture.beforeControl && {
        counts: capture.beforeControl.counts,
        shares: capture.beforeControl.shares,
        target: capture.beforeControl.target
      }
    },
    victory,
    errors
  }, null, 2));
  await browser.close();
  if (!passed) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
