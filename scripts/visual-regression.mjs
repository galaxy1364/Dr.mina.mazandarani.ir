#!/usr/bin/env node
/**
 * WEB-E2E-002 — Visual Regression خودکار مرورگری (MD-WEB-GLOBAL-001)
 *
 * روش صادقانهٔ تصویربرداری در سایتی با انیمیشن وابسته به اسکرول:
 *   1) صفحه گام‌به‌گام (۶۰۰px < ارتفاع viewport) اسکرول می‌شود و در هر موقعیت،
 *      پس از ~۳۵۰ms تثبیت حلقه‌های rAF، اسکرین‌شات «همان چیزی که کاربر می‌بیند»
 *      گرفته می‌شود → فریم‌های واقعی regression.
 *   2) پس از پیمایش، برای نمای کلی چیدمان، revealهای باقی‌مانده با همان کلاس
 *      نهایی موتور (rv-in) به وضعیت پایانی برده شده و fullPage گرفته می‌شود.
 *      (توجه مستند: بخش‌های scroll-driven مثل سینمای لوکیشن در fullPage از بالا
 *      وضعیت «قبل از ورود» را نشان می‌دهند — مرجع حقیقت فریم‌های گام ۱ است.)
 *   3) صحت هر PNG (موجودیت + حجم + ابعاد IHDR) و شمارش خطاهای کنسول ثبت می‌شود.
 *
 * اعتبارسنجی blankness فریم‌ها: scripts/check-frames-blank.py (گزارش جداگانه)
 *
 * خروجی: docs/evidence/visual-regression/<run-id>/
 * اجرا:  bun scripts/visual-regression.mjs [baseURL]
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, statSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.argv[2] || "http://localhost:3000";
const ROOT = process.cwd();
const RUN_ID = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const OUT_DIR = join(ROOT, "docs", "evidence", "visual-regression", RUN_ID);
mkdirSync(OUT_DIR, { recursive: true });

const ROUTES = [
  { path: "/", label: "home" },
  { path: "/services/implant", label: "service-implant" },
  { path: "/services/veneer", label: "service-veneer" },
  { path: "/education/implant-aftercare", label: "article-implant-aftercare" },
  { path: "/privacy", label: "privacy" },
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const MIN_PNG_BYTES = 8_000;

function ab(...args) {
  return execFileSync("agent-browser", args, {
    encoding: "utf8",
    timeout: 120_000,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function pngSize(file) {
  const buf = readFileSync(file);
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function run() {
  const results = [];
  ab("set", "viewport", "1440", "900");
  ab("open", `${BASE}/`);
  try { ab("wait", "--load", "networkidle"); } catch { /* ادامه */ }

  for (const vp of VIEWPORTS) {
    ab("set", "viewport", String(vp.width), String(vp.height));
    for (const route of ROUTES) {
      const rec = {
        route: route.path,
        viewport: vp.name,
        size: `${vp.width}x${vp.height}`,
        title: "",
        errors: 0,
        frames: 0,
        frameDir: "",
        overview: "",
        overviewBytes: 0,
        forcedReveals: 0,
        status: "FAIL",
        note: "",
      };
      try {
        ab("open", `${BASE}${route.path}`);
        try { ab("wait", "--load", "networkidle"); } catch { rec.note = "networkidle timeout (ادامه) "; }
        try { rec.title = ab("get", "title").trim(); } catch { /* بدون عنوان */ }
        try {
          const errs = ab("errors").trim();
          rec.errors = /no (page )?errors/i.test(errs) || errs === "" ? 0 : errs.split("\n").filter(Boolean).length;
        } catch { rec.errors = -1; }

        // گام ۱ — پیمایش و فریم‌برداری در هر موقعیت (دید واقعی کاربر)
        const framesDir = join(OUT_DIR, "frames", `${route.label}--${vp.name}`);
        mkdirSync(framesDir, { recursive: true });
        rec.frameDir = `docs/evidence/visual-regression/${RUN_ID}/frames/${route.label}--${vp.name}`;
        let height = 6000;
        try {
          height = Number(ab("eval", "document.body.scrollHeight").trim().replace(/[^\d]/g, "")) || 6000;
        } catch { /* پیش‌فرض */ }
        const step = vp.height - 100;
        let idx = 0;
        for (let y = 0; y <= height; y += step) {
          try {
            ab("eval", `window.scrollTo({top:${y},behavior:'instant'})`);
            ab("wait", "350");
            const fp = join(framesDir, `pos${String(idx).padStart(3, "0")}.png`);
            ab("screenshot", fp);
            idx++;
          } catch { break; }
        }
        rec.frames = idx;

        // گام ۲ — نمای کلی: reveal باقی‌مانده با کلاس نهایی موتور + fullPage از بالا
        try {
          const out = ab(
            "eval",
            "(function(){var u=[...document.querySelectorAll('.rv:not(.rv-in)')];u.forEach(function(e){e.classList.add('rv-in')});return u.length})()"
          ).trim();
          rec.forcedReveals = Number(out.replace(/[^\d]/g, "")) || 0;
        } catch { /* ادامه */ }
        ab("wait", "900");
        const op = join(OUT_DIR, `${route.label}--${vp.name}.png`);
        ab("screenshot", "--full", op);
        const st = statSync(op);
        rec.overview = `docs/evidence/visual-regression/${RUN_ID}/${route.label}--${vp.name}.png`;
        rec.overviewBytes = st.size;

        const dims = pngSize(op);
        rec.status = idx >= 1 && rec.overviewBytes >= MIN_PNG_BYTES && dims && dims.width === vp.width ? "PASS" : "FAIL";
      } catch (err) {
        rec.note += String(err.message).slice(0, 200);
      }
      results.push(rec);
      console.log(
        `${rec.status}  ${rec.route}  [${rec.viewport}]  frames:${rec.frames}  overview:${rec.overviewBytes}B  forced:${rec.forcedReveals}  errors:${rec.errors}`
      );
    }
  }

  ab("close");

  const pass = results.filter((r) => r.status === "PASS").length;
  const lines = [
    `# WEB-E2E-002 Visual Regression — run ${RUN_ID}`,
    `base: ${BASE}`,
    `روش: فریم‌های viewport-محور (دید واقعی کاربر) + نمای کلی fullPage پس از reveal کامل`,
    `نتیجه: ${pass}/${results.length} PASS`,
    "",
    ...results.map(
      (r) =>
        `${r.status}  ${r.route}  [${r.viewport} ${r.size}]  فریم‌ها:${r.frames} (${r.frameDir})  overview:${r.overviewBytes}B  forced-reveal:${r.forcedReveals}  خطاها:${r.errors}  عنوان: ${r.title || "-"}  ${r.note}`
    ),
    "",
    "اعتبارسنجی blankness همهٔ فریم‌ها: python3 scripts/check-frames-blank.py <run-id>",
  ];
  writeFileSync(join(ROOT, "docs", "evidence", "visual-regression", `summary-${RUN_ID}.txt`), lines.join("\n"), "utf8");
  writeFileSync(
    join(ROOT, "docs", "evidence", "visual-regression", `summary-${RUN_ID}.json`),
    JSON.stringify({ runId: RUN_ID, base: BASE, pass, total: results.length, results }, null, 2),
    "utf8"
  );
  console.log(`\nSUMMARY: ${pass}/${results.length} PASS — شواهد: docs/evidence/visual-regression/${RUN_ID}/`);
  if (pass !== results.length) process.exitCode = 1;
}

run();
