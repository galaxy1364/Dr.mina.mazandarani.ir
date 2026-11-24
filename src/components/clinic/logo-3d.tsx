"use client";

import { useId } from "react";

/**
 * لوگوی سه‌بعدی چندرنگ متحرک کلینیک — نسخهٔ درون‌خطی برای هدر، فوتر و پاپ‌آپ.
 * شناوری زنده، جاروی نور، ستاره‌های چرخان و رنگ‌های متحرک (SMIL).
 */
export function Logo3D({ className = "h-12 w-12", title = "لوگوی کلینیک دندانپزشکی دکتر مینا مازندرانی" }: {
  className?: string;
  title?: string;
}) {
  const uid = useId().replace(/[:]/g, "");
  const crown = `crown-${uid}`;
  const depth = `depth-${uid}`;
  const gloss = `gloss-${uid}`;
  const floor = `floor-${uid}`;
  const soft = `soft-${uid}`;
  const blur = `blur-${uid}`;
  const clip = `crownClip-${uid}`;

  return (
    <svg viewBox="0 0 512 512" role="img" aria-label={title} className={className}>
      <defs>
        <linearGradient id={crown} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8">
            <animate attributeName="stop-color" values="#38bdf8;#2dd4bf;#38bdf8" dur="7s" repeatCount="indefinite" />
          </stop>
          <stop offset="32%" stopColor="#14b8a6">
            <animate attributeName="stop-color" values="#14b8a6;#22d3ee;#14b8a6" dur="9s" repeatCount="indefinite" />
          </stop>
          <stop offset="64%" stopColor="#8b5cf6">
            <animate attributeName="stop-color" values="#8b5cf6;#ec4899;#8b5cf6" dur="8s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stopColor="#ec4899">
            <animate attributeName="stop-color" values="#ec4899;#f59e0b;#ec4899" dur="10s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
        <linearGradient id={depth} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#155e75" />
          <stop offset="50%" stopColor="#5b21b6" />
          <stop offset="100%" stopColor="#9d174d" />
        </linearGradient>
        <linearGradient id={gloss} x1="0%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={floor} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f766e" stopOpacity="0.35">
            <animate attributeName="stop-opacity" values="0.35;0.18;0.35" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
        </radialGradient>
        <filter id={soft} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#312e81" floodOpacity="0.35" />
        </filter>
        <filter id={blur}><feGaussianBlur stdDeviation="6" /></filter>
        <clipPath id={clip}>
          <path d="M256 96 C 202 62, 126 72, 100 140 C 80 196, 98 246, 118 288 C 132 318, 142 374, 152 414 C 158 440, 178 452, 196 440 C 214 428, 222 394, 232 362 C 240 340, 246 326, 256 326 C 266 326, 272 340, 280 362 C 290 394, 298 428, 316 440 C 334 452, 354 440, 360 414 C 370 374, 380 318, 394 288 C 414 246, 432 196, 412 140 C 386 72, 310 62, 256 96 Z" />
        </clipPath>
      </defs>

      <ellipse cx="256" cy="470" rx="150" ry="26" fill={`url(#${floor})`}>
        <animate attributeName="rx" values="150;128;150" dur="4s" repeatCount="indefinite" />
      </ellipse>

      <g>
        <animateTransform
          attributeName="transform" type="translate"
          values="0 0; 0 -12; 0 0" dur="4s" repeatCount="indefinite"
          calcMode="spline" keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
        />
        <path
          d="M270 108 C 216 74, 140 84, 114 152 C 94 208, 112 258, 132 300 C 146 330, 156 386, 166 426 C 172 452, 192 464, 210 452 C 228 440, 236 406, 246 374 C 254 352, 260 338, 270 338 C 280 338, 286 352, 294 374 C 304 406, 312 440, 330 452 C 348 464, 368 452, 374 426 C 384 386, 394 330, 408 300 C 428 258, 446 208, 426 152 C 400 84, 324 74, 270 108 Z"
          transform="translate(16 20)" fill={`url(#${depth})`} opacity="0.9"
        />
        <path
          d="M270 108 C 216 74, 140 84, 114 152 C 94 208, 112 258, 132 300 C 146 330, 156 386, 166 426 C 172 452, 192 464, 210 452 C 228 440, 236 406, 246 374 C 254 352, 260 338, 270 338 C 280 338, 286 352, 294 374 C 304 406, 312 440, 330 452 C 348 464, 368 452, 374 426 C 384 386, 394 330, 408 300 C 428 258, 446 208, 426 152 C 400 84, 324 74, 270 108 Z"
          transform="translate(8 10)" fill={`url(#${depth})`} opacity="0.95"
        />
        <path
          d="M256 96 C 202 62, 126 72, 100 140 C 80 196, 98 246, 118 288 C 132 318, 142 374, 152 414 C 158 440, 178 452, 196 440 C 214 428, 222 394, 232 362 C 240 340, 246 326, 256 326 C 266 326, 272 340, 280 362 C 290 394, 298 428, 316 440 C 334 452, 354 440, 360 414 C 370 374, 380 318, 394 288 C 414 246, 432 196, 412 140 C 386 72, 310 62, 256 96 Z"
          fill={`url(#${crown})`} filter={`url(#${soft})`}
        />
        <g clipPath={`url(#${clip})`}>
          <rect x="-140" y="40" width="90" height="480" fill="#ffffff" opacity="0.22" transform="rotate(18 0 0)">
            <animate attributeName="x" values="-140;560;-140" dur="5.5s" repeatCount="indefinite" />
          </rect>
        </g>
        <path
          d="M256 96 C 210 68, 148 74, 118 128 C 104 154, 104 186, 112 214 C 148 158, 196 136, 256 148 C 316 136, 364 158, 400 214 C 408 186, 408 154, 394 128 C 364 74, 302 68, 256 96 Z"
          fill={`url(#${gloss})`}
        />
        <ellipse cx="176" cy="150" rx="34" ry="20" fill="#ffffff" opacity="0.5" transform="rotate(-24 176 150)" filter={`url(#${blur})`} />
      </g>

      <g fill="#fde68a">
        <g>
          <path d="M404 96 l7 18 18 7 -18 7 -7 18 -7 -18 -18 -7 18 -7 Z" />
          <animateTransform attributeName="transform" type="rotate" values="0 404 121;180 404 121;360 404 121" dur="6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0.45;0.95" dur="3s" repeatCount="indefinite" />
        </g>
        <g>
          <path d="M118 210 l5 13 13 5 -13 5 -5 13 -5 -13 -13 -5 13 -5 Z" />
          <animateTransform attributeName="transform" type="rotate" values="360 118 236;0 118 236;360 118 236" dur="8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.9;0.35;0.9" dur="4s" repeatCount="indefinite" />
        </g>
      </g>
      <circle cx="424" cy="220" r="7" fill="#a5f3fc">
        <animate attributeName="r" values="7;10;7" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <circle cx="96" cy="120" r="5" fill="#f0abfc">
        <animate attributeName="r" values="5;8;5" dur="3.1s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0.4;0.9" dur="3.1s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
