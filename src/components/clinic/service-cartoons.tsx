/**
 * ۸ صحنهٔ کارتونی متحرک واقعی — یکی برای هر خدمت کلینیک
 * انیمیشن کاملاً CSS خالص داخل SVG (بدون جاوااسکریپت، بدون فایل خارجی؛
 * روی سرور رندر میشود و در مرورگر به‌صورت پیوسته متحرک است).
 * با prefers-reduced-motion تمام انیمیشنها غیرفعال میشوند.
 */

type CartoonProps = { className?: string };

const MOTION_GUARD =
  "@media (prefers-reduced-motion: reduce){*{animation:none!important}}";

export function ImplantAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن کاشت ایمپلنت دندان</title>
      <style>{`
        .sc-im-screw{animation:sc-im-drill 3.2s ease-in-out infinite}
        .sc-im-crown{animation:sc-im-crown 3.2s ease-in-out infinite}
        .sc-im-spark{animation:sc-im-spark 3.2s ease-in-out infinite}
        .sc-im-glow{animation:sc-im-glow 3.2s ease-in-out infinite}
        @keyframes sc-im-drill{0%,18%{transform:translateY(-26px) rotate(-8deg)}55%,78%{transform:translateY(0) rotate(0)}100%{transform:translateY(-26px) rotate(-8deg)}}
        @keyframes sc-im-crown{0%,38%{transform:translateY(-34px);opacity:0}70%,86%{transform:translateY(0);opacity:1}100%{transform:translateY(-34px);opacity:0}}
        @keyframes sc-im-spark{0%,55%{opacity:0;transform:scale(.3)}72%,86%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.3)}}
        @keyframes sc-im-glow{0%,40%{opacity:.15}70%{opacity:.55}100%{opacity:.15}}
        ${MOTION_GUARD}
      `}</style>
      <defs>
        <linearGradient id="sc-im-bone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fef3c7" /><stop offset="1" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="sc-im-metal" x1="0" x2="1">
          <stop offset="0" stopColor="#94a3b8" /><stop offset=".5" stopColor="#e2e8f0" /><stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="sc-im-crown-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ccfbf1" />
        </linearGradient>
      </defs>
      <rect x="20" y="86" width="180" height="58" rx="16" fill="url(#sc-im-bone)" />
      <path d="M20 104 q30 -14 60 0 t60 0 t60 0 v-8 h-180 Z" fill="#fda4af" opacity=".9" />
      <ellipse className="sc-im-glow" cx="110" cy="112" rx="34" ry="22" fill="#2dd4bf" />
      <g className="sc-im-screw">
        <rect x="101" y="58" width="18" height="42" rx="6" fill="url(#sc-im-metal)" stroke="#64748b" strokeWidth="2" />
        {[66, 74, 82, 90].map((y) => (
          <line key={y} x1="102" y1={y} x2="118" y2={y} stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" />
        ))}
        <rect x="97" y="46" width="26" height="12" rx="5" fill="url(#sc-im-metal)" stroke="#64748b" strokeWidth="2" />
      </g>
      <g className="sc-im-crown">
        <path d="M92 30 q0 -16 18 -16 q18 0 18 16 q0 10 -6 16 h-24 q-6 -6 -6 -16Z" fill="url(#sc-im-crown-g)" stroke="#0d9488" strokeWidth="2.5" />
        <path d="M98 18 q5 -4 12 -3" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
      <g className="sc-im-spark" fill="#fbbf24">
        <path d="M148 28 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" />
        <path d="M66 34 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" />
      </g>
    </svg>
  );
}

export function VeneerAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن نصب لمینت و ونیر سرامیکی</title>
      <style>{`
        .sc-ve-shell{animation:sc-ve-place 3.4s ease-in-out infinite}
        .sc-ve-shine{animation:sc-ve-shine 3.4s ease-in-out infinite}
        .sc-ve-tooth{animation:sc-ve-tooth 3.4s ease-in-out infinite}
        @keyframes sc-ve-place{0%,20%{transform:translate(34px,-42px) rotate(18deg);opacity:0}55%,82%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(34px,-42px) rotate(18deg);opacity:0}}
        @keyframes sc-ve-shine{0%,50%{opacity:0}68%,82%{opacity:1}100%{opacity:0}}
        @keyframes sc-ve-tooth{0%,20%{transform:scale(1)}55%{transform:scale(1.05)}82%{transform:scale(1.05)}100%{transform:scale(1)}}
        ${MOTION_GUARD}
      `}</style>
      <defs>
        <linearGradient id="sc-ve-tooth-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fefce8" /><stop offset="1" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="sc-ve-shell-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#a5f3fc" />
        </linearGradient>
      </defs>
      <g className="sc-ve-tooth" style={{ transformOrigin: "110px 86px" }}>
        <path d="M78 44 q0 -30 32 -30 q32 0 32 30 q0 22 -12 34 q-4 30 -10 44 q-4 8 -10 8 t-10 -8 q-6 -14 -10 -44 q-12 -12 -12 -34Z" fill="url(#sc-ve-tooth-g)" stroke="#ca8a04" strokeWidth="3" />
      </g>
      <g className="sc-ve-shell">
        <path d="M82 42 q0 -28 28 -28 q28 0 28 28 q0 20 -11 31 h-34 q-11 -11 -11 -31Z" fill="url(#sc-ve-shell-g)" stroke="#0891b2" strokeWidth="2.5" opacity=".96" />
        <path d="M90 22 q8 -6 18 -4" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <g className="sc-ve-shine" fill="#22d3ee">
        <path d="M156 30 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4Z" />
        <path d="M58 52 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3Z" />
      </g>
    </svg>
  );
}

export function WhiteningAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن بلیچینگ و سفید کردن دندان</title>
      <style>{`
        .sc-wh-tooth{animation:sc-wh-color 3.6s ease-in-out infinite}
        .sc-wh-beam{animation:sc-wh-beam 3.6s ease-in-out infinite}
        .sc-wh-spark{animation:sc-wh-spark 3.6s ease-in-out infinite}
        @keyframes sc-wh-color{0%,15%{fill:#fbbf24}50%,70%{fill:#ffffff}100%{fill:#fbbf24}}
        @keyframes sc-wh-beam{0%,20%{opacity:0;transform:translateX(-30px)}40%,60%{opacity:.85;transform:translateX(0)}85%,100%{opacity:0;transform:translateX(30px)}}
        @keyframes sc-wh-spark{0%,45%{opacity:0;transform:scale(.4)}62%,78%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.4)}}
        ${MOTION_GUARD}
      `}</style>
      <defs>
        <linearGradient id="sc-wh-laser" x1="0" x2="1">
          <stop offset="0" stopColor="#818cf8" stopOpacity="0" /><stop offset=".5" stopColor="#818cf8" /><stop offset="1" stopColor="#818cf8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        className="sc-wh-tooth"
        style={{ fill: "#fbbf24" }}
        d="M72 42 q0 -30 38 -30 q38 0 38 30 q0 26 -14 40 q-5 34 -12 50 q-5 9 -12 9 t-12 -9 q-7 -16 -12 -50 q-14 -14 -14 -40Z"
        stroke="#d97706" strokeWidth="3"
      />
      <g className="sc-wh-beam">
        <rect x="18" y="52" width="184" height="10" rx="5" fill="url(#sc-wh-laser)" />
        <rect x="18" y="68" width="184" height="6" rx="3" fill="url(#sc-wh-laser)" opacity=".7" />
      </g>
      <g className="sc-wh-spark" fill="#f472b6">
        <path d="M156 36 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4Z" />
        <path d="M56 44 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3Z" />
        <circle cx="166" cy="98" r="3.5" />
      </g>
    </svg>
  );
}

export function RootCanalAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن عصب‌کشی و درمان ریشه</title>
      <style>{`
        .sc-rc-file{animation:sc-rc-file 2.8s ease-in-out infinite}
        .sc-rc-nerve{animation:sc-rc-nerve 5.6s ease-in-out infinite}
        .sc-rc-check{animation:sc-rc-check 5.6s ease-in-out infinite}
        @keyframes sc-rc-file{0%,100%{transform:translateY(-14px)}50%{transform:translateY(6px)}}
        @keyframes sc-rc-nerve{0%,40%{opacity:1;fill:#f87171}60%,90%{opacity:.25;fill:#4ade80}100%{opacity:1;fill:#f87171}}
        @keyframes sc-rc-check{0%,45%{opacity:0;transform:scale(.4)}62%,88%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.4)}}
        ${MOTION_GUARD}
      `}</style>
      <defs>
        <linearGradient id="sc-rc-tooth-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
      </defs>
      {/* مقطع دندان با ریشهها */}
      <path d="M76 34 q0 -22 34 -22 q34 0 34 22 q0 18 -9 28 q0 34 -10 56 q-5 10 -9 4 q-6 -12 -6 -34 q-4 0 -8 0 q0 22 -6 34 q-4 6 -9 -4 q-10 -22 -10 -56 q-9 -10 -9 -28Z" fill="url(#sc-rc-tooth-g)" stroke="#0369a1" strokeWidth="3" />
      {/* کانالهای ریشه */}
      <path className="sc-rc-nerve" style={{ fill: "#f87171" }} d="M96 60 q-2 30 4 52 q4 -22 3 -52Z" />
      <path className="sc-rc-nerve" style={{ fill: "#f87171", animationDelay: "-.7s" }} d="M117 60 q-1 30 3 52 q5 -22 4 -52Z" />
      {/* فایل روتاری متحرک */}
      <g className="sc-rc-file">
        <rect x="92" y="18" width="7" height="58" rx="3.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.6" />
        <rect x="88" y="8" width="15" height="10" rx="4" fill="#0ea5e9" />
        {[28, 38, 48, 58].map((y) => (
          <line key={y} x1="93" y1={y} x2="98" y2={y} stroke="#075985" strokeWidth="1.8" />
        ))}
      </g>
      <g className="sc-rc-check" style={{ transformOrigin: "110px 128px" }}>
        <circle cx="110" cy="128" r="14" fill="#4ade80" />
        <path d="M103 128 l5 5 9 -10" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </svg>
  );
}

export function OrthoAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن ارتودنسی و ردیف شدن دندانها</title>
      <style>{`
        .sc-or-t1{animation:sc-or-align1 3.8s ease-in-out infinite}
        .sc-or-t2{animation:sc-or-align2 3.8s ease-in-out infinite}
        .sc-or-t3{animation:sc-or-align3 3.8s ease-in-out infinite}
        .sc-or-t4{animation:sc-or-align4 3.8s ease-in-out infinite}
        .sc-or-wire{animation:sc-or-wire 3.8s ease-in-out infinite}
        .sc-or-spark{animation:sc-or-spark 3.8s ease-in-out infinite}
        @keyframes sc-or-align1{0%,20%{transform:translateY(-14px) rotate(-6deg)}62%,85%{transform:translateY(0) rotate(0)}100%{transform:translateY(-14px) rotate(-6deg)}}
        @keyframes sc-or-align2{0%,20%{transform:translateY(12px) rotate(5deg)}62%,85%{transform:translateY(0) rotate(0)}100%{transform:translateY(12px) rotate(5deg)}}
        @keyframes sc-or-align3{0%,20%{transform:translateY(-10px) rotate(4deg)}62%,85%{transform:translateY(0) rotate(0)}100%{transform:translateY(-10px) rotate(4deg)}}
        @keyframes sc-or-align4{0%,20%{transform:translateY(14px) rotate(-5deg)}62%,85%{transform:translateY(0) rotate(0)}100%{transform:translateY(14px) rotate(-5deg)}}
        @keyframes sc-or-wire{0%,30%{opacity:.4}62%,85%{opacity:1}100%{opacity:.4}}
        @keyframes sc-or-spark{0%,55%{opacity:0;transform:scale(.3)}72%,86%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.3)}}
        ${MOTION_GUARD}
      `}</style>
      <path d="M18 112 q92 -26 184 0 v18 q-92 -22 -184 0Z" fill="#fda4af" />
      {/* دندانهای نمرزیف در حال ردیف شدن */}
      <g stroke="#0f766e" strokeWidth="2.5">
        <g className="sc-or-t1"><rect x="36" y="58" width="34" height="44" rx="12" fill="#ffffff" /></g>
        <g className="sc-or-t2"><rect x="76" y="58" width="34" height="44" rx="12" fill="#f0fdfa" /></g>
        <g className="sc-or-t3"><rect x="116" y="58" width="34" height="44" rx="12" fill="#ffffff" /></g>
        <g className="sc-or-t4"><rect x="156" y="58" width="34" height="44" rx="12" fill="#f0fdfa" /></g>
      </g>
      {/* سیم ارتودنسی */}
      <path className="sc-or-wire" d="M44 80 q22 -8 46 0 t46 0 t46 0" stroke="#7c3aed" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* براکتها */}
      {[[44, 74], [84, 74], [124, 74], [164, 74]].map(([x, y], i) => (
        <g key={i} className={`sc-or-t${i + 1}`}>
          <rect x={x} y={y} width="18" height="12" rx="3" fill="#a78bfa" stroke="#6d28d9" strokeWidth="1.5" />
          <line x1={x + 4} y1={y + 6} x2={x + 14} y2={y + 6} stroke="#ede9fe" strokeWidth="2" />
        </g>
      ))}
      <g className="sc-or-spark" fill="#fbbf24">
        <path d="M196 42 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" />
        <path d="M24 48 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" />
      </g>
    </svg>
  );
}

export function KidsAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن شاد دندانپزشکی کودکان</title>
      <style>{`
        .sc-ki-tooth{animation:sc-ki-bounce 2.4s ease-in-out infinite}
        .sc-ki-brush{animation:sc-ki-brush 1.2s ease-in-out infinite}
        .sc-ki-bub{animation:sc-ki-bub 3s ease-in infinite}
        .sc-ki-bub2{animation:sc-ki-bub 3s ease-in .9s infinite}
        .sc-ki-bub3{animation:sc-ki-bub 3s ease-in 1.7s infinite}
        @keyframes sc-ki-bounce{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-12px) rotate(-4deg)}60%{transform:translateY(-2px) rotate(3deg)}}
        @keyframes sc-ki-brush{0%,100%{transform:translateX(0) rotate(0)}50%{transform:translateX(-9px) rotate(-7deg)}}
        @keyframes sc-ki-bub{0%{opacity:0;transform:translateY(0) scale(.5)}25%{opacity:.9}100%{opacity:0;transform:translateY(-46px) scale(1.15)}}
        ${MOTION_GUARD}
      `}</style>
      <defs>
        <linearGradient id="sc-ki-tooth-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dcfce7" />
        </linearGradient>
      </defs>
      {/* حبابها */}
      <g fill="none" stroke="#38bdf8" strokeWidth="2.5">
        <circle className="sc-ki-bub" cx="150" cy="66" r="7" />
        <circle className="sc-ki-bub2" cx="62" cy="60" r="5.5" />
        <circle className="sc-ki-bub3" cx="166" cy="94" r="9" />
      </g>
      {/* دندان شکارچی بامزه */}
      <g className="sc-ki-tooth">
        <path d="M72 52 q0 -30 38 -30 q38 0 38 30 q0 26 -14 40 q-5 34 -12 50 q-5 9 -12 9 t-12 -9 q-7 -16 -12 -50 q-14 -14 -14 -40Z" fill="url(#sc-ki-tooth-g)" stroke="#16a34a" strokeWidth="3" />
        {/* صورت خندان */}
        <circle cx="96" cy="52" r="5" fill="#166534" />
        <circle cx="124" cy="52" r="5" fill="#166534" />
        <circle cx="94.5" cy="50" r="1.6" fill="#ffffff" />
        <circle cx="122.5" cy="50" r="1.6" fill="#ffffff" />
        <path d="M96 68 q14 12 28 0" stroke="#166534" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="82" cy="64" r="6" fill="#fca5a5" opacity=".7" />
        <circle cx="138" cy="64" r="6" fill="#fca5a5" opacity=".7" />
      </g>
      {/* مسواک غولپیکر متحرک */}
      <g className="sc-ki-brush">
        <rect x="118" y="96" width="10" height="46" rx="5" fill="#22c55e" transform="rotate(24 123 118)" />
        <rect x="128" y="84" width="30" height="14" rx="6" fill="#4ade80" stroke="#16a34a" strokeWidth="2" transform="rotate(24 143 91)" />
        <g fill="#ffffff" transform="rotate(24 143 91)">
          {[0, 5, 10, 15, 20].map((dx) => (
            <rect key={dx} x={130 + dx} y="78" width="3.4" height="8" rx="1.6" />
          ))}
        </g>
      </g>
      {/* ستارههای شادی */}
      <g fill="#fde047">
        <path d="M40 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" />
        <path d="M186 130 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" />
      </g>
    </svg>
  );
}

export function GumAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن درمان بیماریهای لثه</title>
      <style>{`
        .sc-gu-gum{animation:sc-gu-heal 4.4s ease-in-out infinite}
        .sc-gu-m1{animation:sc-gu-massage 2.2s ease-in-out infinite}
        .sc-gu-m2{animation:sc-gu-massage 2.2s ease-in-out 1.1s infinite}
        .sc-gu-spark{animation:sc-gu-spark 4.4s ease-in-out infinite}
        @keyframes sc-gu-heal{0%,20%{fill:#fb7185}55%,80%{fill:#fda4af}100%{fill:#fb7185}}
        @keyframes sc-gu-massage{0%,100%{transform:scale(.7);opacity:.4}50%{transform:scale(1.25);opacity:.9}}
        @keyframes sc-gu-spark{0%,40%{opacity:0;transform:scale(.3)}60%,78%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.3)}}
        ${MOTION_GUARD}
      `}</style>
      {/* لثه در حال بهبود */}
      <path className="sc-gu-gum" style={{ fill: "#fb7185" }} d="M14 96 q96 -30 192 0 v34 q-96 -26 -192 0Z" />
      {/* دندانها روی لثه */}
      <g stroke="#0f766e" strokeWidth="2.5">
        <rect x="34" y="56" width="30" height="42" rx="11" fill="#ffffff" />
        <rect x="70" y="52" width="32" height="46" rx="12" fill="#f0fdfa" />
        <rect x="108" y="52" width="32" height="46" rx="12" fill="#ffffff" />
        <rect x="146" y="56" width="30" height="42" rx="11" fill="#f0fdfa" />
      </g>
      {/* حرکات ماساژ درمانی */}
      <g fill="none" stroke="#0d9488" strokeWidth="3">
        <circle className="sc-gu-m1" cx="56" cy="104" r="10" />
        <circle className="sc-gu-m2" cx="128" cy="108" r="10" />
      </g>
      <g className="sc-gu-spark" fill="#34d399">
        <path d="M96 30 l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5 -8 -8 -3.5 8 -3.5Z" />
        <path d="M176 40 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5Z" />
      </g>
    </svg>
  );
}

export function CheckupAnimation({ className }: CartoonProps) {
  return (
    <svg className={className} viewBox="0 0 220 160" role="img" aria-hidden="true">
      <title>انیمیشن معاینه و پاکسازی تخصصی</title>
      <style>{`
        .sc-ch-mirror{animation:sc-ch-move 3.6s ease-in-out infinite}
        .sc-ch-tar1{animation:sc-ch-clean1 3.6s ease-in-out infinite}
        .sc-ch-tar2{animation:sc-ch-clean2 3.6s ease-in-out infinite}
        .sc-ch-spark{animation:sc-ch-spark 3.6s ease-in-out infinite}
        @keyframes sc-ch-move{0%,100%{transform:translate(0,0) rotate(0)}30%{transform:translate(-26px,-14px) rotate(-12deg)}65%{transform:translate(26px,-10px) rotate(10deg)}}
        @keyframes sc-ch-clean1{0%,30%{opacity:1}55%,88%{opacity:0}100%{opacity:1}}
        @keyframes sc-ch-clean2{0%,45%{opacity:1}70%,95%{opacity:0}100%{opacity:1}}
        @keyframes sc-ch-spark{0%,50%{opacity:0;transform:scale(.3)}66%,82%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.3)}}
        ${MOTION_GUARD}
      `}</style>
      {/* ردیف دندان */}
      <path d="M16 92 q94 -24 188 0 v30 q-94 -20 -188 0Z" fill="#fda4af" />
      <g stroke="#0f766e" strokeWidth="2.5">
        <rect x="30" y="58" width="28" height="40" rx="10" fill="#ffffff" />
        <rect x="64" y="54" width="30" height="44" rx="11" fill="#f0fdfa" />
        <rect x="100" y="54" width="30" height="44" rx="11" fill="#ffffff" />
        <rect x="136" y="54" width="30" height="44" rx="11" fill="#f0fdfa" />
        <rect x="172" y="58" width="24" height="40" rx="9" fill="#ffffff" />
      </g>
      {/* جرمها که با پاکسازی محو میشوند */}
      <g fill="#a16207">
        <circle className="sc-ch-tar1" cx="79" cy="92" r="4.5" />
        <circle className="sc-ch-tar1" cx="88" cy="88" r="3" />
        <circle className="sc-ch-tar2" cx="115" cy="94" r="4" />
        <circle className="sc-ch-tar2" cx="148" cy="90" r="3.5" />
      </g>
      {/* آینه دندانپزشکی متحرک */}
      <g className="sc-ch-mirror">
        <line x1="164" y1="22" x2="140" y2="46" stroke="#0d9488" strokeWidth="5" strokeLinecap="round" />
        <circle cx="134" cy="52" r="12" fill="#cffafe" stroke="#0d9488" strokeWidth="3" />
        <path d="M128 48 q6 -5 12 -1" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
      <g className="sc-ch-spark" fill="#38bdf8">
        <path d="M52 30 l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5 -8 -8 -3.5 8 -3.5Z" />
        <path d="M196 60 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5Z" />
      </g>
    </svg>
  );
}

/** نگاشت خدمات به انیمیشن کارتونی متناظر */
export const SERVICE_CARTOONS = {
  implant: ImplantAnimation,
  veneer: VeneerAnimation,
  whitening: WhiteningAnimation,
  rootCanal: RootCanalAnimation,
  ortho: OrthoAnimation,
  kids: KidsAnimation,
  gum: GumAnimation,
  checkup: CheckupAnimation,
} as const;

export type ServiceCartoonKey = keyof typeof SERVICE_CARTOONS;
