"use client";

import { useId } from "react";
import { usePrefersReducedMotion } from "@/lib/anim";

/**
 * لوگوی «دندانِ شفق» — نسخهٔ متحرک درون‌خطی برای هدر، فوتر و پاپ‌آپ.
 * اسکورل شب‌رنگ با شفق فیروزه‌ای/بنفش/صورتی/طلایی، دندان صدفی شناور با
 * پوشش ریزندگان، حلقهٔ مداری طلایی با ماه‌های چرخان و ستاره‌های چشمک‌زن.
 * - نسخهٔ ایستا: public/logo.svg
 * - گارد prefers-reduced-motion: با احترام به تنظیم کاربر، همهٔ انیمیشن‌ها خاموش می‌شود.
 */
export function Logo3D({ className = "h-12 w-12", title = "لوگوی کلینیک دندانپزشکی دکتر مینا مازندرانی" }: {
  className?: string;
  title?: string;
}) {
  const uid = useId().replace(/[:]/g, "");
  const bg = `bg-${uid}`;
  const blobCyan = `bc-${uid}`;
  const blobPink = `bp-${uid}`;
  const blobAmber = `ba-${uid}`;
  const ground = `gr-${uid}`;
  const tooth = `to-${uid}`;
  const iri = `ir-${uid}`;
  const gloss = `gl-${uid}`;
  const ring = `rg-${uid}`;
  const squircleClip = `sq-${uid}`;
  const toothClip = `tc-${uid}`;
  const arcId = `arc-${uid}`;

  const reduce = usePrefersReducedMotion();
  const arcPath = "M84 258 A 172 56 0 0 0 428 258";

  return (
    <svg viewBox="0 0 512 512" role="img" aria-label={title} className={className}>
      <defs>
        <linearGradient id={bg} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a">
            {!reduce && <animate attributeName="stop-color" values="#0f172a;#0b1f3a;#0f172a" dur="11s" repeatCount="indefinite" />}
          </stop>
          <stop offset="42%" stopColor="#115e59">
            {!reduce && <animate attributeName="stop-color" values="#115e59;#0e7490;#115e59" dur="9s" repeatCount="indefinite" />}
          </stop>
          <stop offset="100%" stopColor="#4a044e">
            {!reduce && <animate attributeName="stop-color" values="#4a044e;#5b21b6;#4a044e" dur="10s" repeatCount="indefinite" />}
          </stop>
        </linearGradient>
        <radialGradient id={blobCyan} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={blobPink} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e879f9" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#e879f9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={blobAmber} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={ground} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#020617" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={tooth} x1="18%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#eefbff" />
          <stop offset="100%" stopColor="#c7f1f8" />
        </linearGradient>
        <linearGradient id={iri} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="40%" stopColor="#a78bfa" />
          <stop offset="75%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#fcd34d" />
        </linearGradient>
        <linearGradient id={gloss} x1="0%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ring} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fde68a">
            {!reduce && <animate attributeName="stop-color" values="#fde68a;#fbbf24;#fb7185;#fde68a" dur="8s" repeatCount="indefinite" />}
          </stop>
          <stop offset="45%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#fb7185" />
        </linearGradient>
        <clipPath id={squircleClip}>
          <rect x="10" y="10" width="492" height="492" rx="118" />
        </clipPath>
        <clipPath id={toothClip}>
          <path transform="translate(51.2 51.2) scale(0.8)" d="M256 96 C 202 62, 126 72, 100 140 C 80 196, 98 246, 118 288 C 132 318, 142 374, 152 414 C 158 440, 178 452, 196 440 C 214 428, 222 394, 232 362 C 240 340, 246 326, 256 326 C 266 326, 272 340, 280 362 C 290 394, 298 428, 316 440 C 334 452, 354 440, 360 414 C 370 374, 380 318, 394 288 C 414 246, 432 196, 412 140 C 386 72, 310 62, 256 96 Z" />
        </clipPath>
        <path id={arcId} d={arcPath} fill="none" />
      </defs>

      {/* پس‌زمینهٔ اسکورل */}
      <rect x="10" y="10" width="492" height="492" rx="118" fill={`url(#${bg})`} />

      {/* شفق چندرنگ — رانش آرام */}
      <g clipPath={`url(#${squircleClip})`}>
        <g>
          {!reduce && (
            <animateTransform attributeName="transform" type="translate" values="0 0; -14 10; 0 0" dur="13s" repeatCount="indefinite" />
          )}
          <circle cx="426" cy="112" r="180" fill={`url(#${blobCyan})`} />
          <circle cx="436" cy="410" r="160" fill={`url(#${blobPink})`} opacity="0.45" />
        </g>
        <g>
          {!reduce && (
            <animateTransform attributeName="transform" type="translate" values="0 0; 12 -12; 0 0" dur="15s" repeatCount="indefinite" />
          )}
          <circle cx="66" cy="430" r="200" fill={`url(#${blobPink})`} />
          <circle cx="84" cy="140" r="130" fill={`url(#${blobAmber})`} opacity="0.6" />
          <circle cx="256" cy="470" r="150" fill={`url(#${blobCyan})`} opacity="0.3" />
        </g>
        <path d="M10 10 H502 V128 C 380 196, 130 196, 10 128 Z" fill="#ffffff" opacity="0.06" />
      </g>

      {/* سایهٔ نرم زیر دندان */}
      <ellipse cx="256" cy="430" rx="120" ry="22" fill={`url(#${ground})`} />

      {/* حلقهٔ مداری — نیمهٔ پشتی */}
      <g transform="rotate(-14 256 258)">
        <ellipse cx="256" cy="258" rx="172" ry="56" fill="none" stroke={`url(#${ring})`} strokeWidth="9" opacity="0.42" />
      </g>

      {/* دندان صدفی شناور */}
      <g transform="translate(51.2 51.2) scale(0.8)">
        {!reduce && (
          <animateTransform
            attributeName="transform" type="translate" additive="sum"
            values="0 0; 0 -12; 0 0" dur="5s" repeatCount="indefinite"
            calcMode="spline" keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
          />
        )}
        <path
          d="M256 96 C 202 62, 126 72, 100 140 C 80 196, 98 246, 118 288 C 132 318, 142 374, 152 414 C 158 440, 178 452, 196 440 C 214 428, 222 394, 232 362 C 240 340, 246 326, 256 326 C 266 326, 272 340, 280 362 C 290 394, 298 428, 316 440 C 334 452, 354 440, 360 414 C 370 374, 380 318, 394 288 C 414 246, 432 196, 412 140 C 386 72, 310 62, 256 96 Z"
          fill={`url(#${tooth})`}
        />
        <g clipPath={`url(#${toothClip})`}>
          <path
            d="M256 96 C 202 62, 126 72, 100 140 C 80 196, 98 246, 118 288 C 132 318, 142 374, 152 414 C 158 440, 178 452, 196 440 C 214 428, 222 394, 232 362 C 240 340, 246 326, 256 326 C 266 326, 272 340, 280 362 C 290 394, 298 428, 316 440 C 334 452, 354 440, 360 414 C 370 374, 380 318, 394 288 C 414 246, 432 196, 412 140 C 386 72, 310 62, 256 96 Z"
            fill={`url(#${iri})`} opacity="0.16"
          >
            {!reduce && <animate attributeName="opacity" values="0.16;0.26;0.16" dur="7s" repeatCount="indefinite" />}
          </path>
          <rect x="-60" y="60" width="110" height="480" fill={`url(#${gloss})`} transform="rotate(20 0 0)">
            {!reduce && <animate attributeName="x" values="-160;560;-160" dur="6.5s" repeatCount="indefinite" />}
          </rect>
          <ellipse cx="176" cy="152" rx="46" ry="26" fill="#ffffff" opacity="0.55" transform="rotate(-24 176 152)" />
        </g>
      </g>

      {/* حلقهٔ مداری — نیمهٔ جلویی + ماه‌های چرخان روی مدار */}
      <g transform="rotate(-14 256 258)">
        <path d={arcPath} fill="none" stroke={`url(#${ring})`} strokeWidth="10" strokeLinecap="round" />
        <circle r="11" fill="#67e8f9">
          {!reduce && (
            <animateMotion dur="9s" begin="0s" repeatCount="indefinite" rotate="auto" path={arcPath} />
          )}
          {!reduce && (
            <animate attributeName="opacity" values="1;0.65;1" dur="3s" repeatCount="indefinite" />
          )}
          {!reduce && <mpath href={`#${arcId}`} />}
        </circle>
        <circle r="9" fill="#f9a8d4">
          {!reduce && (
            <animateMotion dur="12s" begin="-4s" repeatCount="indefinite" rotate="auto" path={arcPath} />
          )}
          {!reduce && <mpath href={`#${arcId}`} />}
        </circle>
        <circle cx="134.4" cy="297.6" r="11" fill="#67e8f9" opacity={reduce ? 1 : 0} />
        <circle cx="377.6" cy="297.6" r="9" fill="#f9a8d4" opacity={reduce ? 1 : 0} />
        <circle cx="256" cy="314" r="5.5" fill="#ffffff" opacity="0.9" />
      </g>

      {/* ستاره‌های چشمک‌زن */}
      <g transform="translate(120 118)" fill="#fcd34d">
        <path d="M0 -15 L4 -4 15 0 4 4 0 15 -4 4 -15 0 -4 -4 Z">
          {!reduce && <animate attributeName="opacity" values="1;0.4;1" dur="3.2s" repeatCount="indefinite" />}
        </path>
        {!reduce && (
          <animateTransform attributeName="transform" type="scale" additive="sum" values="1;1.3;1" dur="3.2s" repeatCount="indefinite" />
        )}
      </g>
      <g transform="translate(398 116)" fill="#f0abfc">
        <path d="M0 -11 L3 -3 11 0 3 3 0 11 -3 3 -11 0 -3 -3 Z">
          {!reduce && <animate attributeName="opacity" values="0.9;0.35;0.9" dur="4.1s" repeatCount="indefinite" />}
        </path>
        {!reduce && (
          <animateTransform attributeName="transform" type="scale" additive="sum" values="1;1.35;1" dur="4.1s" repeatCount="indefinite" />
        )}
      </g>
      <circle cx="368" cy="152" r="4" fill="#a5f3fc" opacity="0.9">
        {!reduce && <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2.6s" repeatCount="indefinite" />}
      </circle>
      <circle cx="108" cy="330" r="5" fill="#fcd34d" opacity="0.8">
        {!reduce && <animate attributeName="opacity" values="0.8;0.3;0.8" dur="3.5s" repeatCount="indefinite" />}
      </circle>

      {/* قاب داخلی اسکورل */}
      <rect x="14" y="14" width="484" height="484" rx="112" fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="3" />
    </svg>
  );
}
