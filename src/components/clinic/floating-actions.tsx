"use client";

import { useEffect, useState } from "react";
import { ArrowUp, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/** Floating action stack: scroll-progress back-to-top, map, WhatsApp, Telegram, call */
export function FloatingActions() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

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

  function shareWhatsApp() {
    toast.success("واتساپ کلینیک: پاسخگوی شما هستیم!");
  }

  /** Scroll-progress ring around the back-to-top button */
  const R = 26;
  const CIRC = 2 * Math.PI * R;

  return (
    <div className="fixed bottom-5 start-5 z-40 flex flex-col items-start gap-3">
      {/* WhatsApp — Iranian-site standard */}
      <a
        href="https://wa.me/989123456789"
        target="_blank"
        rel="noopener noreferrer"
        onClick={shareWhatsApp}
        aria-label="گفتگو در واتساپ"
        className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-teal-100 bg-white text-emerald-600 shadow-xl shadow-teal-900/15 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-emerald-50"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="pointer-events-none absolute start-full ms-2 whitespace-nowrap rounded-lg bg-teal-950 px-2.5 py-1.5 text-[11px] font-bold text-white opacity-0 shadow-lg transition-all group-hover:opacity-100">
          واتساپ کلینیک
        </span>
      </a>

      {/* Telegram */}
      <a
        href="https://t.me/drmina_dental"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="پشتیبانی تلگرام"
        className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-teal-100 bg-white text-sky-500 shadow-xl shadow-teal-900/15 transition-all duration-300 hover:-translate-y-1 hover:border-sky-300 hover:bg-sky-50"
      >
        <Send className="h-5 w-5" />
        <span className="pointer-events-none absolute start-full ms-2 whitespace-nowrap rounded-lg bg-teal-950 px-2.5 py-1.5 text-[11px] font-bold text-white opacity-0 shadow-lg transition-all group-hover:opacity-100">
          تلگرام کلینیک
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
        href="tel:02188776655"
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
          <circle cx="30" cy="30" r={R} fill="white" stroke="oklch(0.92 0.015 185)" strokeWidth="3" />
          <circle
            cx="30"
            cy="30"
            r={R}
            fill="none"
            stroke="oklch(0.6 0.106 184.7)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>
        <ArrowUp className="relative h-5 w-5 text-primary" />
      </button>
    </div>
  );
}
