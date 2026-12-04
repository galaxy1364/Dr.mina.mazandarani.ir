"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";

/**
 * احترام سراسری به prefers-reduced-motion برای همهٔ انیمیشن‌های framer-motion
 * (Reveal، هیرو، پاپ‌آپ‌ها): با تنظیم «کاهش حرکت» در سیستم‌عامل کاربر،
 * حرکت‌ها خودکار حذف و فقط fade ساده اجرا می‌شود — استاندارد WCAG 2.3.3.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
