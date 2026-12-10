"use client";

/**
 * موتور سبک انیمیشن — جایگزین framer-motion در مسیر بحرانی (WEB-PERF-002)
 *
 * همان ریاضیاتِ قبلی (useScroll/useTransform/useReducedMotion) با چند ده خط
 * به‌جای ~۱۳۶KB وابستگی؛ فقط transform/opacity و احترام کامل به
 * prefers-reduced-motion (WCAG 2.3.3) و MD-WEB-013.
 */

import { useEffect, useRef, useState } from "react";

/** وضعیت «کاهش حرکت» سیستم‌عامل — SSR: خاموش، کلاینت: همگام با media query */
export function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduce;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** شیب خطی تک‌بازه — معادل useTransform(p, [a, b], [0, 1]) */
export const ramp = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/** درون‌یابی چندبازه‌ای خطی — معادل useTransform با چند نقطهٔ کلیدی */
export function piecewise(p: number, inputs: number[], outputs: number[]): number {
  if (p <= inputs[0]) return outputs[0];
  const last = inputs.length - 1;
  if (p >= inputs[last]) return outputs[last];
  for (let i = 0; i < last; i++) {
    const a = inputs[i];
    const b = inputs[i + 1];
    if (p >= a && p <= b) {
      const t = b === a ? 0 : (p - a) / (b - a);
      return outputs[i] + (outputs[i + 1] - outputs[i]) * t;
    }
  }
  return outputs[last];
}

/**
 * پیشرفت اسکرول عنصر بین «لبهٔ بالا از پایین ویوپورت وارد می‌شود» (۰)
 * و «لبهٔ پایین از بالای ویوپورت خارج می‌شود» (۱)
 * — معادل useScroll({ offset: ["start end", "end start"] })
 */
export function elementProgress(el: HTMLElement, vh: number): number {
  const rect = el.getBoundingClientRect();
  return (vh - rect.top) / (vh + rect.height);
}

/** معادل useScroll({ offset: ["start start", "end start"] }) — خروج عنصر از بالای ویوپورت */
export function exitProgress(el: HTMLElement, vh: number): number {
  const rect = el.getBoundingClientRect();
  return clamp01(-rect.top / (rect.height || 1));
}

/** معادل useScroll({ offset: ["start start", "end end"] }) — تئاتر چسبیده */
export function stickyProgress(el: HTMLElement, vh: number): number {
  const rect = el.getBoundingClientRect();
  return clamp01(-rect.top / (rect.height - vh || 1));
}

type RafUpdate = (vh: number) => void;

/**
 * اجرای یک تابع به‌روزشونده روی rAF هنگام اسکرول/تغییر اندازه (بدون حلقهٔ دائمی)
 * — برای پارالاکس ۱:۱ بدون فنر.
 */
export function useScrollRaf(update: RafUpdate, deps: unknown[] = []) {
  const cb = useRef<RafUpdate>(update);
  cb.current = update;
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      cb.current(window.innerHeight);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * حلقهٔ نرم‌شدهٔ اسکرول (فنر نمایی) با گیت IntersectionObserver —
 * فقط وقتی عنصر نزدیک دید است اجرا می‌شود (معادل useSpring + صرفه‌جویی CPU).
 * smoothFactor: ضریب نمایی هر فریم (۹۰ stiffness/۲۴ damping قبلی ≈ ۰٫۱۶ در ۶۰fps).
 */
export function useSmoothProgress(
  targetRef: React.RefObject<HTMLElement | null>,
  compute: (p: number) => void,
  opts: { sticky?: boolean; exit?: boolean; smooth?: number; gate?: boolean } = {}
) {
  const cb = useRef(compute);
  cb.current = compute;
  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      // نسخهٔ ایستا: بدون حلقه — تماس یک‌باره با پیشرفت واقعی
      cb.current(stickyProgress(el, window.innerHeight));
      return;
    }
    const { sticky = true, exit = false, smooth = 0.16, gate = true } = opts;
    let raf = 0;
    let s = 0;
    let inView = !gate;
    let running = false;

    const target = () => {
      const vh = window.innerHeight;
      return sticky
        ? stickyProgress(el, vh)
        : exit
          ? exitProgress(el, vh)
          : elementProgress(el, vh);
    };

    const loop = () => {
      const t = target();
      s += (t - s) * smooth;
      if (Math.abs(t - s) < 0.0008) s = t;
      cb.current(s);
      if (s === t && gate) {
        running = false; // تا اسکرول بعدی حلقه خاموش می‌ماند
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      if (!running && inView) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    let io: IntersectionObserver | null = null;
    if (gate) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? false;
          if (inView) wake();
        },
        // حاشیهٔ اضافه تا صحنه کمی قبل/بعد از دید هم درست بماند
        { rootMargin: "20% 0px" }
      );
      io.observe(el);
    }

    const onScroll = () => wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    wake();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (io) io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
