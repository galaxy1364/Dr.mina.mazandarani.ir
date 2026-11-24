"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

const categories = [
  { key: "all", label: "همه موارد" },
  { key: "smile", label: "طراحی لبخند" },
  { key: "treatment", label: "درمان تخصصی" },
  { key: "clinic", label: "محیط کلینیک" },
] as const;

type CategoryKey = (typeof categories)[number]["key"];

const galleryItems: { src: string; alt: string; caption: string; category: Exclude<CategoryKey, "all"> }[] = [
  { src: "/images/smile-1.png", alt: "نمونه طراحی لبخند خانم جوان", caption: "لمینت سرامیک ۸ واحدی", category: "smile" },
  { src: "/images/smile-2.png", alt: "نمونه لبخند آقای جوان پس از بلیچینگ", caption: "بلیچینگ لیزری + کامپوزیت", category: "smile" },
  { src: "/images/smile-3.png", alt: "نمونه لبخند خانم میانسال پس از درمان", caption: "ترمیم و روکش تمام‌سرامیک", category: "smile" },
  { src: "/images/treatment.png", alt: "درمان تخصصی دندان در کلینیک", caption: "درمان بدون درد با تکنولوژی روز", category: "treatment" },
  { src: "/images/clinic-interior.png", alt: "اتاق درمان مدرن کلینیک", caption: "اتاق درمان مجهز به تجهیزات دیجیتال", category: "clinic" },
  { src: "/images/clinic-reception.png", alt: "پذیرش و فضای انتظار کلینیک", caption: "فضای پذیرش و انتظار آرامش‌بخش", category: "clinic" },
];

function BeforeAfterSlider() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const dragging = useRef(false);

  const updatePosition = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    // In RTL layout the visual start is right; compute from right edge
    const ratio = ((rect.right - clientX) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, ratio)));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    updatePosition(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    updatePosition(e.clientX);
  };
  const stop = () => {
    dragging.current = false;
  };

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/3] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl shadow-teal-900/15 sm:aspect-[16/10]"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerLeave={stop}
      role="slider"
      aria-label="مقایسه قبل و بعد از درمان"
      aria-valuenow={Math.round(position)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPosition((p) => Math.min(96, p + 4));
        if (e.key === "ArrowRight") setPosition((p) => Math.max(4, p - 4));
      }}
    >
      {/* After image (full) */}
      <Image
        src="/images/smile-1.png"
        alt="لبخند پس از درمان"
        fill
        sizes="(max-width: 768px) 100vw, 640px"
        className="object-cover"
        draggable={false}
      />
      {/* Before image (clipped) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <Image
          src="/images/smile-1.png"
          alt="لبخند پیش از درمان (شبیه‌سازی)"
          fill
          sizes="(max-width: 768px) 100vw, 640px"
          className="tooth-before-filter object-cover"
          draggable={false}
        />
      </div>

      {/* Handle */}
      <div
        className="absolute inset-y-0 z-10 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.4)]"
        style={{ right: `${position}%` }}
      >
        <span className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-primary text-white shadow-lg">
          <MoveHorizontal className="h-5 w-5" />
        </span>
      </div>

      {/* Labels */}
      <span className="absolute start-4 top-4 rounded-full bg-teal-950/70 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">
        بعد از درمان
      </span>
      <span className="absolute end-4 top-4 rounded-full bg-amber-900/70 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">
        قبل از درمان
      </span>
    </div>
  );
}

export function Gallery() {
  const [active, setActive] = useState<CategoryKey>("all");
  const visible =
    active === "all" ? galleryItems : galleryItems.filter((g) => g.category === active);

  return (
    <section id="gallery" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="نمونه کارها"
          title="نتیجه واقعی درمان‌ها را"
          highlight="خودتان ببینید"
          description="گوشه‌ای از لبخندهایی که در کلینیک ما متولد شده‌اند. دستگیره وسط تصویر را بکشید و تفاوت قبل و بعد را مقایسه کنید."
        />

        <Reveal className="mx-auto max-w-3xl">
          <BeforeAfterSlider />
          <p className="mt-3 text-center text-xs text-muted-foreground">
            * تصویر «قبل» برای نمایش تفاوت با فیلتر شبیه‌سازی شده است.
          </p>
        </Reveal>

        {/* Filters */}
        <Reveal delay={0.1} className="mt-14 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActive(cat.key)}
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

        {/* Grid */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <figure
              key={item.src + item.caption}
              className="group relative overflow-hidden rounded-3xl border border-teal-100 bg-white shadow-sm transition-all hover:-translate-y-1.5 hover:shadow-xl hover:shadow-teal-900/10"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={1024}
                  height={768}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between text-white">
                  <span className="text-sm font-extrabold">{item.caption}</span>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur">
                    {item.category === "smile"
                      ? "طراحی لبخند"
                      : item.category === "treatment"
                        ? "درمان تخصصی"
                        : "محیط کلینیک"}
                  </span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
