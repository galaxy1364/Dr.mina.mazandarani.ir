# CHANGELOG — تاریخچهٔ تغییرات

## ۱۴۰۴/۱۲/۲۰ (۲۰۲۶-۱۲-۱۱) — انتشار تولیدی با مجوز مالک (باز شدن قفل طبق بند ۲)

### رویداد
- **مجوز صریح مالک دریافت شد**: «Publish my site». مطابق QUALITY_GATES بند ۲ (مجوز صریح مالک + ثبت کامل موارد باز در KNOWN_ISSUES بدون Critical باز)، قفل انتشار باز شد.

### زنجیرهٔ اجراشده و راستی‌آزمایی‌شده
1. **Push گیت‌هاب**: `11e2b5b` = HEAD محلی (force push طبق HANDOFF؛ تأیید با ls-remote — SHA محلی و ریموت یکسان).
2. **Stage**: `make-stage.sh` — بدون `.env` (تأیید)، داده‌های شخصی (نوبت/پاپ‌آپ/مشترکین push) از کپی DB پاک شد؛ start.sh طبق HANDOFF ساخته شد (`DATABASE_URL=file:$PWD/db/custom.db`، `NODE_ENV=production`، `PORT`، `exec node server.js`).
3. **check**: `zcode-site.mjs check` → `{"status":"live","httpStatus":200}` (Ready در ۶۱ms).
4. **Deploy**: `zcode-site.mjs deploy` → `{"status":"success"}`.
5. **راستی‌آزمایی زنده**: `/` ۲۰۰ (۰.۱۳s)؛ هدرهای **CSP کامل + COOP same-origin** (امضای نسخهٔ جدید)؛ مسیرهای واقعی ۲۰۰ (خدمات، مقاله، sitemap، robots، reminders)؛ «/appointment» جزو مسیرهای QA نیست (نوبت‌دهی بخشی از صفحهٔ اصلی است) — ۴۰۴ آن غیرمسیر، طبیعی است.
6. **ری‌استارت محلی** با smart-start → ۲۰۰ (۰.۱۰s) → QA نهایی **۳۸/۳۸ + ۱۵/۱۵ PASS** — صفر رگرسیون پس از انتشار.

### وضعیت پس از انتشار
- آنلاین: https://drmina-dental-dngh.zai-ai.site — نسخهٔ کامل چرخه‌های MD-WEB.
- باز (مالک‌محور): G7 آزمون دستگاه واقعی؛ G8 ورودی‌ها (GA4، کاوه‌نگار، DNS دامنهٔ drmina-dental.ir، ویدیوی واقعی).
- قفل انتشار برای **چرخه‌های بعدی** دوباره فعال است.

## ۱۴۰۴/۱۲/۲۰ (۲۰۲۶-۱۲-۱۱، شب) — چرخهٔ WEB-OPS-002 (پیشگیری ساختاری از معلق‌شدن سرور)

### زمینه
- پس از بازیابی sandbox، خطای WEB-OPS-001 دقیقاً تکرار شد: `.next/standalone` حذف شده بود، استارت خودکار به `next dev` افتاد و سرور روی قفل کامپایل معلق شد (`/` بی‌پاسخ حتی پس از ۶۰s؛ CPU ۱۰۵٪).
- سرور با روش اثبات‌شدهٔ WEB-OPS-001 بازیابی شد (kill → `bun run build` → استارت تولیدی) → `/` ۲۰۰، QA ۳۸/۳۸ + ۱۵/۱۵ PASS.

### افزوده‌شده
- **`scripts/smart-start.sh`** — استارت هوشمند (بستن WEB-OPS-001-پیشگیری):
  standalone سالم و به‌روز → استارت تولیدی مستقیم؛ نبود standalone یا کهنه‌بودن (سورس/public/package.json جدیدتر از `server.js`) → اول `bun run build` بعد استارت تولیدی؛ شکست build → fallback به `next dev`.
- `package.json`: اسکریپت‌های `dev` و `start` هر دو به smart-start می‌روند — یعنی **همهٔ** مسیرهای استارت خودکار (از جمله استارت sandbox و نگهبان) دیگر هرگز به dev معلق نمی‌افتند؛ تشخیص کهنگی هم اضافه شد تا استارت پس از تغییر سورس، نسخهٔ قدیمی standalone را سرو نکند.

### آزمون (شواهد: `/tmp/smart-start-test.log` در زمان اجرا)
- شبیه‌سازی کامل مسیر بازیابی: kill سرور سالم → `bun run dev` → rebuild خودکار (تشخیص درست کهنگی package.json) → استارت تولیدی → `/` **۲۰۰ در ۰.۰۰۹s**، `/api/push/reminders` **۲۰۰ در ۰.۰۳۱s**، QA **۳۸/۳۸ + ۱۵/۱۵ PASS** — صفر رگرسیون.

### وضعیت انتشار
- بدون تغییر — **قفل انتشار فعال**؛ نسخهٔ محلی همچنان جلوتر از سایت زنده (click-to-load، rate limit/CSP، حذف framer-motion، E2E بصری ۱۴۷/۱۴۷)؛ بدون push/deploy تا مجوز مالک.

## ۱۴۰۴/۱۲/۲۰ (۲۰۲۶-۱۲-۱۱) — چرخهٔ WEB-E2E-002 (Visual Regression خودکار) + WEB-OPS-001 (بازیابی سرور)

### افزوده‌شده
- **WEB-E2E-002**: `scripts/visual-regression.mjs` — ممیزی بصری خودکار مرورگری با روش صادقانه برای سایت انیمیشن‌محور:
  پیمایش گام‌به‌گام (۶۰۰px < viewport، اسکرول instant برای عبور از `scroll-behavior:smooth`) + اسکرین‌شات در هر موقعیت (دید واقعی کاربر) + نمای کلی fullPage پس از reveal کامل + ثبت خطاهای کنسول هر مسیر.
- `scripts/check-frames-blank.py` — سنجهٔ عینی blankness همهٔ فریم‌ها (std پیکسلی ≥3) با گزارش متنی در شواهد.
- شواهد: `docs/evidence/visual-regression/2026-12-10T18-30-18/` — ۱۰/۱۰ مسیر (۵ مسیر × دسکتاپ 1440×900 و موبایل 390×844)، **۱۴۷ فریم واقعی + ۱۰ نمای کلی، ۱۴۷/۱۴۷ فریم غیرخالی PASS، ۰ خطای کنسول، ۰ reveal اجباری**.
- `scripts/inspect-band.mjs` — ابزار عیب‌یابی DOM نواحی مشکوک (بازرسی زنجیرهٔ عنصر/استایل).

### کشف و رفع روش‌شناختی
- fullPage ساده از بالای صفحه در سایت با موتور reveal (IO) و بخش‌های scroll-driven (`useSmoothProgress` — سینمای لوکیشن)، نوارهای زیر فولد را خالی نشان می‌دهد:
  (۱) IO بدون اسکرول واقعی فعال نمی‌شود؛ (۲) استایل inline بخش‌های scroll-driven در بازگشت به بالا منجمد می‌ماند.
  راه‌حل: فریم‌های viewport-محور به‌عنوان مرجع حقیقت + نمای کلی صرفاً مکمل مستندشده.

### عملیاتی
- **WEB-OPS-001**: پس از بازیابی sandbox، استارت خودکار در نبود `.next/standalone` به `next dev` افتاد و سرور dev روی قفل کامپایل معلق شد (کل پورت ۳۰۰۰ بدون پاسخ؛ یادآورها ۱۲۰s+).
  رفع: kill فرآیندهای معلق → `bun run build` → استارت تولیدی → `/` ۲۰۰ و `/api/push/reminders` در **۰.۰۲۶s** (از ۱۲۰s+).
  پیشگیری (OPEN): watchdog در نبود standalone، اول build کند بعد استارت — چرخهٔ بعد.
- چرخهٔ رگرسیون اجباری پس از بازراه‌اندازی: `bun scripts/qa-md-web-001.mjs` → **۳۸/۳۸ مسیر + ۱۵/۱۵ چک PASS**.

### وضعیت انتشار
- بدون تغییر — **قفل انتشار فعال**؛ G7 (دستگاه واقعی) و G8 (ورودی‌های مالک) هنوز باز؛ بدون push/deploy تا مجوز مالک.

## ۱۴۰۴/۱۲/۱۹ (۲۰۲۶-۱۲-۱۰) — چرخهٔ WEB-PERF-002 (باندل‌دایت) + WEB-IG-EMBED-001

### اصلاح‌شده
- **WEB-PERF-002**: ریشهٔ واقعی LCP موبایل با PerformanceObserver کشف و رفع شد —
  (۱) حذف کامل framer-motion از باندل: بازنویسی Reveal/ParallaxImage/Tilt3D/هیرو/سینمای لوکیشن/پاپ‌آپ نصب با موتور سبک CSS + IntersectionObserver + rAF (`lib/anim.ts`) با همان ظاهر سه‌بعدی (rotateX/perspective/ease [0.22,1,0.36,1])؛ وابستگی از package.json حذف شد.
  (۲) ورود هیرو فقط-transform → paint از اولین فریم؛ LCP واقعی حالا خودِ هیرو است (تصویر دسکتاپ ۸۱۶ms / متن موبایل ۶۵۲–۷۳۶ms).
  (۳) وزیرمتن: زیرمجموعهٔ ۱۰۸.۵→۸۰KB (حذف Presentation Forms با حفظ کامل GSUB) و درون‌خطی base64 در CSS → صفر درخواست فونت، صفر سوئاپ، صفر FOUT.
  (۴) متن کامل ۱۸ مقالهٔ مجله (~۸۸KB) با import پویا + skeleton از باندل خارج شد (`articles-meta` / `articles-content` / ادغام سروری بدون تغییر API).
  (۵) AdminPanel/PwaInstall با dynamic ssr:false از بوت خارج شدند (`lazy-overlays.tsx`).
  نتیجه: دسکتاپ Lighthouse **۱۰۰** (از ۹۶)؛ موبایل ~۷۰ (از ۶۰) با سنجه‌های واقعی سبز (LCP<0.75s, TBT<65ms, CLS 0.007)؛ بوت JS −۱۲٪؛ بدون حذف انیمیشن ۳بعدی (خواستهٔ مالک).
- **WEB-IG-EMBED-001**: ارتفاع iframe امبد رسمی اینستاگرام با postMessage MEASURE واکنش‌گرا شد (تطبیق contentWindow + دامنه؛ fallback همان ۴۸۰px).
- **WEB-A11Y-003**: کلاس ورود reveal دیگر در HTML اولیه مخفی نیست — گیت `html.js`؛ در NoJS/خزنده محتوای کامل نمایان است.

### افزوده‌شده
- `lib/anim.ts` (موتور سبک: usePrefersReducedMotion/piecewise/progressها/useScrollRaf/useSmoothProgress)، `scripts/real-web-vitals.mjs` (LCP/FCP/TBT/CLS واقعی)، `scripts/inspect-hero.mjs`، `scripts/perf-cycle-shots.mjs` (شواهد جفتی قبل/بعد)، `scripts/subset-font.py`، `scripts/split-articles.ts`، `scripts/test-article-reader.mjs`.
- شواهد: `evidence/lighthouse/home-mobile-G7*.json`، `home-desktop-G7-v5.json`، `evidence/perf-cycle/{before,after}/` (۹+۹ اسکرین‌شات).

### نتیجهٔ QA (پس از همهٔ تغییرها)
- Build PASS — مسیرها ۳۸/۳۸ — چک‌ها ۱۵/۱۵ — axe صفر نقص ×۶ صفحه — Reflow سالم — آزمون کارکردی مودال مقاله PASS (بدون خطای کنسول).
- **بدون push و بدون deploy** — قفل انتشار پابرجاست تا مجوز مالک.


## ۱۴۰۴/۱۲/۱۹ (۲۰۲۶-۱۲-۱۰) — چرخهٔ G5/G6 ابزاری + امنیت WEB-SEC-001

### اصلاح‌شده
- **WEB-PERF-001**: وزن صفحهٔ اصلی از ۲.۶۰MB به **۰.۷۴MB** (−۷۲٪) — امبد اینستاگرام از eager (۹۴ درخواست/۱.۷۳MB) به **click-to-load** با کارت شفاف «بارگذاری از اینستاگرام» (هیچ محتوای جعلی، لینک رسمی همیشه در دسترس)؛ نقشهٔ Leaflet هم IntersectionObserver-تاخیری. Lighthouse: موبایل ۴۴→**۶۰**، دسکتاپ →**۹۶**، LCP ۱۲.۵s→۵.۷s، Best-Practices ۷۷→**۱۰۰** (کوکی شخص ثالث فقط با تعامل).
- **WEB-A11Y-001 (بخش ابزاری)**: هفت اصلاح — نام قابل‌دسترس نشانگر نقشه، ساختار معتبر `<ol>/<li>` در مسیر درمان، متن لینک توصیفی به‌جای «اینجا»، `id="main-content"` در services/privacy/terms (هدف skip-link)، `<nav>` با نام برای نوار CTA و استک شناور، `aria-hidden` نوار پیشرفت اسکرول، `overflow-x: clip` (رفع سرریز ۳۲۰px مقاله از ۶۶۶px)، کنتراست نشان امتیاز amber-600→amber-700 (۳.۰۷→۴.۸:۱). نتیجه: **axe صفر نقص ×۶ صفحه، Lighthouse A11y ۱۰۰/۱۰۰**.
- **WEB-SEC-001**: کتابخانهٔ `lib/rate-limit.ts` (پنجرهٔ لغزان، فقط شکست‌های ادمین شمرده می‌شوند) روی ۸ endpoint؛ مقایسهٔ زمان-امن کلید ادمین (timingSafeEqual روی SHA-256)؛ CSP کامل + COOP در `next.config.ts`. محدودیت حافظه‌محور بودن صادقانه در SECURITY_AUDIT ثبت شد.
- **WEB-UI-003**: حذف سه تصویر بلااستفادهٔ `insta-1..3.webp` و پاک‌سازی ارجاع از اسکریپت آزمون.
- گیت QA هم‌راستا شد: WEB-MEDIA-001 اکنون صریحاً «غیاب iframe اینستاگرام در HTML اولیه» را نیز می‌سنجد.

### افزوده‌شده
- `scripts/a11y-audit.mjs` — آزمون axe-core 4.14 + Reflow 320px روی ۶ صفحه با ثبت شواهد (`evidence/a11y-axe.json`، `a11y-reflow.txt`).
- شواهد Lighthouse قبل/بعد در `evidence/lighthouse/` (home-mobile، home-mobile-AFTER/FINAL، home-desktop-FINAL).

### نتیجهٔ QA (پس از هر تغییر، ۳ بار اجرا شد)
- Build: PASS — مسیرها: ۳۸/۳۸ PASS — چک‌ها: ۱۵/۱۵ PASS — axe: صفر نقص — Reflow: سالم.
- **بدون push و بدون deploy** — قفل انتشار به قوت خود است تا مجوز مالک.

## ۱۴۰۴/۱۲/۱۹ (۲۰۲۶-۱۲-۱۰) — چرخهٔ ممیزی MD-WEB-GLOBAL-001

### اصلاح‌شده
- **WEB-LAW-002**: حذف ادعای عددی «اقساط ۲۴ ماههٔ بدون سود» از کپشن پست اینستاگرام C58JdZAiwz7 در `clinic.ts` و از alt/برچسب تصویر اعلامیهٔ خدمات در `gallery.tsx` (تصویر واقعی ۳۶ ماهه است و سیاست سایت «تا ۱۸ ماه» — متن خنثی شد تا هیچ ادعای بی‌منبع نماند).
- **WEB-MEDIA-001**: راستی‌آزمایی مالکیت هر ۷ پست/ریلز اینستاگرام با متاتگ رسمی — همه متعلق به `dental.dr.mazandarani`؛ شواهد ذخیره شد (`docs/evidence/ig-ownership.txt`).
- مستندسازی دقیق کامنت گالری: واترمارک بعضی تصاویر «لابراتوار همکار» (@beautiful.dental) است؛ پست اصلی از پیج خود کلینیک.

### افزوده‌شده
- `scripts/qa-md-web-001.mjs` — گیت QA خودکار (۳۸ مسیر + ۱۵ چک صادقانه) با ثبت شواهد در `docs/evidence/` (routes.txt، checks.txt، ig-ownership.txt، before-live-home.html، home-sample.html).
- ۱۹ سند حاکمیتی MD-WEB-030 در `docs/` (این مجموعه) + ژنراتور اسکن کد `scripts/gen-docs-inventory.mjs` برای PAGE_INVENTORY و COMPONENT_CATALOG.

### نتیجهٔ QA
- Build: PASS — مسیرها: ۳۸/۳۸ PASS — چک‌ها: ۱۵/۱۵ PASS — مالکیت IG: ۷/۷ PASS.

### انتشار
- طبق قفل MD-WEB-030: **بدون Push و بدون Deploy** تا اجرای گیت‌های G5–G7 یا مجوز صریح مالک. سایت زنده در همین نسخهٔ قبلی (هم‌مبنای محلی) سالم و ۲۰۰ است.

## قبل (خلاصهٔ کامیت‌های معتبر موجود)

- `cd6c3de` — استانداردسازی اعتماد: حذف کامل نظرات جعلی، ارجاع به گوگل/پذیرش۲۴، امبد رسمی اینستاگرام، GA4 آماده، ۶ مقالهٔ جدید (مجموع ۱۸)، sitemap داینامیک، dateModified خودکار.
- `19caf38` — انیمیشن‌های سه‌بعدی سطح Awwwards: ParallaxImage، ورود rotateX، Ken Burns، عمق لایه‌ای هیرو.
- `d4ed210` — اتصال اینستاگرام + عکس واقعی پذیرش + یادآور نوبت + ۶ مقاله + نشان امتیاز گوگل.
- `7b4558e` — scroll-spy ناوبری + aria منوی موبایل + حذف اعداد ساختگی اینستاگرام + واتساپ + ریدایرکت ۳۰۸ /en.
- `346c0e6` — فارسی‌سازی کامل + صفحات مقاله + FAQ schema + sitemap کامل + حذف /en.
