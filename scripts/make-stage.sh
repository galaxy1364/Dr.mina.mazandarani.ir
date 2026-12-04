#!/usr/bin/env bash
# ساخت stage برای استقرار ZCode Sites از روی بیلد فعلی Next.js standalone
# مصرف: bash scripts/make-stage.sh   (پس از bun run build)
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

STAGE=".zcode-site/stage"

rm -rf "$STAGE"
mkdir -p "$STAGE/db"
cp -a .next/standalone/. "$STAGE/"
cp db/custom.db "$STAGE/db/custom.db"

# پاک‌سازی داده‌های seed — هیچ داده شخصی به ابر نمی‌رود
node -e "const {PrismaClient}=require('./.next/standalone/node_modules/@prisma/client'); const p=new PrismaClient({datasources:{db:{url:'file:'+process.cwd()+'/$STAGE/db/custom.db'}}}); (async()=>{ await p.appointment.deleteMany({}); await p.promoSignup.deleteMany({}); await p.pushSubscriber.deleteMany({}); await p.\$disconnect(); })()"

# .env هرگز بسته نمی‌شود
rm -f "$STAGE/.env" "$STAGE/.env.local" "$STAGE/.env.production"

# symlink پین‌شدهٔ Turbopack باید واقعی شود وگرنه packer ابری زنجیرهٔ @prisma/client را می‌شکند
if [ -L "$STAGE/.next/node_modules/@prisma/client-"* ]; then
  for link in "$STAGE/.next/node_modules/@prisma/client-"*; do
    target="$(readlink "$link")"
    rm "$link"
    cp -r "$STAGE/.next/node_modules/@prisma/$(basename "$target")" "$link" 2>/dev/null \
      || cp -r "$STAGE/node_modules/@prisma/client" "$link"
  done
fi

echo "symlinks left: $(find "$STAGE" -type l | wc -l)"
echo "stage ready: $STAGE"
