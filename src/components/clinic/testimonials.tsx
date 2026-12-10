import { Quote, Star, ExternalLink, ShieldCheck, ClipboardList } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { CLINIC, toFaDigits } from "@/lib/clinic";

const ratingFa = toFaDigits(String(CLINIC.reviews.rating).replace(".", "٫"));
const countFa = toFaDigits(String(CLINIC.reviews.count));

function Stars() {
  return (
    <div className="flex gap-1" aria-label={`امتیاز ${ratingFa} از ۵`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < 4
              ? "h-4 w-4 fill-amber-400 text-amber-400"
              : "h-4 w-4 fill-amber-200 text-amber-300"
          }
        />
      ))}
    </div>
  );
}

/**
 * پروفایل‌های واقعی و تأییدشده — هر عدد از خود پلتفرم خوانده می‌شود.
 * متن نظرها عمداً اینجا کپی نمی‌شود: نظر واقعی متعلق به پلتفرم است و
 * بازدیدکننده باید نسخهٔ اصلی و تأییدشده را ببیند (استاندارد شفافیت).
 */
const verifiedProfiles = [
  {
    name: "گوگل مپ",
    detail: `${ratingFa} از ۵ — ${countFa} نظر واقعی`,
    href: CLINIC.mapsPlaceUrl,
    icon: <Star className="h-6 w-6 fill-current" />,
    iconClass: "from-amber-400 to-amber-500",
  },
  {
    name: "پذیرش۲۴",
    detail: "پروفایل تأییدشده دکتر مینا مازندرانی + رزرو آنلاین",
    href: "https://www.paziresh24.com/dr/%D8%AF%DA%A9%D8%AA%D8%B1-%D9%85%DB%8C%D9%86%D8%A7-%D9%85%D8%A7%D8%B2%D9%86%D8%AF%D8%B1%D8%A7%D9%86%DB%8C",
    icon: <ShieldCheck className="h-6 w-6" />,
    iconClass: "from-sky-400 to-sky-600",
  },
];

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-gradient-to-b from-white to-teal-50/70 py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="نظرات مراجعان"
          title="نظرهای واقعی،"
          highlight="در پلتفرم واقعی"
          description={`امتیاز ${ratingFa} از ۵ بر اساس ${countFa} نظر ثبت‌شده در پروفایل گوگل‌مپ کلینیک؛ به‌جای کپی‌کردن متن نظرها، ما شما را به نسخهٔ اصلی و تأییدشدهٔ همان نظرها می‌فرستیم.`}
        />

        {/* کارت‌های پلتفرم‌های واقعی — اعداد از خود پلتفرم */}
        <div className="mx-auto mt-10 grid max-w-3xl gap-5 sm:grid-cols-2">
          {verifiedProfiles.map((p, index) => (
            <Reveal key={p.name} delay={index * 0.08}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between gap-4 rounded-3xl border border-teal-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-900/10"
                aria-label={`مشاهده پروفایل ${p.name} کلینیک در پنجرهٔ جدید`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${p.iconClass}`}
                  >
                    {p.icon}
                  </span>
                  <ExternalLink className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                </div>
                <div>
                  <p className="text-lg font-black text-foreground">{p.name}</p>
                  <p className="mt-1 text-[13px] font-bold leading-6 text-muted-foreground">
                    {p.detail}
                  </p>
                </div>
                {p.name === "گوگل مپ" && <Stars />}
              </a>
            </Reveal>
          ))}
        </div>

        {/* بنر شفافیت — چرا متن نظرها را اینجا کپی نمی‌کنیم */}
        <Reveal delay={0.15} className="mx-auto mt-8 max-w-3xl">
          <div className="flex flex-col items-start gap-4 rounded-3xl border border-teal-100 bg-white/80 p-6 md:flex-row md:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <ClipboardList className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <h3 className="text-base font-black text-foreground">
                چرا «اسکرین‌شات نظر» نمی‌گذاریم؟
              </h3>
              <p className="mt-1.5 text-[13px] leading-7 text-muted-foreground">
                نظرهایی که در سایت کپی می‌شوند قابل راستی‌آزمایی نیستند. ما فقط به
                نظرهایی ارجاع می‌دهیم که در گوگل ثبت شده و تاریخ، نام کاربری و پاسخ
                کلینیک به آن قابل مشاهده است؛ حق انتخاب با شماست.
              </p>
            </div>
            <a
              href={CLINIC.mapsPlaceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700"
            >
              خواندن نظرهای واقعی
            </a>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.2} className="mt-10 text-center">
        <p className="mx-auto max-w-xl px-4 text-sm leading-7 text-muted-foreground">
          <Quote className="mb-1 inline h-4 w-4 text-teal-300" aria-hidden="true" />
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
