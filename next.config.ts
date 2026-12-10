import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ["*.space-z.ai"],
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), payment=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            // WEB-SEC-001 — CSP:
            // - اسکریپت‌ها فقط same-origin (Next.js هیدریشن inline → unsafe-inline لازم است؛
            //   بدون unsafe-eval و بدون دامنهٔ شخص ثالث)
            // - فونت سلف‌هاست؛ تصاویر فقط خود سایت + data/blob (آیکون‌های inline)
            // - iframe فقط اینستاگرام رسمی (امبد) — بعد از کلیک کاربر بارگذاری می‌شود
            // - دامنه‌های GA4 از همین حالا در connect/img/script باز‌اند تا فعال‌سازی
            //   بعدی GA (به‌دست مالک) هدر را نشکند؛ تا آن زمان هیچ درخواستی نمی‌رود
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com",
              "font-src 'self' data:",
              "media-src 'self' blob:",
              "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
              "frame-src https://www.instagram.com",
              "worker-src 'self'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
