const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

const browserPath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = "http://127.0.0.1:4178/?debug=1";

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="gang"]').click();
  await page.locator("#deployButton").click();
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__coreBattle.setLevel(2);
    window.__coreBattle.grantResources(2000);
    window.__coreBattle.centerCamera(0.16, 0.52);
  });
  await page.waitForTimeout(100);

  const canvas = page.locator("#gameCanvas");
  const box = await canvas.boundingBox();
  const start = { x: box.x + box.width * 0.34, y: box.y + box.height * 0.58 };
  const path = [
    start,
    { x: start.x + 48, y: start.y - 34 },
    { x: start.x + 104, y: start.y - 35 },
    { x: start.x + 154, y: start.y + 2 }
  ];
  await page.locator('[data-build="wall"]').click();
  await page.mouse.move(path[0].x, path[0].y);
  await page.mouse.down();
  for (let segment = 1; segment < path.length; segment += 1) {
    const from = path[segment - 1];
    const to = path[segment];
    for (let step = 1; step <= 8; step += 1) {
      const amount = step / 8;
      await page.mouse.move(from.x + (to.x - from.x) * amount, from.y + (to.y - from.y) * amount);
    }
  }
  await page.mouse.up();
  await page.waitForTimeout(150);

  const state = await page.evaluate(() => window.__coreBattle.state());
  const walls = state.buildings.filter((building) => building.faction === "gang" && building.type === "wall" && building.active);
  const bent = walls.find((building) => building.points?.length >= 3);
  if (!bent) throw new Error("mouse drag did not create a bent wall");
  const sampledTurns = bent.points.filter((point, index, all) => {
    if (!index || index === all.length - 1) return false;
    const previous = all[index - 1];
    const next = all[index + 1];
    return Math.abs((next.y - point.y) * (point.x - previous.x) - (next.x - point.x) * (point.y - previous.y)) > 15;
  }).length;
  if (!sampledTurns) throw new Error("bent wall trajectory was flattened");

  console.log(JSON.stringify({ points: bent.points.length, turns: sampledTurns, length: bent.wallLength, walls: walls.length, camera: state.camera, errors }, null, 2));
  await page.screenshot({ path: "verify-bent-wall-input.png", fullPage: true });
  await browser.close();
  if (errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
