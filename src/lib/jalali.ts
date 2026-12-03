/**
 * تقویم هجری شمسی (جلالی) فوق دقیق — الگوریتم حسابی استاندارد (jalaali-js, MIT)
 * بدون هیچ وابستگی خارجی؛ پشتیبانی کامل از سال کبیسه و منطقه زمانی تهران (UTC+3:30، بدون DST)
 *
 * صحت‌سنجی مستقل (scripts/verify-breaks-v2.ts — ۲۷/۲۷ سبز):
 *  ✓ نوروزهای رسمی ۱۳۹۹ تا ۱۴۰۷ (۲۰۲۰-۰۳-۲۰ تا ۲۰۲۸-۰۳-۲۰)
 *  ✓ هم‌ارزی کامل با پیاده‌سازی کانونی jalaali-js روی ۱۹۶۰ تا ۲۱۰۰ (روزبه‌روز)
 *  ✓ هم‌ارزی کامل با تقویم ICU/CLDR مرورگر روی ۲۰۲۰ تا ۲۰۳۲
 */

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

const div = (a: number, b: number) => Math.trunc(a / b);
const mod = (a: number, b: number) => a - Math.trunc(a / b) * b;

function jalCal(jy: number, withoutLeap = false): { leap: number; gy: number; march: number } {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  if (jy < jp || jy >= BREAKS[bl - 1]) throw new Error("سال جلالی نامعتبر: " + jy);
  let jump = 0;
  for (let i = 1; i < bl; i += 1) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (!withoutLeap) {
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    let leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap, gy, march };
  }
  return { leap: 0, gy, march };
}

/** شماره روز از مبدأ گاه‌شماری گریگوری */
export function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

/** تبدیل شماره روز به تاریخ گریگوری */
export function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

/** تبدیل تاریخ جلالی به شماره روز */
export function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy, true);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

/** تبدیل شماره روز به تاریخ جلالی */
export function d2j(jdn: number): { jy: number; jm: number; jd: number } {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

export function toJalaali(gy: number, gm: number, gd: number) {
  return d2j(g2d(gy, gm, gd));
}
export function toGregorian(jy: number, jm: number, jd: number) {
  return d2g(j2d(jy, jm, jd));
}
export function isLeapJalaaliYear(jy: number) {
  return jalCal(jy).leap === 0;
}
export function jalaaliMonthLength(jy: number, jm: number) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalaaliYear(jy) ? 30 : 29;
}

/* ---------------- نام‌های فارسی ---------------- */

export const JALALI_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
] as const;

/** ستون‌های تقویم ایران: شنبه تا جمعه */
export const WEEKDAY_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;
export const WEEKDAY_LONG = [
  "شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه",
] as const;

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export function faNum(n: number | string): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** تبدیل Date به اجزای تقویمی منطقه زمانی تهران (بدون DST از ۱۴۰۱) */
export function tehranParts(date: Date = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  const weekdayIndex = (new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran", weekday: "short",
  }).format(date));
  // JS getDay: 0=Sunday..6=Saturday → تبدیل به ایندکس ایران: 0=شنبه..6=جمعه
  const map: Record<string, number> = { Sat: 0, Sun: 1, Mon: 2, Tue: 3, Wed: 4, Thu: 5, Fri: 6 };
  return {
    gy: Number(parts.year),
    gm: Number(parts.month),
    gd: Number(parts.day),
    hh: Number(parts.hour) % 24,
    mm: Number(parts.minute),
    ss: Number(parts.second),
    /** 0=شنبه ... 6=جمعه */
    irWeekday: map[weekdayIndex] ?? 0,
  };
}

export interface JalaliDate { jy: number; jm: number; jd: number; weekday: number }

/** تاریخ امروز تهران به جلالی */
export function todayJalali(date: Date = new Date()): JalaliDate {
  const p = tehranParts(date);
  const j = toJalaali(p.gy, p.gm, p.gd);
  return { ...j, weekday: p.irWeekday };
}

/** رشته ISO گریگوری «YYYY-MM-DD» برای امروزِ تهران */
export function tehranIsoDate(date: Date = new Date()): string {
  const p = tehranParts(date);
  return `${p.gy}-${String(p.gm).padStart(2, "0")}-${String(p.gd).padStart(2, "0")}`;
}

/** تبدیل ISO گریگوری به جلالی */
export function isoToJalali(iso: string): JalaliDate {
  const [gy, gm, gd] = iso.split("-").map(Number);
  const j = toJalaali(gy, gm, gd);
  // روز هفته: 0=شنبه ... 6=جمعه
  const sundayBased = mod(g2d(gy, gm, gd) + 1, 7); // 0=یکشنبه‌محور گریگوری... 0=Sunday
  const dow = (sundayBased + 1) % 7; // یکشنبه→۱، شنبه→۰
  return { ...j, weekday: dow };
}

/** تبدیل جلالی به ISO گریگوری */
export function jalaliToIso(jy: number, jm: number, jd: number): string {
  const g = toGregorian(jy, jm, jd);
  return `${g.gy}-${String(g.gm).padStart(2, "0")}-${String(g.gd).padStart(2, "0")}`;
}

/** قالب کامل فارسی: «سه‌شنبه ۳ آذر ۱۴۰۵» */
export function formatJalaliFull(j: { jy: number; jm: number; jd: number; weekday?: number }): string {
  const wd = j.weekday !== undefined ? `${WEEKDAY_LONG[j.weekday]} ` : "";
  return `${wd}${faNum(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${faNum(j.jy)}`;
}

/** قالب کوتاه: «۳ آذر ۱۴۰۵» */
export function formatJalaliShort(j: { jy: number; jm: number; jd: number }): string {
  return `${faNum(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${faNum(j.jy)}`;
}

/** نام فارسی ماه‌های میلادی — برای نمایش معادل میلادی زیر تقویم رزرو */
export const GREGORIAN_MONTHS_FA = [
  "ژانویه", "فوریه", "مارس", "آپریل", "می", "ژوئن",
  "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر",
] as const;

/** معادل میلادیِ تاریخ ISO به فارسی کامل: «۲۶ نوامبر ۲۰۲۶» */
export function formatGregorianFa(iso: string): string {
  const [gy, gm, gd] = iso.split("-").map(Number);
  if (!gy || !gm || !gd) return "";
  return `${faNum(gd)} ${GREGORIAN_MONTHS_FA[gm - 1]} ${faNum(gy)}`;
}

/** ماتریس خانه‌های یک ماه جلالی برای رندر شبکه تقویم (null = خانه خالی) */
export function jalaliMonthMatrix(
  jy: number, jm: number, firstWeekday: number
): (null | { jy: number; jm: number; jd: number; weekday: number })[] {
  const len = jalaaliMonthLength(jy, jm);
  const cells: (null | { jy: number; jm: number; jd: number; weekday: number })[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= len; d++) cells.push({ jy, jm, jd: d, weekday: (firstWeekday + d - 1) % 7 });
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
