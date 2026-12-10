"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, Clock3, Lightbulb, Link2, X } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { articles, type Article, type ArticleMeta } from "@/lib/articles-meta";
import { toFaDigits } from "@/lib/clinic";

const categoryStyles: Record<Article["category"], string> = {
  "پیشگیری": "bg-teal-50 text-teal-700 border-teal-200",
  "درمان": "bg-amber-50 text-amber-700 border-amber-200",
  "زیبایی": "bg-violet-50 text-violet-700 border-violet-200",
  "کودکان": "bg-rose-50 text-rose-700 border-rose-200",
};

function ArticleReader({
  meta,
  article,
  onClose,
}: {
  meta: ArticleMeta;
  /** متن کامل — هنگام بارگیری پویا هنوز null است (اسکلت لودینگ) */
  article: Article | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // فوکوس اولیه به داخل مودال + تلهٔ فوکوس برای ناوبری کیبورد (WCAG 2.4.3)
    const dialog = dialogRef.current;
    const focusables = dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialog || !focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keydown", trap);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  /** بستن مودال، سپس اسکرول نرم به فرم رزرو (رفع باگ لنگر #booking در مودال) */
  function goBooking(e: React.MouseEvent) {
    e.preventDefault();
    onClose();
    requestAnimationFrame(() => {
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[90] flex items-end justify-center bg-teal-950/60 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <article className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]">
        {/* Cover */}
        <div className="relative h-44 shrink-0 sm:h-56">
          <Image
            src={meta.image}
            alt={meta.title}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="animate-kenburns object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-teal-950/85 via-teal-950/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن مقاله"
            className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-teal-900 shadow-lg transition-transform hover:scale-110"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute inset-x-5 bottom-4 text-white sm:inset-x-8">
            <span
              className={`mb-2 inline-block rounded-full border bg-white/95 px-3 py-1 text-[11px] font-extrabold ${categoryStyles[meta.category]}`}
            >
              {meta.category}
            </span>
            <h3 className="text-lg font-black leading-8 sm:text-xl">{meta.title}</h3>
          </div>
        </div>

          {/* Body */}
          {!article ? (
            /* اسکلت بارگیری متن (MD-WEB-013) — تا رسیدن import پویا */
            <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-7" aria-hidden="true">
              <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <Clock3 className="h-3.5 w-3.5 text-primary" />
                زمان مطالعه: {toFaDigits(String(meta.readMinutes))} دقیقه
              </p>
              <div className="mt-4 space-y-3">
                {[92, 100, 88, 96, 70].map((w, i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-lg bg-teal-50"
                    style={{ width: `${w}%`, height: 14 }}
                  />
                ))}
              </div>
              <div className="mt-7 space-y-3">
                {[100, 94, 82].map((w, i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-lg bg-teal-50/70"
                    style={{ width: `${w}%`, height: 14 }}
                  />
                ))}
              </div>
            </div>
          ) : (
          <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
            <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
              <Clock3 className="h-3.5 w-3.5 text-primary" />
              زمان مطالعه: {toFaDigits(String(article.readMinutes))} دقیقه — به‌روزرسانی: آذر ۱۴۰۵
              <Link
                href={`/education/${article.id}`}
              className="ms-auto inline-flex items-center gap-1 font-bold text-primary transition-colors hover:underline"
            >
              <Link2 className="h-3.5 w-3.5" />
              صفحهٔ مقاله
            </Link>
          </p>
          <p className="mt-4 text-sm font-medium leading-8 text-foreground/90">{article.intro}</p>

          {article.sections.map((sec) => (
            <section key={sec.heading} className="mt-6">
              <h4 className="flex items-center gap-2 text-base font-extrabold text-primary">
                <span className="h-4 w-1.5 rounded-full bg-gradient-to-b from-primary to-teal-300" />
                {sec.heading}
              </h4>
              <p className="mt-3 text-sm leading-8 text-muted-foreground">{sec.body}</p>
            </section>
          ))}

          <div className="mt-7 rounded-2xl border border-teal-100 bg-teal-50/60 p-5">
            <h4 className="flex items-center gap-2 text-sm font-extrabold text-teal-800">
              <Lightbulb className="h-4 w-4" />
              نکات کاربردی
            </h4>
            <ul className="mt-3 space-y-2.5">
              {article.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5 text-sm leading-7 text-teal-900">
                  <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-primary" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <h4 className="flex items-center gap-2 text-sm font-extrabold text-amber-800">
              <AlertTriangle className="h-4 w-4" />
              هشدار مهم
            </h4>
            <p className="mt-2.5 text-sm leading-7 text-amber-900">{article.warning}</p>
          </div>

          <div className="mt-7 flex flex-col gap-3 rounded-2xl bg-gradient-to-l from-teal-700 to-teal-900 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-bold leading-7">
              سوال شخصی درباره این موضوع دارید؟
                <span className="block text-xs font-medium text-teal-100">مشاوره تلفنی با پذیرش کلینیک رایگان است.</span>
              </p>
              <a
                href="#booking"
                onClick={goBooking}
                className="shrink-0 rounded-xl bg-white px-6 py-3 text-center text-sm font-extrabold text-teal-800 shadow-lg transition-transform hover:-translate-y-0.5"
              >
                رزرو نوبت
              </a>
            </div>
          </div>
          )}
        </article>
    </div>
  );
}

export function Education() {
  const [reading, setReading] = useState<ArticleMeta | null>(null);
  const [readingFull, setReadingFull] = useState<Article | null>(null);

  /** باز کردن خواننده — متن کامل با import پویا فقط اکنون بارگیری می‌شود (WEB-PERF-002) */
  function openReader(meta: ArticleMeta) {
    setReading(meta);
    setReadingFull(null);
    void (async () => {
      const { articleDetails } = await import("@/lib/articles-content");
      const d = articleDetails[meta.id];
      if (d) setReadingFull({ ...meta, ...d });
    })();
  }

  function closeReader() {
    setReading(null);
    setReadingFull(null);
  }

  return (
    <section id="education" className="relative overflow-hidden py-20 md:py-28">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-teal-50/50 to-white" />
      <div className="dot-pattern absolute inset-0 -z-10 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_70%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_70%)]" />

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="مجله آموزشی"
          title="دانش سلامت دهان،"
          highlight="سلاح پیشگیری شماست"
          description="مقالات آموزشی کلینیک با تکیه بر پروتکل‌های علمی روز دنیا؛ هر مقاله را کامل بخوانید تا تصمیم درمانی آگاهانه بگیرید."
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, i) => (
            <Reveal key={article.id} delay={(i % 3) * 0.08}>
              <button
                type="button"
                onClick={() => openReader(article)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-teal-100 bg-white text-start shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-teal-900/10"
                aria-label={`مطالعه مقاله: ${article.title}`}
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="animate-kenburns object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950/60 via-transparent to-transparent" />
                  <span
                    className={`absolute start-4 top-4 rounded-full border bg-white/95 px-3 py-1 text-[11px] font-extrabold ${categoryStyles[article.category]}`}
                  >
                    {article.category}
                  </span>
                  <span className="absolute bottom-3 end-4 flex items-center gap-1 text-[11px] font-bold text-white/90">
                    <Clock3 className="h-3.5 w-3.5" />
                    {toFaDigits(String(article.readMinutes))} دقیقه مطالعه
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-[15px] font-extrabold leading-7 text-foreground transition-colors group-hover:text-primary">
                    {article.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[13px] leading-6 text-muted-foreground">
                    {article.excerpt}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary transition-all group-hover:gap-3">
                    <BookOpen className="h-4 w-4" />
                    مطالعه کامل مقاله
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {reading && (
        <ArticleReader meta={reading} article={readingFull} onClose={closeReader} />
      )}
    </section>
  );
}
