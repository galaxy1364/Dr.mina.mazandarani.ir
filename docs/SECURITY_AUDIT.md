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

## باقی‌مانده (طبق WEB-SEC-001)

- Rate limiting روی endpointهای عمومی (نوبت، promo، push-subscribe).
- CSP هدرها + Secure Cookies و مدیریت نشست ادمین (اگر لاگین فرم-محور اضافه شود).
- MFA برای مدیران؛ Audit Log کامل؛ پشتیبان‌گیری دوره‌ای آزمایش‌شده.
- پنتست واقعی پیش از اعلام «امن تولیدی».

> قانون جاری: هیچ رمز/توکن/کلیدی در کد، URL، گزارش خطا یا Analytics ثبت نمی‌شود.
