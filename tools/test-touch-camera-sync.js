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
  await page.waitForTimeout(1500);
  const canvasBox = await page.locator("#gameCanvas").boundingBox();
  const client = await context.newCDPSession(page);
  const sample = () => page.evaluate(() => {
    const canvas = document.querySelector("#gameCanvas");
    const context = canvas.getContext("2d");
    const transform = context.getTransform();
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const displayCanvas = document.createElement("canvas");
    displayCanvas.width = canvas.width;
    displayCanvas.height = canvas.height;
    displayCanvas.getContext("2d").drawImage(canvas, 0, 0);
    const displayPixels = displayCanvas.getContext("2d").getImageData(0, 0, displayCanvas.width, displayCanvas.height).data;
    let signature = 2166136261;
    let displaySignature = 2166136261;
    for (let index = 0; index < pixels.length; index += 101) {
      signature ^= pixels[index];
      signature = Math.imul(signature, 16777619);
      displaySignature ^= displayPixels[index];
      displaySignature = Math.imul(displaySignature, 16777619);
    }
    const state = window.__coreBattle.state();
    return {
      signature: signature >>> 0,
      displaySignature: displaySignature >>> 0,
      transform: { a: transform.a, b: transform.b, c: transform.c, d: transform.d, e: transform.e, f: transform.f },
      camera: state.camera,
      timer: document.querySelector("#timerValue").textContent
    };
  });
  const startX = canvasBox.x + canvasBox.width * 0.55;
  const startY = canvasBox.y + canvasBox.height * 0.48;
  const endX = canvasBox.x + canvasBox.width * 0.12;
  const endY = canvasBox.y + canvasBox.height * 0.42;
  const centerSamples = [];
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: startX, y: startY }] });
  const samples = [await sample()];
  centerSamples.push(await page.evaluate(() => {
    const canvas = document.querySelector("#gameCanvas");
    const context = canvas.getContext("2d");
    return Array.from(context.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data);
  }));
  for (let step = 1; step <= 10; step += 1) {
    const ratio = step / 10;
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: startX + (endX - startX) * ratio, y: startY + (endY - startY) * ratio }]
    });
    await page.waitForTimeout(32);
    samples.push(await sample());
    centerSamples.push(await page.evaluate(() => {
      const canvas = document.querySelector("#gameCanvas");
      const context = canvas.getContext("2d");
      return Array.from(context.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data);
    }));
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(500);
  const final = await sample();
  const cameraSignatures = new Set(samples.map((entry) => `${entry.camera.x}:${entry.camera.y}`)).size;
  const canvasSignatures = new Set(samples.map((entry) => entry.signature)).size;
  const displaySignatures = new Set(samples.map((entry) => entry.displaySignature)).size;
  const centerSignatures = new Set(centerSamples.map((pixel) => pixel.join(","))).size;
  const moved = final.camera.x !== samples[0].camera.x && final.camera.y !== samples[0].camera.y;
  const fullyRendered = samples.every((entry) => entry.camera.renderedRevision === entry.camera.revision);
  const revisionAdvance = final.camera.renderedRevision > samples[0].camera.renderedRevision;
  const cleanTransforms = samples.concat(final).every((entry) =>
    entry.transform.a === 1 && entry.transform.b === 0 && entry.transform.c === 0 &&
    entry.transform.d === 1 && entry.transform.e === 0 && entry.transform.f === 0
  );
  const synced = cameraSignatures >= 8 && canvasSignatures >= 6 && displaySignatures >= 6 &&
    centerSignatures >= 1 && fullyRendered && revisionAdvance && cleanTransforms;
  console.log(JSON.stringify({ moved, synced, fullyRendered, revisionAdvance, cleanTransforms, cameraSignatures, canvasSignatures, displaySignatures, centerSignatures, start: samples[0], end: final, errors }, null, 2));
  await page.screenshot({ path: "verify-touch-camera-sync.png", fullPage: true });
  await browser.close();
  if (!moved || !synced || errors.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
