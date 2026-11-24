"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  JALALI_MONTHS, WEEKDAY_SHORT, faNum, isoToJalali, jalaliMonthMatrix,
  jalaliToIso, todayJalali,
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
 * تقویم هجری شمسی فوق دقیق — شبکهٔ کامل ماه با ناوبری، فارسی و راست‌چین.
 * الگوریتم تبدیل: jalaali استاندارد با پشتیبانی کامل سال کبیسه.
 */
export function JalaliCalendar({ value, onChange, disableFriday = true, disablePast = true }: Props) {
  const today = useMemo(() => todayJalali(new Date()), []);
  const selected = value ? isoToJalali(value) : null;

  // ماه نمایش‌داده‌شده (پیش‌فرض: ماه امروز)
  const [view, setView] = useState(() => {
    const t = todayJalali(new Date());
    return { jy: t.jy, jm: t.jm };
  });

  // روز هفتهٔ روز اولِ ماه نمایش‌داده‌شده
  const firstWeekday = useMemo(() => {
    const iso = jalaliToIso(view.jy, view.jm, 1);
    return isoToJalali(iso).weekday;
  }, [view]);

  const cells = useMemo(
    () => jalaliMonthMatrix(view.jy, view.jm, firstWeekday),
    [view, firstWeekday]
  );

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

  return (
    <div className="rounded-3xl border border-teal-100 bg-white p-4 shadow-lg shadow-teal-900/5" dir="rtl">
      {/* سرصفحهٔ ماه */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="ماه قبل"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-200 bg-white text-teal-700 transition-colors hover:border-primary hover:text-primary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <p className="text-sm font-extrabold text-foreground">
          {JALALI_MONTHS[view.jm - 1]} {faNum(view.jy)}
          {view.jy === today.jy && view.jm === today.jm && (
            <span className="ms-2 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-primary">ماه جاری</span>
          )}
        </p>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="ماه بعد"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-200 bg-white text-teal-700 transition-colors hover:border-primary hover:text-primary"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* روزهای هفته — شنبه تا جمعه */}
      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_SHORT.map((d, i) => (
          <span key={d} className={cn("py-1 text-[11px] font-extrabold", i === 6 ? "text-red-400" : "text-muted-foreground")}>
            {d}
          </span>
        ))}
      </div>

      {/* شبکهٔ روزها */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((c, i) => {
          if (!c) return <span key={`e${i}`} aria-hidden="true" />;
          const disabled = isDisabled(c.jd, c.weekday);
          const isToday = c.jy === today.jy && c.jm === today.jm && c.jd === today.jd;
          const isSelected =
            selected && c.jy === selected.jy && c.jm === selected.jm && c.jd === selected.jd;
          return (
            <button
              key={`${c.jy}-${c.jm}-${c.jd}`}
              type="button"
              disabled={disabled}
              onClick={() => onChange(jalaliToIso(c.jy, c.jm, c.jd))}
              aria-label={`${c.jd} ${JALALI_MONTHS[c.jm - 1]} ${c.jy}`}
              aria-pressed={!!isSelected}
              className={cn(
                "relative flex h-10 items-center justify-center rounded-xl text-[13px] font-bold transition-all",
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

      <p className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>جمعه‌ها تعطیل هستند.</span>
        <button
          type="button"
          onClick={() => setView({ jy: today.jy, jm: today.jm })}
          className="font-bold text-primary transition-colors hover:text-teal-700"
        >
          بازگشت به ماه جاری
        </button>
      </p>
    </div>
  );
}
