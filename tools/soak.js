const { chromium } = require("C:/Users/SEEWO/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("http://127.0.0.1:4178/", { waitUntil: "networkidle" });
  await page.locator('.faction-card[data-faction="thanos"]').tap();
  await page.locator("#deployButton").tap();
  for (let i = 0; i < 25; i += 1) {
    const cards = page.locator(".unit-card:not(.is-disabled)");
    const count = await cards.count();
    if (count) await cards.nth(i % count).tap().catch(() => {});
    if (i === 12) await page.locator("#gameCanvas").tap({ position: { x: 1000, y: 500 } });
    await page.waitForTimeout(420);
  }
  await page.waitForTimeout(4000);
  const snapshot = await page.evaluate(() => ({
    timer: document.querySelector("#timerValue").textContent,
    cores: [...document.querySelectorAll("[data-status]")].map((row) => ({
      faction: row.dataset.status,
      hp: row.querySelector("[data-core-hp]").textContent,
      army: row.querySelector("[data-army-count]").textContent
    })),
    resource: document.querySelector("#resourceValue").textContent,
    skill: document.querySelector("#skillCharge").textContent
  }));
  const pixels = await page.locator("#gameCanvas").screenshot({ path: "verify-soak.png" }).then((buffer) => buffer.length);
  console.log(JSON.stringify({ snapshot, pixels, errors }, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
