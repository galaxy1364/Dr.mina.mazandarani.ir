/**
 * G6 — آزمون ابزاری دسترس‌پذیری (axe-core 4.14) + آزمون Reflow 320px
 * اجرا از /tmp/a11y-run: NODE_PATH=/tmp/a11y-run/node_modules node scripts/a11y-audit.mjs
 * خروجی شواهد: docs/evidence/a11y-axe.json + a11y-reflow.txt
 */
import puppeteer from "puppeteer-core";
import { readFileSync, writeFileSync } from "node:fs";

const CHROME = "/home/z/.agent-browser/browsers/chrome-158.0.8127.107/chrome";
const AXE = readFileSync("/tmp/a11y-run/node_modules/axe-core/axe.min.js", "utf8");
const BASE = "http://localhost:3000";
const EV = "/home/z/my-project/docs/evidence";

const PAGES = [
  { name: "home", url: "/" },
  { name: "service-implant", url: "/services/implant" },
  { name: "service-orthodontics", url: "/services/orthodontics" },
  { name: "article-implant-aftercare", url: "/education/implant-aftercare" },
  { name: "privacy", url: "/privacy" },
  { name: "terms", url: "/terms" },
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});

const report = { generatedAt: new Date().toISOString(), pages: [], reflow: [] };

for (const p of PAGES) {
  const page = await browser.newPage();
  await page.setViewport({ width: 375, height: 812 }); // موبایل واقع‌گرا
  await page.goto(BASE + p.url, { waitUntil: "networkidle2", timeout: 60000 });

  // هیدریشن کامل و انیمیشن‌ها: صبر تا پایداری DOM
  await new Promise((r) => setTimeout(r, 2500));

  await page.evaluate(AXE);
  const results = await page.evaluate(() =>
    window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    })
  );

  const violations = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.length,
    sample: v.nodes.slice(0, 3).map((n) => (n.target || []).join(" ") || n.html?.substring(0, 80)),
  }));
  report.pages.push({
    name: p.name,
    url: p.url,
    violationsCount: violations.length,
    violations,
    passes: results.passes.length,
  });
  console.log(`AXE ${p.name}: ${violations.length} violations (${results.passes.length} passes)`);
  for (const v of violations) console.log(`   [${v.impact}] ${v.id} ×${v.nodes} — ${v.help}`);

  // آزمون Reflow 320px (WCAG 1.4.10): بدون اسکرول افقی در عرض 320
  await page.setViewport({ width: 320, height: 800 });
  await new Promise((r) => setTimeout(r, 1200));
  const reflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
  }));
  report.reflow.push({ name: p.name, ...reflow });
  console.log(`REFLOW ${p.name}: ${reflow.scrollWidth}px vs ${reflow.innerWidth}px → ${reflow.horizontalOverflow ? "OVERFLOW!" : "OK"}`);

  await page.close();
}

await browser.close();
writeFileSync(`${EV}/a11y-axe.json`, JSON.stringify(report, null, 2));
const rl = report.reflow.map((r) => `${r.horizontalOverflow ? "FAIL" : "PASS"}  ${r.name}: scrollWidth=${r.scrollWidth} innerWidth=${r.innerWidth}`).join("\n");
writeFileSync(`${EV}/a11y-reflow.txt`, `# WCAG 1.4.10 Reflow 320px — ${new Date().toISOString()}\n${rl}\n`);
console.log("\nSAVED: docs/evidence/a11y-axe.json + a11y-reflow.txt");
