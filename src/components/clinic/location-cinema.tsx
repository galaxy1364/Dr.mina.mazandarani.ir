"use client";

import { useEffect, useRef, useState } from "react";
import {
  Car,
  Clock,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { CLINIC, rideLinks, routeLinks, toFaDigits } from "@/lib/clinic";
import { PhoneNum, PHONE_TEL } from "./phone-number";
import { piecewise, useSmoothProgress } from "@/lib/anim";

/**
 * سینمای لوکیشن — پرواز از آسمان تا کلینیک — نسخهٔ سبک WEB-PERF-002:
 *  صحنهٔ ۱ (۰ تا ۳۰٪)  : آسمان شب، ستاره‌های چشمک‌زن و عبور ابرها
 *  صحنهٔ ۲ (۳۰ تا ۵۵٪) : نقشهٔ ایران با نمای سه‌بعدی از بالا ظاهر می‌شود
 *  صحنهٔ ۳ (۵۵ تا ۸۲٪) : زوم سینمایی به تهران/شهرک چیتگر و فرود پین
 *  صحنهٔ ۴ (۸۲ تا ۱۰۰٪): کارت شیشه‌ای آدرس + مسیریابی + اسنپ/تپسی + تماس
 * همان کلیدواژه‌های اسکرولی قبلی با piecewise و فنر نمایی سبک اجرا می‌شود
 * (فقط transform/opacity در ۶۰fps) و بدون JS هم صحنهٔ سالم است.
 */

/** نقشهٔ استایلایز ایران — چندضلعی اعتبارسنجی‌شده روی بازهٔ جغرافیایی واقعی */
const IRAN_PATH =
  "M40 23 L108 60 L168 83 L208 120 L248 129 L368 156 L408 129 L456 101 L540 97 " +
  "L620 129 L668 161 L700 166 L720 207 L688 262 L668 280 L684 326 L724 405 " +
  "L760 473 L740 524 L720 566 L760 602 L780 657 L724 666 L720 675 L628 657 " +
  "L532 644 L500 598 L448 612 L388 605 L348 557 L308 501 L280 442 L248 411 " +
  "L228 426 L188 431 L168 399 L156 360 L92 335 L68 290 L64 248 L40 212 L24 170 " +
  "L40 106 L8 37 Z";

/** مختصات کلینیک روی نقشه (lon/lat → x,y) — 37.2% و 28.0% صحنه */
const CLINIC_X = 298;
const CLINIC_Y = 205;
const ORIGIN_X = `${((CLINIC_X / 800) * 100).toFixed(1)}%`;
const ORIGIN_Y = `${((CLINIC_Y / 730) * 100).toFixed(1)}%`;

/** شهرهای شاخص برای حس «نقشهٔ واقعی ایران» */
const CITIES = [
  { name: "تهران", x: 304, y: 207 },
  { name: "مشهد", x: 632, y: 180 },
  { name: "اصفهان", x: 315, y: 347 },
  { name: "شیراز", x: 349, y: 488 },
  { name: "تبریز", x: 100, y: 97 },
  { name: "اهواز", x: 195, y: 409 },
];

/** ستاره‌های ثابت (بدون Math.random تا SSR و کلاینت یکی باشند) */
const STARS = [
  [8, 12], [15, 32], [22, 8], [27, 55], [33, 18], [38, 70], [44, 30], [49, 12],
  [54, 62], [58, 24], [63, 44], [68, 9], [72, 58], [77, 28], [82, 15], [86, 66],
  [91, 38], [95, 10], [12, 76], [25, 88], [41, 84], [57, 82], [70, 86], [84, 80],
  [18, 45], [36, 40], [52, 48], [66, 30], [80, 44], [92, 55], [9, 62], [30, 25],
] as const;

const ROUTE_LINE = "M60 470 C 150 440, 210 330, 296 210";

export function LocationCinema() {
  const ref = useRef<HTMLDivElement>(null);
  const [staticMode, setStaticMode] = useState(false);

  const skyRef = useRef<HTMLDivElement>(null);
  const moonRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);
  const cloudsRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const citiesRef = useRef<SVGGElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const cap1Ref = useRef<HTMLParagraphElement>(null);
  const cap2Ref = useRef<HTMLParagraphElement>(null);
  const cap3Ref = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);

  // همان ریاضیاتِ چرخهٔ قبل — صرفاً با موتور سبک (WEB-PERF-002)
  useSmoothProgress(ref, (p) => {
    const set = (el: HTMLElement | SVGElement | null, styles: Partial<CSSStyleDeclaration>) => {
      if (el) Object.assign(el.style, styles);
    };
    set(skyRef.current, { opacity: String(piecewise(p, [0.4, 0.62], [1, 0])) });
    set(moonRef.current, { transform: `scale(${piecewise(p, [0, 0.5], [1, 1.8]).toFixed(3)})` });
    set(starsRef.current, { opacity: String(piecewise(p, [0.34, 0.55], [1, 0])) });
    set(cloudsRef.current, { transform: `translateY(${piecewise(p, [0, 0.5], [0, -130]).toFixed(1)}vh)` });
    const mapScale = piecewise(p, [0.3, 0.55, 0.82, 1], [2.6, 1, 3.6, 3.9]);
    set(mapRef.current, {
      opacity: String(piecewise(p, [0.3, 0.42], [0, 1])),
      transform: `perspective(1200px) translateY(${piecewise(p, [0.3, 0.55], [22, 0]).toFixed(1)}vh) scale(${mapScale.toFixed(3)}) rotateX(${piecewise(p, [0.3, 0.55], [55, 0]).toFixed(1)}deg)`,
    });
    set(routeRef.current, { opacity: String(piecewise(p, [0.6, 0.72, 0.84], [0, 0.9, 0])) });
    set(citiesRef.current, { opacity: String(piecewise(p, [0.6, 0.76], [1, 0.25])) });
    set(pinRef.current, {
      opacity: String(piecewise(p, [0.72, 0.8], [0, 1])),
      transform: `translateX(-50%) translateY(${piecewise(p, [0.72, 0.84], [-46, 0]).toFixed(1)}px) scale(${piecewise(p, [0.72, 0.84], [0.3, 1]).toFixed(3)})`,
    });
    set(dimRef.current, { opacity: String(piecewise(p, [0.78, 0.92], [0, 0.55])) });
    const cap1 = String(piecewise(p, [0.02, 0.09, 0.24, 0.3], [0, 1, 1, 0]));
    set(cap1Ref.current, { opacity: cap1, transform: `translateY(${piecewise(p, [0.02, 0.3], [2, -4]).toFixed(1)}vh)` });
    set(cap2Ref.current, { opacity: String(piecewise(p, [0.34, 0.42, 0.52, 0.58], [0, 1, 1, 0])) });
    set(cap3Ref.current, { opacity: String(piecewise(p, [0.6, 0.68, 0.8, 0.86], [0, 1, 1, 0])) });
    set(cardRef.current, {
      opacity: String(piecewise(p, [0.83, 0.92], [0, 1])),
      transform: `translateY(${piecewise(p, [0.83, 0.95], [14, 0]).toFixed(1)}vh)`,
    });
    set(guideRef.current, { opacity: cap1 });
  });

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStaticMode(true);
    }
  }, []);

  const links = routeLinks();
  const rides = rideLinks();

  /* نسخهٔ ایستا برای کاهش‌دهندگان حرکت — همان اطلاعات بدون تئاتر اسکرول */
  if (staticMode) {
    return (
      <section id="location-cinema" aria-label="لوکیشن کلینیک روی نقشه" className="relative py-14">
        <div className="mx-auto max-w-3xl px-4">
          <div className="glow-border rounded-[2rem] bg-white p-8 text-center">
            <h2 className="text-2xl font-black text-foreground">لوکیشن کلینیک</h2>
            <p className="mt-3 leading-8 text-muted-foreground">{CLINIC.address}</p>
            <a
              href={links.googleDir}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-black text-white"
            >
              <Navigation className="h-5 w-5" /> دریافت مسیر
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="location-cinema"
      aria-label="لوکیشن کلینیک روی نقشه ایران — پرواز از آسمان تا کلینیک"
      className="relative"
    >
      <h2 className="sr-only">
        لوکیشن کلینیک دکتر مینا مازندرانی روی نقشه — تهران، منطقه ۲۲، شهرک چیتگر
      </h2>
      {/* ارتفاع کل تئاتر اسکرول — با اسکرول آرام، پرنده تا کلینیک فرود می‌آید */}
      <div ref={ref} className="relative h-[380vh]">
        <div className="sticky top-0 h-screen overflow-hidden bg-gradient-to-b from-[#061826] via-[#0a2537] to-[#0d3a4a]">
          {/* ─── صحنهٔ ۱: آسمان ─── */}
          <div ref={skyRef} className="absolute inset-0">
            {/* مهتاب */}
            <div
              ref={moonRef}
              className="absolute end-[12%] top-[10%] h-28 w-28 rounded-full bg-gradient-to-br from-white/90 to-teal-100/40 blur-[2px]"
              aria-hidden="true"
            />
            <div className="absolute end-[10%] top-[8%] h-44 w-44 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
            {/* ستاره‌ها */}
            <div ref={starsRef} className="absolute inset-0" aria-hidden="true">
              {STARS.map(([x, y], i) => (
                <span
                  key={i}
                  className="twinkle absolute h-1 w-1 rounded-full bg-white/90"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    animationDelay: `${(i % 7) * 0.45}s`,
                    animationDuration: `${2.4 + (i % 5) * 0.6}s`,
                  }}
                />
              ))}
            </div>
            {/* افق شهر در دوردست */}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0d3a4a] to-transparent" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-[28%] mx-auto h-px w-3/4 bg-gradient-to-r from-transparent via-teal-300/40 to-transparent" aria-hidden="true" />
          </div>

          {/* ابرهای عبوری — جلوی قاب (لایهٔ جلو) */}
          <div ref={cloudsRef} className="pointer-events-none absolute inset-0 will-change-transform" aria-hidden="true">
            {[
              { top: "18%", w: 340, h: 90, dur: 24, op: 0.5, delay: "0s" },
              { top: "38%", w: 260, h: 70, dur: 31, op: 0.4, delay: "-9s" },
              { top: "58%", w: 420, h: 110, dur: 27, op: 0.55, delay: "-17s" },
              { top: "12%", w: 220, h: 60, dur: 35, op: 0.35, delay: "-22s" },
              { top: "72%", w: 300, h: 84, dur: 29, op: 0.45, delay: "-5s" },
            ].map((c, i) => (
              <span
                key={i}
                className="cloud-pass absolute rounded-full bg-white/80 blur-2xl"
                style={{
                  top: c.top,
                  width: c.w,
                  height: c.h,
                  left: "-30vw",
                  animationDuration: `${c.dur}s`,
                  animationDelay: c.delay,
                  ["--cloud-opacity" as string]: c.op,
                }}
              />
            ))}
          </div>

          {/* ─── صحنهٔ ۲ و ۳: نقشهٔ ایران + زوم + پین ─── */}
          <div
            ref={mapRef}
            data-cinema-hide
            className="absolute inset-0 flex items-center justify-center will-change-transform"
            style={{ transformOrigin: `${ORIGIN_X} ${ORIGIN_Y}` }}
          >
            <svg
              viewBox="0 0 800 730"
              className="h-[86%] max-h-[86vh] w-auto drop-shadow-[0_18px_60px_rgba(13,148,136,0.45)]"
              role="img"
              aria-label="نقشهٔ ایران با موقعیت کلینیک در تهران"
            >
              <defs>
                <linearGradient id="iranFill" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0e7490" stopOpacity="0.55" />
                  <stop offset="55%" stopColor="#155e75" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#312e81" stopOpacity="0.6" />
                </linearGradient>
                <linearGradient id="iranStroke" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2dd4bf" />
                  <stop offset="50%" stopColor="#67e8f9" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
                <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="6" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <path d={IRAN_PATH} fill="url(#iranFill)" stroke="url(#iranStroke)" strokeWidth="3.5" strokeLinejoin="round" filter="url(#softGlow)" />

              {/* مسیر جاری‌شونده تا کلینیک — مثل مسیریابی زنده */}
              <path
                ref={routeRef}
                d={ROUTE_LINE}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="3"
                strokeLinecap="round"
                className="route-dash"
                data-cinema-hide
              />

              {/* شهرها */}
              <g ref={citiesRef} data-cinema-hide>
                {CITIES.map((c) => (
                  <g key={c.name}>
                    <circle cx={c.x} cy={c.y} r="5" fill="#67e8f9" opacity="0.85" />
                    <circle cx={c.x} cy={c.y} r="10" fill="#67e8f9" opacity="0.18" />
                    <text
                      x={c.x}
                      y={c.y - 14}
                      textAnchor="middle"
                      fontSize="19"
                      fontWeight="700"
                      fill="#cffafe"
                      style={{ fontFamily: "inherit" }}
                    >
                      {c.name}
                    </text>
                  </g>
                ))}
              </g>

              {/* هالهٔ مقصد */}
              <circle cx={CLINIC_X} cy={CLINIC_Y} r="26" fill="#fbbf24" opacity="0.15" />
              <circle cx={CLINIC_X} cy={CLINIC_Y} r="14" fill="#fbbf24" opacity="0.3" />
            </svg>

            {/* پین کلینیک — داخل همان باکس transform تا با زوم هم‌مقیاس بماند */}
            <div
              ref={pinRef}
              data-cinema-hide
              className="absolute"
              style={{
                left: `${((CLINIC_X / 800) * 100).toFixed(2)}%`,
                top: `${((CLINIC_Y / 730) * 100).toFixed(2)}%`,
                marginTop: "-14px",
              }}
            >
              <div className="relative flex flex-col items-center">
                <span className="pin-ring absolute top-0 h-12 w-12 rounded-full border-2 border-amber-400" aria-hidden="true" />
                <span className="pin-ring absolute top-0 h-12 w-12 rounded-full border-2 border-amber-300" style={{ animationDelay: "1.1s" }} aria-hidden="true" />
                <span className="flex h-12 w-12 items-center justify-center rounded-full rounded-br-none rotate-45 bg-gradient-to-br from-amber-400 to-amber-600 shadow-xl shadow-amber-900/40">
                  <MapPin className="h-5 w-5 -rotate-45 text-white" />
                </span>
                <span className="mt-3 whitespace-nowrap rounded-full bg-white/95 px-4 py-1.5 text-xs font-black text-teal-900 shadow-lg">
                  کلینیک دکتر مینا مازندرانی
                </span>
              </div>
            </div>
          </div>

          {/* تیره‌سازی تدریجی نقشه برای خوانایی کارت نهایی */}
          <div ref={dimRef} data-cinema-hide className="absolute inset-0 bg-teal-950/80" aria-hidden="true" />

          {/* ─── زیرنویس‌های سینمایی ─── */}
          <p
            ref={cap1Ref}
            data-cinema-hide
            className="absolute inset-x-6 top-[14%] text-center text-lg font-extrabold text-teal-100/90 will-change-transform md:text-2xl"
          >
            از دلِ آسمان، بر فراز ایران…
          </p>
          <p
            ref={cap2Ref}
            data-cinema-hide
            className="absolute inset-x-6 top-[12%] text-center text-lg font-extrabold text-teal-100 md:text-2xl"
          >
            تهران، منطقهٔ ۲۲، شهرک چیتگر
          </p>
          <p
            ref={cap3Ref}
            data-cinema-hide
            className="absolute inset-x-6 top-[10%] text-center text-lg font-extrabold text-amber-200 md:text-2xl"
          >
            این‌جا لبخند شما متولد می‌شود
          </p>

          {/* ─── صحنهٔ ۴: کارت آدرس و اقدام ─── */}
          <div
            ref={cardRef}
            data-cinema-hide
            className="absolute inset-x-4 bottom-6 mx-auto max-w-2xl will-change-transform md:bottom-10"
          >
            <div className="glass-card rounded-[2rem] p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-lg">
                  <MapPin className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-black text-foreground md:text-xl">
                    {CLINIC.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    شنبه تا چهارشنبه {toFaDigits("۹")}–{toFaDigits("۲۰")} | پنجشنبه {toFaDigits("۹")}–{toFaDigits("۱۴")}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm font-bold leading-7 text-foreground md:text-[15px]">
                {CLINIC.address}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                کد پلاس: <bdi dir="ltr">{CLINIC.plusCode}</bdi> — ثبت‌شده در گوگل‌مپ با نام «دندانپزشکی تخصصی صدف»
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <a
                  href={links.googleDir}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-primary px-3 py-3 text-xs font-black text-white shadow-lg shadow-teal-700/25 transition-transform hover:-translate-y-0.5"
                >
                  <Navigation className="h-4 w-4" /> مسیریابی
                </a>
                <a
                  href={rides.snapp}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#00d066] px-3 py-3 text-xs font-black text-white shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  <Car className="h-4 w-4" /> اسنپ
                </a>
                <a
                  href={rides.tapsi}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#ff4f2b] px-3 py-3 text-xs font-black text-white shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  <Car className="h-4 w-4" /> تپسی
                </a>
                <a
                  href={PHONE_TEL}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-teal-900 px-3 py-3 text-xs font-black text-white shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  <Phone className="h-4 w-4" /> <PhoneNum className="text-[11px]" />
                </a>
              </div>
            </div>
          </div>

          {/* راهنمای اسکرول — فقط اوایل صحنه */}
          <div
            ref={guideRef}
            data-cinema-hide
            className="absolute inset-x-0 bottom-8 flex justify-center"
            aria-hidden="true"
          >
            <span className="animate-float rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white/80 backdrop-blur">
              برای فرود در کلینیک، اسکرول کنید
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
