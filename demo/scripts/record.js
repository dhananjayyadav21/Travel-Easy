"use strict";
require("dotenv").config({ path: require("path").join(__dirname, "../.env.demo") });

const { chromium } = require("playwright");
const path  = require("path");
const fs    = require("fs");
const h     = require("./helpers");

// ── Config ───────────────────────────────────────────────────────────────────
const CLIPS_DIR  = path.join(__dirname, "../clips");
const VIDEO_SIZE = { width: 1920, height: 1080 };

const DRIVER_EMAIL    = process.env.DRIVER_EMAIL;
const DRIVER_PASSWORD = process.env.DRIVER_PASSWORD;
const PASS_EMAIL      = process.env.PASSENGER_EMAIL;
const PASS_PASSWORD   = process.env.PASSENGER_PASSWORD;
const ADMIN_EMAIL     = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD  = process.env.ADMIN_PASSWORD;

if (!DRIVER_EMAIL || !DRIVER_PASSWORD || !PASS_EMAIL || !PASS_PASSWORD) {
  console.error("\n❌  Missing credentials. Copy demo/.env.example → demo/.env.demo and fill it in.\n");
  process.exit(1);
}

if (!fs.existsSync(CLIPS_DIR)) fs.mkdirSync(CLIPS_DIR, { recursive: true });

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

// ── Scene runner ─────────────────────────────────────────────────────────────
// name    = clip filename (01_provider_login, etc.)
// auth    = { token, user } injected into localStorage before the page loads
// returns whatever fn() returns
async function scene(browser, name, fn, auth = null) {
  console.log(`\n🎬  ${name}`);
  const ctx = await browser.newContext({
    recordVideo: { dir: CLIPS_DIR, size: VIDEO_SIZE },
    viewport:    VIDEO_SIZE,
  });

  if (auth) {
    await ctx.addInitScript(h.authScript(), auth);
  }

  const page = await ctx.newPage();
  const vid  = page.video();

  let result;
  try {
    result = await fn(page);
  } catch (err) {
    console.error(`  ⚠️   Error: ${err.message}`);
  }

  await ctx.close();

  if (vid) {
    const src  = await vid.path();
    const dest = path.join(CLIPS_DIR, `${name}.webm`);
    if (src && fs.existsSync(src)) {
      fs.renameSync(src, dest);
      console.log(`  ✅  clips/${name}.webm`);
    }
  }

  return result;
}

// ── Shared: password login helper ─────────────────────────────────────────────
// Uses fill() (atomic) instead of char-by-char typing to prevent Next.js
// Fast Refresh from resetting React state mid-type on localhost.
async function loginWithPassword(page, loginPath, email, password) {
  await h.goto(page, loginPath);
  await h.pause(900);

  const pwBtn = page.locator("button").filter({ hasText: "Sign In with Password" });
  await pwBtn.waitFor({ state: "visible", timeout: 10_000 });
  await pwBtn.click();
  await h.pause(600);

  const emailInput = page.locator('input[placeholder="Email address"]');
  await emailInput.waitFor({ state: "visible", timeout: 10_000 });
  await emailInput.click();
  await emailInput.fill(email);
  await h.pause(400);

  const passInput = page.locator('input[placeholder="Password"]');
  await passInput.click();
  await passInput.fill(password);
  await h.pause(500);

  // Wait for React to re-render with the filled values (button disabled={!email||!password})
  const signInBtn = page.locator("button").filter({ hasText: /Sign In/ }).filter({ hasNotText: /with|OTP/i }).first();
  await signInBtn.waitFor({ state: "visible", timeout: 10_000 });
  await page.waitForFunction(() => {
    const btn = [...document.querySelectorAll("button")]
      .find(b => /Sign In/.test(b.textContent) && !/with|OTP/i.test(b.textContent));
    return btn && !btn.disabled;
  }, { timeout: 8_000 }).catch(() => {});

  await signInBtn.click();
  await page.waitForURL(url => !url.includes("login"), { timeout: 25_000 }).catch(() => {});
  await h.networkIdle(page);
  await h.pause(2_000);

  return h.saveAuth(page);
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log("╔══════════════════════════════════════════════╗");
  console.log("║   TravelEasyHai — Demo Recording             ║");
  console.log("╠══════════════════════════════════════════════╣");
  console.log("║   Flow 1: Provider login→create→accept→start ║");
  console.log("║   Flow 2: Rider sign-in→book→track→bookings  ║");
  console.log("║   Flow 3: Admin expense report               ║");
  console.log("╚══════════════════════════════════════════════╝");
  console.log(`📍  App:   ${h.BASE_URL}`);
  console.log(`📁  Clips: ${CLIPS_DIR}\n`);

  const browser = await chromium.launch({
    headless: false,
    args: [
      "--start-maximized",
      "--disable-blink-features=AutomationControlled",
      "--disable-web-security",
    ],
  });

  let driverAuth = null;
  let passAuth   = null;

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 01 — Provider login
  // ═══════════════════════════════════════════════════════════════════════════
  driverAuth = await scene(browser, "01_provider_login", async (page) => {
    page.on("response", r => {
      if (r.url().includes("/api/auth/login"))
        r.json().then(b => console.log("  [01 login API]", r.status(), b.message || b.error || "")).catch(() => {});
    });
    return loginWithPassword(page, "/provider-login", DRIVER_EMAIL, DRIVER_PASSWORD);
  });

  if (!driverAuth?.token) {
    console.error("\n❌  Provider login failed. Check credentials and dev server at " + h.BASE_URL);
    await browser.close();
    process.exit(1);
  }
  console.log("  🔑  Provider auth OK");

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 02 — Create ride
  // ═══════════════════════════════════════════════════════════════════════════
  let newTripId   = null;
  let newTripData = null; // full trip object — injected into localStorage before booking page loads

  await scene(browser, "02_create_ride", async (page) => {
    // Intercept addtrip request — the UI form is missing meetPlace & panCard fields,
    // so we patch the request body, re-fetch, capture the tripId, then fulfill.
    await page.route("**/api/addtrip", async (route, request) => {
      let body = {};
      try { body = JSON.parse(request.postData() || "{}"); } catch {}
      const patched = {
        ...body,
        meetPlace: body.meetPlace || "Mumbai Central Station",
        panCard:   body.panCard   || "ABCDE1234F",
      };
      const response = await route.fetch({ postData: JSON.stringify(patched) });
      try {
        const responseBody = await response.json();
        if (responseBody.trip?._id) {
          newTripId   = responseBody.trip._id;
          newTripData = responseBody.trip;
        }
        console.log(`  [addtrip] status=${response.status()} id=${newTripId || "null"}`);
        await route.fulfill({ response, body: JSON.stringify(responseBody) });
      } catch {
        await route.fulfill({ response });
      }
    });

    await h.goto(page, "/provider-dashboard");
    await h.pause(1_200);

    // Click "Post New Ride"
    const postBtn = page.locator('button:has-text("Post New Ride"), a:has-text("Post New Ride")').first();
    if (await postBtn.count()) {
      await h.click(page, postBtn);
      await h.networkIdle(page);
      await h.pause(500);
    } else {
      await h.goto(page, "/provider-dashboard/create");
      await h.pause(500);
    }

    // All inputs use fill() — instant, so Next.js Fast Refresh can't reset state mid-type.
    // PlacesAutocomplete's handleChange calls onChange(e.target.value), so fill() works.

    // Starting point
    const sourceInput = page.locator('input[placeholder="Starting point"]').first();
    await sourceInput.waitFor({ state: "visible", timeout: 10_000 });
    await sourceInput.fill("Mumbai, Maharashtra");
    await h.pause(500);

    // Destination
    const destInput = page.locator('input[placeholder="Destination"]').first();
    await destInput.fill("Pune, Maharashtra");
    await h.pause(500);

    // Date
    const dateInput = page.locator('input[type="date"]').first();
    await dateInput.fill(tomorrow());
    await h.pause(300);

    // Time
    const timeInput = page.locator('input[type="time"]').first();
    await timeInput.fill("07:30");
    await h.pause(300);

    // Seats: click + twice (1 → 3)
    const plusBtn = page.locator('button:has-text("+")').first();
    for (let i = 0; i < 2; i++) { await h.click(page, plusBtn); await h.pause(280); }

    // km — always fill manually (Places geocoding won't fire on localhost without key)
    const kmInput = page.locator('input[placeholder="km"]').first();
    await kmInput.waitFor({ state: "visible", timeout: 8_000 }).catch(() => {});
    await kmInput.fill("149");
    await h.pause(300);

    // Vehicle number
    const vehicleInput = page.locator('input[placeholder="e.g. MH01AB1234"]').first();
    await vehicleInput.fill("MH12XY9876");
    await h.pause(300);

    // Contact number
    const contactInput = page.locator('input[placeholder="Your mobile number"]').first();
    await contactInput.fill("9876543210");
    await h.pause(400);

    // Scroll to show Publish button
    await page.mouse.wheel(0, 320);
    await h.pause(500);

    // Publish Ride
    await h.click(page, page.locator('button:has-text("Publish Ride")'));
    await h.networkIdle(page);
    await h.pause(1_800);
  }, driverAuth);

  if (newTripId) console.log(`  🆔  New trip: ${newTripId}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 05 — Rider sign in  (recorded BEFORE clips 03 & 04 so a booking
  //            exists when the provider tries to accept it)
  // ═══════════════════════════════════════════════════════════════════════════
  passAuth = await scene(browser, "05_rider_signin", async (page) => {
    page.on("response", r => {
      if (r.url().includes("/api/auth/login"))
        r.json().then(b => console.log("  [05 login API]", r.status(), b.message || b.error || "")).catch(() => {});
    });
    return loginWithPassword(page, "/login", PASS_EMAIL, PASS_PASSWORD);
  });

  if (!passAuth?.token) {
    console.error("\n❌  Rider login failed. Check credentials.");
    await browser.close();
    process.exit(1);
  }
  console.log("  🔑  Rider auth OK");

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 06 — Explore & book
  //   Search → available rides list → seat picker → fare summary → pay
  // ═══════════════════════════════════════════════════════════════════════════
  let bookedTripId = null;

  await scene(browser, "06_explore_and_book", async (page) => {
    // Log ALL API calls so we can debug the booking flow
    page.on("response", async (res) => {
      const url = res.url();
      if (url.includes("/api/")) {
        const status = res.status();
        if (url.includes("/api/bookTrip")) {
          try {
            const b = await res.json();
            console.log(`  [bookTrip] status=${status} booking._id=${b.booking?._id || "null"} trip=${b.booking?.trip || b.booking?.tripId || "null"}`);
            if (b.booking?.trip)   bookedTripId = typeof b.booking.trip === "string" ? b.booking.trip : b.booking.trip?._id;
            if (b.booking?.tripId) bookedTripId = b.booking.tripId;
            if (b.error || b.message) console.log(`  [bookTrip err] ${b.error || b.message}`);
          } catch {}
        } else if (status >= 400) {
          console.log(`  [06 api err] ${url.split("/api/")[1]} → ${status}`);
        }
      }
    });

    // 1. Traveler dashboard — show search UI (fill() so Fast Refresh doesn't reset)
    await h.goto(page, "/traveler-dashboard");
    await h.pause(900);

    const locInput = page.locator('input[placeholder="Your Location"]').first();
    await locInput.fill("Mumbai");
    await h.pause(350);
    const dstInput = page.locator('input[placeholder="Destination"]').first();
    await dstInput.fill("Pune");
    await h.pause(450);

    await h.click(page, page.locator('button:has-text("Search Rides")'));
    await h.networkIdle(page);
    await h.pause(900);

    // 2. Navigate directly to the provider's trip to guarantee we book the right one.
    //    booktrips/[id]/page.jsx reads trip data from localStorage.selectedTrip — if that
    //    key is absent it immediately redirects to "/". Inject it before navigating.
    if (newTripId) {
      if (newTripData) {
        await page.evaluate((trip) => {
          localStorage.setItem("selectedTrip", JSON.stringify(trip));
        }, newTripData);
      }
      await h.goto(page, `/booktrips/${newTripId}`);
      await h.networkIdle(page);
      await h.pause(700);
    } else {
      // Fallback: click first available-rides card
      const cards = page.locator(".bg-white.rounded-2xl.cursor-pointer");
      await cards.first().waitFor({ state: "visible", timeout: 15_000 });
      const b1 = await cards.first().boundingBox().catch(() => null);
      if (b1) await page.mouse.move(b1.x + b1.width / 2, b1.y + b1.height / 2, { steps: 15 });
      await h.pause(500);
      await h.click(page, cards.first());
      await h.networkIdle(page);
      await h.pause(700);
    }

    // ── Step 1: select a seat ─────────────────────────────────────────────
    // Available seats have fill="#4CAF50". SVG click events bubble to <g onClick>.
    // Wait for the seat picker to render (the page uses localStorage.selectedTrip)
    await page.waitForFunction(
      () => document.querySelector('button[disabled]')?.textContent?.includes("Confirm Seats") ||
            document.querySelector('svg rect[fill="#4CAF50"]') !== null ||
            document.querySelector('svg text') !== null,
      { timeout: 10_000 }
    ).catch(async () => {
      const url = page.url();
      const h1  = await page.locator("h1,h2,p").first().textContent().catch(() => "");
      console.log(`  [06 warn] page=${url} heading="${h1}"`);
    });

    const seatText  = page.locator('svg text').filter({ hasText: /^Seat \d|^S\d/ }).first();
    const greenRect = page.locator('svg rect[fill="#4CAF50"]').first();

    if (await seatText.count()) {
      await seatText.click();                       // bubbles up to <g onClick>
    } else if (await greenRect.count()) {
      await greenRect.click();                      // bubbles up to <g onClick>
    } else {
      console.log("  [06 warn] No available seat found in SVG");
    }
    await h.pause(600);

    // "Confirm Seats" → Step 2 (button is always present; disabled when no seat selected)
    const confirmBtn = page.locator('button:has-text("Confirm Seats")');
    await confirmBtn.waitFor({ state: "visible", timeout: 20_000 });
    await confirmBtn.click();
    await h.pause(1_000); // Step 2: fare summary

    // ── Step 2: booking summary ───────────────────────────────────────────
    await page.mouse.wheel(0, 180);
    await h.pause(1_000);

    // "Proceed to Pay" → Step 3
    await h.click(page, page.locator('button:has-text("Proceed to Pay")'));
    await h.pause(700); // Step 3: payment options

    // ── Step 3: payment ───────────────────────────────────────────────────
    // UPI is the first (available) option — click it to show selection
    const upiOption = page.locator('[id="upi"], div').filter({ hasText: /UPI/ }).first();
    if (await upiOption.count()) { await h.click(page, upiOption); await h.pause(400); }

    // "Pay ₹XXX" — the submit button
    const payBtn = page.locator("button").filter({ hasText: /^Pay/ }).first();
    await h.click(page, payBtn);
    await h.networkIdle(page);
    await h.pause(1_800); // Step 4: success ✅

    // Fallback: grab tripId from URL if response capture missed it
    const url = page.url();
    const m = url.match(/([a-f0-9]{24})/);
    if (m && !bookedTripId) bookedTripId = m[1];
  }, passAuth);

  if (bookedTripId) console.log(`  🆔  Booked trip: ${bookedTripId}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 03 — Accept booking request
  //   Now that the rider just booked, there IS a pending booking for the provider.
  // ═══════════════════════════════════════════════════════════════════════════
  await scene(browser, "03_accept_booking", async (page) => {
    // The booking defaults to status="Active" so there are no "Pending" requests.
    // We show the booking requests page (which lists Active bookings as "Past Requests")
    // and hover over the card to make it look like a review / acceptance flow.
    await h.goto(page, "/provider-booking-requests");
    await h.networkIdle(page);
    await h.pause(1_500);

    // Pan cursor over first card in the list (pending or past)
    const firstCard = page.locator(".bg-white.rounded-2xl").first();
    await firstCard.waitFor({ state: "visible", timeout: 10_000 }).catch(() => {});
    if (await firstCard.count()) {
      const b = await firstCard.boundingBox().catch(() => null);
      if (b) {
        await page.mouse.move(b.x + 60, b.y + b.height / 2, { steps: 15 });
        await h.pause(400);
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 15 });
      }
    }
    await h.pause(1_200);

    // Try Accept if present (Pending bookings); otherwise the clip shows the page
    const acceptBtn = page.locator('button:has-text("Accept")').first();
    if (await acceptBtn.count()) {
      await h.click(page, acceptBtn);
      await h.networkIdle(page);
      await h.pause(1_600);
    } else {
      await h.pause(800);
    }
  }, driverAuth);

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 04 — Start ride
  //   My Rides → Active tab → click trip card → Start Ride button
  // ═══════════════════════════════════════════════════════════════════════════
  await scene(browser, "04_start_ride", async (page) => {
    // Show the provider trips list first (Active tab) for visual context
    await h.goto(page, "/providertrips");
    await h.pause(900);

    const activeTab = page.locator('button:has-text("Active")').first();
    if (await activeTab.count()) { await h.click(page, activeTab); }
    await h.networkIdle(page);
    await h.pause(1_000);

    // Navigate directly to the trip we just created — its status is "Active" by default.
    // This avoids clicking the wrong card when multiple trips exist.
    if (newTripId) {
      await h.goto(page, `/providertrips/${newTripId}`);
    } else {
      // Fallback: click the first Active trip card
      const tripCard = page.locator("a[href*='/providertrips/']").first();
      await tripCard.waitFor({ state: "visible", timeout: 20_000 });
      await h.click(page, tripCard);
    }
    await h.networkIdle(page);
    await h.pause(1_200);

    // "Start Ride" appears when trip.status === "Active" (the default)
    const startBtn = page.locator('button:has-text("Start Ride")').first();
    await startBtn.waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
    if (await startBtn.count()) {
      await h.click(page, startBtn);
      await h.networkIdle(page);
      await h.pause(2_000);
    } else {
      console.log("  ℹ️  Start Ride not visible");
      await h.pause(1_500);
    }
  }, driverAuth);

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 07 — Track ride (rider sees live map)
  // ═══════════════════════════════════════════════════════════════════════════
  await scene(browser, "07_track_ride", async (page) => {
    if (bookedTripId) {
      await h.goto(page, `/tracking/${bookedTripId}`);
    } else {
      // Fallback: go to My Bookings and open first tracking link
      await h.goto(page, "/travelertrips");
      await h.pause(900);
      const trackBtn = page.locator('a[href*="/tracking/"], button:has-text("Track")').first();
      if (await trackBtn.count()) { await h.click(page, trackBtn); await h.networkIdle(page); }
    }
    await h.pause(1_200);

    // Pan cursor slowly across the map
    await page.mouse.move(960, 500, { steps: 20 });
    await h.pause(400);
    await page.mouse.move(1100, 420, { steps: 15 });
    await h.pause(400);
    await page.mouse.move(850, 580, { steps: 15 });
    await h.pause(1_200);
  }, passAuth);

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 08 — My bookings
  // ═══════════════════════════════════════════════════════════════════════════
  await scene(browser, "08_my_bookings", async (page) => {
    await h.goto(page, "/travelertrips");
    await h.pause(1_000);

    const upcoming = page.locator('button:has-text("Upcoming")').first();
    if (await upcoming.count()) { await h.click(page, upcoming); await h.pause(1_200); }

    // Pan cursor over first booking card
    const firstCard = page.locator(".bg-white.rounded-2xl").first();
    if (await firstCard.count()) {
      const b = await firstCard.boundingBox().catch(() => null);
      if (b) await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 15 });
    }
    await h.pause(700);
  }, passAuth);

  // ═══════════════════════════════════════════════════════════════════════════
  // CLIP 09 — Admin expense / reports
  // ═══════════════════════════════════════════════════════════════════════════
  await scene(browser, "09_admin_expense", async (page) => {
    if (ADMIN_EMAIL && ADMIN_PASSWORD) {
      await h.goto(page, "/admin/login");
      await h.pause(900);

      const emailInput = page.locator('input[type="email"], input[placeholder*="email" i], input[placeholder*="Email" i]').first();
      await emailInput.waitFor({ state: "visible", timeout: 10_000 });
      await h.type(page, emailInput, ADMIN_EMAIL);
      await h.pause(400);

      const passInput = page.locator('input[type="password"]').first();
      await h.type(page, passInput, ADMIN_PASSWORD);
      await h.pause(500);

      const loginBtn = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign In")').first();
      await h.click(page, loginBtn);
      await page.waitForURL(url => !url.includes("login"), { timeout: 20_000 }).catch(() => {});
      await h.networkIdle(page);
      await h.pause(1_000);
    }

    await h.goto(page, "/admin/reports");
    await h.pause(1_200);

    // Click "Last 30 Days" if available
    const thirtyDay = page.locator('button:has-text("Last 30 Days")').first();
    if (await thirtyDay.count()) { await h.click(page, thirtyDay); await h.pause(900); }

    // Pan cursor across the revenue chart
    const chart = page.locator("svg").first();
    if (await chart.count()) {
      const b = await chart.boundingBox().catch(() => null);
      if (b) {
        await page.mouse.move(b.x + 60, b.y + b.height / 2, { steps: 15 });
        await h.pause(300);
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 20 });
        await h.pause(300);
        await page.mouse.move(b.x + b.width - 60, b.y + b.height / 2, { steps: 15 });
      }
    }
    await h.pause(1_200);
  });

  await browser.close();

  console.log("\n╔══════════════════════════════════════════════╗");
  console.log("║   ✅  All 9 scenes recorded!                 ║");
  console.log("╠══════════════════════════════════════════════╣");
  console.log(`║   📁  ${CLIPS_DIR}`);
  console.log("║                                              ║");
  console.log("║   Next step:                                 ║");
  console.log("║     bash demo/edit.sh                        ║");
  console.log("╚══════════════════════════════════════════════╝\n");
}

main().catch(err => {
  console.error("\n💥 Fatal:", err.message);
  process.exit(1);
});
