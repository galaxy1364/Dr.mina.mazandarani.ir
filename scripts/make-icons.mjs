// Generate all PWA/Apple icons from public/logo.svg with sharp
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const svg = readFileSync("public/logo.svg");

// Rounded-square brand background for maskable / apple icons
const wrapSvg = (size, pad = 0) => Buffer.from(`<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#042f2e"/>
      <stop offset="55%" stop-color="#134e4a"/>
      <stop offset="100%" stop-color="#312e81"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${pad ? 0 : 96}" fill="url(#bg)"/>
  <g transform="translate(${pad} ${pad}) scale(${(512 - pad * 2) / 512})">${svg
    .toString()
    .replace(/<\?xml[^>]*\?>/, "")
    .replace(/<svg[^>]*>/, "")
    .replace(/<\/svg>/, "")}</g>
</svg>`);

const jobs = [
  { file: "public/icon-192.png", size: 192, pad: 46 },
  { file: "public/icon-512.png", size: 512, pad: 122 },
  { file: "public/icon-maskable-192.png", size: 192, pad: 56 },
  { file: "public/icon-maskable-512.png", size: 512, pad: 150 },
  { file: "public/apple-touch-icon.png", size: 180, pad: 44 },
];

for (const j of jobs) {
  await sharp(wrapSvg(j.size, j.pad))
    .resize(j.size, j.size)
    .png({ compressionLevel: 9 })
    .toFile(j.file);
  console.log("✓", j.file);
}

// also a transparent 512 icon (any purpose)
await sharp(svg).resize(512, 512).png({ compressionLevel: 9 }).toFile("public/icon-512-transparent.png");
console.log("✓ public/icon-512-transparent.png");
writeFileSync("public/icon.svg", svg);
console.log("✓ public/icon.svg synced with logo");
