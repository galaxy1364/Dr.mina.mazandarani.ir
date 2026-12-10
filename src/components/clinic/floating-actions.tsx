"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUp, BellRing, CalendarCheck, Loader2, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CLINIC } from "@/lib/clinic";
import { connectPush, pushSupported } from "@/lib/push-client";

const BELL_DENIED_AT = "minaBellDeniedAt";
const BELL_HIDE_MS = 3 * 24 * 60 * 60 * 1000; // پس از ردِ مجوز، ۳ روز سکوت

/** Floating action stack: notifications bell, WhatsApp, map, call, scroll-progress back-to-top */
export function FloatingActions() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bell, setBell] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, y / max) : 0);
        setVisible(y > 500);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /** دکمهٔ اعلان‌ها — تا وقتی کاربر اعلان‌ها را وصل نکرده، با آرامش همراهش هستیم */
  useEffect(() => {
    if (!pushSupported()) return;
    const raf = requestAnimationFrame(() => {
      const on = localStorage.getItem("minaPushOn") === "1";
      const deniedAt = Number(localStorage.getItem(BELL_DENIED_AT) ?? 0);
      setBell(!on && Date.now() - deniedAt > BELL_HIDE_MS);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleBell = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    const result = await connectPush();
    setBusy(false);
    if (result === "subscribed") {
      setBell(false);
      toast.success("اعلان‌ها وصل شد! تخفیف‌ها و یادآوری نوبت را روی گوشی می‌گیرید.");
    } else if (result === "already") {
      setBell(false);
      localStorage.setItem("minaPushOn", "1");
      toast.success("اعلان‌ها از قبل وصل بود — همه‌چیز آماده است.");
    } else if (result === "denied") {
      localStorage.setItem(BELL_DENIED_AT, String(Date.now()));
      setBell(false);
      toast.info("مجوز اعلان داده نشد؛ هر وقت خواستید از قفل کنار آدرس مرورگر فعال کنید.");
    } else if (result === "unsupported") {
      setBell(false);
      toast.info("مرورگر شما از اعلان وب پشتیبانی نمی‌کند.");
    } else {
      toast.error("اتصال اعلان انجام نشد؛ لطفاً دوباره تلاش کنید.");
    }
  }, [busy]);

  function shareWhatsApp() {
    // رفتن مستقیم به واتساپ؛ بدون توست اضافه (نویز قبل از ترک صفحه حذف شد)
  }

  /** Scroll-progress ring around the back-to-top button */
  const R = 26;
  const CIRC = 2 * Math.PI * R;

  return (
    <>
      {/* نوار CTA چسبان موبایل — رزرو همیشه در دسترس + اعلان‌ها و واتساپ (استاندارد CRO سایت‌های برتر)
          دسترس‌پذیری: nav با نام قابل‌دسترس → محتوا داخل لندمارک (WCAG best-practice) */}
      <nav aria-label="دسترسی سریع رزرو و تماس" className="fixed inset-x-0 bottom-0 z-40 border-t border-teal-100 bg-white/95 px-3 py-2 shadow-[0_-6px_24px_rgba(13,68,64,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          {bell && (
            <button
              type="button"
              onClick={() => void handleBell()}
              disabled={busy}
              aria-label="فعال‌سازی اعلان‌های تخفیف و یادآوری نوبت"
              className="relative flex h-10 w-10 shrink-0 animate-ring-pulse items-center justify-center rounded-full bg-gradient-to-bl from-amber-400 to-amber-600 text-white shadow-md shadow-amber-700/30 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <BellRing className="h-[18px] w-[18px]" />}
            </button>
          )}
          <a
            href="#booking"
            className="shine relative flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-5 py-3 text-sm font-black text-primary-foreground shadow-lg shadow-teal-700/25 transition-all hover:bg-teal-700"
          >
            <CalendarCheck className="h-[18px] w-[18px]" />
            رزرو نوبت آنلاین
          </a>
          <a
            href={CLINIC.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="گفتگو در واتساپ"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal-200 bg-white text-emerald-600 transition-colors hover:bg-emerald-50"
          >
            <MessageCircle className="h-[18px] w-[18px]" />
          </a>
          <a
            href="tel:+989105306142"
            aria-label="تماس فوری با کلینیک"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal-200 bg-white text-primary transition-colors hover:bg-teal-50"
          >
            <Phone className="h-[18px] w-[18px]" />
          </a>
        </div>
      </nav>

      {/* استک شناور — فقط دسکتاپ؛ در موبایل همان کارها داخل نوار چسبان انجام می‌شود
          دسترس‌پذیری: nav با نام قابل‌دسترس → محتوا داخل لندمارک */}
      <nav aria-label="ابزارهای سریع کلینیک" className="fixed bottom-5 start-5 z-40 hidden flex-col items-start gap-3 lg:flex">
      {/* فعال‌سازی اعلان‌های تخفیف — تبلیغات و یادآوری نوبت، دائمی روی گوشی کاربر */}
      {bell && (
        <button
          type="button"
          onClick={() => void handleBell()}
          disabled={busy}
          aria-label="فعال‌سازی اعلان‌های تخفیف و یادآوری نوبت"
          className="group relative flex h-12 w-12 animate-ring-pulse items-center justify-center rounded-full border border-amber-200 bg-gradient-to-bl from-amber-400 to-amber-600 text-white shadow-xl shadow-amber-700/30 transition-all duration-300 hover:-translate-y-1 hover:brightness-110 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <BellRing className="h-5 w-5" />}
          <span className="pointer-events-none absolute start-full ms-2 whitespace-nowrap rounded-lg bg-teal-950 px-2.5 py-1.5 text-[11px] font-bold text-white opacity-0 shadow-lg transition-all group-hover:opacity-100 group-focus-visible:opacity-100">
            اعلان تخفیف‌ها و یادآوری نوبت
          </span>
        </button>
      )}

      {/* WhatsApp — Iranian-site standard (clinic's real number) */}
      <a
        href={CLINIC.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        onClick={shareWhatsApp}
        aria-label="گفتگو در واتساپ"
        className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-teal-100 bg-white text-emerald-600 shadow-xl shadow-teal-900/15 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-emerald-50"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="pointer-events-none absolute start-full ms-2 whitespace-nowrap rounded-lg bg-teal-950 px-2.5 py-1.5 text-[11px] font-bold text-white opacity-0 shadow-lg transition-all group-hover:opacity-100 group-focus-visible:opacity-100">
          واتساپ کلینیک
        </span>
      </a>

      <a
        href="#map"
        aria-label="مشاهده لوکیشن کلینیک روی نقشه"
        className="flex h-12 w-12 items-center justify-center rounded-full border border-teal-100 bg-white text-primary shadow-xl shadow-teal-900/15 transition-all duration-300 hover:-translate-y-1 hover:bg-teal-50"
      >
        <MapPin className="h-5 w-5" />
      </a>

      <a
        href="tel:+989105306142"
        aria-label="تماس با کلینیک"
        className="animate-ring-pulse flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-teal-700/40 transition-all hover:-translate-y-1 hover:bg-teal-700"
      >
        <Phone className="h-6 w-6" />
      </a>

      {/* Back-to-top with scroll progress ring */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="بازگشت به بالای صفحه"
        className={cn(
          "relative flex h-14 w-14 items-center justify-center transition-all duration-300",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        )}
      >
        <svg viewBox="0 0 60 60" className="absolute inset-0 h-14 w-14 -rotate-90" aria-hidden="true">
          <circle cx="30" cy="30" r={R} fill="white" className="stroke-border" strokeWidth="3" />
          <circle
            cx="30"
            cy="30"
            r={R}
            fill="none"
            className="stroke-primary"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - progress)}
            style={{ transition: "stroke-dashoffset 150ms ease-out" }}
          />
        </svg>
        <ArrowUp className="relative h-5 w-5 text-primary" />
      </button>
      </nav>
    </>
  );
}
