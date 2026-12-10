"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { elementProgress } from "@/lib/anim";

/**
 * تصویر پارالاکس سه‌بعدی — نسخهٔ سبک WEB-PERF-002:
 * همان رفتار قبلی (جابه‌جایی ±amplitude٪ با اسکرول + scale پایه + Ken Burns idle)،
 * با یک rAF سبک به‌جای framer-motion؛ فقط transform، بدون re-layout،
 * و در reduced-motion کاملاً ایستا.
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
  const hostRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const layer = layerRef.current;
    if (!host || !layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      layer.style.transform = `scale(${baseScale})`;
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = elementProgress(host, window.innerHeight);
      layer.style.transform = `translateY(${((p * 2 - 1) * amplitude).toFixed(2)}%) scale(${baseScale})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [amplitude, baseScale]);

  return (
    <div ref={hostRef} className={cn("relative overflow-hidden", className)}>
      <div ref={layerRef} className="h-full w-full will-change-transform">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          className={cn("h-full w-full object-cover", !kenburns ? "" : "animate-kenburns", imgClassName)}
        />
      </div>
    </div>
  );
}
