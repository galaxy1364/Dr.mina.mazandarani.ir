"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/**
 * ورود سه‌بعدی واقعی بخش‌ها — استاندارد سایت‌های مدرن:
 * به‌جای fade ساده، هر بلوک از عمق صحنه (چرخش rotateX + مقیاس) با پرسپکتیو ۱۰۰۰px
 * به داخل صفحه «پرواز» می‌کند. فقط transform و با احترام به reduced-motion.
 */
export function Reveal({ children, delay = 0, y = 40, className }: RevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, rotateX: 12, scale: 0.96, transformPerspective: 1000 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1, transformPerspective: 1000 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformStyle: "preserve-3d" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
