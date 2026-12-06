import { Quote, Star } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { CLINIC, toFaDigits } from "@/lib/clinic";

const testimonials = [
  {
    name: "سارا محمدی",
    service: "لمینت سرامیک",
    text: "از اولین جلسه مشاوره تا تحویل لمینت‌ها همه‌چیز دقیق و حرفه‌ای بود. دکتر مازندرانی قبل از شروع کار، طرح لبخندم را با شبیه‌سازی دیجیتال نشانم داد و نتیجه دقیقاً همان شد!",
  },
  {
    name: "علی رضایی",
    service: "ایمپلنت دندان",
    text: "سه سال پیش دو ایمپلنت زدم و واقعاً هیچ دردی حس نکردم. الان مثل دندان‌های خودم کار می‌کنند. پیگیری‌های بعد از درمان هم عالی بود.",
  },
  {
    name: "مریم احمدی",
    service: "ارتودنسی ثابت",
    text: "۱۸ ماه ارتودنسی بودم و در کل این مدت تیم کلینیک همیشه صبور و پاسخگو بودند. ردیف شدن دندان‌هایم اعتماد به نفسم را کامل برگرداند.",
  },
  {
    name: "حسین کریمی",
    service: "عصب‌کشی",
    text: "با دندان درد شدید رفتم و همان روز پذیرش شدم. عصب‌کشی در یک جلسه و واقعاً بدون درد انجام شد. برخورد پرسنل هم فوق‌العاده محترمانه بود.",
  },
  {
    name: "نگین صالحی",
    service: "بلیچینگ لیزری",
    text: "یک جلسه بلیچینگ لیزری انجام دادم و دندان‌هایم چند درجه سفیدتر شد؛ بدون هیچ حساسیتی. قیمت‌ها هم شفاف و منطقی بود.",
  },
  {
    name: "فرهاد توکلی",
    service: "دندانپزشکی کودکان",
    text: "پسر ۷ ساله‌ام از دندانپزشک می‌ترسید، اما خانم دکتر با حوصله و بازی، او را راضی به درمان کردند. حالا خودش می‌گوید دفعه بعد کی می‌رویم!",
  },
];

/** Short one-liners for the auto-scrolling marquee */
const marqueeQuotes = [
  "بهترین تجربه دندانپزشکی عمرم — بی‌درد و بی‌استرس",
  "طراحی لبخند با شبیه‌سازی دیجیتال؛ نتیجه شگفت‌انگیز بود",
  "پذیرش سریع با نوبت آنلاین، بدون حتی یک دقیقه انتظار",
  "ایمپلنت مادرم در ۷۸ سالگی موفق و بی‌درد انجام شد",
  "قیمت‌گذاری شفاف و فاکتور رسمی؛ آرامش خاطر کامل",
  "برای فرزندانم فقط همین کلینیک را قبول دارند",
  "جلسه پیگیری بعد از درمان؛ از هیچ بیماری رها نمی‌کنند",
  "استریل‌ترین محیطی که دیده‌ام؛ خیالم راحت بود",
];

function Stars() {
  return (
    <div className="flex gap-1" aria-label="امتیاز ۵ از ۵">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

function MarqueeCard({ text, name, service }: { text: string; name: string; service: string }) {
  return (
    <figure className="flex w-[320px] shrink-0 flex-col justify-between rounded-2xl border border-teal-100 bg-white/90 p-4 shadow-sm backdrop-blur transition-colors hover:border-teal-300">
      <Stars />
      <blockquote className="mt-2.5 text-[13px] leading-6 text-foreground/85">«{text}»</blockquote>
      <figcaption className="mt-3 flex items-center justify-between border-t border-teal-50 pt-2.5 text-[11px] font-bold text-muted-foreground">
        <span>{name}</span>
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">{service}</span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  return (
    <section id="testimonials" className="relative overflow-hidden bg-gradient-to-b from-white to-teal-50/70 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="نظرات بیماران"
          title="لبخند بیماران ما،"
          highlight="بهترین معرف ماست"
          description={`امتیاز واقعی ${toFaDigits(String(CLINIC.reviews.rating).replace(".", "٫"))} از ۵ بر اساس ${toFaDigits(String(CLINIC.reviews.count))} نظر ثبت‌شده در پروفایل گوگل‌مپ کلینیک`}
        />

        {/* نشان امتیاز واقعی گوگل‌مپ — همان اعداد schema.org aggregateRating */}
        <Reveal className="mx-auto mt-2 max-w-md">
          <a
            href={CLINIC.mapsPlaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-4 rounded-2xl border border-teal-100 bg-white px-5 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-teal-900/10"
            aria-label={`مشاهده پروفایل گوگل‌مپ کلینیک؛ امتیاز ${toFaDigits(String(CLINIC.reviews.rating).replace(".", "٫"))} از ۵`}
          >
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-md">
                <Star className="h-6 w-6 fill-current" />
              </span>
              <div className="text-start">
                <p className="text-2xl font-black leading-7 text-foreground" dir="ltr">
                  {toFaDigits(String(CLINIC.reviews.rating).replace(".", "٫"))}
                  <span className="text-sm font-bold text-muted-foreground"> / ۵</span>
                </p>
                <p className="text-xs font-bold text-muted-foreground">
                  {toFaDigits(String(CLINIC.reviews.count))} نظر واقعی در گوگل‌مپ
                </p>
              </div>
            </div>
            <Stars />
          </a>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, index) => (
            <Reveal key={t.name} delay={(index % 3) * 0.08}>
              <blockquote className="relative flex h-full flex-col rounded-3xl border border-teal-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1.5 hover:shadow-xl hover:shadow-teal-900/10">
                <Quote className="absolute end-5 top-5 h-8 w-8 text-teal-50" aria-hidden="true" />
                <Stars />
                <p className="mt-4 flex-1 text-sm leading-7 text-foreground/90">
                  «{t.text}»
                </p>
                <footer className="mt-5 flex items-center gap-3 border-t border-teal-50 pt-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-teal-600 text-base font-black text-white">
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-foreground">{t.name}</p>
                    <span className="mt-0.5 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-secondary-foreground">
                      {t.service}
                    </span>
                  </div>
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Auto-scrolling marquee of short reviews */}
      <Reveal delay={0.1} className="mt-12">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 bg-gradient-to-l from-teal-50/90 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 bg-gradient-to-r from-teal-50/90 to-transparent" />
          <div className="flex overflow-hidden" aria-hidden="true">
            <div className="animate-marquee flex w-max gap-4 pe-4 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
              {marqueeQuotes.map((q, i) => (
                <MarqueeCard key={i} text={q} name={testimonials[i % testimonials.length].name} service={testimonials[i % testimonials.length].service} />
              ))}
              {marqueeQuotes.map((q, i) => (
                <MarqueeCard key={`dup-${i}`} text={q} name={testimonials[(i + 3) % testimonials.length].name} service={testimonials[(i + 3) % testimonials.length].service} />
              ))}
            </div>
          </div>
          <p className="sr-only">{toFaDigits(String(marqueeQuotes.length))} نظر کوتاه از بیماران کلینیک</p>
        </div>
      </Reveal>

      <Reveal delay={0.15} className="mt-10 text-center">
        <p className="text-sm text-muted-foreground">
          شما هم تجربه درمان خود را با ما به اشتراک بگذارید؛ نظر شما در{" "}
          <a
            href={CLINIC.mapsShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-extrabold text-primary underline decoration-teal-300 underline-offset-4 transition-colors hover:decoration-primary"
          >
            گوگل مپ
          </a>{" "}
          ثبت می‌شود.
        </p>
      </Reveal>
    </section>
  );
}
