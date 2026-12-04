/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Generates the 1200x630 Open Graph cover image for social sharing
 * from the existing clinic interior photo (no text — safe with any fonts).
 */
const sharp = require("sharp");

async function main() {
  const overlay = Buffer.from(
    `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0d9488" stop-opacity="0.45"/>
          <stop offset="1" stop-color="#042f2e" stop-opacity="0.78"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      <circle cx="1070" cy="90" r="150" fill="#0d9488" opacity="0.25"/>
      <circle cx="90" cy="560" r="190" fill="#14b8a6" opacity="0.18"/>
    </svg>`
  );

  await sharp("/home/z/my-project/public/images/clinic-interior.webp")
    .resize(1200, 630, { fit: "cover", position: "centre" })
    .composite([{ input: overlay }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile("/home/z/my-project/public/images/og-cover.jpg");

  const meta = await sharp("/home/z/my-project/public/images/og-cover.jpg").metadata();
  console.log("OG cover created:", meta.width + "x" + meta.height);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
