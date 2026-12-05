import type { ComponentType } from "react";
import { ClipboardList, Globe, Instagram, Mail, MapPin, MessageCircle, Phone, ShieldCheck, Stethoscope } from "lucide-react";
import { Logo3D } from "./logo-3d";
import { InstallAppButton } from "./install-app-button";
import { CLINIC } from "@/lib/clinic";
import { faNum, todayJalali } from "@/lib/jalali";

const quickLinks = [
  { href: "#home", label: "صفحه اصلی" },
  { href: "#services", label: "خدمات کلینیک" },
  { href: "#pricing", label: "تعرفه خدمات" },
  { href: "#education", label: "مجله آموزشی" },
  { href: "#about", label: "درباره دکتر مازندرانی" },
  { href: "#gallery", label: "نمونه کارها" },
  { href: "#booking", label: "رزرو نوبت آنلاین" },
];

/** لینک‌های خدمت → صفحات لندینگ سئو (/services/[slug]) */
const serviceLinks = [
  { label: "ایمپلنت دندان", href: "/services/implant" },
  { label: "ارتودنسی ثابت و متحرک", href: "/services/orthodontics" },
  { label: "لمینت و ونیر سرامیکی", href: "/services/veneer" },
  { label: "بلیچینگ و سفید کردن", href: "/services/bleaching" },
  { label: "عصب‌کشی و درمان ریشه", href: "/services/root-canal" },
  { label: "دندانپزشکی کودکان", href: "/services/kids" },
  { label: "درمان بیماری‌های لثه", href: "/services/gum" },
  { label: "معاینه و پاکسازی تخصصی", href: "/services/checkup" },
];

const socials = [
  ...(CLINIC.instagram
    ? [{ icon: Instagram, label: "اینستاگرام", href: CLINIC.instagram }]
    : []),
  { icon: MessageCircle, label: "واتساپ", href: CLINIC.whatsapp },
  { icon: Mail, label: "ایمیل", href: `mailto:${CLINIC.email}` },
];

/**
 * کارت‌های مجوزها — صادقانه و بدون ادعای مجوز اخذنشده:
 * تا زمانی که شمارهٔ پروانه نظام پزشکی / لینک رسمی اینماد / لینک ساماندهی
 * در CLINIC.licenses ثبت نشود، فقط متن وضعیت شفاف نمایش داده می‌شود.
 * (نمایش نشانِ اعتماد بدون مجوز واقعی، طبق قوانین ایران تخلف است.)
 */
function LicenseCard({
  icon: Icon,
  title,
  line,
  href,
  tone,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  line: string;
  href?: string;
  tone: string;
}) {
  const inner = (
    <>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow transition-transform ${tone} ${href ? "group-hover:scale-105" : ""}`}
      >
        <Icon className="h-6 w-6" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] font-extrabold text-white">{title}</span>
        <span className="text-[10px] leading-4 text-teal-300/80">{line}</span>
      </span>
    </>
  );
  const base =
    "group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all";
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} hover:border-white/25 hover:bg-white/10`}>
        {inner}
      </a>
    );
  }
  return <div className={base}>{inner}</div>;
}

export function Footer({ basePath = "" }: { basePath?: string }) {
  /** سال شمسی دینامیک — هرگز کهنه نمی‌شود */
  const jalaliYear = faNum(todayJalali(new Date()).jy);

  return (
    <footer className="mt-auto bg-teal-950 text-teal-100">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">
              <Logo3D className="h-12 w-12" title="لوگوی متحرک کلینیک دندانپزشکی دکتر مینا مازندرانی" />
              <span className="flex flex-col leading-tight">
                <span className="text-[15px] font-extrabold text-white">
                  دکتر مینا مازندرانی
                </span>
                <span className="text-xs text-teal-300">دندانپزشکی تخصصی و زیبایی لبخند</span>
              </span>
            </div>
            <p className="mt-5 text-sm leading-7 text-teal-200/80">
              دندانپزشکی تخصصی و زیبایی لبخند در شهرک چیتگر؛ همان مجموعه‌ای که
              سال‌ها با نام <span className="font-bold text-teal-100">دندانپزشکی تخصصی صدف</span> می‌شناختید،
              اکنون با نام دکتر مینا مازندرانی با تجهیزات دیجیتال روز دنیا و
              محیطی آرام ادامه فعالیت می‌دهد. لبخند شما، افتخار ماست.
            </p>
            <div className="mt-5 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-teal-100 transition-all hover:-translate-y-1 hover:bg-primary hover:text-white"
                >
                  <s.icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <nav aria-label="دسترسی سریع">
            <h3 className="text-base font-extrabold text-white">دسترسی سریع</h3>
            <ul className="mt-5 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href + link.label}>
                  <a
                    href={`${basePath}${link.href}`}
                    className="group flex items-center gap-2 text-sm text-teal-200/80 transition-colors hover:text-white"
                  >
                    <span className="h-1 w-1 rounded-full bg-teal-500 transition-all group-hover:w-3" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <InstallAppButton className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-amber-500 to-amber-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-amber-900/30 transition-all hover:-translate-y-0.5 hover:brightness-110" />
          </nav>

          {/* Services */}
          <nav aria-label="خدمات">
            <h3 className="text-base font-extrabold text-white">خدمات تخصصی</h3>
            <ul className="mt-5 space-y-3">
              {serviceLinks.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    className="group flex items-center gap-2 text-sm text-teal-200/80 transition-colors hover:text-white"
                  >
                    <span className="h-1 w-1 rounded-full bg-teal-500 transition-all group-hover:w-3" />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="text-base font-extrabold text-white">اطلاعات تماس</h3>
            <ul className="mt-5 space-y-4 text-sm leading-7 text-teal-200/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-teal-400" />
                <span>
                  <span className="block" dir="ltr">دندانپزشکی تخصصی صدف، District 22, Tehran, Tehran Province, Iran</span>
                  <span className="mt-1 block">تهران، منطقه ۲۲، شهرک چیتگر، فاز ۱ — کد پلاس P6XX+G5J</span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                <a href="tel:+989105306142" className="transition-colors hover:text-white">
                  <bdi dir="ltr">09105306142</bdi>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-teal-400" />
                <a
                  href={CLINIC.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  واتساپ: <bdi dir="ltr">09105306142</bdi>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-400" />
                <a href="mailto:info@drmina-dental.ir" className="transition-colors hover:text-white">
                  info@drmina-dental.ir
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* مجوزها و احراز هویت — صادقانه و طبق قوانین ایران */}
        <div className="mt-12 grid gap-4 border-t border-white/10 pt-8 md:grid-cols-3">
          <LicenseCard
            icon={Stethoscope}
            title="پروانه مطب — سازمان نظام پزشکی"
            line={
              CLINIC.licenses.medicalCouncilNo
                ? `شماره پروانه: ${CLINIC.licenses.medicalCouncilNo}`
                : "فعالیت تحت نظارت سازمان نظام پزشکی؛ شماره پروانه از پذیرش قابل استعلام است"
            }
            tone="text-teal-800"
          />
          <LicenseCard
            icon={ShieldCheck}
            title="نماد اعتماد الکترونیکی (اینماد)"
            line={
              CLINIC.licenses.enamadUrl
                ? "استعلام رسمی — کلیک کنید"
                : "سایت بدون درگاه پرداخت است؛ پس از اخذ اینماد، استعلام رسمی همین‌جا فعال می‌شود"
            }
            href={CLINIC.licenses.enamadUrl || undefined}
            tone="text-teal-700"
          />
          <LicenseCard
            icon={ShieldCheck}
            title="نشان ساماندهی رسانه‌های دیجیتال"
            line={
              CLINIC.licenses.samandehiUrl
                ? "استعلام رسمی — کلیک کنید"
                : "پس از ثبت ساماندهی، لینک استعلام رسمی همین‌جا قرار می‌گیرد"
            }
            href={CLINIC.licenses.samandehiUrl || undefined}
            tone="text-amber-600"
          />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-center text-xs text-teal-300/70 md:flex-row md:px-6">
          <p>© {jalaliYear} دندانپزشکی دکتر مینا مازندرانی — تمامی حقوق محفوظ است.</p>
          <p className="hidden lg:block">این سایت صرفاً جهت اطلاع‌رسانی است و جایگزین معاینه حضوری نیست.</p>
          <div className="flex items-center gap-4">
            <a href="/privacy" className="transition-colors hover:text-white">
              حریم خصوصی
            </a>
            <a href="/terms" className="transition-colors hover:text-white">
              قوانین استفاده
            </a>
            {/* نسخهٔ انگلیسی — آماده‌سازی چندزبانه (سند الگوبرداری، ردیف ۵) */}
            <a href="/en" hrefLang="en" className="inline-flex items-center gap-1 transition-colors hover:text-white">
              <Globe className="h-3.5 w-3.5" />
              English
            </a>
            <a
              href="#admin"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:text-white"
              aria-label="ورود منشی به پنل مدیریت نوبت‌ها"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              پنل منشی
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
