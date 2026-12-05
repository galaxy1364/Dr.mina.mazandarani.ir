#!/usr/bin/env python3
# پس‌پردازش فوتر docx — سازگاری WPS: افزودن کلید فرمت به فیلد PAGE و حذف pgNumType خالی
# طبق references/toc.md § Footer Field Instruction
import re, sys, zipfile, shutil

path = sys.argv[1]
tmp = path + ".tmp.zip"
shutil.copy(path, tmp)

with zipfile.ZipFile(tmp, "r") as z:
    names = z.namelist()
    doc = z.read("word/document.xml").decode("utf-8")
    rels = z.read("word/_rels/document.xml.rels").decode("utf-8")
    files = {n: z.read(n) for n in names}

rel_map = dict(re.findall(r'<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"', rels))

def footer_file_for(sect_xml):
    m = re.search(r'<w:footerReference[^>]*r:id="([^"]+)"', sect_xml)
    if not m:
        return None
    target = rel_map.get(m.group(1), "")
    return "word/" + target.lstrip("/") if target else None

# بخش‌ها به ترتیب: کاور، فهرست (رومی)، بدنه (عربی)
sects = re.findall(r"<w:sectPr[ >].*?</w:sectPr>", doc, re.S)
roman_footers, arabic_footers = set(), set()
for s in sects:
    f = footer_file_for(s)
    if not f:
        continue
    if 'w:fmt="upperRoman"' in s:
        roman_footers.add(f)
    elif 'w:fmt="decimal"' in s:
        arabic_footers.add(f)

def patch_footer(xml_bytes, fmt):
    x = xml_bytes.decode("utf-8")
    x = re.sub(
        r'(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)',
        rf'\1 PAGE \\* {fmt} \\* MERGEFORMAT \2',
        x,
    )
    return x.encode("utf-8")

for f in roman_footers:
    if f in files:
        files[f] = patch_footer(files[f], "ROMAN")
for f in arabic_footers:
    if f in files:
        files[f] = patch_footer(files[f], "arabic")

# حذف pgNumType خالی (الگوی WPS)
doc = re.sub(r"<w:pgNumType/>", "", doc)
files["word/document.xml"] = doc.encode("utf-8")

with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
    for n, data in files.items():
        z.writestr(n, data)

print("roman:", sorted(roman_footers), "arabic:", sorted(arabic_footers))
