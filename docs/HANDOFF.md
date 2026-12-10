# HANDOFF — راهنمای تحویل/ادامهٔ کار

## اجرای محلی

```bash
bun install
bun run build          # build تولیدی + کپی static/public به standalone (اختیاری — smart-start خودش تشخیص می‌دهد)
bun run start          # scripts/smart-start.sh روی PORT 3000 (standalone تولیدی)
```

> **WEB-OPS-002**: `dev` و `start` هر دو به `scripts/smart-start.sh` می‌روند — اگر standalone نبود یا سورس/public/package.json از build جدیدتر بود، اول خودکار `bun run build` می‌کند و بعد سرور تولیدی را استارت می‌کند؛ پس دیگر هیچ‌وقت سرور dev معلق روی پورت ۳۰۰۰ نمی‌ماند.

## زنجیرهٔ انتشار (فقط پس از عبور QUALITY_GATES + مجوز مالک)

1. `bash scripts/make-stage.sh` — ساخت stage تمیز (حذف .env)
2. بازسازی `.zcode-site/stage/start.sh`: `DATABASE_URL=file:$PWD/db/custom.db`، `NODE_ENV=production`، `PORT="${PORT:-3000}"`، `exec node server.js`، chmod +x
3. آزادسازی پورت ۳۰۰۰ (`ss -tlnp | grep ':3000'` → kill)
4. `node skills/site-deploy/scripts/zcode-site.mjs check .zcode-site/stage` سپس `deploy`
5. curl تأیید ۲۰۰ سایت زنده؛ سپس restart محلی

## Push به گیت‌هاب (پس از مجوز)

`git -c credential.helper= push --force "https://x-access-token:<TOKEN>@github.com/galaxy1364/Dr.mina.mazandarani.ir.git" main:main`
(توکن هرگز در کد/مستندات نوشته نمی‌شود.)

## متغیرهای محیط (`.env` — فقط سمت سرور نگه داشته شود)

- `DATABASE_URL=file:./db/custom.db`
- `ADMIN_PASSWORD` — رمز پنل منشی (قوی) → endpointهای #admin
- `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_SUBJECT` — Web Push
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — اختیاری؛ GA4 را فعال می‌کند (نیاز مالک)
- `KAVENEGAR_API_KEY` / `KAVENEGAR_SENDER` — اختیاری؛ SMS (نیاز مالک)

## کارهای زمان‌بندی‌شده (cron)

- **Job 546137** — 8:30/12:30/18:30: health-check سایت؛ در خرابی راه‌اندازی مجدد.
- **Job 564862** — 14:00 روزانه: `curl http://localhost:3000/api/push/reminders` — یادآور نوبت فردا.

## نقشهٔ فایل‌های کلیدی

| مسیر | نقش |
|---|---|
| `src/lib/clinic.ts` | منبع یگانهٔ حقایق کلینیک (تلفن، امتیاز، IG، اسلات‌ها، ویدیو) |
| `src/lib/service-pages.ts` / `articles.ts` | محتوای ۸ لندینگ خدمات / ۱۸ مقاله |
| `src/lib/content-date.ts` | dateModified خودکار (تاریخ build) |
| `scripts/qa-md-web-001.mjs` | گیت QA — قبل از هر انتشار اجرا شود |
| `scripts/visual-regression.mjs` + `scripts/check-frames-blank.py` | ممیزی بصری فریم‌محور (WEB-E2E-002) — پس از هر تغییر بصری/چیدمان اجرا شود |
| `docs/evidence/` | شواهد اجرا (routes، checks، مالکیت IG، وضعیت قبل زنده) |
| `scripts/make-stage.sh` | آماده‌سازی بستهٔ استقرار |

## قواعد طلایی ادامهٔ کار

1. هر تغییر محتوا/رسانه: منبع‌داری + راستی‌آزمایی (به‌ویژه رسانهٔ اینستاگرام).
2. بدون مجوز مالک: NO PUSH — NO DEPLOY.
3. هر ایراد جدید با شناسهٔ WEB-XXX-NNN در REGRESSION_REGISTRY ثبت شود.
4. پس از هر انتشار: `bun scripts/qa-md-web-001.mjs` و به‌روزرسانی شواهد.
