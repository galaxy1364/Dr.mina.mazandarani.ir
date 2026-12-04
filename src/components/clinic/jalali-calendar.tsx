"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  JALALI_MONTHS, WEEKDAY_SHORT, faNum, formatGregorianFa, isoToJalali,
  j2d, d2j, jalaaliMonthLength, jalaliMonthMatrix, jalaliToIso, todayJalali,
} from "@/lib/jalali";

interface Props {
  /** مقدار انتخاب‌شده به‌صورت ISO گریگوری YYYY-MM-DD */
  value: string;
  onChange: (iso: string) => void;
  /** جمعه‌ها تعطیل است (پیش‌فرض: بله) */
  disableFriday?: boolean;
  /** گذشته غیرقابل انتخاب (پیش‌فرض: بله) */
  disablePast?: boolean;
}

/**
 * تقویم هجری شمسی فوق دقیق — کامل RTL با شبکهٔ ARIA، ناوبری کیبورد راست‌چین،
 * معادل میلادی، چیپ‌های سریع و انیمیشن ماه.
 * الگوریتم: jalaali-js کانونی — صحت‌سنجی‌شده با نوروزهای رسمی ۱۳۹۹-۱۴۰۷ و ICU.
 */
export function JalaliCalendar({ value, onChange, disableFriday = true, disablePast = true }: Props) {
  const today = useMemo(() => todayJalali(new Date()), []);
  const selected = value ? isoToJalali(value) : null;

  // ماه نمایش‌داده‌شده (پیش‌فرض: ماه امروز)
  const [view, setView] = useState(() => {
    const t = todayJalali(new Date());
    return { jy: t.jy, jm: t.jm };
  });

  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocusJd = useRef<number | null>(null);

  // روز هفتهٔ روز اولِ ماه نمایش‌داده‌شده
  const firstWeekday = useMemo(() => {
    const iso = jalaliToIso(view.jy, view.jm, 1);
    return isoToJalali(iso).weekday;
  }, [view]);

  const cells = useMemo(
    () => jalaliMonthMatrix(view.jy, view.jm, firstWeekday),
    [view, firstWeekday]
  );

  // فوکوس در حالت «تنها یک سلول قابل Tab» — روز انتخاب‌شده، وگرنه امروز
  const tabbableJd = selected && selected.jy === view.jy && selected.jm === view.jm
    ? selected.jd
    : today.jy === view.jy && today.jm === view.jm ? today.jd : null;

  function step(delta: number) {
    setView((v) => {
      let jm = v.jm + delta;
      let jy = v.jy;
      if (jm > 12) { jm = 1; jy += 1; }
      if (jm < 1) { jm = 12; jy -= 1; }
      return { jy, jm };
    });
  }

  const isDisabled = (jd: number, weekday: number) => {
    if (disableFriday && weekday === 6) return true;
    if (disablePast) {
      if (view.jy < today.jy) return true;
      if (view.jy === today.jy && view.jm < today.jm) return true;
      if (view.jy === today.jy && view.jm === today.jm && jd < today.jd) return true;
    }
    return false;
  };

  /* ---- ناوبری کیبورد راست‌چین: ArrowLeft=روز بعد، ArrowRight=روز قبل ---- */
  function onGridKeyDown(e: React.KeyboardEvent) {
    const stepMap: Record<string, number> = {
      ArrowLeft: 1, ArrowRight: -1, ArrowDown: 7, ArrowUp: -7,
    };
    const delta = stepMap[e.key];
    if (delta) moveFocus(e, delta);
    else if (e.key === "Home" || e.key === "End") moveFocusToEdge(e, e.key === "Home");
  }

  function moveFocus(e: React.KeyboardEvent, delta: number) {
    e.preventDefault();
    const active = document.activeElement as HTMLElement | null;
    const idxAttr = active?.getAttribute("data-idx");
    if (idxAttr == null) return;
    const len = jalaaliMonthLength(view.jy, view.jm);
    const i = Number(idxAttr);
    // مرزهای روزهای همین ماه داخل آرایهٔ مسطح
    const start = firstWeekday;
    const end = firstWeekday + len - 1;
    let target = i + delta;
    if (target < start) {
      // روز قبل → آخرین روز ماه قبل
      let jm = view.jm - 1, jy = view.jy;
      if (jm < 1) { jm = 12; jy -= 1; }
      pendingFocusJd.current = jalaaliMonthLength(jy, jm);
      step(-1);
      return;
    }
    if (target > end) {
      // روز بعد → روز اول ماه بعد
      pendingFocusJd.current = 1;
      step(1);
      return;
    }
    // اگر روز مقصد غیرفعال بود، در همان جهت تا ۷ خانه جستجو کن
    for (let k = 0; k < 7; k++) {
      const t2 = target + k * Math.sign(delta);
      if (t2 < start || t2 > end) return;
      const c = cells[t2];
      if (c && !isDisabled(c.jd, c.weekday)) {
        focusCell(t2);
        return;
      }
    }
  }

  function moveFocusToEdge(e: React.KeyboardEvent, first: boolean) {
    e.preventDefault();
    const len = jalaaliMonthLength(view.jy, view.jm);
    for (let d = first ? 1 : len; first ? d <= len : d >= 1; first ? d++ : d--) {
      const wd = (firstWeekday + d - 1) % 7;
      if (!isDisabled(d, wd)) {
        focusCell(firstWeekday + d - 1);
        return;
      }
    }
  }

  function focusCell(flatIdx: number) {
    const btn = gridRef.current?.querySelector<HTMLButtonElement>(`button[data-idx="${flatIdx}"]`);
    btn?.focus();
  }

  // فوکوس پس از پرش بین ماه‌ها (ناوبری از مرز)
  useEffect(() => {
    if (pendingFocusJd.current != null) {
      const jd = pendingFocusJd.current;
      pendingFocusJd.current = null;
      requestAnimationFrame(() => {
        const btn = gridRef.current?.querySelector<HTMLButtonElement>(`button[data-jd="${jd}"]`);
        btn?.focus();
      });
    }
  }, [view]);

  /* ---- چیپ‌های سریع: امروز / فردا / هفتهٔ بعد ---- */
  const quickChips = useMemo(() => {
    const base = j2d(today.jy, today.jm, today.jd);
    const mk = (offset: number, label: string) => {
      const j = d2j(base + offset) as { jy: number; jm: number; jd: number; weekday?: number };
      const iso = jalaliToIso(j.jy, j.jm, j.jd);
      return { label, iso, weekday: j.weekday === undefined ? isoToJalali(iso).weekday : j.weekday };
    };
    return [
      { ...mk(0, "امروز") },
      { ...mk(1, "فردا") },
      { ...mk(7, "هفتهٔ بعد") },
    ];
  }, [today]);

  const todayIso = jalaliToIso(today.jy, today.jm, today.jd);

  return (
    <div className="rounded-3xl border border-teal-100 bg-white p-4 shadow-lg shadow-teal-900/5" dir="rtl" data-testid="jalali-calendar">
      {/* سرصفحهٔ ماه */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="ماه قبل"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-200 bg-white text-teal-700 transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <p className="text-sm font-extrabold text-foreground" aria-live="polite">
          {JALALI_MONTHS[view.jm - 1]} {faNum(view.jy)}
          {view.jy === today.jy && view.jm === today.jm && (
            <span className="ms-2 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-primary">ماه جاری</span>
          )}
        </p>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="ماه بعد"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-200 bg-white text-teal-700 transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* شبکهٔ ARIA تقویم */}
      <div ref={gridRef} role="grid" aria-label={`تقویم شمسی ${JALALI_MONTHS[view.jm - 1]} ${faNum(view.jy)}`} onKeyDown={onGridKeyDown}>
        {/* روزهای هفته — شنبه تا جمعه */}
        <div role="row" className="mb-1.5 grid grid-cols-7 gap-1 text-center">
          {WEEKDAY_SHORT.map((d, i) => (
            <span
              key={d}
              role="columnheader"
              aria-label={["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"][i]}
              className={cn("py-1 text-[11px] font-extrabold", i === 6 ? "text-red-400" : "text-muted-foreground")}
            >
              {d}
            </span>
          ))}
        </div>

        {/* شبکهٔ روزها — با انیمیشن نرم تغییر ماه */}
        <div key={`${view.jy}-${view.jm}`} className="cal-anim">
          {Array.from({ length: Math.ceil(cells.length / 7) }, (_, r) => (
            <div key={r} role="row" className="grid grid-cols-7 gap-1">
              {cells.slice(r * 7, r * 7 + 7).map((c, ci) => {
                const i = r * 7 + ci;
                if (!c) return <span key={`e${i}`} role="gridcell" aria-hidden="true" />;
                const disabled = isDisabled(c.jd, c.weekday);
                const isToday = c.jy === today.jy && c.jm === today.jm && c.jd === today.jd;
                const isSelected =
                  selected && c.jy === selected.jy && c.jm === selected.jm && c.jd === selected.jd;
                return (
                  <button
                    key={`${c.jy}-${c.jm}-${c.jd}`}
                    type="button"
                    role="gridcell"
                    data-idx={i}
                    data-jd={c.jd}
                    disabled={disabled}
                    tabIndex={tabbableJd === c.jd ? 0 : -1}
                    onClick={() => onChange(jalaliToIso(c.jy, c.jm, c.jd))}
                    aria-label={`${c.jd} ${JALALI_MONTHS[c.jm - 1]} ${c.jy}`}
                    aria-selected={!!isSelected}
                    aria-current={isToday ? "date" : undefined}
                    aria-disabled={disabled || undefined}
                    className={cn(
                      "relative flex h-10 items-center justify-center rounded-xl text-[13px] font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
                      disabled && "cursor-not-allowed text-teal-900/25 line-through decoration-1",
                      !disabled && !isSelected && "text-foreground hover:bg-teal-50 hover:text-primary",
                      isToday && !isSelected && "border border-primary/40 bg-teal-50/60 text-primary",
                      isSelected && "bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-md shadow-teal-600/30",
                      c.weekday === 6 && !isSelected && "text-red-400"
                    )}
                  >
                    {faNum(c.jd)}
                    {isToday && !isSelected && (
                      <span className="absolute bottom-1 h-1 w-1 rounded-full bg-primary" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* خلاصهٔ انتخاب + معادل میلادی */}
      {selected ? (
        <p className="mt-3 rounded-xl bg-teal-50/70 px-3 py-2.5 text-center text-xs leading-5 font-bold text-primary">
          انتخاب شما: {faNum(selected.jd)} {JALALI_MONTHS[selected.jm - 1]} {faNum(selected.jy)}
          <span className="mx-1.5 text-teal-600/50">|</span>
          <span className="text-teal-700">میلادی: {formatGregorianFa(value)}</span>
        </p>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-teal-200 px-3 py-2.5 text-center text-xs font-bold text-muted-foreground">
          برای رزرو، روز دلخواهتان را از تقویم انتخاب کنید.
        </p>
      )}

      {/* چیپ‌های سریع */}
      <div className="mt-2.5 flex gap-2">
        {quickChips.map((chip) => {
          const isSel = value === chip.iso;
          const dis = chip.weekday === 6 || (disablePast && chip.iso < todayIso);
          return (
            <button
              key={chip.label}
              type="button"
              disabled={dis}
              onClick={() => {
                const j = isoToJalali(chip.iso);
                setView({ jy: j.jy, jm: j.jm });
                onChange(chip.iso);
              }}
              className={cn(
                "flex-1 rounded-xl border px-2 py-2 text-[11px] font-extrabold transition-all",
                isSel
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-teal-200 bg-white text-teal-800 hover:border-primary hover:text-primary",
                dis && "cursor-not-allowed opacity-40 hover:border-teal-200 hover:text-teal-800"
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <p className="mt-3 flex items-center justify-between text-[11px] leading-4 text-muted-foreground">
        <span>پنجشنبه‌ها تا ۱۴:۰۰ پذیرش — جمعه‌ها تعطیل.</span>
        <button
          type="button"
          onClick={() => setView({ jy: today.jy, jm: today.jm })}
          className="shrink-0 font-bold text-primary transition-colors hover:text-teal-700"
        >
          بازگشت به ماه جاری
        </button>
      </p>
    </div>
  );
}
