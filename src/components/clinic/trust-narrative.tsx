import {
  BadgePercent,
  CalendarClock,
  CloudDrizzle,
  FileText,
  Hand,
  HeartPulse,
  Phone,
  ReceiptText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { CLINIC, toFaDigits } from "@/lib/clinic";

/**
 * لایه اعتماد — الگوی Bupa Dental (بخش ۴-۲ سند الگوبرداری):
 *   ۱) توضیح گام‌به‌گام روند بیمه و تسویه
 *   ۲) محتوای آرام‌ساز برای بیماران مضطرب
 * به‌همراه روایت «سلامت دهان، بخشی از سلامت بدن» — الگوی Pacific Dental
 * Services (بخش ۴-۳) که ستون محتوای آموزشی و سئوی مینادنتال است.
 */

const insuranceSteps = [
  {
    icon: FileText,
    title: "پیش‌فاکتور مکتوب پیش از درمان",
    desc: "پس از معاینه و طرح درمان، صورتحساب کامل با جزئیات هر مرحله به‌صورت کتبی به شما داده می‌شود تا با خیال راحت بررسی و تصمیم بگیرید.",
  },
  {
    icon: ShieldCheck,
    title: "بررسی پوشش بیمه تکمیلی",
    desc: "فاکتور رسمی درمان برای دریافت بازپرداخت از بیمهٔ تکمیلی صادر می‌شود. میزان پوشش به شرط‌بندی بیمهٔ شما بستگی دارد؛ مدارک را دقیق و کامل آماده می‌کنیم.",
  },
  {
    icon: BadgePercent,
    title: "پرداخت اقساطی بدون فشار مالی",
    desc: "درمان‌های بزرگ‌تر (ایمپلنت، ارتودنسی، لمینت) در ۴ تا ۱۸ قسط با چک صیادی قابل پرداخت است؛ پیش‌پرداخت سبک و بدون بهرهٔ پنهان.",
  },
];

const anxiousItems = [
  {
    icon: CloudDrizzle,
    title: "درمان کاملاً بدون درد",
    desc: "بی‌حسی موضعی کامل قبل از هر تماس و ژل‌های نرم‌کننده برای جاهایی که تزریق سخت است.",
  },
  {
    icon: Hand,
    title: "توقف با یک اشارهٔ دست",
    desc: "قرار ما ساده است: هر لحظه که دستتان را بلند کنید، درمان همان لحظه متوقف می‌شود و ادامه با توافق خودتان است.",
  },
  {
    icon: CalendarClock,
    title: "جلسهٔ آشنایی بدون درمان",
    desc: "می‌توانید اول فقط برای دیدن محیط، پرسیدن سوال‌ها و آشنایی با دکتر و پذیرش بیایید؛ بدون هیچ درمانی و رایگان.",
  },
  {
    icon: Sparkles,
    title: "زمان کم‌تراکم برای آرامش",
    desc: "بخواهید، نوبت شما در ساعت‌های خلوت کلینیک هماهنگ می‌شود تا بدون انتظار و با آرامش کامل درمان شوید.",
  },
];

export function TrustNarrative() {
  const phoneFa = toFaDigits(CLINIC.phoneDisplay);

  return (
    <section id="trust" className="relative overflow-hidden bg-gradient-to-b from-white to-teal-50/50 py-20 md:py-28">
      <div className="dot-pattern absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="اعتماد و شفافیت"
          title="سلامت دهان،"
          highlight="بخشی از سلامت کل بدن"
          description="پژوهش‌های دههٔ اخیر ارتباط روشنی بین سلامت لثه و کنترل قند خون در دیابت، بیماری‌های قلبی و سلامت تنفس نشان داده است؛ به همین دلیل در این کلینیک هر درمان را از لثه شروع می‌کنیم — پایهٔ سلامت هر لبخند، لثهٔ سالم است."
        />

        <div className="grid gap-6 lg:grid-cols-5">
          {/* روند بیمه و تسویه — الگوی Bupa */}
          <Reveal className="lg:col-span-3">
            <div className="flex h-full flex-col rounded-3xl border border-teal-100 bg-white p-6 shadow-sm md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-md shadow-teal-600/25">
                  <ReceiptText className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-foreground">روند بیمه و تسویه، گام‌به‌گام</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">از پیش‌فاکتور تا فاکتور رسمی، همه‌چیز مکتوب و شفاف</p>
                </div>
              </div>

              <ol className="mt-6 flex-1 space-y-4">
                {insuranceSteps.map((step, i) => (
                  <li
                    key={step.title}
                    className="flex items-start gap-4 rounded-2xl border border-teal-50 bg-teal-50/40 p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-teal-100">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold leading-6 text-foreground">
                        گام {toFaDigits(String(i + 1))} — {step.title}
                      </p>
                      <p className="mt-1 text-xs leading-6 text-muted-foreground">{step.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-xs leading-6 text-amber-800 ring-1 ring-amber-100">
                برای اطلاع از شرایط دقیق پوشش بیمهٔ خود، پیش از مراجعه با پذیرش تماس بگیرید؛
                کارشناس پذیرش مدارک موردنیاز بیمهٔ شما را دقیق توضیح می‌دهد.
              </p>
            </div>
          </Reveal>

          {/* بیماران مضطرب — محتوای آرام‌ساز الگوی Bupa */}
          <Reveal delay={0.1} className="lg:col-span-2">
            <div className="flex h-full flex-col rounded-3xl border border-violet-100 bg-gradient-to-b from-violet-50/80 to-white p-6 shadow-sm md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-md shadow-violet-600/25">
                  <HeartPulse className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-foreground">از دندانپزشک می‌ترسید؟</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">شما تنها نیستید؛ برای همین طراحی‌های خاص داریم</p>
                </div>
              </div>

              <ul className="mt-6 flex-1 space-y-4">
                {anxiousItems.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm ring-1 ring-violet-100">
                      <item.icon className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold leading-6 text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-6 text-muted-foreground">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <a
                href={CLINIC.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700"
              >
                <Phone className="h-4.5 w-4.5" />
                قبل از نوبت، سوال‌هایتان را می‌پرسید (<bdi dir="ltr">{phoneFa}</bdi>)
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
