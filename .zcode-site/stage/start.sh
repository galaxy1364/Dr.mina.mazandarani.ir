#!/usr/bin/env bash
# ZCode Sites start.sh — Next.js standalone (کلینیک دندانپزشکی دکتر مینا مازندرانی)
# Runs in the foreground on 0.0.0.0:3000.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

export NODE_ENV=production
export PORT="${PORT:-3000}"
# Different frameworks read different variables for the bind address; set all of them.
export HOST=0.0.0.0 HOSTNAME=0.0.0.0
# The instance has 1 GB; leave headroom for non-heap memory.
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=768}"
# Writable but temporary storage (lost when the instance is recycled).
export DATA_DIR="${DATA_DIR:-$PWD/data}"
mkdir -p "$DATA_DIR"

# Runtime config (non-secret). Secrets are never packaged; the app keeps
# code-level defaults for admin key / VAPID so every feature stays usable.
export DATABASE_URL="file:$DATA_DIR/custom.db"

# Seed a clean database (schema only, no personal data) on first start.
if [ ! -f "$DATA_DIR/custom.db" ] && [ -f db/custom.db ]; then
  cp db/custom.db "$DATA_DIR/custom.db"
fi

exec node server.js
