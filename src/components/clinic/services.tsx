import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { BookingLink } from "./booking-link";
import {
  type ServiceCartoonKey,
  SERVICE_CARTOONS,
} from "./service-cartoons";
import { SERVICE_SLUGS } from "@/lib/service-pages";

const services: {
  key: ServiceCartoonKey;
  title: string;
  description: string;
  bg: string;
}[] = [
  {
    key: "implant",
    title: "ایمپلنت دندان",
    description:
      "کاشت دندان با برندهای معتبر سوئیسی و کره‌ای، بدون درد و با ضمانت کتبی مادام‌العمر.",
    bg: "from-amber-50 to-teal-50",
  },
  {
    key: "veneer",
    title: "لمینت و ونیر سرامیکی",
    description:
      "طراحی لبخند هالیوودی با لمینت سرامیک e.max و لایه‌های نازک کاملاً طبیعی.",
    bg: "from-cyan-50 to-violet-50",
  },
  {
    key: "whitening",
    title: "بلیچینگ و سفید کردن",
    description:
      "سفید کردن دندان تا ۸ درجه روشن‌تر در یک جلسه با لیزر و ژل‌های بدون حساسیت.",
    bg: "from-indigo-50 to-pink-50",
  },
  {
    key: "rootCanal",
    title: "عصب‌کشی و درمان ریشه",
    description:
      "درمان ریشه تک‌جلسه‌ای با روتاری مدرن و رادیوگرافی دیجیتال سه‌بعدی.",
    bg: "from-sky-50 to-teal-50",
  },
  {
    key: "ortho",
    title: "ارتودنسی ثابت و متحرک",
    description:
      "اصلاح ناهنجاری فک و ردیف‌سازی دندان‌ها با براکت‌های فلزی، سرامیکی و Aligner.",
    bg: "from-violet-50 to-rose-50",
  },
  {
    key: "kids",
    title: "دندانپزشکی کودکان",
    description:
      "تجربه‌ای شاد و بدون ترس برای کودکان شما در محیطی رنگارنگ و دوست‌داشتنی.",
    bg: "from-green-50 to-yellow-50",
  },
  {
    key: "gum",
    title: "درمان بیماری‌های لثه",
    description:
      "جراحی لثه، پیوند لثه و درمان تحلیل استخوان با لیزر کم‌درد و دوره بهبود کوتاه.",
    bg: "from-rose-50 to-teal-50",
  },
  {
    key: "checkup",
    title: "معاینه و پاکسازی تخصصی",
    description:
      "چکاپ کامل دهان و دندان، جرم‌گیری با اولتراسونیک و فلوئورایدتراپی پیشگیرانه.",
    bg: "from-teal-50 to-sky-50",
  },
];

export function Services() {
  return (
    <section id="services" className="relative py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="خدمات کلینیک"
          title="راهکارهای کامل برای"
          highlight="سلامت و زیبایی دهان و دندان"
          description="از درمان‌های تخصصی و پیچیده تا زیبایی لبخند؛ همه خدمات دندانپزشکی شما زیر یک سقف، با تجهیزات استریل پیشرفته و تیمی باتجربه. هر خدمت با انیمیشن آموزشی کارتونی مخصوص خودش!"
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Cartoon = SERVICE_CARTOONS[service.key];
            return (
              <Reveal key={service.title} delay={(index % 4) * 0.08}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-teal-100/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10">
                  {/* صحنهٔ کارتونی متحرک مخصوص همین خدمت */}
                  <div
                    className={`relative bg-gradient-to-br ${service.bg} border-b border-teal-100/70 px-6 pt-5`}
                  >
                    <Cartoon className="mx-auto h-36 w-full max-w-[220px]" />
                    <span className="absolute end-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold text-teal-700 shadow-sm backdrop-blur">
                      آموزش متحرک
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-extrabold text-foreground">
                      {service.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">
                      {service.description}
                    </p>
                    <BookingLink
                      service={service.title}
                      className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-primary transition-all hover:gap-2.5"
                    >
                      رزرو این خدمت
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                      >
                        <path
                          d="M19 12H5m7-7-7 7 7 7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </BookingLink>
                    <a
                      href={`/services/${SERVICE_SLUGS[service.title]}`}
                      className="mt-2 inline-flex w-fit items-center gap-1.5 text-[13px] font-bold text-muted-foreground transition-all hover:gap-2.5 hover:text-primary"
                    >
                      راهنمای کامل این خدمت
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                      >
                        <path
                          d="M19 12H5m7-7-7 7 7 7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.15} className="mt-12 text-center">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 rounded-3xl bg-gradient-to-l from-teal-700 to-teal-900 p-8 text-white shadow-xl shadow-teal-900/20 md:flex-row md:justify-between md:p-6 md:ps-8">
            <div className="text-center md:text-start">
              <h3 className="text-lg font-extrabold md:text-xl">
                مطمئن نیستید کدام درمان برای شما مناسب است؟
              </h3>
              <p className="mt-1 text-sm text-teal-100">
                اولین جلسه مشاوره با دکتر مازندرانی کاملاً رایگان است.
              </p>
            </div>
            <a
              href="#booking"
              className="shrink-0 rounded-full bg-white px-7 py-3 text-sm font-extrabold text-teal-800 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-teal-50"
            >
              دریافت مشاوره رایگان
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
