/**
 * سنجهٔ واقعی LCP/FCP/TBT در Chrome — بدون شبیه‌سازی
 * اجرا: NODE_PATH=/home/z/my-project/scripts/node_modules node scripts/real-web-vitals.mjs
 */
import puppeteer from "puppeteer-core";

const CHROME = "/home/z/.agent-browser/browsers/chrome-158.0.8127.107/chrome";
const URL = process.argv[2] ?? "http://localhost:3000/";
const W = Number(process.argv[3] ?? 375);
const H = Number(process.argv[4] ?? 812);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H });

await page.evaluateOnNewDocument(() => {
  window.__vit = { lcp: 0, lcpEl: "", fcp: 0, cls: 0, tbt: 0 };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.entryType === "largest-contentful-paint") {
        window.__vit.lcp = e.startTime;
        window.__vit.lcpEl =
          (e.element?.tagName ?? "?") +
          "." +
          String(e.element?.className ?? "").split(" ").slice(0, 3).join(".");
        (window.__vit.lcpLog ??= []).push(
          e.startTime.toFixed(0) + "ms → " + (e.element?.tagName ?? "?") + " " +
          String(e.element?.className ?? "").split(" ").slice(0, 3).join(".") +
          " size=" + (e.size ?? 0)
        );
      }
    }
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.name === "first-contentful-paint") window.__vit.fcp = e.startTime;
      if (e.entryType === "layout-shift" && !e.hadRecentInput) window.__vit.cls += e.value;
      if (e.entryType === "longtask") window.__vit.tbt += Math.max(0, e.duration - 50);
    }
  }).observe({ type: "paint", buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.entryType === "layout-shift" && !e.hadRecentInput) window.__vit.cls += e.value;
      if (e.entryType === "longtask") window.__vit.tbt += Math.max(0, e.duration - 50);
    }
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries())
      if (e.entryType === "longtask") window.__vit.tbt += Math.max(0, e.duration - 50);
  }).observe({ type: "longtask", buffered: true });
});

await page.goto(URL, { waitUntil: "networkidle2", timeout: 60000 });
await new Promise((r) => setTimeout(r, 4000));
const vit = await page.evaluate(() => ({ ...window.__vit, lcpLog: (window.__vit.lcpLog ?? []).slice(-6) }));
console.log(JSON.stringify({ viewport: `${W}x${H}`, ...vit, lcpEl: vit.lcpEl }, null, 1));
await browser.close();
