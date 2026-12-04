#!/usr/bin/env bash
# بازسازی فایل‌های باینری (تصاویر/ویدیو/فونت/لفتلت) از منابع عمومی
# مخزن فقط سورس را نگه می‌دارد تا سبز بماند؛ این اسکریپت همهٔ assetها را
# از سایت زنده و CDN رسمی وزیرمتن می‌گیرد و در public/ و src/app/fonts/ می‌گذارد.
set -euo pipefail
cd "$(dirname "$0")/.."

LIVE="https://drmina-dental-dngh.zai-ai.site"
FONT_URL="https://cdn.jsdelivr.net/npm/vazirmatn@33.0.3/fonts/webfonts/Vazirmatn%5Bwght%5D.woff2"

mkdir -p public/images public/videos public/leaflet src/app/fonts db

# فونت متغیر وزیرمتن (وزن ۱۰۰ تا ۹۰۰)
[ -f "src/app/fonts/Vazirmatn[wght].woff2" ] || curl -fsSL "$FONT_URL" -o "src/app/fonts/Vazirmatn[wght].woff2"

# تصاویر و آیکون‌ها از سایت زنده
for f in \
  images/dr-chairside.webp images/dr-cleaning.webp images/dr-whitening.webp \
  images/dr-ortho.webp images/dr-kids.webp images/dr-xray.webp images/dr-portrait-2.webp \
  images/hero-doctor.webp images/doctor-consult.webp images/treatment.webp \
  images/clinic-interior.webp images/clinic-reception.webp \
  images/smile-1.webp images/smile-2.webp images/smile-3.webp \
  images/insta-1.webp images/insta-2.webp images/insta-3.webp \
  images/ba-1-before.webp images/ba-1-after.webp \
  images/ba-2-before.webp images/ba-2-after.webp \
  images/ba-3-before.webp images/ba-3-after.webp \
  images/og-cover.jpg \
  videos/clinic-intro.mp4 videos/clinic-intro-poster.webp \
  leaflet/leaflet.css leaflet/leaflet.js \
  icon-192.png icon-512.png icon-512-transparent.png icon-maskable-192.png icon-maskable-512.png \
  apple-touch-icon.png ; do
  out="public/$f"
  [ -s "$out" ] || curl -fsSL "$LIVE/$f" -o "$out" || echo "WARN: $f دانلود نشد"
done

echo "assetها آماده شدند. حالا: bun install && bunx prisma db push && bun run build"
