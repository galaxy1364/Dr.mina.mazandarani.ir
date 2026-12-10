/**
 * شواهد بصری چرخهٔ WEB-PERF-002 — اسکرین‌شات «قبل/بعد»
 * اجرا: NODE_PATH=/home/z/my-project/scripts/node_modules node scripts/perf-cycle-shots.mjs before|after
 * خروجی: docs/evidence/perf-cycle/<برچسب>/*.png
 */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "/home/z/.agent-browser/browsers/chrome-158.0.8127.107/chrome";
const BASE = "http://localhost:3000";
const label = process.argv[2] ?? "before";
const OUT = `/home/z/my-project/docs/evidence/perf-cycle/${label}`;
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});

/** منتظر شدن تا انیمیشن‌های ورود کامل شوند (محتوای reveal نمایان) */
async function settle(page, ms = 2600) {
  await new Promise((r) => setTimeout(r, ms));
}

const shots = [
  // [نام فایل, عرض, ارتفاع, اسکرول تا سلکتور]
  ["home-mobile-hero.png", 375, 812, null],
  ["home-mobile-services.png", 375, 812, "#services"],
  ["home-mobile-gallery.png", 375, 812, "#gallery"],
  ["home-mobile-booking.png", 375, 812, "#booking"],
  ["home-mobile-contact.png", 375, 812, "#contact"],
  ["home-mobile-cinema-mid.png", 375, 812, "#location-cinema"],
  ["home-desktop-hero.png", 1440, 900, null],
  ["home-desktop-pricing.png", 1440, 900, "#pricing"],
  ["service-implant-mobile-hero.png", 375, 812, null],
];

for (const [name, width, height, sel] of shots) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/${name.startsWith("service") ? "services/implant" : ""}`, {
    waitUntil: "networkidle2",
    timeout: 60000,
  });
  await settle(page);
  if (sel) {
    // اسکرول تدریجی تا بخش هدف — تا انیمیشن‌های reveal فعال شوند
    await page.evaluate(async (selector) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const target = el.getBoundingClientRect().top + window.scrollY - 70;
      const steps = 14;
      for (let i = 1; i <= steps; i++) {
        window.scrollTo(0, (target * i) / steps);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, target);
    }, sel);
    // سینما: عمداً در میانهٔ تئاتر اسکرول (۵۰٪ ارتفاع ۳۸۰vh) ثبت شود
    if (sel === "#location-cinema") {
      await page.evaluate(async () => {
        const el = document.querySelector("#location-cinema");
        if (!el) return;
        const start = el.getBoundingClientRect().top + window.scrollY;
        const mid = start + el.offsetHeight * 0.55;
        const steps = 22;
        for (let i = 1; i <= steps; i++) {
          window.scrollTo(0, (mid * i) / steps);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, mid);
      });
    }
    await settle(page, 1400);
  } else {
    await settle(page, 3200);
  }
  await page.screenshot({ path: `${OUT}/${name}` });
  console.log("SHOT", name);
  await page.close();
}

await browser.close();
console.log("DONE", label);
