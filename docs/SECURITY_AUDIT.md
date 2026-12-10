# SECURITY_AUDIT — ممیزی امنیت (OWASP ASVS، متناسب با حساسیت)

## وضعیت فعلی (واقعی)

| کنترل | وضعیت | شواهد |
|---|---|---|
| احراز ادمین | fail-closed: بدون `ADMIN_PASSWORD` همهٔ endpointهای ادمین قفل؛ هدر `x-admin-key` | `api/admin/appointments/route.ts` |
| عدم انتشار رازها در repo | فقط `.env.example` بدون مقدار واقعی؛ `.env` از استقرار حذف می‌شود | `.env.example`، `make-stage.sh` |
| GA بدون راز سمت کلاینت | فقط شناسهٔ عمومی Measurement در `NEXT_PUBLIC_*` | `analytics.tsx` |
| اعتبارسنجی ورودی | zod در APIها (appointments/promo) | `api/**/route.ts` |
| SMS fail-closed | بدون کلید، هیچ درخواست/خطایی | `sms.ts` |
| جلوگیری از رزرو بیش از ظرفیت | چک ظرفیت هنگام ثبت | `api/appointments` |
| HTTPS | اجباری روی استقرار ZCode | محیط |
| عدم ارسال دادهٔ پزشکی به آنالیتیکس | GA4 خاموش پیش‌فرض؛ هیچ دادهٔ نوبت/پرونده به ابزار بیرونی نمی‌رود | طراحی |
| **Rate limiting (WEB-SEC-001)** | پنجرهٔ لغزان در حافظهٔ فرآیند — ادمین: ۱۰ تلاش ناموفق/۱۰ دقیقه → ۴۲۹ (فقط شکست‌ها شمرده می‌شوند)؛ نوبت POST: ۸/ساعت؛ ردیابی: ۲۰/۱۰ دقیقه؛ promo verify: ۲۰/۱۰ دقیقه؛ promo issue: ۱۰/ساعت؛ push subscribe: ۲۰/ساعت؛ reminders: ۵/ساعت؛ availability: ۶۰/۵ دقیقه | `src/lib/rate-limit.ts` + همهٔ `api/**/route.ts` |
| **مقایسهٔ زمان-امن کلید ادمین** | `crypto.timingSafeEqual` روی hash SHA-256 هر دو طرف — بدون افشای طول/محتوا | `rate-limit.ts` → `safeEqual` |
| **CSP + هدرهای امنیتی** | Content-Security-Policy (script فقط self+inline هیدریشن، frame فقط اینستاگرام رسمی، بدون unsafe-eval)، COOP same-origin، HSTS، X-Frame-Options، nosniff، Referrer-Policy، Permissions-Policy | `next.config.ts` → `headers()` |
| **غایب‌سازی رسانهٔ شخص ثالث در بارگذاری اولیه** | امبد اینستاگرام click-to-load — کوکی شخص ثالث فقط با تعامل صریح کاربر (ثابت‌شده با چک QA WEB-MEDIA-001) | `instagram-embed.tsx` |

### محدودیت شناخته‌شدهٔ rate limit (صداقت مهندسی)
پنجرهٔ لغزان در **حافظهٔ فرآیند** است: با ری‌استارت سرور صفر می‌شود و برای استقرار **تک‌نمونه‌ای** (وضعیت فعلی ZCode standalone) طراحی شده. اگر چند نمونهٔ موازی مستقر شود باید با Redis/DB جایگزین گردد. آزمون عملی: منطق limiter با شبیه‌سازی ۱۲ فراخوانی (۱۰ مجاز سپس BLOCK) تأیید شد؛ روی endpoint ادمین محیطِ بدون `ADMIN_PASSWORD` مسیر fail-closed بدون شمارش را برگرداند (رفتار درست).

## باقی‌مانده (طبق WEB-SEC-001-باقی)

- MFA برای مدیران؛ Audit Log کامل؛ پشتیبان‌گیری دوره‌ای آزمایش‌شده.
- Secure Cookies و مدیریت نشست ادمین (اگر لاگین فرم-محور اضافه شود).
- پنتست جامع واقعی پیش از اعلام «امن تولیدی».

> قانون جاری: هیچ رمز/توکن/کلیدی در کد، URL، گزارش خطا یا Analytics ثبت نمی‌شود.
