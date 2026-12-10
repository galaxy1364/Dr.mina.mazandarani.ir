#!/usr/bin/env python3
"""
زیرمجموعه‌سازی فونت وزیرمتن متغیر — WEB-PERF-002
فقط گلیف‌های واقعاً لازم: فارسی/عربی + لاتین پایه + علائم + ZWNJ
(سوئاپ فونت = لحظهٔ paint متن اصلی/LCP؛ هر کیلوبایت حذف‌شده مستقیماً LCP موبایل را می‌کاهد)
"""
from fontTools import subset
import os

SRC = "/home/z/my-project/src/app/fonts/Vazirmatn[wght].woff2"
DST = "/home/z/my-project/src/app/fonts/Vazirmatn[wght].subset.woff2"

UNICODES = (
    "U+0020-007E,"          # ASCII پایه (لاتین، ارقام، علائم)
    "U+00A0-00FF,"          # Latin-1 (گیومه، نیم‌فاصله‌های لاتین، ×÷)
    "U+0600-06FF,"          # فارسی/عربی اصلی
    "U+0750-077F,"          # عربی تکمیلی
    "U+08A0-08FF,"          # عربی گسترش‌یافته
    "U+200C-2011,"          # ZWNJ/ZWJ + خط‌های یونیکد
    "U+2013-2026,"          # – — ' ' …
    "U+2030-203A,"          # ‰ ‹ ›
    "U+20A0-20BF,"          # علائم ارز (₹…)
    "U+2190-2193,"          # فلش‌های پایه
    "U+2600-26FF,"          # نمادهای عمومی (☕…)
    # توجه: Arabic Presentation Forms (FB50-FEFF) عمداً حذف شد —
    # مرورگرهای مدرن شکل‌دهی را با GSUB انجام می‌دهند و هرگز به این بلوک‌ها
    # برنمی‌گردند؛ ۲۱۳ نگاشت اضافی (~۲۰٪ حجم) برای LCP بار مرده بود.
)

args = [
    SRC,
    "--output-file=" + DST,
    "--unicodes=" + UNICODES,
    "--layout-features=*",      # حفظ کامل شکل‌دهی فارسی (init/medi/fina/rlig/…)
    "--flavor=woff2",
    "--drop-tables+=DSIG",
    "--name-IDs=0,1,2,3,4,6",
    "--notdef-outline",
    "--recommended-glyphs",
]
subset.main(args)

s0, s1 = os.path.getsize(SRC), os.path.getsize(DST)
print(f"before: {s0/1024:.1f} KB  →  after: {s1/1024:.1f} KB  ({(1-s1/s0)*100:.0f}% کاهش)")
