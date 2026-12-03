"use client";

import { useSyncExternalStore } from "react";
import { CalendarDays, Clock } from "lucide-react";
import {
  faNum, formatJalaliFull, todayJalali, tehranParts,
} from "@/lib/jalali";

/**
 * تیک ثانیهای تهران با useSyncExternalStore — الگوی استاندارد React
 * (بدون setState داخل بدنهٔ effect؛ مقدار اول فوراً پس از mount آماده است)
 */
let cachedNow: number | null = null;

function subscribe(onStoreChange: () => void): () => void {
  cachedNow = Date.now(); // اولین تیک بلافاصله — بدون صفحهٔ خالی
  onStoreChange();
  const t = setInterval(() => {
    cachedNow = Date.now();
    onStoreChange();
  }, 1000);
  return () => clearInterval(t);
}

function getSnapshot(): number | null {
  return cachedNow;
}

function getServerSnapshot(): number | null {
  return null; // روی سرور «…» نمایش داده میشود تا hydration نلرزد
}

function useTehranTick(): Date | null {
  const tick = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return tick === null ? null : new Date(tick);
}

/** ساعت زندهٔ دقیق تهران + تاریخ کامل شمسی — برای نوار بالای هدر */
export function JalaliClockCompact() {
  const now = useTehranTick();
  if (!now) {
    return (
      <span className="flex items-center gap-1.5 text-teal-200" aria-hidden="true">
        <Clock className="h-3.5 w-3.5" />
        <span>…</span>
      </span>
    );
  }
  const p = tehranParts(now);
  const j = todayJalali(now);
  const time = `${faNum(String(p.hh).padStart(2, "0"))}:${faNum(String(p.mm).padStart(2, "0"))}:${faNum(String(p.ss).padStart(2, "0"))}`;
  return (
    <span className="flex items-center gap-1.5 text-teal-100" dir="rtl" title="تاریخ و ساعت زندهٔ تهران (شمسی)">
      <Clock className="h-3.5 w-3.5 text-teal-300" />
      <span className="font-bold tabular-nums" dir="ltr">{time}</span>
      <span className="mx-0.5 text-teal-600">|</span>
      <CalendarDays className="h-3.5 w-3.5 text-teal-300" />
      <span>{formatJalaliFull(j)}</span>
    </span>
  );
}

/** نسخهٔ بزرگ برای بخش‌های داخلی صفحه (هیرو/رزرو) */
export function JalaliClockCard({ className = "" }: { className?: string }) {
  const now = useTehranTick();
  const j = todayJalali(now ?? new Date());
  const p = tehranParts(now ?? new Date());
  const time = `${faNum(String(p.hh).padStart(2, "0"))}:${faNum(String(p.mm).padStart(2, "0"))}:${faNum(String(p.ss).padStart(2, "0"))}`;
  const gregorian = `${faNum(p.gd)} / ${faNum(p.gm)} / ${faNum(p.gy)}`;
  return (
    <div className={`flex items-center gap-3 rounded-2xl border border-teal-200 bg-white/90 px-4 py-3 shadow-md shadow-teal-900/5 backdrop-blur ${className}`} dir="rtl">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-violet-500 text-white shadow-inner">
        <CalendarDays className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-extrabold text-foreground">{now ? formatJalaliFull(j) : "…"}</p>
        <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3 text-primary" />
          <span className="font-bold tabular-nums text-primary" dir="ltr">{now ? time : "--:--:--"}</span>
          <span className="text-teal-600/60">|</span>
          <span>میلادی: {gregorian}</span>
        </p>
      </div>
    </div>
  );
}
