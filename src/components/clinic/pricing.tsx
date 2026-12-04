import { BadgePercent, CreditCard, Info } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

/**
 * تعرفه خدمات — Iranian-standard transparent pricing section.
 * Ranges reflect common 1404 (2025) Tehran market rates; final quote
 * always follows clinical exam — as stated in the disclaimer.
 */

const pricing = [
  { service: "معاینه و مشاوره تخصصی", price: "رایگان", note: "جلسه اول با دکتر مازندرانی" },
  { service: "جرم‌گیری و پاکسازی تخصصی", price: "۲ تا ۴٫۵", note: "بسته به میزان جرم و تعداد جلسات" },
  { service: "کامپوزیت زیبایی (هر دندان)", price: "۳٫۵ تا ۸", note: "شامل پولیش و انتخاب رنگ" },
  { service: "بلیچینگ لیزری (جلسه‌ای)", price: "۴ تا ۸", note: "شامل ژل رفرنس خانگی" },
  { service: "عصب‌کشی تک‌جلسه‌ای", price: "۳٫۵ تا ۷", note: "با روتاری و رادیوگرافی دیجیتال" },
  { service: "لمینت سرامیک e.max (هر واحد)", price: "۷ تا ۱۲", note: "ساخت لابراتوار دیجیتال" },
  { service: "ایمپلنت (هر واحد با روکش)", price: "۱۲ تا ۲۵", note: "برند سوئیسی یا کره‌ای + پیوند استخوان" },
  { service: "ارتودنسی ثابت (کل درمان)", price: "۳۵ تا ۷۰", note: "اقساط تا ۱۸ ماه بدون پیش‌پرداخت سنگین" },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="تعرفه خدمات"
          title="قیمت‌های شفاف،"
          highlight="بدون هزینه پنهان"
          description="بازه‌های تقریبی سال ۱۴۰۴ به تومان؛ هزینه نهایی پس از معاینه و طرح درمان دقیق اعلام می‌شود و پیش از شروع کار با شما توافق می‌شود."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pricing.map((item, i) => (
            <Reveal key={item.service} delay={(i % 4) * 0.07}>
              <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-teal-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10">
                <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-primary via-teal-400 to-teal-200 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <h3 className="text-[15px] font-extrabold leading-7 text-foreground">{item.service}</h3>
                <p className="mt-3 flex items-baseline gap-1.5">
                  {item.price === "رایگان" ? (
                    <span className="text-2xl font-black text-emerald-600">رایگان</span>
                  ) : (
                    <>
                      <span className="text-2xl font-black text-primary">{item.price}</span>
                      <span className="text-xs font-bold text-muted-foreground">میلیون تومان</span>
                    </>
                  )}
                </p>
                <p className="mt-2.5 flex-1 text-xs leading-6 text-muted-foreground">{item.note}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15} className="mt-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3.5 rounded-2xl border border-teal-100 bg-teal-50/60 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-teal-600/25">
                <BadgePercent className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-foreground">پرداخت اقساطی برای همه درمان‌ها</h3>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                  طرح درمان بالای ۲۰ میلیون تومان در ۴ تا ۱۸ قسط قابل پرداخت است؛ با چک صیادی یا طرح
                  اقساط بیمه‌های تکمیلی، بدون پیش‌پرداخت سنگین.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/25">
                <Info className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-foreground">شفافیت کامل صورتحساب</h3>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                  پیش‌فاکتور مکتوب قبل از شروع درمان به شما داده می‌شود؛ هیچ هزینه‌ای خارج از آن درج
                  نمی‌شود و فاکتور رسمی صادر می‌گردد.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
