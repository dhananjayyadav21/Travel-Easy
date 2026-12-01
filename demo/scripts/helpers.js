"use strict";
const cursorCode = require("./cursor");

const BASE_URL   = process.env.APP_URL || "https://traveleasyhai.vercel.app";
const CHAR_DELAY = 72; // ms per character (feels human)

// ── Cursor ───────────────────────────────────────────────────────────────────
async function injectCursor(page) {
  await page.evaluate(cursorCode).catch(() => {});
}

// ── Navigation ───────────────────────────────────────────────────────────────
async function goto(page, path) {
  await page.goto(BASE_URL + path, { waitUntil: "domcontentloaded" });
  await injectCursor(page);
  await networkIdle(page);
}

async function networkIdle(page) {
  await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});
}

// ── Human-like click (smooth cursor movement + waits) ────────────────────────
async function click(page, locator) {
  await locator.waitFor({ state: "visible", timeout: 15_000 });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("No bounding box");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y, { steps: 18 });
  await sleep(180);
  await page.mouse.click(x, y);
  await sleep(80);
}

// ── Human-like typing ────────────────────────────────────────────────────────
// Clicks to focus, selects all + deletes to clear (React sees keyboard events),
// then types char-by-char via page.keyboard which stays on the focused element.
async function type(page, locator, text, delay = CHAR_DELAY) {
  await locator.waitFor({ state: "visible", timeout: 15_000 });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("No bounding box");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y, { steps: 15 });
  await sleep(150);
  await page.mouse.click(x, y);       // focuses the element
  await sleep(100);
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Delete");
  await sleep(60);
  for (const ch of text) {
    await page.keyboard.type(ch);     // goes to focused element, React picks it up
    await sleep(delay + Math.random() * 20 - 10);
  }
}

// ── Google Places Autocomplete ───────────────────────────────────────────────
// Clicks input, types slowly, waits for dropdown, selects first suggestion.
async function placesType(page, placeholder, text) {
  const input = page.locator(`input[placeholder="${placeholder}"]`).first();
  await click(page, input);
  await sleep(300);
  for (const ch of text) {
    await page.keyboard.type(ch);
    await sleep(CHAR_DELAY + Math.random() * 20);
  }
  // Wait for .pac-container suggestions (Google Places dropdown)
  await page.waitForSelector(".pac-container .pac-item", { timeout: 8_000 })
    .catch(() => console.log("  ⚠️  No Places suggestions — continuing"));
  await sleep(600);
  await page.keyboard.press("ArrowDown");
  await sleep(200);
  await page.keyboard.press("Enter");
  await sleep(700);
}

// ── Auth persistence ─────────────────────────────────────────────────────────
async function saveAuth(page) {
  return page.evaluate(() => ({
    token: localStorage.getItem("token"),
    user:  localStorage.getItem("user"),
  }));
}

function authScript(auth) {
  // Returns an initScript function that injects saved auth into localStorage
  return (a) => {
    if (a && a.token) localStorage.setItem("token", a.token);
    if (a && a.user)  localStorage.setItem("user",  a.user);
  };
}

// ── Utilities ─────────────────────────────────────────────────────────────────
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// Scene-level pause (viewer can read the screen)
function pause(ms = 850) {
  return sleep(ms);
}

module.exports = {
  BASE_URL, goto, networkIdle, click, type, placesType,
  saveAuth, authScript, sleep, pause, injectCursor,
};
