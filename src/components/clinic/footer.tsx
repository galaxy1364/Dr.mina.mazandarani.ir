import { ClipboardList, Instagram, Mail, MapPin, MessageCircle, Phone, Stethoscope } from "lucide-react";
import { Logo3D } from "./logo-3d";
import { InstallAppButton } from "./install-app-button";
import { CLINIC } from "@/lib/clinic";

const quickLinks = [
  { href: "#home", label: "صفحه اصلی" },
  { href: "#services", label: "خدمات کلینیک" },
  { href: "#pricing", label: "تعرفه خدمات" },
  { href: "#education", label: "مجله آموزشی" },
  { href: "#about", label: "درباره دکتر مازندرانی" },
  { href: "#gallery", label: "نمونه کارها" },
  { href: "#booking", label: "رزرو نوبت آنلاین" },
];

const serviceLinks = [
  "ایمپلنت دندان",
  "ارتودنسی ثابت و متحرک",
  "لمینت و طراحی لبخند",
  "بلیچینگ لیزری",
  "دندانپزشکی کودکان",
];

const socials = [
  ...(CLINIC.instagram
    ? [{ icon: Instagram, label: "اینستاگرام", href: CLINIC.instagram }]
    : []),
  { icon: MessageCircle, label: "واتساپ", href: CLINIC.whatsapp },
  { icon: Mail, label: "ایمیل", href: `mailto:${CLINIC.email}` },
];

/** eNamad-style trust badge (Iranian e-commerce standard) */
function EnamadBadge() {
  return (
    <a
      href="https://trustseal.enamad.ir/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="نماد اعتماد الکترونیکی"
      className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all hover:border-white/25 hover:bg-white/10"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-700 shadow transition-transform group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
          <path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-1.2 13.6-3.2-3.2 1.4-1.4 1.8 1.8 4-4 1.4 1.4-5.4 5.4Z" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] font-extrabold text-white">نماد اعتماد الکترونیکی</span>
        <span className="text-[10px] text-teal-300/80">eNamad — مرکز توسعه تجارت الکترونیکی</span>
      </span>
    </a>
  );
}

/** Samandehi (national registration) badge */
function SamandehiBadge() {
  return (
    <a
      href="https://samandehi.ir/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="نشان ساماندهی رسانه‌های دیجیتال"
      className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all hover:border-white/25 hover:bg-white/10"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow transition-transform group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
          <path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] font-extrabold text-white">نشان ساماندهی</span>
        <span className="text-[10px] text-teal-300/80">رسانه‌های دیجیتال وزارت ارشاد</span>
      </span>
    </a>
  );
}

export function Footer() {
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
                    href={link.href}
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
                <li key={s}>
                  <a
                    href="#services"
                    className="group flex items-center gap-2 text-sm text-teal-200/80 transition-colors hover:text-white"
                  >
                    <span className="h-1 w-1 rounded-full bg-teal-500 transition-all group-hover:w-3" />
                    {s}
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
                  ۰۹۱۰ ۵۳۰ ۶۱۴۲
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
                  واتساپ: ۰۹۱۰ ۵۳۰ ۶۱۴۲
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

        {/* Iranian trust badges + license */}
        <div className="mt-12 grid gap-4 border-t border-white/10 pt-8 md:grid-cols-3">
          <EnamadBadge />
          <SamandehiBadge />
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-800 shadow">
              <Stethoscope className="h-6 w-6" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[11px] font-extrabold text-white">پروانه مطب</span>
              <span className="text-[10px] leading-4 text-teal-300/80">
                دارای پروانه رسمی — سازمان نظام پزشکی
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-teal-300/70 md:flex-row md:px-6">
          <p>© ۱۴۰۵ دندانپزشکی دکتر مینا مازندرانی — تمامی حقوق محفوظ است.</p>
          <p>این سایت صرفاً جهت اطلاع‌رسانی است و جایگزین معاینه حضوری نیست.</p>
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
    </footer>
  );
}
