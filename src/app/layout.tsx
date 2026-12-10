import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@/components/clinic/analytics";
import {
  CLINIC,
  OPENING_HOURS_SPEC,
  SERVICE_LIST,
  VIDEOS,
  faqs,
} from "@/lib/clinic";

/**
 * فونت وزیرمتن سلف‌هاست — بدون هیچ درخواست به fonts.googleapis.com
 * (گوگل فونت برای کاربران ایرانی تحریم/کند است؛ فونت از دامنهٔ خودمان سرو میشود)
 * فایل متغیر [wght] پوشش کامل وزن‌های ۱۰۰ تا ۹۰۰ را می‌دهد؛ fallback سیستمی
 * فقط برای لحظهٔ بارگذاری اولیه است تا پرش چیدمان (CLS) صفر بماند.
 */
const vazir = localFont({
  src: "./fonts/Vazirmatn[wght].woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-vazir",
  preload: true,
  fallback: ["Tahoma", "Segoe UI", "Arial", "sans-serif"],
  adjustFontFallback: false,
});

const SITE = CLINIC.siteUrl;
const OG_IMAGE = "/images/og-cover.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "دندانپزشکی دکتر مینا مازندرانی | لبخند زیبا، اعتماد به نفس بیشتر",
  description:
    "دندانپزشکی دکتر مینا مازندرانی در منطقه ۲۲ تهران، شهرک چیتگر (سابقاً با نام دندانپزشکی تخصصی صدف)؛ ایمپلنت، ارتودنسی، لمینت، طراحی لبخند و دندانپزشکی کودکان با جدیدترین تکنولوژی روز. رزرو نوبت آنلاین با ظرفیت زنده، پیگیری نوبت، لوکیشن زنده و مسیر رسیدن با اسنپ و تپسی.",
  keywords: [
    "دندانپزشک تهران",
    "دندانپزشکی دکتر مینا مازندرانی",
    "دندانپزشکی صدف",
    "دندانپزشکی تخصصی صدف",
    "دندانپزشک شهرک چیتگر",
    "دندانپزشک منطقه ۲۲ تهران",
    "ایمپلنت دندان چیتگر",
    "ارتودنسی تهران",
    "لمینت دندان",
    "طراحی لبخند",
    "بلیچینگ دندان",
    "رزرو نوبت دندانپزشکی آنلاین",
    "بهترین دندانپزشک چیتگر",
    "دندانپزشک نزدیک من",
    "ویدیوی معرفی کلینیک دندانپزشکی",
    "تور مجازی کلینیک دندانپزشکی",
    "رزرو اینترنتی نوبت دندانپزشکی",
  ],
  authors: [{ name: CLINIC.name }],
  creator: CLINIC.name,
  publisher: CLINIC.name,
  alternates: {
    canonical: "/",
    /** سایت فقط فارسی است (تصمیم مالک) — نسخهٔ انگلیسی حذف و به «/» ریدایرکت شد */
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "دندانپزشکی دکتر مینا مازندرانی | رزرو نوبت آنلاین",
    description:
      "لبخندی زیبا و سالم با جدیدترین متدهای دندانپزشکی روز در شهرک چیتگر، منطقه ۲۲ تهران. رزرو نوبت آنلاین با ظرفیت زنده و پیگیری وضعیت.",
    type: "website",
    locale: "fa_IR",
    url: "/",
    siteName: CLINIC.name,
    /** ویدیوی معرفی — در تلگرام/واتس‌اپ/فیسبوک با پلیر رندر می‌شود */
    videos: [
      {
        url: `${SITE}${VIDEOS[0].src}`,
        width: 1280,
        height: 720,
        type: "video/mp4",
      },
    ],
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "کلینیک تخصصی دندانپزشکی دکتر مینا مازندرانی",
      },
      {
        url: `${SITE}${VIDEOS[0].poster}`,
        width: 1280,
        height: 720,
        alt: VIDEOS[0].title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "دندانپزشکی دکتر مینا مازندرانی",
    description:
      "ایمپلنت، ارتودنسی، لمینت و طراحی لبخند در شهرک چیتگر، منطقه ۲۲ تهران — رزرو نوبت آنلاین.",
    images: [OG_IMAGE],
  },
  manifest: "/manifest.webmanifest",
  /** نصب اپ‌مانند روی iOS — استاندارد PWA کامل */
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: CLINIC.name,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  category: "healthcare",
  classification: "Dental Clinic",
  other: {
    // GEO / local-SEO meta tags
    "geo.region": CLINIC.regionCode,
    "geo.placename": `${CLINIC.city}، منطقه ۲۲، شهرک چیتگر`,
    "geo.position": `${CLINIC.geo.lat};${CLINIC.geo.lng}`,
    ICBM: `${CLINIC.geo.lat}, ${CLINIC.geo.lng}`,
    "business:contact_data:street_address": CLINIC.address,
    "business:contact_data:locality": CLINIC.city,
    "business:contact_data:country_name": "Iran",
    "business:contact_data:phone_number": CLINIC.phone,
    rating: "General",
    distribution: "global",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d9488",
  width: "device-width",
  initialScale: 1,
};

/** Google Rich-Results structured data: Dentist (LocalBusiness) */
function dentistSchema() {
  const { lat, lng } = CLINIC.geo;
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    "@id": `${SITE}/#dentist`,
    name: CLINIC.name,
    alternateName: [CLINIC.nameEn, ...CLINIC.aliases],
    url: SITE,
    telephone: CLINIC.phone,
    email: CLINIC.email,
    image: [
      `${SITE}/images/clinic-reception-real.webp`,
      `${SITE}/images/clinic-interior.webp`,
      `${SITE}/images/clinic-reception.webp`,
      `${SITE}/images/hero-doctor.webp`,
      `${SITE}${VIDEOS[0].poster}`,
    ],
    logo: `${SITE}/logo.svg`,
    slogan: CLINIC.tagline,
    priceRange: CLINIC.priceRange,
    currenciesAccepted: "IRR",
    paymentAccepted: "Cash, Credit Card",
    medicalSpecialty: "Dentistry",
    isAcceptingNewPatients: true,
    /** GEO — شفافیت موجودیت برای مدل‌های زبانی: حوزه‌های دانش کلینیک */
    knowsAbout: [
      ...SERVICE_LIST,
      "طراحی لبخند دیجیتال",
      "دندانپزشکی بدون درد",
      "اقساط درمان دندانپزشکی",
      "دندانپزشکی کودکان",
      "هزینه ایمپلنت دندان در تهران",
    ],
    /** امتیاز واقعی گوگل‌مپ — همان اعداد نمایش‌داده‌شده در صفحه (منبع: CLINIC.reviews) */
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: CLINIC.reviews.rating,
      reviewCount: CLINIC.reviews.count,
      bestRating: 5,
      worstRating: 1,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "منطقه ۲۲، شهرک چیتگر، فاز ۱، خیابان یاس یکم",
      addressLocality: CLINIC.city,
      addressRegion: CLINIC.region,
      addressCountry: "IR",
    },
    /** آدرس رسمی ثبت‌شده در Google Maps — دقیقاً مطابق لینک ارسالی */
    disambiguatingDescription: `آدرس دقیق بر اساس Google Maps: ${CLINIC.addressMapLine} (کد پلاس ${CLINIC.plusCode})`,
    geo: {
      "@type": "GeoCoordinates",
      latitude: lat,
      longitude: lng,
    },
    hasMap: CLINIC.mapsPlaceUrl,
    openingHoursSpecification: OPENING_HOURS_SPEC,
    /** کانال‌های تماس رسمی — برای پاسخ دقیق دستیارهای هوشمند */
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: CLINIC.phone,
        contactType: "reservations",
        areaServed: "IR",
        availableLanguage: ["fa"],
      },
    ],
    /** کاتالوگ خدمات با ساختار Offer — سیگنال قوی سئو برای «خدمات + محله» */
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "خدمات دندانپزشکی کلینیک",
      itemListElement: SERVICE_LIST.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "MedicalProcedure", name: s },
      })),
    },
    availableService: SERVICE_LIST.map((s) => ({
      "@type": "MedicalProcedure",
      name: s,
    })),
    founder: {
      "@type": "Person",
      name: CLINIC.doctor,
      jobTitle: CLINIC.doctorTitle,
      worksFor: { "@id": `${SITE}/#dentist` },
    },
    areaServed: [
      { "@type": "City", name: "تهران" },
      { "@type": "Place", name: "شهرک چیتگر" },
      { "@type": "Place", name: "منطقه ۲۲ تهران" },
      { "@type": "Place", name: "شهران" },
      { "@type": "Place", name: "بریانک" },
    ],
    potentialAction: {
      "@type": "ReserveAction",
      name: "رزرو نوبت آنلاین",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE}/#booking`,
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
      },
    },
    sameAs: [CLINIC.instagram].filter(Boolean),
    knowsLanguage: ["fa"],
  };
}

/** FAQPage schema — content kept in sync with the on-page accordion */
function faqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** WebSite + BreadcrumbList schema */
function websiteSchema() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: CLINIC.name,
      inLanguage: "fa-IR",
      publisher: { "@id": `${SITE}/#dentist` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "خانه",
          item: SITE,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "خدمات دندانپزشکی",
          item: `${SITE}/#services`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "رزرو نوبت آنلاین",
          item: `${SITE}/#booking`,
        },
      ],
    },
  ];
}

/** VideoObject schema — ویدیوی معرفی کلینیک (سئوی ویدیو + رندر در SERP) */
function videoSchema() {
  const v = VIDEOS[0];
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${SITE}/#video-intro`,
    name: v.title,
    description: v.description,
    thumbnailUrl: [`${SITE}${v.poster}`],
    uploadDate: `${v.uploadDate}T09:00:00+03:30`,
    contentUrl: `${SITE}${v.src}`,
    embedUrl: `${SITE}/#video`,
    duration: v.durationISO,
    inLanguage: "fa-IR",
    isFamilyFriendly: true,
    publisher: { "@id": `${SITE}/#dentist` },
    potentialAction: {
      "@type": "WatchAction",
      target: `${SITE}/#video`,
    },
  };
}

/** WebPage schema — speakable برای دستیارهای صوتی + اتصال گراف دانش */
function webpageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE}/#webpage`,
    url: SITE,
    name: "دندانپزشکی دکتر مینا مازندرانی | لبخند زیبا، اعتماد به نفس بیشتر",
    inLanguage: "fa-IR",
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": `${SITE}/#dentist` },
    primaryImageOfPage: `${SITE}/images/clinic-reception-real.webp`,
    /** لحظهٔ بیلد — خودکار به‌روز می‌شود، نه تاریخ ثابت */
    dateModified: new Date().toISOString().slice(0, 10),
    /** بخش‌های خوانا برای Google Assistant / جستجوی صوتی فارسی */
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "#faq", "#video", "main p"],
    },
    significantLink: SERVICE_LIST.map(
      (s) => `${SITE}/services/${slugOfService(s)}`
    ),
  };
}

/** نگاشت نام خدمت به slug صفحات لندینگ — هم‌راستا با service-pages.ts */
function slugOfService(name: string): string {
  const map: Record<string, string> = {
    "ایمپلنت دندان": "implant",
    "ارتودنسی ثابت و متحرک": "orthodontics",
    "لمینت و ونیر سرامیکی": "veneer",
    "بلیچینگ و سفید کردن دندان": "bleaching",
    "عصب‌کشی و درمان ریشه": "root-canal",
    "دندانپزشکی کودکان": "kids",
    "درمان بیماری‌های لثه": "gum",
    "معاینه و پاکسازی تخصصی": "checkup",
  };
  return map[name] ?? "implant";
}

const allJsonLd = [
  dentistSchema(),
  faqSchema(),
  videoSchema(),
  webpageSchema(),
  ...websiteSchema(),
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning className={vazir.variable}>
      <head>
        {allJsonLd.map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
      </head>
      <body className="antialiased bg-background text-foreground font-sans">
        {/* GA4 — فقط با NEXT_PUBLIC_GA_MEASUREMENT_ID در env فعال می‌شود */}
        <Analytics />
        {/* لینک پرش — استاندارد دسترس‌پذیری برای صفحه‌خوان‌ها و ناوبری کیبورد */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-extrabold focus:text-primary focus:shadow-xl"
        >
          پرش به محتوای اصلی
        </a>
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
