"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarCheck, Clock, MapPin, Menu, Phone, X } from "lucide-react";
import { Logo3D } from "./logo-3d";
import { JalaliClockCompact } from "./jalali-clock";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#home", label: "خانه" },
  { href: "#services", label: "خدمات" },
  { href: "#pricing", label: "تعرفه" },
  { href: "#about", label: "درباره دکتر" },
  { href: "#gallery", label: "نمونه کارها" },
  { href: "#education", label: "مجله" },
  { href: "#testimonials", label: "نظرات" },
  { href: "#faq", label: "سوالات" },
  { href: "#contact", label: "تماس" },
] as const;

/** شناسهٔ بخش‌ها برای scroll-spy — همان ترتیب navLinks */
const SECTION_IDS = navLinks.map((l) => l.href.slice(1));

/**
 * basePath: در صفحهٔ اصلی رشتهٔ خالی؛ در صفحات داخلی مثل /services/* مقدار «/»
 * تا لینک‌های لنگر (#home و…) به «/#home» تبدیل شوند و کاربر به صفحهٔ اصلی برگردد.
 */
export function Header({ basePath = "" }: { basePath?: string }) {
  const href = (anchor: string) => `${basePath}${anchor}`;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  /** Scroll-spy — هایلایت بخش فعال در ناوبری (استاندارد سایت‌های جهانی) */
  const [activeSection, setActiveSection] = useState<string>("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Scroll-spy: هر بخش که در میانهٔ دید کاربر است، لینک ناوبری همان بخش فعال می‌شود
  useEffect(() => {
    const sections = SECTION_IDS
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      // نوار در میانهٔ صفحه؛ کمی پایین‌تر برای حس بهتر ناوبری
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
    // پایان صفحه → «تماس» فعال شود
    const onScrollEnd = () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 120) {
        setActiveSection("contact");
      }
    };
    window.addEventListener("scroll", onScrollEnd, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScrollEnd);
    };
  }, []);

  // منوی موبایل: قفل اسکرول پس‌زمینه + انتقال فوکوس به داخل منو + بازگشت فوکوس پس از بستن (WCAG 2.4.3)
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      openBtnRef.current?.focus(); // فوکوس به همان دکمهٔ همبرگری برمی‌گردد
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Top info bar */}
      <div className="hidden bg-teal-950 text-teal-50 md:block">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-6 text-[13px]">
          <div className="flex items-center gap-6">
            <a
              href="tel:+989105306142"
              className="flex items-center gap-1.5 transition-colors hover:text-teal-300"
            >
              <Phone className="h-3.5 w-3.5" />
              <span dir="ltr">09105306142</span>
            </a>
            <span className="flex items-center gap-1.5 text-teal-200">
              <Clock className="h-3.5 w-3.5" />
              <span>شنبه تا چهارشنبه ۹ تا ۲۰ | پنجشنبه ۹ تا ۱۴</span>
            </span>
            <JalaliClockCompact />
          </div>
          <div className="flex items-center gap-1.5 text-teal-200">
            <MapPin className="h-3.5 w-3.5" />
            <span>تهران، منطقه ۲۲، شهرک چیتگر</span>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div
        className={cn(
          "transition-all duration-300",
          scrolled
            ? "bg-white/90 shadow-lg shadow-teal-900/5 backdrop-blur-md"
            : "bg-white/60 backdrop-blur-sm"
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 md:px-6">
          <Link href={href("#home")} className="flex items-center gap-3" aria-label="کلینیک دکتر مینا مازندرانی">
            <Logo3D className="h-12 w-12 drop-shadow-md" title="لوگوی متحرک کلینیک دندانپزشکی دکتر مینا مازندرانی" />
            <span className="flex flex-col leading-tight">
              <span className="text-[15px] font-extrabold text-foreground">
                دکتر مینا مازندرانی
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                کلینیک تخصصی دندانپزشکی و زیبایی
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="ناوبری اصلی">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.slice(1);
              return (
                <a
                  key={link.href}
                  href={href(link.href)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "rounded-full px-3 py-2 text-[14px] font-medium transition-colors",
                    isActive
                      ? "bg-secondary font-bold text-primary"
                      : "text-foreground/80 hover:bg-secondary hover:text-primary"
                  )}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={href("#booking")}
              className="hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700 sm:inline-flex"
            >
              <CalendarCheck className="h-4 w-4" />
              رزرو نوبت
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              ref={openBtnRef}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white text-foreground lg:hidden"
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-teal-950/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 start-0 flex w-[290px] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border p-4">
              <div className="flex items-center gap-2">
                <Logo3D className="h-9 w-9" title="لوگوی کلینیک" />
                <span className="text-sm font-extrabold">دکتر مینا مازندرانی</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                ref={closeBtnRef}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-secondary"
                aria-label="بستن منو"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav
              id="mobile-nav"
              className="flex flex-1 flex-col gap-1 overflow-y-auto p-4"
              aria-label="منوی موبایل"
            >
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.slice(1);
                return (
                  <a
                    key={link.href}
                    href={href(link.href)}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "rounded-xl px-4 py-3 text-[15px] font-medium transition-colors",
                      isActive
                        ? "bg-secondary font-bold text-primary"
                        : "text-foreground hover:bg-secondary hover:text-primary"
                    )}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>
            <div className="border-t border-border p-4">
              <a
                href={href("#booking")}
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
              >
                <CalendarCheck className="h-4 w-4" />
                رزرو نوبت آنلاین
              </a>
              <a
                href="tel:+989105306142"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-bold text-foreground"
              >
                <Phone className="h-4 w-4 text-primary" />
                تماس با کلینیک
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
