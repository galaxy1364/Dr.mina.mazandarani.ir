"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * کارت سه‌بعدی واقعی — نسخهٔ سبک WEB-PERF-002:
 * با حرکت نشانگر، کارت حول محور X/Y می‌چرخد، بازتاب نور (glare) جابه‌جا می‌شود
 * و با فنر نمی نرم برمی‌گردد — همان حس فنر قبلی (stiffness 180 / damping 18)،
 * فقط با rAF و متغیرهای CSS؛ بدون re-layout و با احترام به reduced-motion.
 */
export function Tilt3D({
  children,
  className,
  intensity = 8,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  /** حداکثر زاویهٔ چرخش بر حسب درجه */
  intensity?: number;
  glare?: boolean;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    // فنر نممی — هر فریم به سمت هدف حرکت می‌کند (مطابق فنر framer قبلی)
    let raf = 0;
    let tx = 0.5;
    let ty = 0.5;
    let sx = 0.5;
    let sy = 0.5;

    const loop = () => {
      sx += (tx - sx) * 0.18;
      sy += (ty - sy) * 0.18;
      const rx = (0.5 - sy) * 2 * intensity;
      const ry = (sx - 0.5) * 2 * intensity;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (Math.abs(tx - sx) + Math.abs(ty - sy) > 0.001) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      tx = (e.clientX - rect.left) / rect.width;
      ty = (e.clientY - rect.top) / rect.height;
      card.style.setProperty("--glare-x", `${Math.round(tx * 100)}%`);
      card.style.setProperty("--glare-y", `${Math.round(ty * 100)}%`);
      wake();
    };
    const onLeave = () => {
      tx = 0.5;
      ty = 0.5;
      wake();
    };
    const scene = sceneRef.current;
    const target = scene ?? card;
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerleave", onLeave);
    return () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [intensity]);

  return (
    <div ref={sceneRef} className={cn("tilt-scene", className)}>
      <div ref={cardRef} className="tilt-3d relative h-full w-full">
        {children}
        {glare && <span className="tilt-glare" aria-hidden="true" />}
      </div>
    </div>
  );
}
