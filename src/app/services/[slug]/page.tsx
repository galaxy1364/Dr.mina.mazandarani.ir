import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, Car, MapPin, Phone, Sparkles } from "lucide-react";
import { SERVICE_PAGES, getServicePage, type ServicePage } from "@/lib/service-pages";
import { CLINIC, rideLinks, routeLinks } from "@/lib/clinic";
import { Header } from "@/components/clinic/header";
import { Footer } from "@/components/clinic/footer";
import { Reveal } from "@/components/clinic/reveal";
import { ParallaxImage } from "@/components/clinic/parallax-image";

const SITE = CLINIC.siteUrl;
const OG_IMAGE = "/images/og-cover.jpg";

/** مسیرهای استاتیک پیش‌رندر برای هر ۸ خدمت — اسلاگ ناشناخته در سطح روتینگ ۴۰۴ می‌گیرد */
export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) return {};
  return {
    title: `${page.title} | ${CLINIC.name}`,
    description: page.metaDescription,
    keywords: [
      page.title,
      ...CLINIC.aliases,
      "دندانپزشک شهرک چیتگر",
      "منطقه ۲۲ تهران",
      "رزرو نوبت دندانپزشکی",
    ],
    alternates: { canonical: `/services/${page.slug}` },
    openGraph: {
      title: `${page.title} | ${CLINIC.name}`,
      description: page.metaDescription,
      type: "article",
      locale: "fa_IR",
      url: `/services/${page.slug}`,
      siteName: CLINIC.name,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: page.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.title} | ${CLINIC.name}`,
      description: page.metaDescription,
      images: [OG_IMAGE],
    },
  };
}

function serviceSchema(page: ServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: page.title,
    description: page.metaDescription,
    url: `${SITE}/services/${page.slug}`,
    procedureType: "https://schema.org/TherapeuticProcedure",
    provider: { "@id": `${SITE}/#dentist` },
  };
}

/** FAQPage اختصاصی همین خدمت — فرصت rich-result مستقل از FAQ کلی صفحهٔ اصلی */
function serviceFaqSchema(page: ServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** تصویر اختصاصی هر لندینگ خدمت — از بانک تصاویر واقعی‌گرایانهٔ کلینیک */
const SERVICE_IMAGES: Record<string, { src: string; alt: string }> = {
  implant: {
    src: "/images/treatment.webp",
    alt: "درمان ایمپلنت دندان در کلینیک دکتر مینا مازندرانی",
  },
  orthodontics: {
    src: "/images/dr-ortho.webp",
    alt: "دکتر مینا مازندرانی در حال آموزش طرح درمان ارتودنسی به بیمار",
  },
  veneer: {
    src: "/images/smile-1.webp",
    alt: "نمونهٔ طراحی لبخند با لمینت سرامیک e.max",
  },
  bleaching: {
    src: "/images/dr-whitening.webp",
    alt: "انجام بلیچینگ لیزری دندان توسط دکتر مینا مازندرانی",
  },
  "root-canal": {
    src: "/images/dr-xray.webp",
    alt: "مشاورهٔ دکتر مینا مازندرانی روی تصویر رادیوگرافی دیجیتال",
  },
  kids: {
    src: "/images/dr-kids.webp",
    alt: "دندانپزشکی کودکان با نگاه مهربان دکتر مینا مازندرانی",
  },
  gum: {
    src: "/images/dr-cleaning.webp",
    alt: "جرم‌گیری و درمان بیماری‌های لثه توسط دکتر مینا مازندرانی",
  },
  checkup: {
    src: "/images/clinic-interior.webp",
    alt: "اتاق درمان مدرن کلینیک دندانپزشکی با تجهیزات دیجیتال",
  },
};

function breadcrumbSchema(page: ServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE },
      { "@type": "ListItem", position: 2, name: "خدمات کلینیک", item: `${SITE}/#services` },
      { "@type": "ListItem", position: 3, name: page.title, item: `${SITE}/services/${page.slug}` },
    ],
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) notFound();

  const related = SERVICE_PAGES.filter((p) => p.slug !== page.slug);
  const image = SERVICE_IMAGES[page.slug];
  const routes = routeLinks();
  const rides = rideLinks();

  return (
    <div className="flex min-h-screen flex-col">
      <Header basePath="/" />
      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-[112px] md:pt-[152px]">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-teal-50 via-white to-white" />
          <div className="dot-pattern absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)]" />
          <div className="mx-auto max-w-4xl px-4 pb-14 md:px-6">
            {/* Breadcrumb */}
            <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">
              <Link href="/" className="transition-colors hover:text-primary">خانه</Link>
              <span aria-hidden="true">/</span>
              <Link href="/#services" className="transition-colors hover:text-primary">خدمات کلینیک</Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">{page.title}</span>
            </nav>

            <h1 className="mt-5 text-3xl font-black leading-[1.4] text-foreground md:text-[42px] md:leading-[1.35]">
              {page.h1}
            </h1>
            <p className="mt-5 text-base leading-8 text-muted-foreground md:text-lg md:leading-9">
              {page.lead}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="/#booking"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-xl shadow-teal-600/30 transition-all hover:-translate-y-1 hover:bg-teal-700"
              >
                <CalendarCheck className="h-5 w-5" />
                رزرو نوبت این خدمت
              </a>
              <a
                href="tel:+989105306142"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-teal-200 bg-white px-8 py-[14px] text-base font-bold text-teal-800 transition-all hover:-translate-y-1 hover:border-primary hover:text-primary"
              >
                <Phone className="h-5 w-5" />
                مشاوره تلفنی رایگان
              </a>
            </div>

            {/* تصویر اختصاصی خدمت — استاندارد لندینگ‌های جهانی: هر صفحهٔ خدمت تصویر دارد */}
            {image && (
              <div className="mt-10">
                <ParallaxImage
                  src={image.src}
                  alt={image.alt}
                  width={1344}
                  height={768}
                  priority
                  sizes="(max-width: 896px) 100vw, 896px"
                  amplitude={9}
                  kenburns
                  className="rounded-[2rem] border-8 border-white shadow-2xl shadow-teal-900/10"
                />
              </div>
            )}
          </div>
        </section>

        {/* Body */}
        <section className="pb-16">
          <div className="mx-auto max-w-4xl space-y-10 px-4 md:px-6">
            {page.sections.map((sec, i) => (
              <Reveal key={sec.h} delay={0.04 * i}>
                <article className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm md:p-8">
                  <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-foreground md:text-2xl">
                    <span className="h-6 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-primary to-teal-300" aria-hidden="true" />
                    {sec.h}
                  </h2>
                  {sec.body && (
                    <p className="mt-4 text-[15px] leading-8 text-muted-foreground">{sec.body}</p>
                  )}
                  {sec.list && (
                    <ul className="mt-4 space-y-3">
                      {sec.list.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[15px] leading-8 text-muted-foreground">
                          <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-primary/70" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </Reveal>
            ))}

            {/* FAQ */}
            <Reveal>
              <article className="rounded-3xl border border-teal-100 bg-gradient-to-b from-teal-50/60 to-white p-6 md:p-8">
                <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-foreground md:text-2xl">
                  <Sparkles className="h-6 w-6 text-primary" aria-hidden="true" />
                  سوالات پرتکرار دربارهٔ {page.title}
                </h2>
                <div className="mt-5 space-y-3">
                  {page.faq.map((f) => (
                    <details
                      key={f.q}
                      className="group rounded-2xl border border-teal-100 bg-white p-5 transition-shadow open:shadow-md"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-extrabold text-foreground">
                        {f.q}
                        <span
                          className="text-xl leading-none text-primary transition-transform group-open:rotate-45"
                          aria-hidden="true"
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-8 text-muted-foreground">{f.a}</p>
                    </details>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* CTA */}
            <Reveal>
              <div className="flex flex-col gap-5 rounded-3xl bg-gradient-to-l from-teal-700 to-teal-900 p-8 text-white shadow-xl shadow-teal-900/20 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-extrabold md:text-xl">
                    {page.title} — نوبت خود را همین حالا رزرو کنید
                  </h2>
                  <p className="mt-1.5 text-sm text-teal-100">
                    رزرو آنلاین با ظرفیت زنده و کد پیگیری؛ تأیید نهایی با تماس پذیرش.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href="/#booking"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-extrabold text-teal-800 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-teal-50"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    رزرو نوبت آنلاین
                  </a>
                  <a
                    href="tel:+989105306142"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-7 py-3 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-white/10"
                  >
                    <Phone className="h-4 w-4" />
                    <bdi dir="ltr">{CLINIC.phoneDisplay}</bdi>
                  </a>
                </div>
              </div>
            </Reveal>

            {/* نوار اطلاعات محلی — سیگنال سئوی محلی + دسترسی مسیریابی در همان صفحه */}
            <Reveal>
              <div className="flex flex-col gap-4 rounded-3xl border border-teal-100 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-foreground">موقعیت کلینیک</p>
                    <p className="mt-1 text-xs leading-6 text-muted-foreground">
                      {CLINIC.address}
                      <span className="block">کد پلاس: {CLINIC.plusCode}</span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={routes.googleDir}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-teal-700"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    دریافت مسیر
                  </a>
                  <a
                    href={rides.snapp}
                    className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-4 py-2.5 text-xs font-bold text-teal-800 transition-colors hover:border-primary hover:text-primary"
                  >
                    <Car className="h-3.5 w-3.5" />
                    اسنپ
                  </a>
                  <a
                    href={rides.tapsi}
                    className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-4 py-2.5 text-xs font-bold text-teal-800 transition-colors hover:border-primary hover:text-primary"
                  >
                    <Car className="h-3.5 w-3.5" />
                    تپسی
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Related services — پیوند داخلی برای سئو */}
            <Reveal>
              <div className="rounded-3xl border border-teal-100 bg-white p-6 md:p-8">
                <h2 className="text-lg font-extrabold text-foreground">سایر خدمات کلینیک</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {related.map((x) => (
                    <Link
                      key={x.slug}
                      href={`/services/${x.slug}`}
                      className="rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-bold text-teal-800 transition-colors hover:border-primary hover:text-primary"
                    >
                      {x.title}
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer basePath="/" />

      {/* Structured data مخصوص این صفحه */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema(page)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(page)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceFaqSchema(page)) }}
      />
    </div>
  );
}
