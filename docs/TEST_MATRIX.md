# TEST_MATRIX — ماتریس تست اجراشده و مانده

## اجراشده در این چرخه (شواهد واقعی: `docs/evidence/`)

| تست | روش | نتیجه | شواهد |
|---|---|---|---|
| Build تولیدی | `bun run build` | PASS | خروجی build (۱۸ مقاله SSG + ۸ خدمات SSG) |
| سلامت ۳۸ مسیر (صفحات، API، رسانه، sitemap، robots) | `bun scripts/qa-md-web-001.mjs` | PASS 38/38 | `routes.txt` |
| RTL/زبان | اسکن HTML | PASS | `checks.txt` → WEB-RTL-001 |
| یکتایی تلفن + E.164 | regex با مرز عددی | PASS | `checks.txt` → WEB-CLINICAL-002/003 |
| عدم وجود نظر جعلی | اسکن متن | PASS | `checks.txt` → WEB-LAW-001 |
| عدم وجود نشانهٔ ناقص در متن قابل مشاهده | اسکن متن (بدون RSC payload) | PASS | `checks.txt` → WEB-E2E-001 |
| اعتبار ۶ بلوک JSON-LD | parse | PASS | `checks.txt` → WEB-SEO-001 |
| schema امتیاز/FAQ/alternateName | مقایسه با منبع | PASS | `checks.txt` → WEB-SEO-002/003/004 |
| sitemap ۲۹ URL کامل | اسکن XML | PASS | `checks.txt` → WEB-SEO-005 |
| dateModified خودکار مقاله | مقایسه با تاریخ build | PASS | `checks.txt` → WEB-SEO-007 |
| مالکیت ۷ پست اینستاگرام | متاتگ رسمی og (UA ربات) | PASS 7/7 | `ig-ownership.txt` |
| اعتبار فایل‌های عکس IG | `file` (JPEG واقعی) + مشاهدهٔ بصری | PASS | `file` + Read |
| وضعیت «قبل» سایت زنده | curl زنده | ثبت شد | `before-live-home.html` |

## مانده (NOT RUN — ثبت صادقانه)

| تست | دلیل مانده‌بودن |
|---|---|
| Unit/Integration تست‌های فرمال (jest/vitest) | زیرساخت تست هنوز نصب نشده؛ اولویت پس از G5–G7 |
| E2E مرورگری (booking flow کامل) | چرخهٔ بعدی با agent-browser |
| Visual Regression | همان |
| Accessibility lab (کنتراست/Reflow/SR) | ابزار/دستگاه |
| Performance lab (Lighthouse) | استقرار + اجرا |
| Real Device (iPhone/Android × ۴ مرورگر × ۹ عرض) | دستگاه فیزیکی مالک |
| Network Failure/Recovery (آفلاین PWA، قطع DB) | چرخهٔ بعدی |
| Security pentest | چرخهٔ امنیت |
