# QUALITY_GATES — گیت‌های کیفیت و قفل انتشار (MD-WEB-030)

> قانون: انتشار فقط پس از عبور همهٔ گیت‌های «اجباری» یا چشم‌پوشی کتبی صریح مالک.
> NO PUSH — NO MERGE — NO RELEASE — NO PRODUCTION DEPLOY تا زمان عبور گیت + مجوز صریح.

| گیت | شرح | روش | وضعیت (۲۰۲۶-۱۲-۱۰) |
|---|---|---|---|
| G1 | Build تولیدی بدون خطا | `bun run build` | **PASS** |
| G2 | سلامت همهٔ مسیرها (۳۸ مسیر شامل ۸ خدمات، ۱۸ مقاله، API، رسانه‌ها) | `bun scripts/qa-md-web-001.mjs` → `routes.txt` | **PASS** (۳۸/۳۸) |
| G3 | Schema/SEO (JSON-LD معتبر، aggregateRating منبع‌دار، sitemap ۲۹ URL، robots، dateModified خودکار) | همان اسکریپت → `checks.txt` | **PASS** (۱۵/۱۵) |
| G4 | صداقت محتوا و انطباق پزشکی-قانونی (بدون نظر/آمار جعلی، بدون ادعای عددی بی‌منبع، برچسب تصاویر AI، مالکیت رسانهٔ اینستاگرام) | راستی‌آزمایی مالکیت + اسکن خودکار | **PASS** |
| G5 | Performance (Lighthouse ≥95؛ CWV صدک ۷۵) | Lighthouse 13.8 — موبایل و دسکتاپ | **PASS جزئی — موبایل ۶۰ / دسکتاپ ۹۶**؛ دسکتاپ هدف را گرفت، موبایل منوط به WEB-PERF-002 (باندل‌دایت). سنجه‌ها در PERFORMANCE_REPORT؛ شواهد در `evidence/lighthouse/` |
| G6 | Accessibility آزمایشگاهی (کنتراست 4.5:1، Reflow 320px، Screen Reader) | axe-core 4.14 + Lighthouse + آزمون Reflow | **PASS بخش ابزاری** — axe صفر نقص ×۶ صفحه، Reflow 320px سالم، A11y ۱۰۰/۱۰۰؛ Screen Reader واقعی در G7. شواهد: `a11y-axe.json`، `a11y-reflow.txt` |
| G7 | دستگاه واقعی (iPhone/Android؛ Safari/Chrome/Firefox/Edge) | آزمون فیزیکی | **NOT RUN** |
| G8 | سرویس‌های مالک‌محور (GA4 ID، Kavenegar، دامنهٔ drmina-dental.ir، ویدیوی واقعی کلینیک) | ارائهٔ اطلاعات/فایل از مالک | **BLOCKED** |

## نتیجهٔ فعلی

- گیت‌های G1–G4: **همگی PASS**.
- G5: **دسکتاپ ۹۶ (هدف ≥95 محقق) / موبایل ۶۰** — موبایل با WEB-PERF-002 (باندل‌دایت) و بازسنجی روی استقرار کامل می‌شود.
- G6: **بخش ابزاری PASS کامل** (axe صفر نقص، Reflow سالم، کنتراست اصلاح‌شده)؛ صفحه‌خوان واقعی/دستگاه در G7.
- G7 نیازمند دستگاه فیزیکی؛ G8 نیازمند اطلاعات مالک.
- **وضعیت انتشار: قفل فعال** — کد محلی کامیت می‌شود (حفاظت از کار)، اما Push به گیت‌هاب و Deploy تولیدی فقط پس از:
  1. اجرای WEB-PERF-002 و G7 و رفع نقص‌ها، یا
  2. مجوز صریح مالک برای انتشار با ثبت موارد باز در KNOWN_ISSUES.

## چرخهٔ رگرسیون اجباری پس از هر تغییر

1. `bun run build`
2. ری‌استارت سرور محلی و `bun scripts/qa-md-web-001.mjs` (۳۸ مسیر + ۱۵ چک)
3. بازبینی تغییرهای بصری در `docs/evidence/`
4. به‌روزرسانی REGRESSION_REGISTRY و CHANGELOG
