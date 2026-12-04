#!/usr/bin/env python3
# پس‌پردازش: وصلهٔ فیلد شمارهٔ صفحه (arabic) + حذف pgNumType خالی از بخش پوسته
import re, shutil, sys, zipfile, os

path = sys.argv[1]
tmp = path + ".tmp"
shutil.copy(path, tmp)

zin = zipfile.ZipFile(tmp, "r")
items = zin.namelist()
zout = zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED)
for name in items:
    data = zin.read(name)
    if name.startswith("word/footer") and name.endswith(".xml"):
        xml = data.decode("utf-8")
        xml2 = re.sub(r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
                      r"\1 PAGE \\* arabic \\* MERGEFORMAT \2", xml)
        if xml2 != xml:
            print("patched footer:", name)
        data = xml2.encode("utf-8")
    elif name == "word/document.xml":
        xml = data.decode("utf-8")
        xml2 = xml.replace("<w:pgNumType/>", "")
        if xml2 != xml:
            print("removed empty pgNumType x", xml.count("<w:pgNumType/>"))
        data = xml2.encode("utf-8")
    zout.writestr(name, data)
zout.close()
zin.close()
os.remove(tmp)
print("post-process done")
