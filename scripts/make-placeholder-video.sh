#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# ساخت ویدیوی معرفی (placeholder) کلینیک — نسخهٔ شفق رنگی
# برای جایگزینی با ویدیوی واقعی: فقط خروجی‌ها را با فایل اصلی عوض کنید.
# خروجی: public/videos/clinic-intro.mp4 + clinic-intro-poster.webp
# ─────────────────────────────────────────────────────────────
set -euo pipefail
cd /home/z/my-project
mkdir -p public/videos

FONT=/tmp/Vazirmatn-Bold.ttf
[ -f "$FONT" ] || { echo "فونت نیست"; exit 1; }

ffmpeg -y \
  -f lavfi -i "gradients=s=1280x720:c0=0x134e4a:c1=0x0d9488:c2=0x7c3aed:c3=0xec4899:c4=0xf59e0b:n=5:speed=0.015:d=16:r=24" \
  -f lavfi -i "color=c=white@0.14:s=260x720:d=16:r=24" \
  -filter_complex_script scripts/ffmpeg-filter.txt \
  -map "[out]" -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p \
  -profile:v high -level 4.0 -movflags +faststart -an \
  public/videos/clinic-intro.mp4

# پوستر (قاب ششم ویدیو) — سبک و سریع برای preload=none
ffmpeg -y -ss 8 -i public/videos/clinic-intro.mp4 -frames:v 1 \
  -c:v libwebp -quality 90 public/videos/clinic-intro-poster.webp

echo "── حجم فایل‌ها ──"
du -h public/videos/*
