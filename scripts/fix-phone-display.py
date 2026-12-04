#!/usr/bin/env python3
"""Fix clinic phone display everywhere: exact Latin string 09105306142 (bidi-safe)."""
import pathlib
import re

ROOT = pathlib.Path("/home/z/my-project")

# 1) Global replacement of the spaced Persian-digits phone with the exact Latin string.
#    Handles regular spaces, NBSP, ZWNJ/ZWSP and stray RLM/LRM between the groups.
PHONE_RE = re.compile(
    r"۰۹۱۰[\s\u00a0\u200b\u200c\u200e\u200f]*۵۳۰[\s\u00a0\u200b\u200c\u200e\u200f]*۶۱۴۲"
)
NEW = "09105306142"

GLOB = [
    "src/components/clinic/header.tsx",
    "src/components/clinic/booking.tsx",
    "src/components/clinic/faq.tsx",
    "src/components/clinic/footer.tsx",
    "src/components/clinic/video-showcase.tsx",
    "src/app/not-found.tsx",
    "src/app/privacy/page.tsx",
    "src/app/terms/page.tsx",
    "src/lib/clinic.ts",
]
for rel in GLOB:
    p = ROOT / rel
    t = p.read_text(encoding="utf-8")
    t2, n = PHONE_RE.subn(NEW, t)
    if n:
        p.write_text(t2, encoding="utf-8")
    print(f"{rel}: phone replaced x{n}")


# 2) Structural renames: CLINIC.phoneFa -> CLINIC.phoneDisplay (+ bdi wraps)
def sub(rel: str, old: str, new: str) -> None:
    p = ROOT / rel
    t = p.read_text(encoding="utf-8")
    if old not in t:
        print(f"!! {rel}: NOT FOUND: {old[:60]!r}")
        return
    t = t.replace(old, new)
    p.write_text(t, encoding="utf-8")
    print(f"{rel}: {old[:44]!r} -> ok")


sub("src/lib/clinic.ts",
    'phoneFa: "09105306142",',
    'phoneDisplay: "09105306142",')
sub("src/lib/clinic.ts",
    "/** The ONLY clinic phone number */",
    "/** شمارهٔ رسمی و یکتای کلینیک — در لینک‌های tel: با قالب استاندارد E.164 */")

# map popup (HTML template literal) — wrap in <bdi dir="ltr">
sub("src/components/clinic/location-map.tsx",
    ">${CLINIC.phoneFa}</a>",
    '><bdi dir="ltr">${CLINIC.phoneDisplay}</bdi></a>')
# map chip overlay (parent <a> already has dir="ltr")
sub("src/components/clinic/location-map.tsx",
    "{CLINIC.phoneFa}",
    "{CLINIC.phoneDisplay}")
# service landing page CTA — wrap in <bdi dir="ltr">
sub("src/app/services/[slug]/page.tsx",
    "{CLINIC.phoneFa}",
    '<bdi dir="ltr">{CLINIC.phoneDisplay}</bdi>')

print("done")
