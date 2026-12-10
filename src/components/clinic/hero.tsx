"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { Award, CalendarCheck, Clock, Phone, ShieldCheck, Sparkles, Star } from "lucide-react";
import { ToothIcon } from "./tooth-icon";
import { Mascot } from "./mascot";
import { JalaliClockCard } from "./jalali-clock";
import { Tilt3D } from "./tilt";
import { CLINIC, toFaDigits } from "@/lib/clinic";

/** امتیاز واقعی گوگل — از منبع یگانه (CLINIC.reviews) خوانده می‌شود تا همه‌جا یکسان بماند */
const ratingFa = toFaDigits(String(CLINIC.reviews.rating).replace(".", "٫"));
const reviewsFa = toFaDigits(String(CLINIC.reviews.count));

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
};

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  /** عمق سه‌بعدی واقعی: هر لایه با سرعت متفاوت از اسکرول جدا می‌شود */
  const yImage = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const yCardA = useTransform(scrollYProgress, [0, 1], [0, 170]);
  const yCardB = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const yBlob = useTransform(scrollYProgress, [0, 1], [0, -120]);

  return (
    <section id="home" ref={heroRef} className="relative overflow-hidden pt-[112px] md:pt-[152px]">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-teal-50 via-white to-white" />
      <div className="dot-pattern absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)]" />
      <div className="animate-blob absolute -start-32 top-24 -z-10 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl" style={reduce ? undefined : { y: yBlob }} />
      <div className="animate-blob-slow absolute -end-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-teal-100/60 blur-3xl" style={reduce ? undefined : { y: yBlob }} />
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
          <motion.span
            {...fadeUp}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm"
          >
            <ShieldCheck className="h-4 w-4 text-primary" />
            پذیرش فقط با نوبت قبلی | بدون قضاوت، بدون معطلی
          </motion.span>

          <motion.h1
            {...fadeUp}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-6 text-pretty text-4xl font-black leading-[1.35] text-foreground md:text-[52px] md:leading-[1.3] xl:text-[58px] xl:leading-[1.25]"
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
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mx-auto mt-6 max-w-xl text-base leading-8 text-muted-foreground md:text-lg md:leading-9 lg:mx-0"
          >
            <b className="text-foreground">دکتر مینا مازندرانی</b> شخصاً درمان شما را انجام
            می‌دهد؛ از ایمپلنت و ارتودنسی تا طراحی لبخند هالیوودی — با جدیدترین تکنولوژی روز
            دنیا، درمان بدون درد و تمرکز روی جزئیاتِ لبخند شما. بدون قضاوت؛ هر وضعیتی که
            دهان شما امروز دارد، نقطهٔ شروعِ طراحی لبخندتان است.
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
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
          </motion.div>

          {/* ساعات پاسخگویی واقعی — الگوی سایت‌های برتر جهان: اطمینان درست کنار دکمهٔ رزرو */}
          <motion.p
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground lg:justify-start"
          >
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            شنبه تا چهارشنبه ۹ تا ۲۰ | پنجشنبه ۹ تا ۱۴ | جمعه تعطیل
          </motion.p>

          {/* ساعت و تقویم زندهٔ شمسی */}
          <motion.div {...fadeUp} transition={{ duration: 0.7, delay: 0.35 }} className="mt-5 flex justify-center lg:justify-start">
            <JalaliClockCard />
          </motion.div>

          {/* Social proof */}
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start"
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
          </motion.div>
        </div>

        {/* Image — کارت سه‌بعدی با چرخش واقعی زیر نشانگر + پلاک نام دکتر */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={reduce ? undefined : { y: yImage }}
          className="relative mx-auto w-full max-w-md lg:max-w-lg"
        >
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

          {/* Floating card: satisfaction */}
          <motion.div style={reduce ? undefined : { y: yCardA }} className="animate-float absolute -start-4 top-10 rounded-2xl border border-teal-100 bg-white/95 p-4 shadow-xl shadow-teal-900/10 backdrop-blur md:-start-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-primary">
                <ToothIcon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-lg font-black text-foreground">۹۸٪</p>
                <p className="text-xs font-medium text-muted-foreground">رضایت بیماران</p>
              </div>
            </div>
          </motion.div>

          {/* Floating card: experience */}
          <motion.div style={reduce ? undefined : { y: yCardB }} className="animate-float-delayed absolute -end-3 bottom-12 rounded-2xl border border-teal-100 bg-white/95 p-4 shadow-xl shadow-teal-900/10 backdrop-blur md:-end-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                <Award className="h-6 w-6" />
              </span>
              <div>
                <p className="text-lg font-black text-foreground">+۱۵ سال</p>
                <p className="text-xs font-medium text-muted-foreground">تجربه تخصصی</p>
              </div>
            </div>
          </motion.div>

          {/* ماسکوت کارتونی «دندونی» */}
          <div className="pointer-events-none absolute -bottom-8 start-2 z-10 md:-start-12" aria-hidden="true">
            <Mascot className="h-28 w-28 drop-shadow-lg md:h-36 md:w-36" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
