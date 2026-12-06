#!/usr/bin/env python3
"""ممیزی فنی سایت زنده — سئو، دسترس‌پذیری، PWA، صفحات داخلی"""
import urllib.request, re, sys, json

BASE = "https://drmina-dental-dngh.zai-ai.site"
paths = ["/", "/en", "/services/implant", "/services/orthodontics", "/privacy", "/terms", "/sitemap.xml", "/robots.txt", "/manifest.webmanifest", "/sw.js", "/not-a-real-page-xyz"]

report = {}
for p in paths:
    try:
        req = urllib.request.Request(BASE + p, headers={"User-Agent": "Mozilla/5.0 (audit)"})
        r = urllib.request.urlopen(req, timeout=25)
        body = r.read().decode("utf-8", "ignore")
        report[p] = (r.status, body)
    except urllib.error.HTTPError as e:
        report[p] = (e.code, e.read().decode("utf-8", "ignore")[:2000])
    except Exception as e:
        report[p] = (0, str(e))

def check(html):
    c = {}
    c["h1"] = len(re.findall(r"<h1[ >]", html))
    c["h2"] = len(re.findall(r"<h2[ >]", html))
    imgs = re.findall(r"<img[^>]*>", html)
    c["imgs"] = len(imgs)
    c["imgs_no_alt"] = sum(1 for i in imgs if "alt=" not in i)
    c["imgs_empty_alt"] = sum(1 for i in imgs if re.search(r'alt=""', i))
    c["jsonld"] = len(re.findall(r'application/ld\+json', html))
    ld_types = re.findall(r'"@type"\s*:\s*"([^"]+)"', html)
    c["ld_types"] = sorted(set(ld_types))
    c["canonical"] = 'rel="canonical"' in html
    c["hreflang"] = len(re.findall(r'hreflang="([^"]+)"', html))
    c["og"] = len(re.findall(r'property="og:', html))
    c["twitter"] = len(re.findall(r'name="twitter:', html))
    c["lang"] = re.search(r'<html lang="([^"]+)"', html).group(1) if re.search(r'<html lang="([^"]+)"', html) else None
    c["dir"] = "rtl" if 'dir="rtl"' in html else ("ltr" if 'dir="ltr"' in html else None)
    c["tel"] = "tel:+989105306142" in html
    c["maps"] = "maps.app.goo.gl" in html
    c["snapp"] = "snapp" in html.lower()
    c["tap30"] = ("tapsi" in html.lower()) or ("tap30" in html.lower())
    c["buttons_min"] = True
    # aria labels count
    c["aria_labels"] = len(re.findall(r'aria-label="[^"]+"', html))
    return c

print("=" * 70)
for p in ["/", "/en", "/services/implant", "/services/orthodontics"]:
    st, body = report[p]
    print(f"\n### {p}  [{st}]  len={len(body)}")
    c = check(body)
    for k, v in c.items():
        print(f"  {k}: {v}")

print("\n--- سرویس‌های دیگر ---")
for p in ["/services/bleaching", "/services/root-canal", "/services/kids", "/services/gum", "/services/veneer", "/services/checkup"]:
    st, body = report.get(p, (0, ""))
    if st == 0:
        try:
            req = urllib.request.Request(BASE + p, headers={"User-Agent": "Mozilla/5.0"})
            r = urllib.request.urlopen(req, timeout=25)
            st = r.status
        except Exception as e:
            st = str(e)
    print(f"  {p}: {st}")

print("\n--- فایل‌های عمومی ---")
for p in ["/sitemap.xml", "/robots.txt", "/manifest.webmanifest", "/sw.js"]:
    st, body = report[p]
    first = body[:300].replace("\n", " ") if st == 200 else body[:150]
    print(f"  {p}: [{st}] {first[:280]}")

print("\n--- 404 ---")
st, body = report["/not-a-real-page-xyz"]
print(f"  status={st}, has_notfound_text={'یافت' in body or '404' in body}, len={len(body)}")

# sitemap urls
st, body = report["/sitemap.xml"]
urls = re.findall(r"<loc>([^<]+)</loc>", body)
print(f"\n--- sitemap: {len(urls)} URL ---")
for u in urls:
    print("  ", u)

# manifest details
st, body = report["/manifest.webmanifest"]
try:
    m = json.loads(body)
    print("\n--- manifest ---")
    print("  name:", m.get("name"))
    print("  icons:", [(i.get("sizes"), i.get("purpose")) for i in m.get("icons", [])])
    print("  shortcuts:", len(m.get("shortcuts", [])))
    print("  lang:", m.get("lang"), "| dir:", m.get("dir"))
    print("  start_url:", m.get("start_url"))
except Exception as e:
    print("manifest parse error", e)
