"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * کارت سه‌بعدی واقعی — با حرکت نشانگر، کارت حول محور X/Y می‌چرخد،
 * بازتاب نور (glare) روی سطح جابه‌جا می‌شود و با فنر نرم برمی‌گردد.
 * فقط با transform کار می‌کند (بدون re-layout) و به reduced-motion احترام می‌گذارد.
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
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const rotateX = useSpring(useTransform(py, [0, 1], [intensity, -intensity]), {
    stiffness: 180,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-intensity, intensity]), {
    stiffness: 180,
    damping: 18,
  });

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
    e.currentTarget.style.setProperty(
      "--glare-x",
      `${Math.round(((e.clientX - rect.left) / rect.width) * 100)}%`
    );
    e.currentTarget.style.setProperty(
      "--glare-y",
      `${Math.round(((e.clientY - rect.top) / rect.height) * 100)}%`
    );
  }

  function onLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div className={cn("tilt-scene", className)}>
      <motion.div
        className="tilt-3d relative h-full w-full"
        style={{ rotateX, rotateY }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        {children}
        {glare && <span className="tilt-glare" aria-hidden="true" />}
      </motion.div>
    </div>
  );
}
