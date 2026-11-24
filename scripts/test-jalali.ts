import {
  toJalaali, toGregorian, jalaaliMonthLength, isLeapJalaaliYear,
  isoToJalali, jalaliToIso, tehranParts, todayJalali, formatJalaliFull, jalaliMonthMatrix,
} from "../src/lib/jalali";

let fails = 0;
function eq(label: string, a: unknown, b: unknown) {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (!ok) { fails++; console.log("FAIL", label, "got", a, "want", b); }
  else console.log("ok  ", label, "=", JSON.stringify(a));
}

// نمونه‌های مرجع شناخته‌شده
eq("1404-01-01 → 2025-03-21", toGregorian(1404, 1, 1), { gy: 2025, gm: 3, gd: 21 });
eq("2025-03-21 → 1404-01-01", toJalaali(2025, 3, 21), { jy: 1404, jm: 1, jd: 1 });
eq("1403 کبیسه؟", isLeapJalaaliYear(1403), true); // 1403 کبیسه است (اسفند ۳۰ روزه)
eq("طول اسفند ۱۴۰۳", jalaaliMonthLength(1403, 12), 30);
eq("طول اسفند ۱۴۰۴", jalaaliMonthLength(1404, 12), 29);
eq("1405-09-03 → 2026-11-24", toGregorian(1405, 9, 3), { gy: 2026, gm: 11, gd: 24 });
eq("2026-11-24 → 1405-09-03", toJalaali(2026, 11, 24), { jy: 1405, jm: 9, jd: 3 });

// رفت‌وبرگشت ۳۰ سال
let roundtrip = true;
for (let gy = 2000; gy < 2040; gy++) {
  for (let gm = 1; gm <= 12; gm += 3) {
    const j = toJalaali(gy, gm, 15);
    const g = toGregorian(j.jy, j.jm, j.jd);
    if (g.gy !== gy || g.gm !== gm || g.gd !== 15) { roundtrip = false; console.log("rt fail", gy, gm, j, g); }
  }
}
eq("رفت‌وبرگشت ۴۰ سال", roundtrip, true);

// iso helpers
eq("isoToJalali 2026-11-24", isoToJalali("2026-11-24"), { jy: 1405, jm: 9, jd: 3, weekday: 3 }); // سه‌شنبه
eq("jalaliToIso 1405-09-03", jalaliToIso(1405, 9, 3), "2026-11-24");

// تهران حالا
const t = tehranParts(new Date());
console.log("tehranParts:", t, "→", formatJalaliFull(todayJalali(new Date())));

// ماتریس ماه
const m = jalaliMonthMatrix(1405, 9, isoToJalali("2026-11-01").weekday);
console.log("ماتریس آذر ۱۴۰۵ — خانه اول:", m.findIndex((c) => c !== null), "تعداد خانه:", m.length);

console.log(fails === 0 ? "\nALL PASS ✓" : `\n${fails} FAILURES ✗`);
process.exit(fails === 0 ? 0 : 1);
