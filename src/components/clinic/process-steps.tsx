import { HeartHandshake, PhoneCall, ReceiptText, ScanSearch, ShieldPlus } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { faNum } from "@/lib/jalali";

/**
 * مسیر درمان در ۴ مرحله — الگوی «روایت‌محور» آنیسا (بخش ۳-۱ سند الگوبرداری):
 * پیام ارزش → خدمات → اثبات → فرایند → دعوت به نوبت.
 * این بخش «فرایند» را پر می‌کند؛ بیمار می‌داند از اولین تماس تا پیگیری
 * پس از درمان دقیقاً چه اتفاقی می‌افتد و مسیر نوبت‌دهی حداکثر سه کلیک است.
 */

const steps = [
  {
    icon: ScanSearch,
    title: "معاینه و طرح درمان دیجیتال",
    desc: "معاینه کامل و رایگان همراه با رادیوگرافی دیجیتال؛ اگر درمان زیبایی مدنظرتان است، نتیجه را قبل از شروع کار با شبیه‌سازی دیجیتال لبخند می‌بینید.",
    tone: "from-teal-600 to-teal-800",
    soft: "bg-teal-50 text-primary",
  },
  {
    icon: ReceiptText,
    title: "مشاوره و شفافیت کامل هزینه",
    desc: "پیش‌فاکتور مکتوب با جزئیات هر مرحله، زمان‌بندی دقیق جلسات و گزینه‌های پرداخت اقساطی؛ هیچ هزینه‌ای خارج از توافق کتبی درج نمی‌شود.",
    tone: "from-amber-500 to-amber-700",
    soft: "bg-amber-50 text-amber-600",
  },
  {
    icon: ShieldPlus,
    title: "درمان بدون درد و بدون معطلی",
    desc: "بی‌حسی موضعی کامل، تجهیزات دیجیتال روز دنیا و پذیرش فقط با نوبت قبلی؛ در تمام درمان، با یک اشارهٔ دست شما همه‌چیز متوقف می‌شود.",
    tone: "from-primary to-teal-700",
    soft: "bg-teal-50 text-primary",
  },
  {
    icon: HeartHandshake,
    title: "پیگیری و مراقبت پس از درمان",
    desc: "پیگیری تلفنی و پیامکی روند بهبود، آموزش مراقبت اختصاصی و یادآوری خودکار جلسات چک‌آپ دوره‌ای تا لبخند شما همیشه سالم بماند.",
    tone: "from-violet-600 to-violet-800",
    soft: "bg-violet-50 text-violet-600",
  },
];

export function ProcessSteps() {
  return (
    <section id="process" className="relative overflow-hidden py-20 md:py-28">
      {/* پس‌زمینهٔ ملایم — ریتم بصری بین بخش‌های سفید */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-teal-50/40 to-white" />
      <div className="dot-pattern absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="مسیر درمان"
          title="از اولین تماس تا لبخند نهایی،"
          highlight="در ۴ مرحله روشن"
          description="روند درمان در این کلینیک شفاف و مرحله‌به‌مرحله است؛ می‌دانید هر جلسه چه اتفاقی قرار است بیفتد و هزینهٔ آن از قبل مکتوب و توافق شده است."
        />

        {/* ساختار معتبر فهرست (گیت G6): <li> فرزند مستقیم <ol> است و انیمیشن Reveal
            داخل هر li اجرا می‌شود — خوانندهٔ صفحه ترتیب مراحل را صحیح می‌شنود. */}
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 0.08} className="h-full">
                <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-teal-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10">
                  {/* شمارهٔ مرحله — بزرگ، پس‌زمینهٔ کم‌رنگ */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-3 end-3 select-none text-[64px] font-black leading-none text-teal-50 transition-colors group-hover:text-teal-100"
                  >
                    {faNum(i + 1)}
                  </span>
                  <span
                    className={`relative flex h-12 w-12 items-center justify-center rounded-2xl shadow-md ${step.soft}`}
                  >
                    <step.icon className="h-6 w-6" />
                  </span>
                  <h3 className="relative mt-5 text-[15px] font-extrabold leading-7 text-foreground">
                    مرحله {faNum(i + 1)} — {step.title}
                  </h3>
                  <p className="relative mt-2.5 flex-1 text-xs leading-6 text-muted-foreground">
                    {step.desc}
                  </p>
                  {/* خط اتصال بین مراحل (فقط دسکتاپ) */}
                  {i < steps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1/2 -start-5 hidden h-0.5 w-5 bg-teal-200 lg:block"
                    />
                  ) : null}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal delay={0.2} className="mt-10 flex justify-center">
          <a
            href="#booking"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-xl shadow-teal-600/25 transition-all hover:-translate-y-1 hover:bg-teal-700"
          >
            <PhoneCall className="h-5 w-5" />
            اولین معاینه رایگان را همین حالا رزرو کنید
          </a>
        </Reveal>
      </div>
    </section>
  );
}
