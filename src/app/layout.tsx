import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import {
  CLINIC,
  OPENING_HOURS_SPEC,
  SERVICE_LIST,
  faqs,
} from "@/lib/clinic";

const SITE = CLINIC.siteUrl;
const OG_IMAGE = "/images/og-cover.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "کلینیک دندانپزشکی دکتر مینا مازندرانی | لبخند زیبا، اعتماد به نفس بیشتر",
  description:
    "کلینیک تخصصی دندانپزشکی دکتر مینا مازندرانی در سعادت‌آباد تهران؛ ایمپلنت، ارتودنسی، لمینت، طراحی لبخند و دندانپزشکی کودکان با جدیدترین تکنولوژی روز دنیا. رزرو نوبت آنلاین با نمایش ظرفیت زنده، پیگیری وضعیت نوبت و لوکیشن زنده روی نقشه.",
  keywords: [
    "دندانپزشک تهران",
    "دندانپزشک سعادت‌آباد",
    "ایمپلنت دندان تهران",
    "ارتودنسی تهران",
    "لمینت دندان",
    "طراحی لبخند",
    "بلیچینگ دندان",
    "دکتر مینا مازندرانی",
    "کلینیک دندانپزشکی سعادت‌آباد",
    "رزرو نوبت دندانپزشکی آنلاین",
  ],
  authors: [{ name: CLINIC.name }],
  creator: CLINIC.name,
  publisher: CLINIC.name,
  alternates: { canonical: "/" },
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
    title: "کلینیک دندانپزشکی دکتر مینا مازندرانی | رزرو نوبت آنلاین",
    description:
      "لبخندی زیبا و سالم با جدیدترین متدهای دندانپزشکی روز دنیا در سعادت‌آباد تهران. رزرو نوبت آنلاین با ظرفیت زنده و پیگیری وضعیت.",
    type: "website",
    locale: "fa_IR",
    url: "/",
    siteName: CLINIC.name,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "کلینیک تخصصی دندانپزشکی دکتر مینا مازندرانی",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "کلینیک دندانپزشکی دکتر مینا مازندرانی",
    description:
      "ایمپلنت، ارتودنسی، لمینت و طراحی لبخند در سعادت‌آباد تهران — رزرو نوبت آنلاین.",
    images: [OG_IMAGE],
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [{ url: "/icon.svg" }],
  },
  category: "healthcare",
  classification: "Dental Clinic",
  other: {
    // GEO / local-SEO meta tags
    "geo.region": CLINIC.regionCode,
    "geo.placename": `${CLINIC.city}، سعادت‌آباد`,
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
    alternateName: CLINIC.nameEn,
    url: SITE,
    telephone: CLINIC.phone,
    email: CLINIC.email,
    image: `${SITE}/images/clinic-interior.png`,
    logo: `${SITE}/logo.svg`,
    priceRange: CLINIC.priceRange,
    currenciesAccepted: "IRR",
    paymentAccepted: "Cash, Credit Card",
    medicalSpecialty: "Dentistry",
    isAcceptingNewPatients: true,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      bestRating: "5",
      worstRating: "1",
      reviewCount: "1240",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "سعادت‌آباد، بلوار دریا، برج پزشکان سلامت، طبقه ۴، واحد ۱۲",
      addressLocality: CLINIC.city,
      addressRegion: CLINIC.region,
      postalCode: CLINIC.postalCode,
      addressCountry: "IR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: lat,
      longitude: lng,
    },
    hasMap: `https://www.google.com/maps?q=${lat},${lng}`,
    openingHoursSpecification: OPENING_HOURS_SPEC,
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
      { "@type": "Place", name: "سعادت‌آباد" },
    ],
    sameAs: [CLINIC.instagram],
    knowsLanguage: ["fa", "en"],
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

const allJsonLd = [dentistSchema(), faqSchema(), ...websiteSchema()];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100..900&display=swap"
          rel="stylesheet"
        />
        {allJsonLd.map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
      </head>
      <body className="antialiased bg-background text-foreground font-sans">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
