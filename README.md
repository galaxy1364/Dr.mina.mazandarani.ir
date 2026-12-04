# Dr.mina.mazandarani.ir

سایت دندانپزشکی دکتر مینا مازندرانی

سایت رسمی و فارسی (RTL) کلینیک دندانپزشکی با نوبت‌دهی آنلاین واقعی، پنل مدیریت منشی، نقشه زنده موقعیت کلینیک، بخش آموزش سلامت دهان و دهان و دندان، بهینه‌سازی کامل سئو و GEO و طراحی مدرن ریسپانسیو.

## امکانات

- **نوبت‌دهی آنلاین واقعی** — رزرو با اعتبارسنجی، نمایش ظرفیت زنده هر بازه زمانی، کد پیگیری یکتا (DM-XXXXXX) و بررسی وضعیت نوبت
- **پنل مدیریت منشی** — مشاهده، تأیید، تکمیل، لغو و حذف نوبت‌ها + آمار زنده (ورود از لینک «پنل منشی» در فوتر یا آدرس `#admin`)
- **نقشه زنده** — نقشه تعاملی موقعیت کلینیک (سعادت‌آباد، تهران)، مسیریابی از موقعیت کاربر، لینک مستقیم به Google Maps / نشان / بلد
- **محتوای آموزشی واقعی** — مقالات بهداشت دهان و توضیح درمان‌ها با ساختار سازگار با سئو
- **سئو و GEO کامل** — اسکیمای JSON-LD (Dentist / FAQ / WebSite / Breadcrumb)، متا‌تگ‌های جغرافیایی، Open Graph، sitemap، robots و manifest
- **استانداردهای ایرانی** — طراحی RTL با فونت فارسی، تاریخ شمسی، اعداد فارسی، نمادهای اعتماد
- **انیمیشن‌ها و میکروتعامل‌ها** — نمایش تدریجی بخش‌ها هنگام اسکرول، شمارنده‌های متحرک، نوار پیشرفت اسکرول، هاور‌های نرم

## استک

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · shadcn/ui · Prisma ORM · SQLite / PostgreSQL · Framer Motion · Leaflet · Zod

## اجرای محلی

پیش‌نیاز: [Bun](https://bun.sh) یا Node.js 20+

```bash
# 1) نصب وابستگی‌ها
bun install

# 2) ساخت فایل محیطی از نمونه
cp .env.example .env
#   مقادیر DATABASE_URL و ADMIN_PASSWORD را تنظیم کنید

# 3) ساخت دیتابیس و جداول
bunx prisma db push

# 4) اجرا
bun run dev        # http://localhost:3000
```

### اسکریپت‌های مفید

| دستور | کار |
|---|---|
| `bun run dev` | اجرای محیط توسعه روی پورت 3000 |
| `bun run build` | بیلد نسخه تولید (standalone) |
| `bun run start` | اجرای نسخه تولید |
| `bun run lint` | بررسی کیفیت کد |
| `bun run db:push` | اعمال اسکیمای Prisma روی دیتابیس |

## پنل مدیریت نوبت‌ها

- آدرس: از فوتر سایت روی **«پنل منشی»** کلیک کنید یا `/#admin` را باز کنید.
- رمز پنل منشی فقط از متغیر محیطی `ADMIN_PASSWORD` روی سرور خوانده می‌شود (نمونهٔ ساختار در `.env.example`)؛ هیچ رمز واقعی در مخزن نگه‌داری نمی‌شود.
- امکانات: آمار زنده، فیلتر وضعیت، تأیید / تکمیل / لغو / حذف نوبت.

## متغیرهای محیطی

| متغیر | توضیح | نمونه |
|---|---|---|
| `DATABASE_URL` | آدرس دیتابیس | `file:./db/custom.db` یا رشته اتصال Postgres |
| `ADMIN_PASSWORD` | رمز پنل منشی | یک رمز قوی و یکتا |

## استقرار (Production)

دو مسیر استاندارد:

### مسیر A — وِرسرل + Neon (سریع‌ترین، رایگان)

1. کد را روی **GitHub** پوش کنید (راهنمای پایین).
2. در [neon.tech](https://neon.tech) یک دیتابیس Postgres رایگان بسازید و رشته اتصال `DATABASE_URL` را کپی کنید.
3. در `prisma/schema.prisma` فقط ارائه‌دهنده را عوض کنید:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
4. در [vercel.com](https://vercel.com) → **Add New Project** → مخزن گیت‌هاب را Import کنید.
5. در بخش Environment Variables دو متغیر را ست کنید: `DATABASE_URL` (رشته Neon) و `ADMIN_PASSWORD`.
6. Deploy. بعد از انتشار یک‌بار `bunx prisma db push` را با همان `DATABASE_URL` روی سیستم خودتان اجرا کنید تا جداول ساخته شوند.

### مسیر B — سرور ایرانی (VPS / Liara / پارس‌پک)

برای میزبانی داخل ایران (سرعت بیشتر برای کاربران ایرانی و مناسب دریافت نماد اعتماد):

```bash
git clone https://github.com/<USERNAME>/<REPO>.git
cd <REPO>
cp .env.example .env      # مقادیر را تنظیم کنید (SQLite روی سرور مجاز است)
bun install
bunx prisma db push
bun run build
bun run start             # اجرا روی پورت 3000
```

سپس با Nginx یا Caddy دامنه را به پورت 3000 وصل کنید و برای پایداری از `pm2` استفاده کنید:

```bash
pm2 start "bun run start" --name clinic-site
```

## نکات امنیتی

- فایل `.env` و دیتابیس `db/custom.db` هرگز به گیت‌هاب پوش نمی‌شوند (در `.gitignore` مستثنا شده‌اند؛ `.env.example` فقط نمونه است).
- داده نوبت‌های بیماران فقط روی سرور تولید می‌ماند.
- بعد از استقرار، رمز `ADMIN_PASSWORD` را فوراً تغییر دهید.

## اتصال به GitHub

1. در [github.com/new](https://github.com/new) یک مخزن خالی بسازید (بدون README).
2. سپس:

```bash
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

## بازسازی کامل مخزن (assetهای باینری)
مخزن سورس‌محور است؛ فایل‌های باینری (تصاویر، ویدیو، فونت، لفتلت) در گیت نگه‌داری نمی‌شوند تا مخزن سبز بماند. برای بازسازی کامل:

```bash
bash scripts/fetch-assets.sh   # دانلود همهٔ assetها از سایت زنده + CDN وزیرمتن
bun install                    # بازسازی bun.lock
cp .env.example .env           # و مقادیر را تنظیم کنید
bunx prisma generate && bunx prisma db push
bun run build && bun run start
```

## سیستم کد تخفیف قابل راستی‌آزمایی
- صدور: `POST /api/promo` { phone } → کد `MINA-XXXX`
- راستی‌آزمایی نصب: `POST /api/promo/verify` { code, kind:"install", standalone:true } — فقط از خود اپ نصب‌شده
- راستی‌آزمایی اعلان: `POST /api/promo/verify` { code, kind:"push", endpoint } — endpoint باید در `PushSubscriber` ثبت باشد
- پیگیری عمومی: `GET /api/promo?code=MINA-XXXX` → وضعیت + تایم‌لاین کامل
- ثبت استفاده در پذیرش: `POST /api/promo/redeem` با هدر `x-admin-key`
- UI پیگیری: بخش «پیگیری کد تخفیف» صفحهٔ اصلی (#discount)
