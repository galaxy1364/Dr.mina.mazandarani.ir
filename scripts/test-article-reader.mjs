/** آزمون کارکردی خوانندهٔ مقاله — مسیر import پویا (WEB-PERF-002) */
import puppeteer from "puppeteer-core";

const CHROME = "/home/z/.agent-browser/browsers/chrome-158.0.8127.107/chrome";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
const errors = [];
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));
page.on("console", (m) => m.type() === "error" && errors.push("CONSOLE: " + m.text()));

await page.goto("http://localhost:3000/", { waitUntil: "networkidle2", timeout: 60000 });

// اسکرول تا بخش آموزش و کلیک روی اولین کارت
await page.evaluate(async () => {
  const el = document.querySelector("#education");
  if (!el) throw new Error("education section missing");
  window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 100);
});
await new Promise((r) => setTimeout(r, 1200));

const cardClicked = await page.evaluate(() => {
  const btn = document.querySelector('#education button[aria-label^="مطالعه مقاله"]');
  if (!btn) return false;
  btn.click();
  return true;
});
await new Promise((r) => setTimeout(r, 250));

const skeletonShown = await page.evaluate(() => !!document.querySelector('[role="dialog"][aria-modal] .animate-pulse'));
await new Promise((r) => setTimeout(r, 900));

const result = await page.evaluate(() => {
  const dlg = document.querySelector('article[role="dialog"], div[role="dialog"]');
  if (!dlg) return { dialog: false };
  const text = dlg.textContent || "";
  return {
    dialog: true,
    hasIntro: text.includes("ایمپلنت") || text.length > 200,
    hasTips: text.includes("نکات کاربردی"),
    hasWarning: text.includes("هشدار مهم"),
    hasBookingCta: text.includes("رزرو نوبت"),
    length: text.length,
  };
});

// بستن با Escape
await page.keyboard.press("Escape");
await new Promise((r) => setTimeout(r, 400));
const closed = await page.evaluate(() => !document.querySelector('div[role="dialog"][aria-modal="true"]'));

console.log(JSON.stringify({ cardClicked, skeletonShown, result, closed, errors: errors.slice(0, 4) }, null, 1));
await browser.close();
