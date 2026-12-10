"use client";

import { useEffect, useState } from "react";

/** Fixed gradient scroll-progress bar at the very top of the viewport. */
export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    /* تزئینی — aria-hidden: درصد پیشرفت اسکرول برای کاربر صفحه‌خوان نویز مکرر است
       (به‌روزرسانی مداوم valuenow) و اطلاعاتی فراتر از خود اسکرول نمی‌دهد؛
       این تصمیم نقص axe-region را هم رفع می‌کند (خارج از لندمارک‌ها). */
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-1"
      aria-hidden="true"
    >
      <div
        className="h-full origin-right bg-gradient-to-l from-teal-400 via-primary to-teal-700 transition-transform duration-100 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
