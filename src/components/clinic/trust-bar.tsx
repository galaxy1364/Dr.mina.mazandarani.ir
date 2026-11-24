"use client";

import { useEffect, useRef, useState } from "react";
import { Award, CalendarCheck2, HeartHandshake, Sparkles } from "lucide-react";
import { Reveal } from "./reveal";
import { toFaDigits } from "@/lib/clinic";

interface Stat {
  icon: typeof Award;
  /** Latin target number to count up to */
  target: number;
  /** Decimal places */
  decimals?: number;
  /** Persian suffix/prefix decorations */
  prefix?: string;
  suffix?: string;
  label: string;
}

const stats: Stat[] = [
  { icon: Award, target: 15, prefix: "+", label: "سال تجربه تخصصی" },
  { icon: HeartHandshake, target: 12000, prefix: "+", label: "بیمار خوشحال و رسیده به لبخند" },
  { icon: Sparkles, target: 98, suffix: "٪", label: "رضایت از خدمات کلینیک" },
  { icon: CalendarCheck2, target: 25, prefix: "+", label: "خدمت تخصصی و فوق تخصصی" },
];

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Format an integer with Persian thousand separator + Persian digits */
function faGroup(n: number): string {
  return toFaDigits(n.toLocaleString("en-US"));
}

function Counter({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started.current) return;
        started.current = true;

        const duration = 1600;
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / duration);
          setValue(stat.target * easeOut(p));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [stat.target]);

  const display =
    stat.decimals !== undefined
      ? toFaDigits(value.toFixed(stat.decimals))
      : faGroup(Math.round(value));

  return (
    <p className="text-xl font-black text-foreground md:text-2xl" ref={ref} aria-label={stat.label}>
      {stat.prefix}
      {display}
      {stat.suffix}
    </p>
  );
}

export function TrustBar() {
  return (
    <section aria-label="آمار کلینیک" className="relative z-10 mx-auto -mt-6 max-w-7xl px-4 pb-6 md:px-6">
      <Reveal className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="group flex items-center gap-4 rounded-3xl border border-teal-100 bg-white p-5 shadow-lg shadow-teal-900/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-900/10 md:p-6"
          >
            <span className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-secondary p-3 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white md:h-14 md:w-14">
              <stat.icon className="h-6 w-6 transition-transform duration-300 group-hover:scale-110 md:h-7 md:w-7" />
            </span>
            <div>
              <Counter stat={stat} />
              <p className="mt-0.5 text-xs font-medium leading-5 text-muted-foreground md:text-[13px]">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
