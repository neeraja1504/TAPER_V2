/* Retakes the screenshots used by the in-app help (docs/help/*.png).
 *
 *   python run.py --no-browser            (in another terminal)
 *   npm install --no-save puppeteer-core
 *   node tools/help_screenshots.mjs [http://127.0.0.1:8000] [path/to/chrome]
 *
 * Set TAPER_ROOT to the project folder if you run a copy of this script from somewhere else.
 * Uses a fresh browser profile, so the pictures show what a new reader sees. The "not translated yet"
 * picture uploads a copy of the sample paper with one extra comment line, so it counts as a new paper.
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.TAPER_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.argv[2] || "http://127.0.0.1:8000";
const chrome = process.argv[3] || process.env.CHROME_PATH ||
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
if (!chrome) throw new Error("Chrome was not found. Pass its path as the second argument or set CHROME_PATH.");
const OUT = path.join(ROOT, "docs", "help");
fs.mkdirSync(OUT, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--force-color-profile=srgb"] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 700 });
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
await page.evaluateOnNewDocument(() => document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "#toast{display:none!important}"; document.head.append(s); }));
const shot = (name, clip) => page.screenshot({ path: path.join(OUT, name), ...(clip ? { clip } : {}) });
const box = async (sel, pad = 12) => page.evaluate((s, p) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: Math.max(0, r.left - p), y: Math.max(0, r.top - p), width: Math.min(innerWidth, r.width + 2 * p), height: r.height + 2 * p }; }, sel, pad);
const tab = async t => { await page.evaluate(x => document.querySelector(`nav.tabs button[data-tab="${x}"]`).click(), t); await sleep(800); };
const papersReady = () => page.waitForFunction(() => !document.getElementById("panes").hidden && document.querySelectorAll("#pdfTr canvas").length > 0 && document.querySelectorAll("#pdfOrig canvas").length > 0, { timeout: 60000 });

await page.goto(base + "/index.html", { waitUntil: "networkidle2" });
await papersReady(); await sleep(1200);
await shot("read.png");

// a term popup
await page.evaluate(() => document.querySelector("#pdfTr .pdf-term").click()); await sleep(400);
const pop = await box("#termPop", 0);
await shot("term.png", { x: Math.max(0, pop.x - 120), y: Math.max(0, pop.y - 190), width: 760, height: pop.height + 230 });
await page.keyboard.press("Escape");

// a paper that is not translated yet: the sample source with a new title, built in the page with its own JSZip
const zipB64 = await page.evaluate(async () => {
  const z = await JSZip.loadAsync(await (await fetch("sample/sample-paper.zip")).arrayBuffer());
  const main = await z.file("main.tex").async("string");
  z.file("main.tex", main.replace("Grounding Answers in Retrieved Evidence", "Faithful Answers from Retrieved Evidence") + "\n% copy for the help screenshot\n");
  return z.generateAsync({ type: "base64" });
});
const tmp = path.join(os.tmpdir(), `taper-help-${Date.now()}.zip`);
fs.writeFileSync(tmp, Buffer.from(zipB64, "base64"));
await (await page.$("#zipInput")).uploadFile(tmp);
await page.waitForFunction(() => !document.getElementById("trPanel").hidden, { timeout: 30000 }); await sleep(600);
await shot("translate.png", { x: 0, y: 0, width: 1200, height: Math.min(700, (await box("#trPanel .card", 24)).y + (await box("#trPanel .card", 24)).height) });

await tab("settings");
{
  const a = await page.evaluate(() => { const c1 = document.getElementById("keyList").closest(".card").getBoundingClientRect(), c2 = document.getElementById("box-translator").closest(".card").getBoundingClientRect(); return { x: c1.left - 12, y: c1.top + scrollY - 12, width: c1.width + 24, height: c2.bottom - c1.top + 24 }; });
  await page.screenshot({ path: path.join(OUT, "keys.png"), clip: a, captureBeyondViewport: true });
  const b = await page.evaluate(() => { const c = document.getElementById("libList").closest(".card").getBoundingClientRect(); return { x: c.left - 12, y: c.top + scrollY - 12, width: c.width + 24, height: c.height + 24 }; });
  await page.screenshot({ path: path.join(OUT, "stored.png"), clip: b, captureBeyondViewport: true });
}

await tab("plan");
{
  const c = await page.evaluate(() => { const a = document.querySelector("#view-plan .view-head").getBoundingClientRect(), b = document.getElementById("profileForm").getBoundingClientRect(); return { x: a.left - 16, y: a.top + scrollY - 12, width: a.width + 32, height: b.bottom - a.top + 28 }; });
  await page.screenshot({ path: path.join(OUT, "plan.png"), clip: c, captureBeyondViewport: true });
}
fs.rmSync(tmp, { force: true });
await browser.close();
console.log("wrote", fs.readdirSync(OUT).filter(f => f.endsWith(".png")).map(f => `${f} ${(fs.statSync(path.join(OUT, f)).size / 1024 | 0)} KB`).join(", "));
