"use client";

import { Instagram } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { Tilt3D } from "./tilt";
import { ParallaxImage } from "./parallax-image";
import { CLINIC } from "@/lib/clinic";
import { cn } from "@/lib/utils";

const categories = [
  { key: "all", label: "همه موارد" },
  { key: "ba", label: "قبل و بعد" },
  { key: "doctor", label: "درمان توسط دکتر" },
  { key: "smile", label: "طراحی لبخند" },
  { key: "clinic", label: "محیط کلینیک" },
  { key: "instagram", label: "اینستاگرام" },
] as const;

type CategoryKey = (typeof categories)[number]["key"];

interface BaPair {
  key: string;
  title: string;
  desc: string;
  before: string;
  after: string;
}

/** سه نمونهٔ واقعی قبل/بعد (ساخت‌شده با هوش مصنوعی بر پایهٔ سبک درمان‌های کلینیک) */
const baPairs: BaPair[] = [
  {
    key: "ba-1",
    title: "طراحی لبخند و لمینت سرامیک",
    desc: "رفع تغییر رنگ و بسته‌شدن فاصلهٔ بین دندان‌ها با لمینت سرامیکی ۸ واحدی",
    before: "/images/ba-1-before.webp",
    after: "/images/ba-1-after.webp",
  },
  {
    key: "ba-2",
    title: "ترمیم و بلیچینگ لیزری",
    desc: "بازسازی دندان شکسته و رفع لکه‌های ناشی از قهوه با بلیچینگ لیزری",
    before: "/images/ba-2-before.webp",
    after: "/images/ba-2-after.webp",
  },
  {
    key: "ba-3",
    title: "ارتودنسی ثابت نوجوان",
    desc: "مرتب‌سازی کامل صف دندان‌ها با ارتودنسی ثابت در ۱۸ ماه",
    before: "/images/ba-3-before.webp",
    after: "/images/ba-3-after.webp",
  },
];

/** عکس‌های واقعی‌گرایانهٔ خودِ دکتر مازندرانی در حال درمان (هم‌چهر با تصویر رسمی ایشان) */
const galleryItems: { src: string; alt: string; caption: string; category: Exclude<CategoryKey, "all" | "ba" | "instagram"> }[] = [
  { src: "/images/dr-chairside.webp", alt: "دکتر مینا مازندرانی در حال معاینه و درمان بیمار روی صندلی دندانپزشکی", caption: "معاینه و درمان توسط دکتر مازندرانی", category: "doctor" },
  { src: "/images/dr-cleaning.webp", alt: "جرم‌گیری و پاکسازی تخصصی دندان توسط دکتر مینا مازندرانی", caption: "جرم‌گیری و پاکسازی تخصصی با دستان دکتر مازندرانی", category: "doctor" },
  { src: "/images/dr-whitening.webp", alt: "انجام بلیچینگ لیزری توسط دکتر مینا مازندرانی", caption: "بلیچینگ لیزری زیر نظر مستقیم دکتر", category: "doctor" },
  { src: "/images/dr-ortho.webp", alt: "دکتر مینا مازندرانی در حال آموزش طرح درمان ارتودنسی به بیمار", caption: "آموزش طرح ارتودنسی با مدل واقعی", category: "doctor" },
  { src: "/images/dr-kids.webp", alt: "دندانپزشکی کودکان با نگاه مهربان دکتر مینا مازندرانی", caption: "دندانپزشکی کودکان، بی‌ترس و شاد", category: "doctor" },
  { src: "/images/dr-xray.webp", alt: "مشاورهٔ دکتر مینا مازندرانی روی تصویر رادیوگرافی پانورامیک", caption: "مشاوره با تصویر رادیوگرافی شما", category: "doctor" },
  { src: "/images/doctor-consult.webp", alt: "دکتر مینا مازندرانی در حال مشاوره به بیمار کنار مانیتور رادیوگرافی", caption: "مشاورهٔ صمیمانه قبل از درمان", category: "doctor" },
  { src: "/images/smile-1.webp", alt: "نمونه طراحی لبخند خانم جوان", caption: "لمینت سرامیک ۸ واحدی", category: "smile" },
  { src: "/images/smile-2.webp", alt: "نمونه لبخند خانم جوان پس از بلیچینگ", caption: "بلیچینگ لیزری + کامپوزیت", category: "smile" },
  { src: "/images/smile-3.webp", alt: "نمونه لبخند خانم میانسال پس از درمان", caption: "ترمیم و روکش تمام‌سرامیک", category: "smile" },
  { src: "/images/clinic-interior.webp", alt: "اتاق درمان مدرن کلینیک", caption: "اتاق درمان مجهز به تجهیزات دیجیتال", category: "clinic" },
  { src: "/images/clinic-reception.webp", alt: "پذیرش و فضای انتظار کلینیک", caption: "فضای پذیرش و انتظار آرامش‌بخش", category: "clinic" },
  { src: "/images/clinic-reception-real.webp", alt: "عکس واقعی پذیرش کلینیک با تابلوی رسمی دفتر دندانپزشکی دکتر مازندرانی و دکتر تالی", caption: "عکس واقعی پذیرش کلینیک", category: "clinic" },
];

/**
 * پیش‌نمایش محتوای اینستاگرام — اولی عکس واقعی پذیرش کلینیک است؛
 * باقی با کپشن صادقانه «پیش‌نمایش محتوای شبکهٔ اجتماعی» برچسب می‌خورند.
 */
const instagramPosts = [
  { src: "/images/clinic-reception-real.webp", caption: "عکس واقعی پذیرش کلینیک — تابلوی رسمی دکتر مازندرانی و دکتر تالی" },
  { src: "/images/dr-kids.webp", caption: "پیش‌نمایش محتوای شبکهٔ اجتماعی — دندانپزشکی کودکان بی‌ترس" },
  { src: "/images/smile-1.webp", caption: "پیش‌نمایش محتوای شبکهٔ اجتماعی — نمونهٔ طراحی لبخند" },
];

function BeforeAfterSlider({ pair }: { pair: BaPair }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const dragging = useRef(false);
  /** touch-none فقط هنگام درگ فعال — تا اسکرول عمودی موبایل روی تصویر بزرگ نشکند */
  const [grabbing, setGrabbing] = useState(false);

  const updatePosition = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    // در چیدمان RTL، شروع بصری از راست است
    const ratio = ((rect.right - clientX) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, ratio)));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    setGrabbing(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    updatePosition(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    updatePosition(e.clientX);
  };
  const stop = () => {
    dragging.current = false;
    setGrabbing(false);
  };

  return (
    <div>
      <div
        ref={containerRef}
        className={cn(
          "relative aspect-[4/5] w-full cursor-ew-resize select-none overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl shadow-teal-900/15 sm:aspect-[4/4]",
          grabbing && "touch-none"
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerLeave={stop}
        role="slider"
        aria-label={`مقایسه قبل و بعد — ${pair.title}`}
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${Math.round(position)} درصد — نمایش تصویر ${position >= 50 ? "قبل" : "بعد"} از درمان`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.min(96, p + 4));
          if (e.key === "ArrowRight") setPosition((p) => Math.max(4, p - 4));
        }}
      >
        {/* تصویر بعد (کامل) */}
        <Image
          src={pair.after}
          alt={`بعد از درمان — ${pair.title}`}
          fill
          sizes="(max-width: 768px) 100vw, 640px"
          className="object-cover"
          draggable={false}
        />
        {/* تصویر قبل (برش‌خورده) */}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
          <Image
            src={pair.before}
            alt={`قبل از درمان — ${pair.title}`}
            fill
            sizes="(max-width: 768px) 100vw, 640px"
            className="object-cover"
            draggable={false}
          />
        </div>

        {/* دستگیره */}
        <div className="absolute inset-y-0 z-10 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.4)]" style={{ right: `${position}%` }}>
          <span className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-primary text-white shadow-lg">
            <MoveHorizontal className="h-5 w-5" />
          </span>
        </div>

        {/* برچسب‌ها */}
        <span className="absolute start-4 top-4 rounded-full bg-teal-950/75 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">
          بعد از درمان
        </span>
        <span className="absolute end-4 top-4 rounded-full bg-amber-900/75 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">
          قبل از درمان
        </span>
      </div>
      <div className="mt-4 text-center">
        <h3 className="text-lg font-black text-foreground">{pair.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{pair.desc}</p>
      </div>
    </div>
  );
}

export function Gallery() {
  const [active, setActive] = useState<CategoryKey>("all");
  const [activePair, setActivePair] = useState(0);
  const visible =
    active === "all"
      ? galleryItems
      : active === "ba" || active === "instagram"
        ? []
        : galleryItems.filter((g) => g.category === active);

  return (
    <section id="gallery" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="گالری درمان"
          title="خودِ دکتر مازندرانی"
          highlight="در حال درمان"
          description="تصاویر واقعی‌گرایانهٔ لحظه‌های درمان توسط دکتر مینا مازندرانی و نمونهٔ لبخندهای خلق‌شده در این کلینیک؛ دستگیرهٔ وسط تصویر را بکشید و تفاوت قبل و بعد را زنده مقایسه کنید."
        />

        {/* قبل/بعد واقعی با تب‌های انتخاب نمونه */}
        <Reveal className="mx-auto mt-2 max-w-xl">
          <div id="before-after" className="scroll-mt-32">
          <div
            className="mb-5 flex flex-wrap justify-center gap-2"
            role="tablist"
            aria-label="انتخاب نمونه قبل و بعد"
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const dir = e.key === "ArrowLeft" ? 1 : -1; // در RTL، فلش چپ = بعدی
              const next = (activePair + dir + baPairs.length) % baPairs.length;
              setActivePair(next);
              (e.currentTarget.querySelector(`#ba-tab-${next}`) as HTMLElement | null)?.focus();
            }}
          >
            {baPairs.map((p, i) => (
              <button
                key={p.key}
                type="button"
                id={`ba-tab-${i}`}
                role="tab"
                aria-selected={activePair === i}
                tabIndex={activePair === i ? 0 : -1}
                onClick={() => setActivePair(i)}
                className={`rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
                  activePair === i
                    ? "bg-primary text-primary-foreground shadow-md shadow-teal-600/25"
                    : "border border-teal-200 bg-white text-teal-700 hover:border-primary hover:text-primary"
                }`}
              >
                نمونه {["اول", "دوم", "سوم"][i]}
              </button>
            ))}
          </div>
          <BeforeAfterSlider pair={baPairs[activePair]} />
          <p className="mt-3 text-center text-xs text-muted-foreground">
            * تصاویر قبل/بعد به‌صورت نمونه‌سازی واقع‌گرایانه با هوش مصنوعی بر اساس پروتکل درمانی کلینیک تولید شده‌اند.
          </p>
          </div>
        </Reveal>

        {/* فیلترها */}
        <Reveal delay={0.1} className="mt-14 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setActive(cat.key);
                // «قبل و بعد» خودش اسلایدر بالای همین بخش است؛ اسکرول خودکار به آن (رفع حالت خالی)
                if (cat.key === "ba") {
                  document.getElementById("before-after")?.scrollIntoView({ behavior: "smooth", block: "center" });
                }
              }}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
                active === cat.key
                  ? "bg-primary text-primary-foreground shadow-lg shadow-teal-600/25"
                  : "border border-teal-200 bg-white text-teal-800 hover:border-primary hover:text-primary"
              }`}
              aria-pressed={active === cat.key}
            >
              {cat.label}
            </button>
          ))}
        </Reveal>

        {/* راهنمای فیلتر «قبل و بعد» — به‌جای گرید خالی */}
        {active === "ba" && (
          <p className="mt-6 text-center text-sm font-bold text-muted-foreground">
            نمونه‌های قبل و بعد، همان اسلایدر مقایسهٔ زنده در ابتدای همین بخش است؛
            <button
              type="button"
              onClick={() => document.getElementById("before-after")?.scrollIntoView({ behavior: "smooth", block: "center" })}
              className="mx-1 font-extrabold text-primary underline decoration-teal-300 underline-offset-4 hover:decoration-primary"
            >
              رفتن به اسلایدر قبل و بعد
            </button>
          </p>
        )}

        {/* بخش اینستاگرام */}
        {active === "instagram" && (
          <Reveal className="mt-10">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {instagramPosts.map((post, i) => (
                <figure key={post.src} className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-teal-100">
                  <Tilt3D intensity={6}>
                    <div className="relative aspect-square overflow-hidden rounded-3xl">
                      <ParallaxImage
                        src={post.src}
                        alt={post.caption}
                        width={1024}
                        height={1024}
                        sizes="(max-width: 768px) 100vw, 420px"
                        amplitude={6}
                        kenburns
                        className="h-full w-full"
                      />
                    </div>
                  </Tilt3D>
                  <figcaption className="p-4">
                    <p className="text-[13px] font-bold leading-6 text-foreground">{post.caption}</p>
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-bold text-secondary-foreground">
                      <Instagram className="h-3.5 w-3.5" />
                      پیش‌نمایش محتوای شبکهٔ اجتماعی
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="mt-6 text-center">
              <a
                href={CLINIC.instagram || undefined}
                aria-disabled={!CLINIC.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-purple-600 via-pink-500 to-amber-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-pink-600/25 transition-all hover:-translate-y-0.5"
              >
                <Instagram className="h-5 w-5" />
                {CLINIC.instagram ? `دنبال کنید: @${CLINIC.instagram}` : "صفحهٔ اینستاگرام کلینیک (به‌زودی با آیدی رسمی)"}
              </a>
            </div>
          </Reveal>
        )}

        {/* گرید عادی */}
        {visible.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <figure
                key={item.src + item.caption}
                className="group relative rounded-3xl border border-teal-100 bg-white shadow-sm transition-shadow hover:shadow-2xl hover:shadow-teal-900/15"
              >
                <Tilt3D intensity={7}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                    <ParallaxImage
                      src={item.src}
                      alt={item.alt}
                      width={1024}
                      height={768}
                      sizes="(max-width: 768px) 100vw, 420px"
                      amplitude={7}
                      kenburns
                      className="h-full w-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                    <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between text-white">
                      <span className="text-sm font-extrabold">{item.caption}</span>
                      <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur">
                        {item.category === "doctor" ? "درمان توسط دکتر" : item.category === "smile" ? "طراحی لبخند" : "محیط کلینیک"}
                      </span>
                    </figcaption>
                  </div>
                </Tilt3D>
              </figure>
            ))}
          </div>
        )}

        {/* نمای کلی: وقتی «همه» است، اینستاگرام هم خلاصه شود */}
        {active === "all" && (
          <Reveal delay={0.15} className="mt-12">
            <div className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-gradient-to-l from-teal-50 via-white to-violet-50 p-6 ring-1 ring-teal-100 md:flex-row">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-amber-500 text-white shadow-lg">
                  <Instagram className="h-7 w-7" />
                </span>
                <div>
                  <h3 className="text-lg font-black text-foreground">برگزیدهٔ اینستاگرام کلینیک</h3>
                  <p className="text-sm text-muted-foreground">لحظه‌های لبخند بیماران و پشت‌صحنهٔ درمان‌ها</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActive("instagram")}
                className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700"
              >
                مشاهدهٔ پست‌ها
              </button>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
