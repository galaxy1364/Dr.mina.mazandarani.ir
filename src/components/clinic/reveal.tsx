"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/**
 * ورود سه‌بعدی واقعی بخش‌ها — نسخهٔ سبک WEB-PERF-002:
 * همان افکت قبلی (چرخش rotateX + مقیاس با پرسپکتیو ۱۰۰۰px، ease [0.22,1,0.36,1])،
 * اما با IntersectionObserver + transition کلاس CSS — بدون هیچ وابستگی سنگین.
 * بدون JS (خزنده‌ها/NoScript) محتوا کاملاً نمایان است؛ با JS فقط از عمق وارد می‌شود.
 */
export function Reveal({ children, delay = 0, y = 40, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("rv-in");
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("rv-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.classList.add("rv-in");
            io.disconnect();
          }
        }
      },
      { rootMargin: "-60px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`rv ${className ?? ""}`}
      style={{ "--rv-y": `${y}px`, "--rv-d": `${Math.round(delay * 1000)}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
