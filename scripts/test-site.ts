/**
 * باتری کامل آزمون عملکردی سایت کلینیک — production
 * اجرا: bun scripts/test-site.ts   (سرور باید روی 3000 باشد)
 */
import fs from "node:fs";

// بارگذاری دستی .env (محرمانه‌ها هرگز در مخزن نیستند؛ فقط فایل محلی)
if (!process.env.ADMIN_PASSWORD) {
  try {
    for (const line of fs.readFileSync(new URL("../.env", import.meta.url), "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*"?([^"\r\n]*)"?\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
    }
  } catch {}
}

const B = "http://localhost:3000";

async function get(p: string) {
  const r = await fetch(B + p);
  return { r, t: await r.text() };
}
async function post(p: string, body: unknown, hdr?: Record<string, string>) {
  const r = await fetch(B + p, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(hdr || {}) },
    body: JSON.stringify(body),
  });
  const t = await r.text();
  let j: any = null;
  try { j = JSON.parse(t); } catch {}
  return { r, j, t };
}

let pass = 0, fail = 0;
function chk(n: string, c: boolean, d = "") {
  if (c) pass++; else fail++;
  console.log(c ? "PASS" : "FAIL", n, d);
}

// 1) صفحهٔ اصلی
const home = await get("/");
chk("home 200", home.r.status === 200);
const h = home.t;
chk("html dir=rtl", h.includes('dir="rtl"'));
chk("html lang=fa", h.includes('lang="fa"'));
chk("title دکتر مینا", h.includes("دکتر مینا مازندرانی"));
chk("jsonld Dentist", h.includes('"@type":"Dentist"'));
chk("jsonld FAQPage", h.includes("FAQPage"));
chk("jsonld VideoObject (سئوی ویدیو)", h.includes('"@type":"VideoObject"') && h.includes("videos/clinic-intro.mp4"));
chk("jsonld WebPage + speakable (جئو صوتی)", h.includes('"@type":"WebPage"') && h.includes("SpeakableSpecification"));
chk("jsonld OfferCatalog + knowsAbout (جئو سازمانی)", h.includes("OfferCatalog") && h.includes("knowsAbout"));
chk("hreflang fa-IR", /hreflang="fa-IR"/i.test(h));
chk("og:video در متا", h.includes('property="og:video"') || h.includes('og:video'));
chk("بخش ویدیو روی صفحه", h.includes('id="clinic-video"') && h.includes("تور مجازی"));
chk(
  "aggregateRating واقعی (۴.۶/۳۷) مطابق صفحه",
  h.includes('"ratingValue":4.6') && h.includes('"reviewCount":37')
);
chk("manifest link", h.includes("manifest.webmanifest"));
chk("geo.position", h.includes("geo.position"));
chk("alternateName صدف", h.includes("صدف"));
const chunkDir = ".next/standalone/.next/static/chunks";
let vapidInBundle = false;
for (const f of fs.readdirSync(chunkDir)) {
  if (fs.readFileSync(chunkDir + "/" + f, "utf8").match(/["']B[A-Za-z0-9_-]{40,}["']/)) { vapidInBundle = true; break; }
}
chk("کلید VAPID در باندل", vapidInBundle);
chk("فونت وزیرمتن", h.includes("Vazirmatn"));
chk("تقویم جلالی روی صفحه", h.includes('data-testid="jalali-calendar"'));
chk("لینک پرش دسترس‌پذیری", h.includes("پرش به محتوای اصلی"));
chk("هدر امنیتی nosniff", home.r.headers.get("x-content-type-options") === "nosniff");
chk("هدر امنیتی X-Frame-Options", home.r.headers.get("x-frame-options") === "SAMEORIGIN");
chk("هدر امنیتی Referrer-Policy", home.r.headers.get("referrer-policy") === "strict-origin-when-cross-origin");

// 2) فایل‌های PWA و استاتیک
for (const p of [
  "/manifest.webmanifest", "/sw.js", "/logo.svg", "/icon-192.png", "/icon-512.png",
  "/apple-touch-icon.png", "/icon-maskable-512.png", "/images/ba-1-before.webp",
  "/images/insta-1.webp", "/images/hero-doctor.webp", "/robots.txt", "/sitemap.xml",
  "/videos/clinic-intro.mp4", "/videos/clinic-intro-poster.webp",
]) {
  const r = await fetch(B + p);
  chk("GET " + p, r.status === 200);
}
const sw = (await get("/sw.js")).t;
chk("sw نسخهٔ v4 با کش آفلاین + لوگوی جدید", sw.includes("mina-v4") && sw.includes('addEventListener("fetch"'));

// 2-ب) صفحهٔ ۴۰۴ فارسی و راست‌چین
const nf = await fetch(B + "/صفحه-موجود-نیست");
const nft = await nf.text();
chk("۴۰۴ وضعیت", nf.status === 404);
chk("۴۰۴ فارسی", nft.includes("۴۰۴") && nft.includes("گم شده"));

// 2-ج) نقشهٔ سایت به‌روز
const sm = (await get("/sitemap.xml")).t;
const tehranToday = new Date(Date.now() + 3.5 * 3600 * 1000).toISOString().slice(0, 10);
chk("sitemap lastmod امروز", sm.includes(tehranToday), tehranToday);
chk("sitemap شامل صفحات خدمات", sm.includes("/services/implant") && sm.includes("/services/orthodontics"));
chk("sitemap: پسوند ویدیو", sm.includes("schemas/sitemap-video/1.1") && sm.includes("video:content_loc"));

// 2-د) صفحات خدمت (سئو چندصفحه‌ای) + صفحات حقوقی + GEO
const svc = await get("/services/implant");
chk("خدمت ایمپلنت 200 + محتوای فارسی", svc.r.status === 200 && svc.t.includes("ایمپلنت") && svc.t.includes('dir="rtl"'));
chk("خدمت ایمپلنت → MedicalProcedure schema", svc.t.includes('"@type":"MedicalProcedure"'));
chk("خدمت ایمپلنت → BreadcrumbList", svc.t.includes("BreadcrumbList"));
const svc2 = await get("/services/kids");
chk("خدمت کودکان 200", svc2.r.status === 200 && svc2.t.includes("دندانپزشکی کودکان"));
const svcBad = await fetch(B + "/services/unknown-slug");
chk("اسلاگ ناموجود → 404 فارسی", svcBad.status === 404);
const pv = await get("/privacy");
chk("صفحهٔ حریم خصوصی", pv.r.status === 200 && pv.t.includes("حریم خصوصی") && pv.t.includes("قانون تجارت الکترونیکی"));
const tm = await get("/terms");
chk("صفحهٔ قوانین استفاده", tm.r.status === 200 && tm.t.includes("شرایط استفاده"));
const ll = await get("/llms.txt");
chk("llms.txt جئو (GEO)", ll.r.status === 200 && ll.t.includes("۰۹۱۰ ۵۳۰ ۶۱۴۲"));
chk("llms.txt → ارجاع به نسخهٔ کامل", ll.t.includes("llms-full.txt"));
const llf = await get("/llms-full.txt");
chk("llms-full.txt سند کامل سازمانی", llf.r.status === 200 && llf.t.includes("قیمت‌های شفاف") && llf.t.includes("۱۴۰۵"));
const rb = (await get("/robots.txt")).t;
chk("robots: مسدودسازی API برای Googlebot", rb.includes("Googlebot") && rb.includes("Disallow: /api/"));
chk("robots: مجوز ربات‌های هوش مصنوعی", rb.includes("GPTBot") && rb.includes("PerplexityBot") && rb.includes("ClaudeBot"));
chk("robots: ربات‌های جئو سازمانی", rb.includes("MistralAI-User") && rb.includes("YouBot") && rb.includes("Amazonbot") && rb.includes("Meta-ExternalAgent"));
chk("فوتر: بدون نشان جعلی اینماد/ساماندهی", !h.includes("trustseal.enamad.ir") && !h.includes("samandehi.ir"));
chk("فوتر: لینک صفحات حقوقی", h.includes('href="/privacy"') && h.includes('href="/terms"'));
chk("فوتر: سال شمسی دینامیک", h.includes("۱۴۰۵") && h.includes("تمامی حقوق محفوظ"));
chk("کارت خدمات → لینک صفحهٔ خدمت", h.includes("/services/implant"));

// 3) ظرفیت نوبت
let tmrDate = new Date(Date.now() + 3.5 * 3600 * 1000 + 86400000);
while (tmrDate.getUTCDay() === 5) tmrDate = new Date(tmrDate.getTime() + 86400000); // از جمعه بگذر
const tmr = tmrDate.toISOString().slice(0, 10);
const av = await get("/api/availability?date=" + tmr);
const avj = JSON.parse(av.t);
chk("availability ok", avj.ok === true && Array.isArray(avj.slots) && avj.slots.length > 0, "slots=" + avj.slots.length);

// 4) پرومو تخفیف
const ph = "0912" + String(Math.floor(1000000 + Math.random() * 8999999));
const pr = await post("/api/promo", { phone: ph, source: "install", installed: true });
chk("promo ثبت", pr.r.status === 200 && pr.j?.ok === true && String(pr.j?.code || "").startsWith("MINA-"), "code=" + (pr.j?.code ?? ""));
chk("promo تخفیف ۱۵٪", pr.j?.discount === 15);
const pr2 = await post("/api/promo", { phone: ph, source: "visit", installed: false });
chk("promo تکراری همان کد", pr2.j?.already === true && pr2.j?.code === pr.j?.code);

// 5) رزرو نوبت — اولین اسلاتِ خالیِ فردا (به‌جای ساعت ثابت، تا تست به‌دلیل پرشدن ظرفیت شکست نخورد)
const freeSlot = avj.slots.find((s) => s.full !== true) ?? avj.slots[0];
const bk = await post("/api/appointments", {
  fullName: "تست ممیزی سایت",
  phone: ph,
  service: "معاینه و مشاوره (رایگان)",
  preferredDate: tmr,
  preferredTime: freeSlot.time,
});
chk("booking ثبت", bk.r.status === 200 && bk.j?.ok === true, "code=" + (bk.j?.trackingCode ?? ""));
const trk = bk.j?.trackingCode ?? "";
const bk2 = await post("/api/appointments", {
  fullName: "تست تکراری", phone: ph, service: "معاینه و مشاوره (رایگان)",
  preferredDate: tmr, preferredTime: avj.slots[avj.slots.length - 1].time,
});
chk("booking تکراری همان شماره/روز → 409", bk2.r.status === 409);
const today = new Date(Date.now() + 3.5 * 3600 * 1000).toISOString().slice(0, 10);
const bk3 = await post("/api/appointments", {
  fullName: "تست گذشته", phone: "09351112233", service: "معاینه و مشاوره (رایگان)",
  preferredDate: today, preferredTime: "06:00",
});
chk("slot گذشتهٔ امروز → 400", bk3.r.status === 400);
const nowTehran = new Date(Date.now() + 3.5 * 3600 * 1000);
const fri = new Date(nowTehran.getTime() + ((5 - nowTehran.getUTCDay() + 7) % 7) * 86400000);
const bk4 = await post("/api/appointments", {
  fullName: "تست جمعه", phone: "09351112244", service: "معاینه و مشاوره (رایگان)",
  preferredDate: fri.toISOString().slice(0, 10), preferredTime: "10:00",
});
chk("جمعه → 400", bk4.r.status === 400);
const bk5 = await post("/api/appointments", {
  fullName: "تست ظرفیت", phone: "09351112255", service: "معاینه و مشاوره (رایگان)",
  preferredDate: tmr, preferredTime: "99:99",
});
chk("ساعت نامعتبر → 400", bk5.r.status === 400);

// 6) پیگیری
const tr = await get("/api/appointments/track?code=" + encodeURIComponent(trk));
const trj = JSON.parse(tr.t);
chk("track یافت شد + ماسک شماره", trj.ok === true && trj.found === true && String(trj.appointment?.maskedPhone || "").includes("***"));

// 7) امنیت
const un = await fetch(B + "/api/admin/appointments");
chk("admin بدون کلید → 401", un.status === 401);
const AK = process.env.ADMIN_PASSWORD ?? "";
const ad = await fetch(B + "/api/admin/appointments", { headers: { "x-admin-key": AK } });
chk("admin با کلید → 200", ad.status === 200);
const bc = await post("/api/push/broadcast", { title: "تست", body: "تست" });
chk("broadcast بدون کلید → 401", bc.r.status === 401);
const bc2 = await post("/api/push/broadcast", { title: "تست ممیزی", body: "اعلان آزمایشی ممیزی" }, { "x-admin-key": AK });
chk("broadcast با کلید → ok", bc2.r.status === 200 && bc2.j?.ok === true, "sent=" + (bc2.j?.sent ?? 0) + " failed=" + (bc2.j?.failed ?? 0));

// 8) ورودی نامعتبر
const av2 = await get("/api/availability?date=bad");
chk("تاریخ نامعتبر → 400", av2.r.status === 400);
const pr3 = await post("/api/promo", { phone: "123" });
chk("promo شمارهٔ نامعتبر → 400", pr3.r.status === 400 || pr3.j?.ok === false);

console.log(`\n=== نتیجه: ${pass} موفق، ${fail} ناموفق ===`);
process.exit(fail === 0 ? 0 : 1);
