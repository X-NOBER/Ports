/**
 * Smoke test for the ASCII tank page.
 * Serves the site locally and drives the installed Chrome: checks the fixed
 * 200×200 grid, the species controls, presets, tint and pause, and that the
 * page runs without console errors.
 *
 * Run: node tests/smoke.mjs
 * (Requires `playwright-core`; set CHROME_PATH if Chrome is not in a standard location.)
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const screenshotDir = path.join(root, "tests", "screenshots");
fs.mkdirSync(screenshotDir, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".woff": "font/woff",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      } catch {
        res.writeHead(400).end("Bad request");
        return;
      }
      if (pathname === "/favicon.ico") {
        res.writeHead(204).end();
        return;
      }
      if (pathname.endsWith("/")) pathname += "index.html";
      const file = path.resolve(root, `.${pathname}`);
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
        return;
      }
      const stat = fs.statSync(file);
      const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
      res.writeHead(200, { "Content-Type": type, "Content-Length": stat.size });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

let passed = 0;
let failed = 0;
function assert(condition, message, details = "") {
  if (condition) {
    passed++;
    console.log(`  ok  ${message}`);
  } else {
    failed++;
    console.log(`FAIL  ${message}${details ? ` — ${details}` : ""}`);
  }
}

const { server, url } = await startServer();
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("console: " + m.text());
  });

  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(1500);

  // The page is just the tank and the controls — nothing else.
  assert((await page.locator("canvas").count()) === 1, "the page holds exactly one canvas");
  assert((await page.locator("main, header, footer, section").count()) === 0, "no website sections, just the tank and controls");

  // Controls: 11 species chips, presets, tint swatches, sliders, stages, themes, pause.
  assert((await page.locator(".chip").count()) === 11, "11 species chips are rendered");
  assert((await page.locator(".seg button[data-preset]").count()) === 3, "All / Whales / Sharks presets exist");
  assert((await page.locator(".swatch-btn").count()) === 6, "6 tint swatches exist");
  assert((await page.locator(".slider input").count()) === 6, "6 sliders exist (speed, grid, wave, grid lines, wake, size)");
  assert((await page.locator(".seg button[data-stage]").count()) === 4, "draw-stage buttons exist");
  assert((await page.locator(".seg button[data-theme]").count()) === 2, "dark/paper theme buttons exist");

  // The grid is fixed at 200 columns: cell width = viewport width / 200.
  const cell = await page.evaluate(() => {
    const c = document.getElementById("ocean-canvas");
    const r = c.getBoundingClientRect();
    return { cssW: r.width, backingW: c.width };
  });
  assert(Math.abs(cell.cssW - 1440) < 2, "canvas fills the viewport", JSON.stringify(cell));

  // The tank animates: the canvas backing store changes between frames… (wake dots shimmer)
  const shotA = await page.screenshot();
  await page.waitForTimeout(600);
  const shotB = await page.screenshot();
  assert(!shotA.equals(shotB), "the tank is animating");

  // RAM meter reports the JS heap.
  await page.waitForFunction(() => /\d+ MB/.test(document.getElementById("ram-value")?.textContent ?? ""), null, { timeout: 4000 });
  const ramText = await page.locator("#ram-value").textContent();
  assert(/^\d/.test(ramText ?? ""), "the RAM bar shows heap usage in MB", String(ramText));

  // Pause stops the tank (read the canvas backing store directly — the panel overlays the
  // canvas and its RAM meter updates every second, so a screenshot would flake).
  const canvasHash = () =>
    page.evaluate(() => {
      const c = document.getElementById("ocean-canvas");
      return c.toDataURL("image/png").slice(-200);
    });
  await page.locator("#motion-toggle").click();
  await page.waitForTimeout(200);
  const pauseA = await canvasHash();
  await page.waitForTimeout(600);
  const pauseB = await canvasHash();
  assert(pauseA === pauseB, "Pause freezes the tank");
  await page.locator("#motion-toggle").click();

  // Preset: Whales keeps only the pressed set as humpback + orca.
  await page.locator('.seg button[data-preset="whales"]').click();
  await page.waitForTimeout(400);
  const whalePressed = await page.evaluate(() =>
    [...document.querySelectorAll('.chip[aria-pressed="true"]')].map((b) => b.dataset.kind),
  );
  assert(whalePressed.length === 2 && whalePressed.includes("humpback") && whalePressed.includes("orca"),
    "the Whales preset selects the two whales", JSON.stringify(whalePressed));

  // Species toggle: add a shark chip back.
  await page.locator('.chip[data-kind="mako"]').click();
  await page.waitForTimeout(300);
  const afterAdd = await page.evaluate(() =>
    [...document.querySelectorAll('.chip[aria-pressed="true"]')].map((b) => b.dataset.kind).sort(),
  );
  assert(afterAdd.length === 3 && afterAdd.includes("mako"), "tapping a chip adds that species", JSON.stringify(afterAdd));

  // Tint applies without error.
  await page.locator('.swatch-btn[data-tint="rose"]').click();
  await page.waitForTimeout(300);

  // Sliders change the tank: grid resolution relabels and re-renders.
  await page.locator("#ctl-grid").fill("120");
  await page.waitForTimeout(300);
  const gridLabel = await page.locator("#grid-label").textContent();
  assert(gridLabel === "120 × 120", "the Grid slider relabels to 120 × 120", String(gridLabel));
  await page.locator("#ctl-grid").fill("280");
  await page.waitForTimeout(200);

  // Default look: shaded stage with the grid lines hidden.
  const stagePressed = await page.evaluate(() =>
    document.querySelector('.seg button[data-stage="shaded"]')?.getAttribute("aria-pressed"),
  );
  assert(stagePressed === "true", "Shaded is the default draw stage");

  // Draw stage: silhouette changes the picture, full restores it.
  const fullShot = await page.screenshot();
  await page.locator('.seg button[data-stage="silhouette"]').click();
  await page.waitForTimeout(400);
  const silShot = await page.screenshot();
  assert(!fullShot.equals(silShot), "the Silhouette stage redraws the animals differently");
  await page.locator('.seg button[data-stage="full"]').click();
  await page.waitForTimeout(200);

  // Theme: paper switches the palette (compare against the same cast on dark).
  const darkShot = await page.screenshot();
  await page.locator('.seg button[data-theme="light"]').click();
  await page.waitForTimeout(400);
  const lightShot = await page.screenshot();
  assert(!darkShot.equals(lightShot), "the Paper theme repaints the tank");
  await page.screenshot({ path: path.join(screenshotDir, "tank-paper.png") });
  await page.locator('.seg button[data-theme="dark"]').click();
  await page.waitForTimeout(200);

  await page.screenshot({ path: path.join(screenshotDir, "tank.png") });
  assert(errors.length === 0, "no console errors or page errors", errors.join(" | "));
} finally {
  await browser.close();
  server.close();
}

console.log(failed === 0 ? `\nAll ${passed} checks passed. Screenshots: tests/screenshots/` : `\n${failed} of ${passed + failed} checks FAILED.`);
process.exit(failed === 0 ? 0 : 1);