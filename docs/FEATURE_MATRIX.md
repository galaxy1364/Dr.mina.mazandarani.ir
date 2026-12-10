# FEATURE_MATRIX — ماتریس قابلیت‌ها (واقعی، نه نمایشی)

| قابلیت | وضعیت | جایی که واقعیتش را می‌توان دید |
|---|---|---|
| نوبت‌دهی آنلاین با کد پیگیری + وضعیت واقعی | فعال | فرم رزرو `/` → `/api/appointments` → ردیابی |
| ظرفیت اسلات (۴ نفر) + جلوگیری از رزرو تکراری | فعال | `/api/availability` + چک هنگام ثبت |
| تقویم جلالی دقیق + ساعات کاری (پنجشنبه ۹-۱۴، جمعه تعطیل) | فعال | `jalali.ts`، `clinic.ts` |
| پنل منشی #admin (مدیریت نوبت‌ها) | فعال | احراز `x-admin-key`، fail-closed |
| Web Push (اشتراک + یادآور روزانه) | فعال | `/api/push/*` + cron 14:00 |
| کد تخفیف با تأیید نصب/اعلان و تایم‌لاین | فعال | `/api/promo/*`، `promo.ts` |
| امبد رسمی اینستاگرام (۵ پست + ۲ ریلز، مالکیت‌تأییدشده) | فعال | `instagram-embed.tsx`، شواهد `ig-ownership.txt` |
| گالری عکس واقعی پیج (۴ تصویر) + دسته‌بندی | فعال | `gallery.tsx` دستهٔ «عکس واقعی پیج» |
| اسلایدر قبل/بعد با برچسب شفاف AI | فعال | `gallery.tsx` + برچسب زیر اسلایدر |
| ویدیوی معرفی (placeholder برچسب‌دار) + ریلزهای واقعی | فعال/جزئی | `video-showcase.tsx` |
| مجلهٔ سلامت — ۱۸ مقالهٔ فارسی با صفحهٔ اختصاصی + Article schema | فعال | `/education/[slug]` ×۱۸ |
| ۸ لندینگ سئوی خدمات با FAQ schema | فعال | `/services/[slug]` ×۸ |
| schema کامل: Dentist + AggregateRating + FAQPage + OfferCatalog + Person | فعال | `layout.tsx` (۶ بلوک معتبر) |
| sitemap داینامیک ۲۹ URL + robots | فعال | `/sitemap.xml`، `/robots.txt` |
| dateModified خودکار مقالات | فعال | `content-date.ts` → build روز |
| PWA (install + icons + manifest) | فعال | `manifest.webmanifest`، دکمهٔ نصب |
| GA4 | آماده/خاموش | نیاز `NEXT_PUBLIC_GA_MEASUREMENT_ID` |
| پیامک کاوه‌نگار | آماده/خاموش | نیاز `KAVENEGAR_API_KEY` |
| پرداخت آنلاین | عمداً ساخته نشده | تا تأمین درگاه معتبر (terms صریح است) |
| پنل بیمار/پرونده | عمداً ساخته نشده | تا اتصال واقعی MinaDental API |
| انگلیسی/عربی | ریدایرکت ۳۰۸ به فارسی | تا ترجمهٔ تخصصی انسانی |
