"use client";

import Image from "next/image";
import { useRef } from "react";
import { Award, CalendarCheck, Clock, Phone, ShieldCheck, Sparkles, Star } from "lucide-react";
import { ToothIcon } from "./tooth-icon";
import { Mascot } from "./mascot";
import { JalaliClockCard } from "./jalali-clock";
import { Tilt3D } from "./tilt";
import { CLINIC, toFaDigits } from "@/lib/clinic";
import { exitProgress, useScrollRaf } from "@/lib/anim";

/** امتیاز واقعی گوگل — از منبع یگانه (CLINIC.reviews) خوانده می‌شود تا همه‌جا یکسان بماند */
const ratingFa = toFaDigits(String(CLINIC.reviews.rating).replace(".", "٫"));
const reviewsFa = toFaDigits(String(CLINIC.reviews.count));

/**
 * هیرو — نسخهٔ سبک WEB-PERF-002:
 * ورود عناصر با CSS خالص از اولین فریم (بدون گیت جاوااسکریپت → LCP فوری)،
 * پارالاکس اسکرولی تصویر با rAF سبک؛ ظاهر سه‌بعدی قبلی دقیقاً حفظ شده است.
 */
export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const imgLayerRef = useRef<HTMLDivElement>(null);

  /** پارالاکس واقعی: تصویر با اسکرول ۹۰px پایین می‌رود (مطابق yImage قبلی) */
  useScrollRaf((vh) => {
    const el = heroRef.current;
    const layer = imgLayerRef.current;
    if (!el || !layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const p = exitProgress(el, vh);
    layer.style.transform = `translateY(${(p * 90).toFixed(1)}px)`;
  }, []);

  return (
    <section id="home" ref={heroRef} className="relative overflow-hidden pt-[112px] md:pt-[152px]">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-teal-50 via-white to-white" />
      <div className="dot-pattern absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)]" />
      <div className="animate-blob absolute -start-32 top-24 -z-10 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl" />
      <div className="animate-blob-slow absolute -end-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-teal-100/60 blur-3xl" />
      {/* Floating decorative teeth */}
      <span className="animate-bob pointer-events-none absolute end-[8%] top-32 -z-10 hidden text-teal-200/70 lg:block" aria-hidden="true">
        <ToothIcon className="h-10 w-10" />
      </span>
      <span className="animate-bob-slow pointer-events-none absolute end-[26%] bottom-24 -z-10 hidden text-teal-300/50 lg:block" aria-hidden="true">
        <ToothIcon className="h-7 w-7" />
      </span>
      <span className="animate-float pointer-events-none absolute start-[6%] bottom-16 -z-10 hidden text-teal-200/60 lg:block" aria-hidden="true">
        <Sparkles className="h-8 w-8" />
      </span>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 md:px-6 lg:grid-cols-2 lg:gap-8">
        {/* Text */}
        <div className="text-center lg:text-start">
          <span
            className="hero-in inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm"
            style={{ "--hd": "0ms" } as React.CSSProperties}
          >
            <ShieldCheck className="h-4 w-4 text-primary" />
            پذیرش فقط با نوبت قبلی | بدون قضاوت، بدون معطلی
          </span>

          <h1
            className="hero-in mt-6 text-pretty text-4xl font-black leading-[1.35] text-foreground md:text-[52px] md:leading-[1.3] xl:text-[58px] xl:leading-[1.25]"
            style={{ "--hd": "100ms" } as React.CSSProperties}
          >
            لبخند سالم و درخشان،
            <br />
            <span className="relative inline-block text-primary">
              هنر دست ماست
              <svg
                className="absolute -bottom-2 start-0 w-full text-teal-300"
                viewBox="0 0 220 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 9c60-6 140-6 214-3"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p
            className="hero-in mx-auto mt-6 max-w-xl text-base leading-8 text-muted-foreground md:text-lg md:leading-9 lg:mx-0"
            style={{ "--hd": "200ms" } as React.CSSProperties}
          >
            <b className="text-foreground">دکتر مینا مازندرانی</b> شخصاً درمان شما را انجام
            می‌دهد؛ از ایمپلنت و ارتودنسی تا طراحی لبخند هالیوودی — با جدیدترین تکنولوژی روز
            دنیا، درمان بدون درد و تمرکز روی جزئیاتِ لبخند شما. بدون قضاوت؛ هر وضعیتی که
            دهان شما امروز دارد، نقطهٔ شروعِ طراحی لبخندتان است.
          </p>

          <div
            className="hero-in mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
            style={{ "--hd": "300ms" } as React.CSSProperties}
          >
            <a
              href="#booking"
              className="shine relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-xl shadow-teal-600/30 transition-all hover:-translate-y-1 hover:bg-teal-700 sm:w-auto"
            >
              <CalendarCheck className="h-5 w-5" />
              رزرو نوبت آنلاین
            </a>
            <a
              href="tel:+989105306142"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-teal-200 bg-white px-8 py-[14px] text-base font-bold text-teal-800 transition-all hover:-translate-y-1 hover:border-primary hover:text-primary sm:w-auto"
            >
              <Phone className="h-5 w-5" />
              مشاوره تلفنی رایگان
            </a>
          </div>

          {/* ساعات پاسخگویی واقعی — الگوی سایت‌های برتر جهان: اطمینان درست کنار دکمهٔ رزرو */}
          <p
            className="hero-in mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground lg:justify-start"
            style={{ "--hd": "340ms" } as React.CSSProperties}
          >
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            شنبه تا چهارشنبه ۹ تا ۲۰ | پنجشنبه ۹ تا ۱۴ | جمعه تعطیل
          </p>

          {/* ساعت و تقویم زندهٔ شمسی */}
          <div className="hero-in mt-5 flex justify-center lg:justify-start" style={{ "--hd": "350ms" } as React.CSSProperties}>
            <JalaliClockCard />
          </div>

          {/* Social proof */}
          <div
            className="hero-in mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start"
            style={{ "--hd": "400ms" } as React.CSSProperties}
          >
            <div className="flex -space-x-3 space-x-reverse">
              {["س", "ع", "م", "ن"].map((ch, i) => (
                <span
                  key={i}
                  className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-teal-400 to-teal-600 text-sm font-bold text-white shadow"
                  style={{ zIndex: 4 - i }}
                >
                  {ch}
                </span>
              ))}
              <span className="flex h-11 items-center justify-center rounded-full border-2 border-white bg-teal-950 px-3 text-xs font-bold text-white shadow">
                +۱۲٬۰۰۰
              </span>
            </div>
            <div className="text-center sm:text-start">
              <div className="flex items-center justify-center gap-1 sm:justify-start" aria-label={`امتیاز ${ratingFa} از ۵ در گوگل`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={i < 4 ? "h-4 w-4 fill-amber-400 text-amber-400" : "h-4 w-4 fill-amber-200 text-amber-300"} />
                ))}
                <span className="ms-1 text-sm font-extrabold text-foreground">{ratingFa} از ۵</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                امتیاز واقعی مراجعان در گوگل مپ ({reviewsFa} نظر ثبت‌شده)
              </p>
            </div>
          </div>
        </div>

        {/* Image — کارت سه‌بعدی با چرخش واقعی زیر نشانگر + پلاک نام دکتر */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-lg">
          {/* لایهٔ پارالاکس اسکرولی */}
          <div ref={imgLayerRef} className="will-change-transform">
            <div className="hero-card-in relative">
              <div className="absolute -inset-4 -z-10 rounded-[3rem] bg-gradient-to-tl from-teal-200/70 via-teal-100/40 to-transparent" />
              <Tilt3D intensity={7}>
                <div className="overflow-hidden rounded-[2.5rem] border-8 border-white shadow-2xl shadow-teal-900/15">
                  <Image
                    src="/images/hero-doctor.webp"
                    alt="دکتر مینا مازندرانی، دندانپزشک و متخصص زیبایی و ترمیمی لبخند"
                    width={864}
                    height={1152}
                    priority
                    sizes="(max-width: 640px) 88vw, (max-width: 1024px) 44vw, 512px"
                    className="animate-kenburns h-auto w-full object-cover"
                  />
                </div>
                {/* پلاک نام دکتر — تبلیغ شخصی پزشک */}
                <div className="absolute inset-x-4 bottom-4 rounded-3xl bg-white/92 p-4 shadow-xl backdrop-blur-md md:inset-x-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-lg font-black text-foreground">{CLINIC.doctor}</p>
                      <p className="mt-0.5 truncate text-[11px] font-bold text-muted-foreground">{CLINIC.doctorTitle}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-black text-amber-700">
                      {/* amber-700: نسبت کنتراست ۴.۸:۱ روی amber-50 (WCAG 1.4.3) — amber-600 قبلی ۳.۰۷ بود */}
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {ratingFa}
                    </span>
                  </div>
                </div>
              </Tilt3D>
            </div>
          </div>

          {/* Floating card: satisfaction */}
          <div className="animate-float absolute -start-4 top-10 rounded-2xl border border-teal-100 bg-white/95 p-4 shadow-xl shadow-teal-900/10 backdrop-blur md:-start-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-primary">
                <ToothIcon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-lg font-black text-foreground">۹۸٪</p>
                <p className="text-xs font-medium text-muted-foreground">رضایت بیماران</p>
              </div>
            </div>
          </div>

          {/* Floating card: experience */}
          <div className="animate-float-delayed absolute -end-3 bottom-12 rounded-2xl border border-teal-100 bg-white/95 p-4 shadow-xl shadow-teal-900/10 backdrop-blur md:-end-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                <Award className="h-6 w-6" />
              </span>
              <div>
                <p className="text-lg font-black text-foreground">+۱۵ سال</p>
                <p className="text-xs font-medium text-muted-foreground">تجربه تخصصی</p>
              </div>
            </div>
          </div>

          {/* ماسکوت کارتونی «دندونی» */}
          <div className="pointer-events-none absolute -bottom-8 start-2 z-10 md:-start-12" aria-hidden="true">
            <Mascot className="h-28 w-28 drop-shadow-lg md:h-36 md:w-36" />
          </div>
        </div>
      </div>
    </section>
  );
}
