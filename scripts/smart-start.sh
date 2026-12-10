#!/usr/bin/env bash
# WEB-OPS-001-پیشگیری — استارت هوشمند سرور MinaDental
#
# مشکل تکرارشده: پس از بازیابی sandbox، `.next/standalone` حذف می‌شود و اسکریپت استارت
# به `next dev` می‌افتد که روی قفل کامپایل معلق می‌شود (پورت ۳۰۰۰ بی‌پاسخ، یادآورها ۱۲۰s+).
#
# راه‌حل این اسکریپت:
#   ۱. اگر standalone موجود و به‌روز باشد → استارت تولیدی مستقیم (سریع)
#   ۲. اگر standalone نبود یا سورس جدیدتر بود → اول `bun run build` بعد استارت تولیدی
#   ۳. اگر build شکست خورد → fallback به next dev (رفتار قبلی؛ بهتر از هیچ)
#
# مصرف: bun run dev | bun run start  (هر دو به این اسکریپت می‌روند)
set -u
cd "$(dirname "$0")/.."

STANDALONE=".next/standalone/server.js"

needs_build() {
  [ -f "$STANDALONE" ] || return 0
  # اگر هر فایل سورس/پیکربندی/public از زمان build جدیدتر باشد → rebuild
  local newer
  newer=$(find src public package.json next.config.ts postcss.config.mjs tsconfig.json \
    -type f -newer "$STANDALONE" 2>/dev/null | head -1)
  [ -n "$newer" ]
}

if needs_build; then
  if [ -f "$STANDALONE" ]; then
    echo "[smart-start] standalone کهنه است (سورس جدیدتر) → rebuild..." >&2
  else
    echo "[smart-start] standalone نیست → build تولیدی..." >&2
  fi
  if ! bun run build >&2; then
    echo "[smart-start] build ناموفق → fallback به next dev" >&2
    exec ./node_modules/.bin/next dev -p 3000
  fi
fi

echo "[smart-start] استارت سرور تولیدی (standalone)..." >&2
exec bun scripts/start-prod.mjs > server.out.log 2>&1
