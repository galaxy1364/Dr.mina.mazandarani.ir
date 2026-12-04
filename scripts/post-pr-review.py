#!/usr/bin/env python3
"""Post a structured Persian review comment on PR #7 (SiteMinadental)."""
import json
import os
import sys
import urllib.request

TOKEN = os.environ["GH_TOKEN"]
URL = "https://api.github.com/repos/galaxy1364/SiteMinadental/pulls/7/reviews"

BODY = """## بازبینی PR — مشکلات احتمالی

### بحرانی
1. **آیکون PWA خالی است**: `public/mina-logo.jpeg` با **۰ بایت** اضافه شده، در حالی که `public/manifest.webmanifest` تنها آیکون را همین فایل با سایز `1024x1024` و `purpose: "any maskable"` معرفی می‌کند → معیار نصب‌پذیری PWA مردود می‌شود، در UI تصویر شکسته می‌بینی و JPEG اساساً برای maskable مناسب نیست (نیاز به PNG با حاشیهٔ امن دارد).
2. **احراز هویت قابل جعل**: `app/chatgpt-auth.ts` بدون هیچ تأیید امضایی به هدرهای `oai-authenticated-user-email` اعتماد می‌کند؛ اگر سایت خارج از زیرساخت میزبان مخصوص deploy شود، هر کسی می‌تواند این هدرها را جعل کند و `requireChatGPTUser` را دور بزند. ضمناً مسیرهای `/signin-with-chatgpt` و `/callback` در همین PR تعریف نشده‌اند → redirect به 404.
3. **سئو پس رفته است**: `sitemap.xml` حذف شده ولی جایگزینی (مثل `app/sitemap.ts`) اضافه نشده؛ آیکون‌های `favicon-32`، `apple-touch-icon`، `icon-192` و `icon-512` هم حذف شده‌اند. برای سایتی که هدفش رتبهٔ اول گوگل است این یک عقب‌گرد واقعی است.

### معماری و استقرار
4. **قفل‌شدگی به میزبان خاص (ChatGPT/OpenAI Hosting روی Cloudflare Workers)**: `.openai/hosting.json` با `project_id` + `db/index.ts` با `import { env } from "cloudflare:workers"` + بیلد از طریق `vinext` (لایهٔ سازگاری vite) → روی Node استاندارد، Vercel یا VPS ایرانی نه بیلد می‌شود نه اجرا؛ و برای مخاطب ایرانی ریسک دسترسی/تحریم هم دارد. تغییر میزبان یعنی شکستن db و auth.
5. **CI بسیار وابسته به محیط**: `scripts/install-ci.sh` نیاز به `flock`، GNU `timeout`، مسیر خاص `HOME=.sites-runtime/home` و اسکن `/proc` دارد → روی GitHub Actions معمولی اجرا نمی‌شود.

### بهداشت مخزن
6. `tsconfig.tsbuildinfo` (خروجی بیلد) کامیت شده — باید `.gitignore` شود.
7. یک کامیت عظیم **+15,385 خط** — بازبینی و rollback را تقریباً ناممکن می‌کند؛ بهتر است به چند PR کوچک تفکیک شود (پاک‌سازی، PWA، auth).
8. `package-lock.json` (+11 هزار خط) برای npm در حالی که اسکریپت‌های خود پروژه زنجیرهٔ ابزارِ همان میزبان خاص را اجباری می‌کنند — ناسازگاری toolchain.

### استراتژیک
9. **دو «سایت رسمی» موازی**: با merge شدن این PR، مخزن SiteMinadental نسخهٔ دوم سایت رسمی کنار مخزن `Dr.mina.mazandarani.ir` (کدبیس تولیدیِ در حال انتشار با دامنهٔ واقعی) خواهد ساخت → دوگانگی برند و سئو، و نگهداری دو کدبیس موازی. پیشنهاد: یا همین‌جا draft بماند و فقط مرجع باشد، یا محتوایش با کدبیس اصلی هم‌راستا شود و بعد merge.

### نکات مثبت
- جایگزینی خروجی build فشرده با سورس واقعی و قابل‌نگهداری ✓
- `manifest.webmanifest` با `lang: fa` و `dir: rtl` صحیح ✓
- سرویس‌ورکر با کش نسخه‌دار، `SKIP_WAITING` و fallback آفلاین ✓
- افزودن تست‌های `site-contract` و `rendered-html` ✓
- اسکیمای دیتابیس خالی و opt-in ✓
"""

payload = json.dumps({"event": "COMMENT", "body": BODY}).encode("utf-8")
req = urllib.request.Request(
    URL,
    data=payload,
    headers={
        "Authorization": f"token {TOKEN}",
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "clinic-review-bot",
    },
    method="POST",
)
try:
    with urllib.request.urlopen(req, timeout=60) as r:
        d = json.load(r)
        print("OK review id:", d.get("id"), "| state:", d.get("state"))
except urllib.error.HTTPError as e:
    print("HTTP", e.code, e.read().decode()[:500])
    sys.exit(1)
