import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";
import { VIDEOS } from "@/lib/clinic";
import { InstagramEmbed } from "./instagram-embed";

const VIDEO = VIDEOS[0];

const PLAYBACK_POINTS = [
  {
    icon: "⚡",
    text: "کم‌حجم و سریع — با اینترنت ایران سازگار است",
  },
  {
    icon: "📱",
    text: "پخش روی همهٔ گوشی‌ها و کامپیوترها",
  },
  {
    icon: "🗓️",
    text: "بعد از دیدن، رزرو نوبت از همین صفحه",
  },
];

/**
 * بخش «ویدیوی معرفی کلینیک» — قاب شفق چندرنگ دور پخش‌کنندهٔ ویدیو.
 * ویدیوی فعلی نمونهٔ گرافیکی است و با ویدیوی اصلی کلینیک جایگزین می‌شود؛
 * فقط فایل‌ها را در public/videos عوض کنید (راهنما در src/lib/clinic.ts).
 */
export function VideoShowcase() {
  return (
    <section
      id="video"
      className="relative scroll-mt-28 overflow-hidden py-16 md:py-24"
    >
      {/* پس‌زمینهٔ شفق هم‌نام با هویت لوگو */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-teal-50/50 to-white" />
      <div className="animate-blob absolute -start-24 top-12 -z-10 h-80 w-80 rounded-full bg-violet-200/40 blur-3xl" />
      <div className="animate-blob-slow absolute -end-20 bottom-8 -z-10 h-72 w-72 rounded-full bg-pink-200/40 blur-3xl" />

      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow="ویدیوهای واقعی"
          title="فیلم‌های خودِ کلینیک،"
          highlight="مستقیم از پیج اینستاگرام"
          description="ویدیوهای واقعی کلینیک در پیج رسمی اینستاگرام (@dental.dr.mazandarani) منتشر می‌شود و همین‌جا با امبد رسمی پخش می‌شود — بدون واسطه و بدون ویرایش. تور ویدیویی اختصاصی کلینیک هم در حال آماده‌سازی است و پس از آماده‌شدن در همین بخش اضافه می‌شود."
        />

        <Reveal>
          <div className="relative rounded-[2rem] bg-gradient-to-l from-teal-500 via-violet-500 via-50% to-amber-400 p-[3px] shadow-2xl shadow-teal-900/25 transition-transform duration-500 hover:scale-[1.01]">
            <div className="relative overflow-hidden rounded-[calc(2rem-3px)] bg-slate-950">
              <video
                id="clinic-video"
                className="aspect-video w-full object-cover"
                controls
                playsInline
                preload="none"
                poster={VIDEO.poster}
                aria-label={VIDEO.title}
              >
                <source src={VIDEO.src} type="video/mp4" />
                مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند؛ می‌توانید فایل ویدیوی معرفی
                کلینیک را مستقیم{" "}
                <a href={VIDEO.src} className="font-bold underline underline-offset-4">
                  دانلود کنید (ویدیوی معرفی کلینیک — نسخهٔ پیش‌نمایش)
                </a>
                .
              </video>

              {/* نشان‌های روی ویدیو — سمت راست (شروع RTL) */}
              <div className="pointer-events-none absolute start-3 top-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
                  ویدیوی معرفی کلینیک
                </span>
                {VIDEO.isPreview ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-950/60 px-3 py-1.5 text-xs font-bold text-amber-200 backdrop-blur">
                    نسخهٔ پیش‌نمایش
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>

        {/* ویدیوهای واقعی پیج اینستاگرام — امبد رسمی ریلزها */}
        <Reveal delay={0.1} className="mt-10">
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-purple-400" />
            <h3 className="text-center text-lg font-black text-foreground">
              ویدیوهای واقعی پیج اینستاگرام کلینیک
            </h3>
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-purple-400" />
          </div>
          <InstagramEmbed reelsOnly />
        </Reveal>

        {/* نقاط قوت پخش + CTA */}
        <Reveal className="mt-8">
          <ul className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3">
            {PLAYBACK_POINTS.map((p) => (
              <li
                key={p.text}
                className="flex items-center justify-center gap-2 rounded-2xl border border-teal-100 bg-white/80 px-4 py-3 text-center text-sm font-bold text-slate-700 shadow-sm"
              >
                <span aria-hidden="true">{p.icon}</span>
                {p.text}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#booking"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-teal-600 to-teal-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-teal-600/30 transition hover:shadow-xl hover:shadow-teal-600/40"
            >
              رزرو نوبت آنلاین
            </a>
            <a
              href="tel:+989105306142"
              className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-7 py-3.5 text-sm font-extrabold text-teal-700 shadow-sm transition hover:border-teal-300 hover:bg-teal-50"
            >
              مشاوره تلفنی <bdi dir="ltr">09105306142</bdi>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
