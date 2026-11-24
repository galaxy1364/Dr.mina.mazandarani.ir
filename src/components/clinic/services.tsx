import {
  Activity,
  Baby,
  CalendarCheck,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { ToothIcon } from "./tooth-icon";

const services = [
  {
    icon: ToothIcon,
    title: "ایمپلنت دندان",
    description:
      "کاشت دندان با برندهای معتبر سوئیسی و کره‌ای، بدون درد و با ضمانت کتبی مادام‌العمر.",
  },
  {
    icon: Sparkles,
    title: "لمینت و ونیر سرامیکی",
    description:
      "طراحی لبخند هالیوودی با لمینت سرامیک e.max و لایه‌های نازک کاملاً طبیعی.",
  },
  {
    icon: Wand2,
    title: "بلیچینگ و سفید کردن",
    description:
      "سفید کردن دندان تا ۸ درجه روشن‌تر در یک جلسه با لیزر و ژل‌های بدون حساسیت.",
  },
  {
    icon: Activity,
    title: "عصب‌کشی و درمان ریشه",
    description:
      "درمان ریشه تک‌جلسه‌ای با روتاری مدرن و رادیوگرافی دیجیتال سه‌بعدی.",
  },
  {
    icon: ShieldCheck,
    title: "ارتودنسی ثابت و متحرک",
    description:
      "اصلاح ناهنجاری فک و ردیف‌سازی دندان‌ها با براکت‌های فلزی، سرامیکی و Aligner.",
  },
  {
    icon: Baby,
    title: "دندانپزشکی کودکان",
    description:
      "تجربه‌ای شاد و بدون ترس برای کودکان شما در محیطی رنگارنگ و دوست‌داشتنی.",
  },
  {
    icon: HeartPulse,
    title: "درمان بیماری‌های لثه",
    description:
      "جراحی لثه، پیوند لثه و درمان تحلیل استخوان با لیزر کم‌درد و دوره بهبود کوتاه.",
  },
  {
    icon: CalendarCheck,
    title: "معاینه و پاکسازی تخصصی",
    description:
      "چکاپ کامل دهان و دندان، جرم‌گیری با اولتراسونیک و فلوئورایدتراپی پیشگیرانه.",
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
          description="از درمان‌های تخصصی و پیچیده تا زیبایی لبخند؛ همه خدمات دندانپزشکی شما زیر یک سقف، با تجهیزات استریل پیشرفته و تیمی باتجربه."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <Reveal key={service.title} delay={(index % 4) * 0.08}>
              <article className="group relative flex h-full flex-col rounded-3xl border border-teal-100/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10">
                <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <service.icon className="h-7 w-7" />
                </span>
                <h3 className="text-lg font-extrabold text-foreground">{service.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">
                  {service.description}
                </p>
                <a
                  href="#booking"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-all hover:gap-2.5"
                >
                  رزرو این خدمت
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M19 12H5m7-7-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </article>
            </Reveal>
          ))}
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
