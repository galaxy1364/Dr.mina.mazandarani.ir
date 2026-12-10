/**
 * QA Evidence Runner — MD-WEB-GLOBAL-001 (MD-WEB-028 / MD-WEB-029)
 * اجرای تست واقعی روی سرور محلی و ذخیرهٔ شواهد در docs/evidence/
 * اجرا: bun scripts/qa-md-web-001.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = "http://localhost:3000";
const EV = "/home/z/my-project/docs/evidence";
mkdirSync(EV, { recursive: true });

const SERVICES = ["implant", "orthodontics", "veneer", "bleaching", "root-canal", "kids", "gum", "checkup"];
const EDUCATION = [
  "implant-aftercare", "brushing-flossing", "whitening-guide", "extraction-aftercare",
  "kids-dental", "gum-health", "sensitive-teeth", "braces-care", "pregnancy-dental",
  "first-dentist-visit", "implant-vs-bridge", "smile-design-guide", "implant-one-day",
  "dental-anxiety", "root-canal-single-visit", "teeth-grinding", "gum-heart-link", "baby-tooth-decay",
];

const routes = [
  "/", "/privacy", "/terms", "/sitemap.xml", "/robots.txt", "/manifest.webmanifest",
  "/logo.svg", "/images/instagram/ig-composite-result.jpg", "/images/instagram/ig-laminate-beforeafter.jpg",
  "/images/instagram/ig-clinical-photo.jpg", "/images/instagram/ig-services-flyer.jpg",
  "/videos/clinic-intro.mp4",
  ...SERVICES.map((s) => `/services/${s}`),
  ...EDUCATION.map((s) => `/education/${s}`),
];

const results = [];
for (const r of routes) {
  try {
    const res = await fetch(BASE + r, { redirect: "manual" });
    const len = Number(res.headers.get("content-length") || 0);
    results.push({ route: r, status: res.status, len });
  } catch (e) {
    results.push({ route: r, status: "ERR", len: 0, err: String(e) });
  }
}
const fails = results.filter((r) => r.status !== 200);
const lines = results.map((r) => `${r.status === 200 ? "PASS" : "FAIL"}  ${r.status}  ${String(r.len).padStart(8)}B  ${r.route}`);
writeFileSync(`${EV}/routes.txt`, `# Route status — ${new Date().toISOString()}\n${lines.join("\n")}\n\nFAILED: ${fails.length}\n`);
console.log(`ROUTES: ${results.length - fails.length}/${results.length} PASS, ${fails.length} FAIL`);
if (fails.length) console.log(fails.map((f) => `  FAIL ${f.route} -> ${f.status}`).join("\n"));

// ─── صفحهٔ اصلی: محتوای ساختگی، RTL، تلفن، JSON-LD ───
const html = await (await fetch(BASE + "/")).text();
writeFileSync(`${EV}/home-sample.html`, html.slice(0, 120000));

const checks = [];
const check = (id, pass, detail) => { checks.push({ id, pass, detail }); console.log(`${pass ? "PASS" : "FAIL"}  ${id}  ${detail}`); };

// RTL + زبان
check("WEB-RTL-001", /<html[^>]*lang="fa"[^>]*dir="rtl"|<html[^>]*dir="rtl"[^>]*lang="fa"/.test(html), 'html lang="fa" dir="rtl"');

// تلفن یکتا (با مرز عددی — تا CID نقشه و اعداد درشت شمرده نشوند)
const phones = [...new Set(html.match(/(?<!\d)09\d{9}(?!\d)/g) || [])];
check("WEB-CLINICAL-002", phones.length === 1 && phones[0] === "09105306142", `شماره‌های موبایل در HTML اصلی: ${phones.join(", ") || "—"}`);
check("WEB-CLINICAL-003", html.includes("tel:+989105306142"), "لینک tel: با قالب E.164");

// نظرات جعلی قدیمی نباید باشند
const fakeNames = ["سارا محمدی", "علی رضایی", "مریم احمدی", "رضا کریمی"];
const foundFake = fakeNames.filter((n) => html.includes(n));
check("WEB-LAW-001", foundFake.length === 0, `نام‌های جعلی قدیمی: ${foundFake.join(", ") || "یافت نشد (PASS)"}`);

// جای‌نگهدار و نشانه‌های ناقص — فقط متن قابل مشاهده (payload سرور RSC مثل $undefined بی‌ضرر است)
const visibleText = html
  .replace(/<script[\s\S]*?<\/script>/g, " ")
  .replace(/<style[\s\S]*?<\/style>/g, " ")
  .replace(/<[^>]+>/g, " ");
const placeholderMarks = ["TODO", "FIXME", "【", "XXX-XXX", "undefined", "NaN"];
const foundMarks = placeholderMarks.filter((m) => visibleText.includes(m));
check("WEB-E2E-001", foundMarks.length === 0, `نشانه‌های ناقص در متن قابل مشاهده: ${foundMarks.join(", ") || "یافت نشد"}`);

// اینستاگرام واقعی در صفحه — الگوی click-to-load (WEB-SEC/PERF):
// در بارگذاری اولیه «صفر بایت» از اینستاگرام؛ امبد فقط پس از کلیک صریح کاربر
check("WEB-MEDIA-001", html.includes("dental.dr.mazandarani") && !html.includes("instagram.com/reel/DGeBd9Rsgts/embed/captioned") && html.includes("بارگذاری از اینستاگرام"), "امبد click-to-load: هندل پیج + برچسب شفاف در HTML، بدون iframe eager");
check("WEB-MEDIA-002", html.includes("/images/instagram/ig-composite-result.jpg"), "عکس‌های واقعی پیج در گالری");

// JSON-LD
const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
  try { return JSON.parse(m[1]); } catch { return { __parseError: true }; }
});
const parsedOk = ldBlocks.length > 0 && ldBlocks.every((b) => !b.__parseError);
check("WEB-SEO-001", parsedOk, `${ldBlocks.length} بلوک JSON-LD — همه معتبر`);
const dentist = ldBlocks.find((b) => b["@type"] === "Dentist");
const agg = dentist?.aggregateRating;
check("WEB-SEO-002", agg?.ratingValue === 4.6 && agg?.reviewCount === 37, `aggregateRating=${agg?.ratingValue}/${agg?.reviewCount} (منبع: گوگل‌مپ تأییدشده)`);
check("WEB-SEO-003", ldBlocks.some((b) => b["@type"] === "FAQPage"), "FAQPage schema موجود");
check("WEB-SEO-004", dentist?.name?.includes("مازندرانی") && JSON.stringify(dentist?.alternateName ?? "").includes("صدف"), "نام + alternateName صدف (آرایه)");

// sitemap
const sitemap = await (await fetch(BASE + "/sitemap.xml")).text();
const urls = sitemap.match(/<loc>/g)?.length ?? 0;
const hasAllServices = SERVICES.every((s) => sitemap.includes(`/services/${s}`));
const hasAllEdu = EDUCATION.every((s) => sitemap.includes(`/education/${s}`));
check("WEB-SEO-005", urls >= 28 && hasAllServices && hasAllEdu, `sitemap: ${urls} URL — خدمات و مقالات کامل`);

// robots
const robots = await (await fetch(BASE + "/robots.txt")).text();
check("WEB-SEO-006", robots.includes("Sitemap:"), "robots.txt با اشاره به sitemap");

// مقالات: dateModified در JSON-LD صفحهٔ مقاله
const artHtml = await (await fetch(BASE + "/education/implant-aftercare")).text();
const artLd = [...artHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return null; } }).filter(Boolean);
const art = artLd.find((b) => b["@type"] === "Article");
const dm = art?.dateModified || "";
const today = new Date().toISOString().slice(0, 10);
check("WEB-SEO-007", dm === `${today}T09:00:00+03:30` || dm.startsWith(today), `dateModified مقاله = ${dm} (خودکار از build)`);

// بررسی یکدستی اقساط: ادعای عددی ۲۴/۳۶ ماهه نباید در متن سایت باشد (فقط «تا ۱۸ ماه» مجاز)
const badInstallment = ["۲۴ ماهه", "36 ماهه", "۳۶ ماهه"].filter((t) => html.includes(t));
check("WEB-LAW-002", badInstallment.length === 0, `ادعای اقساط ناسازگار: ${badInstallment.join(", ") || "یافت نشد"}`);

writeFileSync(
  `${EV}/checks.txt`,
  `# QA checks — ${new Date().toISOString()}\n${checks.map((c) => `${c.pass ? "PASS" : "FAIL"}  ${c.id}  ${c.detail}`).join("\n")}\n`
);
const failedChecks = checks.filter((c) => !c.pass);
console.log(`\nSUMMARY: ${checks.length - failedChecks.length}/${checks.length} PASS`);
process.exit(fails.length || failedChecks.length ? 1 : 0);
