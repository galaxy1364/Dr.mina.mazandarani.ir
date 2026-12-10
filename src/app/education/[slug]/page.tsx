import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Lightbulb,
  Phone,
} from "lucide-react";
import { articles } from "@/lib/articles";
import { CLINIC, toFaDigits } from "@/lib/clinic";
import { contentUpdatedIso } from "@/lib/content-date";
import { Header } from "@/components/clinic/header";
import { Footer } from "@/components/clinic/footer";
import { Reveal } from "@/components/clinic/reveal";
import { ParallaxImage } from "@/components/clinic/parallax-image";

const SITE = CLINIC.siteUrl;

/** مقالات فقط فارسی‌اند (تصمیم مالک) — هر مقاله URL اختصاصی برای ایندکس و اشتراک دارد */
export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.id }));
}

function getArticle(slug: string) {
  return articles.find((a) => a.id === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: `${article.title} | مجلهٔ ${CLINIC.name}`,
    description: article.excerpt,
    keywords: [
      article.title,
      article.category,
      "مجله دندانپزشکی",
      CLINIC.name,
      "دندانپزشک شهرک چیتگر",
      "سلامت دهان و دندان",
    ],
    alternates: { canonical: `/education/${article.id}` },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      locale: "fa_IR",
      url: `/education/${article.id}`,
      siteName: CLINIC.name,
      images: [
        {
          url: article.image,
          width: 1024,
          height: 640,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.image],
    },
    robots: { index: true, follow: true },
  };
}

function articleSchema(id: string, title: string, excerpt: string, image: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE}/education/${id}#article`,
    headline: title,
    description: excerpt,
    image: `${SITE}${image}`,
    datePublished: "2026-11-22T09:00:00+03:30",
    /** خودکار: تاریخ آخرین build/انتشار محتوا — همیشه واقعی */
    dateModified: contentUpdatedIso(9),
    inLanguage: "fa-IR",
    author: {
      "@type": "Person",
      name: CLINIC.doctor,
      jobTitle: CLINIC.doctorTitle,
    },
    publisher: { "@id": `${SITE}/#dentist` },
    mainEntityOfPage: `${SITE}/education/${id}`,
  };
}

function breadcrumbSchema(title: string, id: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE },
      { "@type": "ListItem", position: 2, name: "مجله آموزشی", item: `${SITE}/#education` },
      { "@type": "ListItem", position: 3, name: title, item: `${SITE}/education/${id}` },
    ],
  };
}

const categoryChip: Record<string, string> = {
  "پیشگیری": "bg-teal-50 text-teal-700 border-teal-200",
  "درمان": "bg-amber-50 text-amber-700 border-amber-200",
  "زیبایی": "bg-violet-50 text-violet-700 border-violet-200",
  "کودکان": "bg-rose-50 text-rose-700 border-rose-200",
};

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = articles.filter((a) => a.id !== article.id);

  return (
    <div className="flex min-h-screen flex-col">
      <Header basePath="/" />
      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-[112px] md:pt-[152px]">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-teal-50 via-white to-white" />
          <div className="dot-pattern absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)]" />
          <div className="mx-auto max-w-4xl px-4 pb-12 md:px-6">
            <nav
              aria-label="مسیر صفحه"
              className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground"
            >
              <Link href="/" className="transition-colors hover:text-primary">
                خانه
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/#education" className="transition-colors hover:text-primary">
                مجله آموزشی
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">{article.title}</span>
            </nav>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span
                className={`inline-block rounded-full border bg-white px-3 py-1 text-[11px] font-extrabold ${categoryChip[article.category]}`}
              >
                {article.category}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <Clock3 className="h-3.5 w-3.5 text-primary" />
                زمان مطالعه: {toFaDigits(String(article.readMinutes))} دقیقه — به‌روزرسانی: آذر ۱۴۰۵
              </span>
            </div>

            <h1 className="mt-5 text-pretty text-3xl font-black leading-[1.4] text-foreground md:text-[40px] md:leading-[1.35]">
              {article.title}
            </h1>
            <p className="mt-5 text-base leading-8 text-muted-foreground md:text-lg md:leading-9">
              {article.intro}
            </p>
          </div>
        </section>

        {/* Body */}
        <section className="pb-16">
          <div className="mx-auto max-w-4xl space-y-10 px-4 md:px-6">
            <Reveal>
              <ParallaxImage
                src={article.image}
                alt={article.title}
                width={1024}
                height={640}
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                amplitude={9}
                kenburns
                className="rounded-[2rem] border-8 border-white shadow-2xl shadow-teal-900/10"
              />
            </Reveal>

            {article.sections.map((sec, i) => (
              <Reveal key={sec.heading} delay={0.04 * i}>
                <article className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm md:p-8">
                  <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-foreground md:text-2xl">
                    <span
                      className="h-6 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-primary to-teal-300"
                      aria-hidden="true"
                    />
                    {sec.heading}
                  </h2>
                  <p className="mt-4 text-[15px] leading-8 text-muted-foreground">{sec.body}</p>
                </article>
              </Reveal>
            ))}

            {/* نکات کاربردی */}
            <Reveal>
              <div className="rounded-3xl border border-teal-100 bg-teal-50/60 p-6 md:p-8">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-teal-800">
                  <Lightbulb className="h-5 w-5" aria-hidden="true" />
                  نکات کاربردی
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {article.tips.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2.5 text-sm leading-7 text-teal-900"
                    >
                      <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-primary" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* هشدار مهم */}
            <Reveal>
              <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6 md:p-8">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-amber-800">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  هشدار مهم
                </h2>
                <p className="mt-3 text-sm leading-8 text-amber-900">{article.warning}</p>
              </div>
            </Reveal>

            {/* CTA */}
            <Reveal>
              <div className="flex flex-col gap-5 rounded-3xl bg-gradient-to-l from-teal-700 to-teal-900 p-8 text-white shadow-xl shadow-teal-900/20 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-extrabold md:text-xl">
                    سوال شخصی درباره این موضوع دارید؟
                  </h2>
                  <p className="mt-1.5 text-sm text-teal-100">
                    مشاوره تلفنی با پذیرش کلینیک رایگان است؛ نوبت خود را همین حالا رزرو کنید.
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

            {/* مقالات مرتبط — پیوند داخلی */}
            <Reveal>
              <div className="rounded-3xl border border-teal-100 bg-white p-6 md:p-8">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-foreground">
                  <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
                  سایر مقالات مجله
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {related.map((a) => (
                    <Link
                      key={a.id}
                      href={`/education/${a.id}`}
                      className="group flex items-center gap-3 rounded-2xl border border-teal-100 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
                    >
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl">
                        <Image
                          src={a.image}
                          alt={a.title}
                          width={160}
                          height={128}
                          sizes="80px"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-115"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-extrabold text-foreground transition-colors group-hover:text-primary">
                          {a.title}
                        </p>
                        <p className="mt-1 text-[11px] font-bold text-muted-foreground">
                          {a.category} · {toFaDigits(String(a.readMinutes))} دقیقه مطالعه
                        </p>
                      </div>
                      <ArrowLeft className="ms-auto h-4 w-4 shrink-0 text-teal-400 transition-transform group-hover:-translate-x-0.5" />
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer basePath="/" />

      {/* Structured data مخصوص این مقاله */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema(article.id, article.title, article.excerpt, article.image)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(article.title, article.id)) }}
      />
    </div>
  );
}
