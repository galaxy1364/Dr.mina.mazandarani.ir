#!/usr/bin/env python3
"""Post follow-up comment on PR #7 listing applied fixes."""
import json
import os
import sys
import urllib.request

TOKEN = os.environ["GH_TOKEN"]
URL = "https://api.github.com/repos/galaxy1364/SiteMinadental/issues/7/comments"

BODY = """## اصلاحات اعمال‌شده روی همین شاخه (طبق بازبینی قبلی)

۴ کامیت جدید روی `codex/sites-v1-20260805`:

1. **رفع بحرانی PWA (`079e50d`)** — فایل صفر بایتی `mina-logo.jpeg` حذف و آیکون‌های واقعی PNG جایگزین شد (`icon-192`، `icon-512`، `icon-maskable-192/512`، `apple-touch-icon`، `icon.svg`). `manifest.webmanifest` با مجموعهٔ درست آیکون‌ها (any + maskable جدا) بازنویسی شد و **همهٔ ۱۵ ارجاع** لوگو در `layout.tsx`، `page.tsx`، `site-client.tsx`، `offline.html` و کش `sw.js` به‌روزرسانی شد. تست قرارداد نیز مطابق معیار جدید به‌روز شد (با یادداشت حفظ هش لوگوی رسمی صاحب کلینیک برای روزی که فایل اصلی دوباره ارائه شود).
2. **امنیت (`898d296`)** — `chatgpt-auth.ts` حالا **fail-closed** است: هویت هدر-محور تنها با متغیر محیطی `CHATGPT_IDENTITY_TRUSTED=1` فعال می‌شود؛ در غیر این صورت هیچ هدر `oai-*` پذیرفته نمی‌شود و جعل هدر عملاً بی‌اثر است. هشدار مسیر تعریف‌نشدهٔ ورود هم ثبت شد.
3. **سئو (`c2ba748`)** — `app/sitemap.ts` بازگشت (دامنه با `NEXT_PUBLIC_SITE_URL` قابل بازنویسی) و `robots.txt` خط `Sitemap:` گرفت.
4. **بهداشت مخزن (`d164369`)** — `tsconfig.tsbuildinfo` از مخزن حذف و `*.tsbuildinfo` به `.gitignore` اضافه شد.

**نتیجهٔ تست:** `node --test tests/site-contract.test.mjs` → ۴/۴ ✔

### بازمانده برای تصمیم صاحب کلینیک
- یافتهٔ شمارهٔ ۹ (دو «سایت رسمی» موازی در دو مخزن) و شمارهٔ ۴ (وابستگی بیلد به میزبان خاص از طریق `vinext`/`cloudflare:workers`) تصمیم معماری است و عمداً تغییر داده نشد.
- PR همچنان **draft** می‌ماند تا تصمیم merge گرفته شود.
"""

payload = json.dumps({"body": BODY}).encode("utf-8")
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
        print("OK comment id:", d.get("id"))
except urllib.error.HTTPError as e:
    print("HTTP", e.code, e.read().decode()[:500])
    sys.exit(1)
