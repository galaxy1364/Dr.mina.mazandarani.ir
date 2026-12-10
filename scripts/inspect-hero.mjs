/** بررسی زندهٔ هیرو: آیا تصویر/عناصر واقعاً رندر شده‌اند؟ */
import puppeteer from "puppeteer-core";

const CHROME = "/home/z/.agent-browser/browsers/chrome-158.0.8127.107/chrome";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://localhost:3000/", { waitUntil: "networkidle2", timeout: 60000 });
await new Promise((r) => setTimeout(r, 3000));
const info = await page.evaluate(() => {
  const img = document.querySelector('img[src*="hero-doctor"], img[alt*="مینا"]');
  const h1 = document.querySelector("h1");
  const cs = (el) => {
    if (!el) return null;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      opacity: s.opacity,
      animation: s.animationName + " " + s.animationDelay + " " + s.animationPlayState,
      transform: s.transform.slice(0, 60),
      rect: `${Math.round(r.width)}x${Math.round(r.height)} @y=${Math.round(r.top)}`,
      display: s.display,
      visibility: s.visibility,
    };
  };
  return {
    img: img ? { src: img.currentSrc?.slice(-40), complete: img.complete, nw: img.naturalWidth, ...cs(img) } : "NOT-FOUND",
    h1: cs(h1),
    imgParentChain: img
      ? (() => {
          const chain = [];
          let n = img.parentElement;
          for (let i = 0; i < 4 && n; i++) {
            const s = getComputedStyle(n);
            chain.push(`${n.tagName}.${String(n.className).split(" ").slice(0,2).join(".")} op=${s.opacity} anim=${s.animationName}`);
            n = n.parentElement;
          }
          return chain;
        })()
      : [],
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
