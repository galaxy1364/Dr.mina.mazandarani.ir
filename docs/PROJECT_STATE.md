# PROJECT_STATE — وضعیت معتبر پروژه MinaDental

> آخرین به‌روزرسانی: ۱۴۰۴/۱۲/۱۹ (۲۰۲۶-۱۲-۱۰) — مطابق دستورالعمل MD-WEB-GLOBAL-001

## شناسه‌ها

| مورد | مقدار |
|---|---|
| دامنهٔ زنده | https://drmina-dental-dngh.zai-ai.site |
| دامنهٔ هدف | drmina-dental.ir (متصل نشده — در انتظار DNS مالک) |
| مخزن | github.com/galaxy1366/Dr.mina.mazandarani.ir |
| استک | Next.js 16 App Router + Tailwind 4 + shadcn/ui + Prisma (SQLite) + PWA |
| زبان/جهت | فارسی، RTL کامل، تقویم جلالی، Asia/Tehran |

## وضعیت نسخه‌ها (۲۰۲۶-۱۲-۱۰)

- **نسخهٔ محلی جلوتر از سایت زنده است** (قفل انتشار): زنده = نسخهٔ چرخهٔ قبل (امبد eager اینستاگرام)؛ محلی = امبد click-to-load، نقشهٔ تاخیری، اصلاحات a11y، rate limit + CSP. گیت‌های قابل اجرای محلی همگی PASS.
- **تغییرات امروز (در انتظار Quality Gate برای انتشار)**:
  1. WEB-LAW-002 — حذف ادعای عددی «اقساط ۲۴ ماهه» از کپشن پست اینستاگرام C58JdZAiwz7 و برچسب تصویر اعلامیهٔ خدمات (مغایرت با تصویر واقعی: ۳۶ ماهه، و با سیاست سایت: تا ۱۸ ماه).
  2. WEB-MEDIA-001 — راستی‌آزمایی مالکیت ۷/۷ پست/ریلز اینستاگرام با متاتگ رسمی؛ شواهد ذخیره شد (`docs/evidence/ig-ownership.txt`).
  3. WEB-PERF-001 — امبد اینستاگرام click-to-load + نقشهٔ تاخیری: وزن صفحهٔ اصلی ۲.۶۰MB→۰.۷۴MB؛ Lighthouse موبایل ۴۴→۶۰، دسکتاپ ۹۶، Best-Practices/SEO/A11y → ۱۰۰.
  4. WEB-A11Y-001 (ابزاری) — axe صفر نقص ×۶ صفحه + Reflow 320px سالم + کنتراست اصلاح‌شده (`scripts/a11y-audit.mjs`).
  5. WEB-SEC-001 — rate limit ۸ endpoint + timingSafeEqual ادمین + CSP/COOP (`lib/rate-limit.ts`، `next.config.ts`).
  6. WEB-UI-003 — حذف سه تصویر بلااستفادهٔ insta-1..3.webp.
  7. اسکریپت شواهد QA (`scripts/qa-md-web-001.mjs`) + خروجی‌ها در `docs/evidence/`.
  8. تکمیل ۱۹ سند MD-WEB-030 در `docs/`.

## سیستم‌های فعال

| سیستم | وضعیت | توضیح |
|---|---|---|
| نوبت‌دهی با کد پیگیری | فعال | «درخواست نوبت در انتظار تأیید پذیرش» — ظرفیت ۴ نفر در هر اسلات، جلوگیری از رزرو تکراری |
| ردیابی نوبت | فعال | `/api/appointments/track` |
| پنل منشی (#admin) | فعال | احراز با `x-admin-key`، fail-closed بدون `ADMIN_PASSWORD` |
| Web Push + یادآور روزانه | فعال | cron 14:00 → `/api/push/reminders` |
| Health-check نگهبان | فعال | cron 8:30/12:30/18:30 — در ۲۰۰ بودن، خودکار راه‌اندازی مجدد |
| اینستاگرام رسمی | فعال | امبد رسمی ۷ پست/ریلز + ۴ عکس واقعی در گالری (مالکیت راستی‌آزمایی‌شده) |
| GA4 | آماده، خاموش | نیاز به `NEXT_PUBLIC_GA_MEASUREMENT_ID` از مالک |
| پیامک کاوه‌نگار | آماده، خاموش | fail-closed؛ نیاز به `KAVENEGAR_API_KEY` |

## قفل انتشار

طبق MD-WEB-030: تا عبور کامل Quality Gate و مجوز صریح مالک — بدون Push به گیت‌هاب و بدون Deploy تولید.
گیت‌های قابل اجرای محلی همگی PASS؛ گیت‌های نیازمند دستگاه واقعی/حساب مالک در `QUALITY_GATES.md` ثبت شده‌اند.
