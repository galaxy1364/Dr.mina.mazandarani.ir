"use client";

import Script from "next/script";

/**
 * گوگل آنالیتیکس ۴ (GA4) — فقط وقتی فعال می‌شود که شناسه در env باشد.
 * برای فعال‌سازی: در .env مقدار NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX بگذارید.
 * بدون شناسه، هیچ درخواستی ارسال نمی‌شود (کاملاً خاموش).
 */
export function Analytics() {
  const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
