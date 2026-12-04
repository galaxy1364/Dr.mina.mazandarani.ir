// Generate all PWA/Apple icons from public/logo.svg with sharp
// لوگوی جدید «دندانِ شفق» خودش پس‌زمینهٔ اسکورل دارد؛ پس:
//  - icon-192/512 و نسخهٔ شفاف: رندر مستقیم لوگو (گوشه‌های شفاف)
//  - maskable و apple-touch: تمام‌صفحه با همان گرادیان (بدون درز) تا گوشه‌ها بریده‌شده زیبا بمانند
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const svg = readFileSync("public/logo.svg");

/** لوگوی خام بدون تگ <svg> و <?xml?> برای تلفیق در قالب دیگر */
function innerSvg() {
  return svg
    .toString()
    .replace(/<\?xml[^>]*\?>/, "")
    .replace(/<svg[^>]*>/, "")
    .replace(/<\/svg>/, "");
}

/** تمام‌صفحه (بدون گوشهٔ گرد) — پس‌زمینه با همان گرادیانِ همان مختصات، بدون درز */
function fullBleed() {
  return Buffer.from(`<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgfb" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="42%" stop-color="#115e59"/>
      <stop offset="100%" stop-color="#4a044e"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bgfb)"/>
  ${innerSvg()}
</svg>`);
}

const jobs = [
  { file: "public/icon-192.png", size: 192, src: svg },
  { file: "public/icon-512.png", size: 512, src: svg },
  { file: "public/icon-512-transparent.png", size: 512, src: svg },
  { file: "public/apple-touch-icon.png", size: 180, src: fullBleed() },
  { file: "public/icon-maskable-192.png", size: 192, src: fullBleed() },
  { file: "public/icon-maskable-512.png", size: 512, src: fullBleed() },
];

for (const j of jobs) {
  await sharp(j.src).resize(j.size, j.size).png({ compressionLevel: 9 }).toFile(j.file);
  console.log("✓", j.file);
}

writeFileSync("public/icon.svg", svg);
console.log("✓ public/icon.svg synced with logo");
