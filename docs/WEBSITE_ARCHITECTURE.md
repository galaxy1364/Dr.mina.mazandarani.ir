# WEBSITE_ARCHITECTURE — معماری سایت MinaDental

## لایه‌ها

```
مرورگر (PWA + Service Worker + Push)
   │  فارسی RTL کامل — Vazirmatn متغیر محلی (woff2)
   ▼
Next.js 16 App Router (SSG/ISR + Server Components)
   │  src/app — صفحهٔ اصلی، privacy، terms، /services/[slug]×8، /education/[slug]×18، /en(308)
   │  src/app/api — appointments، track، availability، push(subscribe/broadcast/reminders)، promo(verify/redeem)، admin
   ▼
src/lib — منبع یگانهٔ حقایق
   │  clinic.ts (تماس/آدرس/نقشه/اینستاگرام/امتیاز/اسلات‌ها/FAQ/VIDEOS)
   │  service-pages.ts (۸ لندینگ سئو) · articles.ts (۱۸ مقاله) · content-date.ts (dateModified خودکار)
   │  jalali.ts (تقویم دقیق) · sms.ts (fail-closed) · push.ts (VAPID) · promo.ts (کد تخفیف با تایم‌لاین)
   ▼
Prisma → SQLite (db/custom.db) — نوبت‌ها، کدهای تخفیف، اشتراک‌های Push
```

## اصول معتبر

1. **منبع یگانهٔ حقیقت**: هر عدد و نشانی (تلفن، امتیاز، اینستاگرام، اسلات‌ها) فقط در `clinic.ts`؛ UI و JSON-LD هر دو از همان می‌خوانند.
2. **عدم دسترسی مستقیم مرورگر به DB**: همهٔ عملیات داده از مسیر API؛ ادمین با هدر `x-admin-key` و fail-closed.
3. **صداقت رسانه**: رسانهٔ اینستاگرام فقط با امبد رسمی یا فایلِ پستِ مالکیت‌تأییدشده؛ تصاویر AI برچسب شفاف دارند.
4. **رفتار صادقانهٔ نوبت‌دهی**: ثبت «درخواست نوبت در انتظار تأیید پذیرش» + کد پیگیری واقعی؛ ظرفیت ۴ در اسلات با چک دوباره هنگام ثبت (بدون oversell).

## استقرار

- زنجیره: `scripts/make-stage.sh` → ساخت `start.sh` (DATABASE_URL، NODE_ENV=production، PORT) → `zcode-site.mjs check` → `deploy` → curl تأیید ۲۰۰.
- نگهبان: cron روزانه 8:30/12:30/18:30 health-check؛ یادآور 14:00 `/api/push/reminders`.
- دامنهٔ فعلی: `drmina-dental-dngh.zai-ai.site` — هدف: `drmina-dental.ir` (BLOCKED روی DNS مالک).

## آنالیتیکس و سرویس‌های بیرونی

- GA4: کامپوننت شرطی — فقط با `NEXT_PUBLIC_GA_MEASUREMENT_ID` (در غیر این صورت صفر درخواست).
- پیامک کاوه‌نگار: fail-closed؛ بدون کلید هیچ درخواستی نمی‌رود و خطا نمی‌دهد.
- نقشه/مسیریابی: لینک‌های محلی گوگل‌مپ + نشان + بلد؛ Snapp/تپسی deep-link؛ Leaflet خود-میزبان (بدون CDN خارجی حیاتی).
