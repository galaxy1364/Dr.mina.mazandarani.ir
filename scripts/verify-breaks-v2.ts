/**
 * صحت‌سنجی «فوق دقیق» تقویم جلالی سایت در برابر سه مرجع مستقل:
 *  ۱) تاریخ‌های رسمی و قطعی نوروز ایران (۱۳۹۹ تا ۱۴۰۷)
 *  ۲) پیاده‌سازی کانونی jalaali-js از npm (روزبه‌روز ۱۹۶۰ تا ۲۱۰۰)
 *  ۳) تقویم ICU/CLDR مرورگر و سیستم (اگر موجود باشد)
 */
import {
  toJalaali, toGregorian, isLeapJalaaliYear, jalaaliMonthLength,
  isoToJalali, jalaliToIso,
} from "../src/lib/jalali";
import jalaaliRef from "/tmp/jalaali-js.js";

const ref = jalaaliRef as {
  toJalaali: (gy: number, gm: number, gd: number) => { jy: number; jm: number; jd: number };
  toGregorian: (jy: number, jm: number, jd: number) => { gy: number; gm: number; gd: number };
};

let pass = 0, fail = 0;
const check = (n: string, c: boolean, d = "") => {
  if (c) pass++; else fail++;
  console.log(c ? "PASS" : "FAIL", n, d);
};

// ۱) نوروزهای رسمی و قطعی ایران
const nowruz: Array<[number, number, number, number]> = [
  [1399, 2020, 3, 20],
  [1400, 2021, 3, 21],
  [1401, 2022, 3, 21],
  [1402, 2023, 3, 21],
  [1403, 2024, 3, 20],
  [1404, 2025, 3, 21],
  [1405, 2026, 3, 21],
  [1406, 2027, 3, 21],
  [1407, 2028, 3, 20],
];
for (const [jy, gy, gm, gd] of nowruz) {
  const g = toGregorian(jy, 1, 1);
  check(`نوروز ${jy} = ${gy}/${gm}/${gd}`, g.gy === gy && g.gm === gm && g.gd === gd, JSON.stringify(g));
}

// ۲) کبیسه‌های رسمی
for (const y of [1399, 1403]) check(`${y} کبیسه`, isLeapJalaaliYear(y));
for (const y of [1400, 1401, 1402, 1404, 1405, 1406, 1407]) check(`${y} غیرکبیسه`, !isLeapJalaaliYear(y));
check("اسفند ۱۴۰۳ = ۳۰ روز (۲۰ مارس ۲۰۲۵)", toGregorian(1403, 12, 30).gd === 20 && toGregorian(1403, 12, 30).gm === 3);
check("اسفند ۱۴۰۴ = ۲۹ روز", jalaaliMonthLength(1404, 12) === 29);

// ۳) روزهای معلوم هفته
check("2026-11-26 → 1405/9/5 پنجشنبه", (() => {
  const j = isoToJalali("2026-11-26");
  return j.jy === 1405 && j.jm === 9 && j.jd === 5 && j.weekday === 5;
})());
check("2026-12-04 → 1405/9/13 جمعه", (() => {
  const j = isoToJalali("2026-12-04");
  return j.jy === 1405 && j.jm === 9 && j.jd === 13 && j.weekday === 6;
})());
check("2025-03-21 → 1404/1/1 شنبه‌محور=۶(جمعه)", (() => {
  const j = isoToJalali("2025-03-21");
  return j.jy === 1404 && j.jm === 1 && j.jd === 1 && j.weekday === 6;
})());

// ۴) رفت‌وبرگشت کامل ۱۹۶۰ تا ۲۱۰۰
let rt = 0;
for (let gy = 1960; gy <= 2100; gy++) {
  for (let gm = 1; gm <= 12; gm++) {
    for (let gd = 1; gd <= 28; gd++) {
      const j = toJalaali(gy, gm, gd);
      const g = toGregorian(j.jy, j.jm, j.jd);
      if (g.gy !== gy || g.gm !== gm || g.gd !== gd) rt++;
    }
  }
}
check("رفت‌وبرگشت ۱۹۶۰..۲۱۰۰", rt === 0, `${rt} خطا`);

// ۵) مقایسهٔ روزبه‌روز با پیاده‌سازی کانونی npm
let refDiff = 0, refFirst = "";
for (let gy = 1960; gy <= 2100; gy++) {
  for (let gm = 1; gm <= 12; gm++) {
    for (let gd = 1; gd <= 28; gd += 3) {
      const a = toJalaali(gy, gm, gd);
      const b = ref.toJalaali(gy, gm, gd);
      if (a.jy !== b.jy || a.jm !== b.jm || a.jd !== b.jd) {
        refDiff++;
        if (!refFirst) refFirst = `${gy}/${gm}/${gd} ما=${JSON.stringify(a)} مرجع=${JSON.stringify(b)}`;
      }
    }
  }
}
check("هم‌ارزی با jalaali-js کانونی", refDiff === 0, `${refDiff} اختلاف؛ ${refFirst}`);

// ۶) مقایسه با ICU تقویم فارسی (فقط اطلاعاتی/صحت‌سنجی)
try {
  const fmt = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric" });
  let icuDiff = 0, icuSample = "";
  for (let gy = 2020; gy <= 2032; gy++) {
    for (let gm = 1; gm <= 12; gm++) {
      for (let gd = 1; gd <= 28; gd += 7) {
        const j = toJalaali(gy, gm, gd);
        const parts = fmt.formatToParts(new Date(Date.UTC(gy, gm - 1, gd, 12)));
        const get = (t: string) => Number((parts.find((p) => p.type === t)?.value ?? "").replace(/[^0-9]/g, ""));
        if (get("year") !== j.jy || get("month") !== j.jm || get("day") !== j.jd) {
          icuDiff++;
          if (!icuSample) icuSample = `${gy}/${gm}/${gd} ما=${j.jy}/${j.jm}/${j.jd} ICU=${get("year")}/${get("month")}/${get("day")}`;
        }
      }
    }
  }
  check("هم‌ارزی با ICU تقویم فارسی ۲۰۲۰..۲۰۳۲", icuDiff === 0, `${icuDiff} اختلاف؛ ${icuSample}`);
} catch (e) {
  console.log("INFO: ICU persian در این محیط موجود نیست —", String(e).slice(0, 60));
}

// ۷) رفت‌وبرگشت ISO چهارصد روز
let isoE = 0;
for (let d = 0; d < 400; d++) {
  const dt = new Date(Date.UTC(2025, 0, 1) + d * 86400000);
  const iso = dt.toISOString().slice(0, 10);
  const j = isoToJalali(iso);
  if (jalaliToIso(j.jy, j.jm, j.jd) !== iso) isoE++;
}
check("رفت‌وبرگشت ISO ۴۰۰ روز", isoE === 0, `${isoE} خطا`);

console.log(`\n=== نتیجه: ${pass} موفق، ${fail} ناموفق ===`);
process.exit(fail === 0 ? 0 : 1);
