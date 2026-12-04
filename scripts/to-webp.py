#!/usr/bin/env python3
"""تبدیل تصاویر PNG (با محتوای JPEG) به WebP واقعی — اصلاح Content-Type و کاهش حجم"""
import os
from PIL import Image

IMG_DIR = "/home/z/my-project/public/images"

def main():
    converted, saved_total = 0, 0
    for name in sorted(os.listdir(IMG_DIR)):
        if not name.endswith(".png"):
            continue
        src = os.path.join(IMG_DIR, name)
        dst = os.path.join(IMG_DIR, name[:-4] + ".webp")
        im = Image.open(src)
        real_format = im.format  # JPEG despite .png extension
        before = os.path.getsize(src)
        im.convert("RGB").save(dst, "WEBP", quality=85, method=6)
        after = os.path.getsize(dst)
        converted += 1
        saved_total += before - after
        print(f"{name}: format={real_format} {before//1024}KB -> {after//1024}KB webp")
    print(f"--- converted {converted} files, saved {saved_total//1024}KB total")

if __name__ == "__main__":
    main()
