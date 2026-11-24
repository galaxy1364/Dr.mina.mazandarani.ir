"use client";

import { useId } from "react";

/**
 * ماسکوت کارتونی کلینیک — «دندونی» — دندان بامزهٔ متحرک با پلک‌زدن،
 * دست تکان‌دادن، شناوری و مسواک. کاملاً SMIL (بدون وابستگی CSS).
 */
export function Mascot({ className = "h-28 w-28", classNameTitle = "دندونی، ماسکوت کلینیک دندانپزشکی" }: {
  className?: string;
  classNameTitle?: string;
}) {
  const uid = useId().replace(/[:]/g, "");
  const body = `mBody-${uid}`;
  const bodyDepth = `mBodyD-${uid}`;

  return (
    <svg viewBox="0 0 200 210" role="img" aria-label={classNameTitle} className={className}>
      <defs>
        <linearGradient id={body} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dbeafe" />
        </linearGradient>
        <linearGradient id={bodyDepth} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>

      {/* سایهٔ زمین */}
      <ellipse cx="100" cy="196" rx="52" ry="9" fill="#0f766e" opacity="0.18">
        <animate attributeName="rx" values="52;44;52" dur="3s" repeatCount="indefinite" />
      </ellipse>

      <g>
        {/* شناوری کل بدن */}
        <animateTransform attributeName="transform" type="translate"
          values="0 0; 0 -8; 0 0" dur="3s" repeatCount="indefinite"
          calcMode="spline" keySplines="0.45 0 0.55 1; 0.45 0 0.55 1" />

        {/* عمق سه‌بعدی */}
        <path d="M104 34 C 82 22, 52 28, 44 56 C 38 78, 44 100, 52 116 C 58 130, 62 152, 66 166 C 70 180, 80 186, 88 178 C 96 170, 98 152, 104 140 C 110 152, 112 170, 120 178 C 128 186, 138 180, 142 166 C 146 152, 150 130, 156 116 C 164 100, 170 78, 164 56 C 156 28, 126 22, 104 34 Z"
              transform="translate(5 6)" fill={`url(#${bodyDepth})`} opacity="0.55" />

        {/* دست راست — تکان می‌دهد (پشت بدن) */}
        <g transform-origin="156 92">
          <animateTransform attributeName="transform" type="rotate"
            values="-18 156 92; 16 156 92; -18 156 92" dur="1.6s" repeatCount="indefinite" />
          <path d="M158 92 Q 178 78 182 58" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="182" cy="54" r="9" fill="#fcd9b8" stroke="#1e293b" strokeWidth="4" />
        </g>

        {/* بدن */}
        <path d="M100 30 C 78 18, 48 24, 40 52 C 34 74, 40 96, 48 112 C 54 126, 58 148, 62 162 C 66 176, 76 182, 84 174 C 92 166, 94 148, 100 136 C 106 148, 108 166, 116 174 C 124 182, 134 176, 138 162 C 142 148, 146 126, 152 112 C 160 96, 166 74, 160 52 C 152 24, 122 18, 100 30 Z"
              fill={`url(#${body})`} stroke="#1e293b" strokeWidth="6" strokeLinejoin="round" />

        {/* چشم‌ها — با پلک‌زدن */}
        <g>
          <ellipse cx="80" cy="76" rx="11" ry="12" fill="#ffffff" stroke="#1e293b" strokeWidth="4" />
          <ellipse cx="120" cy="76" rx="11" ry="12" fill="#ffffff" stroke="#1e293b" strokeWidth="4" />
          <circle cx="82" cy="78" r="5.5" fill="#1e293b">
            <animate attributeName="cy" values="78;76;78" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="122" cy="78" r="5.5" fill="#1e293b">
            <animate attributeName="cy" values="78;76;78" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="80" cy="74" r="2" fill="#ffffff" />
          <circle cx="120" cy="74" r="2" fill="#ffffff" />
          {/* پلک زدن */}
          <g fill={`url(#${body})`}>
            <ellipse cx="80" cy="76" rx="13" ry="0">
              <animate attributeName="ry" values="0;0;13;0;0" keyTimes="0;0.42;0.5;0.58;1" dur="3.4s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="120" cy="76" rx="13" ry="0">
              <animate attributeName="ry" values="0;0;13;0;0" keyTimes="0;0.42;0.5;0.58;1" dur="3.4s" repeatCount="indefinite" />
            </ellipse>
          </g>
        </g>

        {/* لپ‌های صورتی */}
        <ellipse cx="66" cy="94" rx="9" ry="6" fill="#fb7185" opacity="0.55">
          <animate attributeName="opacity" values="0.55;0.85;0.55" dur="2.6s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="134" cy="94" rx="9" ry="6" fill="#fb7185" opacity="0.55">
          <animate attributeName="opacity" values="0.85;0.55;0.85" dur="2.6s" repeatCount="indefinite" />
        </ellipse>

        {/* لبخند باز */}
        <path d="M84 98 Q 100 118 116 98 Q 100 108 84 98 Z" fill="#be123c" stroke="#1e293b" strokeWidth="3.5" strokeLinejoin="round" />

        {/* دست چپ — مسواک می‌گیرد */}
        <path d="M42 92 Q 26 104 28 122" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="29" cy="126" r="9" fill="#fcd9b8" stroke="#1e293b" strokeWidth="4" />

        {/* مسواک با انیمیشن جارو */}
        <g transform-origin="29 126">
          <animateTransform attributeName="transform" type="rotate"
            values="14 29 126; -12 29 126; 14 29 126" dur="2s" repeatCount="indefinite" />
          <rect x="-26" y="120" width="52" height="9" rx="4.5" fill="#14b8a6" stroke="#1e293b" strokeWidth="3.5" />
          <rect x="-46" y="117" width="22" height="15" rx="6" fill="#ffffff" stroke="#1e293b" strokeWidth="3.5" />
          <g stroke="#22d3ee" strokeWidth="2.5">
            <line x1="-42" y1="119" x2="-42" y2="131" />
            <line x1="-36" y1="119" x2="-36" y2="131" />
            <line x1="-30" y1="119" x2="-30" y2="131" />
          </g>
        </g>

        {/* پاها */}
        <ellipse cx="76" cy="184" rx="13" ry="7" fill="#1e293b" />
        <ellipse cx="124" cy="184" rx="13" ry="7" fill="#1e293b" />
      </g>

      {/* ستاره‌های اطراف */}
      <g fill="#fbbf24">
        <path d="M168 24 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite" />
        </path>
        <path d="M26 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="2.3s" repeatCount="indefinite" />
        </path>
      </g>
    </svg>
  );
}
