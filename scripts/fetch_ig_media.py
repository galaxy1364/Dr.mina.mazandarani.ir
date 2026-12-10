#!/usr/bin/env python3
"""Extract full image URLs from saved IG embed HTML files and download them."""
import html
import re
import subprocess
import pathlib

MEDIA_DIR = pathlib.Path("/tmp/igmedia")
CODES = {
    "C58JdZAiwz7": "post",
    "CdEfAJ-sQDo": "post",
    "Cf8ot5NqnUo": "post",
    "ChMelgRsn5t": "post",
    "CLEV9AHj-eD": "post",
    "DE5ddOwsBSd": "reel",
    "DGeBd9Rsgts": "reel",
}

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"

results = []
for code, kind in CODES.items():
    f = MEDIA_DIR / f"{code}.html"
    raw = f.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r'class="EmbeddedMediaImage"[^>]*src="([^"]+)"', raw)
    if not m:
        m = re.search(r'src="(https://scontent[^"]+)"[^>]*class="EmbeddedMediaImage"', raw)
    if not m:
        print(f"{code} => NO URL")
        continue
    url = html.unescape(m.group(1))
    out = MEDIA_DIR / f"{code}.jpg"
    r = subprocess.run(
        ["curl", "-sL", "--max-time", "40", "-H", f"User-Agent: {UA}",
         "-H", "Referer: https://www.instagram.com/", url, "-o", str(out),
         "-w", "%{http_code}"],
        capture_output=True, text=True)
    size = out.stat().st_size if out.exists() else 0
    ftype = subprocess.run(["file", "-b", str(out)], capture_output=True, text=True).stdout.strip()
    print(f"{code} => HTTP {r.stdout} size={size} type={ftype[:60]}")
    results.append((code, kind, size))

print("\nOK:", sum(1 for c, k, s in results if s > 50000), "of", len(results))
