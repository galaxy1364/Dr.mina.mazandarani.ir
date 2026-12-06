"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * تصویر پارالاکس سه‌بعدی — استاندارد سایت‌های مدرن:
 * تصویر داخل قاب با اسکرول کاربر با عمق واقعی جابه‌جا می‌شود (تفاوت سرعت لایه‌ها = حس عمق ۳D)،
 * در حالت idle زوم نرم Ken Burns دارد و در hover با translateZ جلو می‌آید.
 * فقط transform (بدون re-layout) و با احترام کامل به prefers-reduced-motion.
 */
export function ParallaxImage({
  src,
  alt,
  width,
  height,
  sizes,
  priority,
  className,
  imgClassName,
  /** دامنهٔ جابه‌جایی پارالاکس بر حسب درصد (پیش‌فرض ۹٪) */
  amplitude = 9,
  /** زوم نرم Ken Burns در حالت idle */
  kenburns = false,
  /** scale پایهٔ داخلی تا لبهٔ خالی در پارالاکس دیده نشود */
  baseScale = 1.14,
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  amplitude?: number;
  kenburns?: boolean;
  baseScale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${amplitude}%`, `${amplitude}%`]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div style={reduce ? undefined : { y, scale: baseScale }} className="h-full w-full">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          className={cn("h-full w-full object-cover", !reduce && kenburns && "animate-kenburns", imgClassName)}
        />
      </motion.div>
    </div>
  );
}
