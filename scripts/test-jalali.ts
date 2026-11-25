/**
 * تست صحت تقویم جلالی فوق دقیق — صحت‌سنجی ریاضی و تقویمی
 */
import {
  toJalaali, toGregorian, isLeapJalaaliYear, jalaaliMonthLength,
  isoToJalali, jalaliToIso, todayJalali, tehranParts, formatJalaliFull,
  WEEKDAY_LONG, faNum,
} from "../src/lib/jalali";
import { slotsForDate, tehranNow, toFaDigits } from "../src/lib/clinic";

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = "") {
  if (cond) { pass++; console.log("PASS", name); }
  else { fail++; console.log("FAIL", name, detail); }
}

// 1) تاریخ معلوم: 2026-11-26 = ۵ آذر ۱۴۰۵، پنجشنبه
const j = toJalaali(2026, 11, 26);
check("2026-11-26 → 1405/9/5", j.jy === 1405 && j.jm === 9 && j.jd === 5, JSON.stringify(j));

// 2) روز هفته isoToJalali برای 2026-11-26 باید پنجشنبه (ایندکس ۵) باشد
const wd = isoToJalali("2026-11-26");
check("weekday 2026-11-26 = پنجشنبه", wd.weekday === 5, `got ${wd.weekday} (${WEEKDAY_LONG[wd.weekday]})`);

// 3) شنبه معلوم: 2026-11-28 (شنبه) → ایندکس ۰
const wd2 = isoToJalali("2026-11-28");
check("weekday 2026-11-28 = شنبه", wd2.weekday === 0, `got ${wd2.weekday}`);

// 4) سال کبیسه: 1403 کبیسه است (اسفند ۳۰ روز)، 1404 غیرکبیسه، 1408 کبیسه
check("1403 leap", isLeapJalaaliYear(1403) === true);
check("1404 not leap", isLeapJalaaliYear(1404) === false);
check("1408 leap", isLeapJalaaliYear(1408) === true);
check("1403 esfand=30", jalaaliMonthLength(1403, 12) === 30);
check("1404 esfand=29", jalaaliMonthLength(1404, 12) === 29);

// 5) رفت‌وبرگشت کامل روی بازهٔ ۵۰ ساله: هر روز باید دوباره همان شود
let rtErrors = 0;
for (let gy = 2000; gy <= 2050; gy++) {
  for (let gm = 1; gm <= 12; gm += 3) {
    for (let gd = 1; gd <= 28; gd += 9) {
      const j2 = toJalaali(gy, gm, gd);
      const g2 = toGregorian(j2.jy, j2.jm, j2.jd);
      if (g2.gy !== gy || g2.gm !== gm || g2.gd !== gd) rtErrors++;
    }
  }
}
check("round-trip 2000..2050", rtErrors === 0, `${rtErrors} errors`);

// 6) طول همهٔ ماه‌های ۱۴۰۵: ۶ ماه اول ۳۱، ۵ ماه بعد ۳۰، اسفند ۲۹
const lens1405 = Array.from({ length: 12 }, (_, i) => jalaaliMonthLength(1405, i + 1));
check("month lengths 1405", JSON.stringify(lens1405) === JSON.stringify([31,31,31,31,31,31,30,30,30,30,30,29]), JSON.stringify(lens1405));

// 7) تبدیل ISO→جلالی→ISO رفت‌وبرگشت
let isoErrors = 0;
for (let d = 0; d < 400; d++) {
  const dt = new Date(Date.UTC(2025, 0, 1) + d * 86400000);
  const iso = dt.toISOString().slice(0, 10);
  const j3 = isoToJalali(iso);
  if (jalaliToIso(j3.jy, j3.jm, j3.jd) !== iso) isoErrors++;
}
check("ISO round-trip 400 days", isoErrors === 0, `${isoErrors} errors`);

// 8) ساعت تهران: UTC+3:30 ثابت
const p = tehranParts(new Date("2026-11-26T10:00:00Z"));
check("tehran hour 10:00Z → 13:30", p.hh === 13 && p.mm === 30, `got ${p.hh}:${p.mm}`);

// 9) todayJalali با Date جاری — فقط باید بدون خطا اجرا شود و ساختار درست داشته باشد
const t = todayJalali(new Date());
check("todayJalali structure", t.jy >= 1404 && t.jm >= 1 && t.jm <= 12 && t.jd >= 1 && t.jd <= 31, JSON.stringify(t));

// 10) فرمت فارسی
check("formatJalaliFull", formatJalaliFull({ jy: 1405, jm: 9, jd: 5, weekday: 5 }) === `پنجشنبه ${faNum(5)} آذر ${faNum(1405)}`, formatJalaliFull({ jy: 1405, jm: 9, jd: 5, weekday: 5 }));

// 11) اسلات‌های نوبت: پنجشنبه صبح‌ها، جمعه تعطیل
const thu = slotsForDate("2026-11-26"); // پنجشنبه
check("Thursday slots morning-only", thu !== null && thu[0] === "09:00" && thu[thu.length - 1] === "13:00" && thu.length === 9, JSON.stringify(thu));
const fri = slotsForDate("2026-11-27"); // جمعه
check("Friday closed", fri === null);
const sat = slotsForDate("2026-11-28"); // شنبه
check("Saturday slots 15 items", sat !== null && sat.length === 15 && sat[sat.length - 1] === "19:00", JSON.stringify(sat));

// 12) tehranNow ساختار
const tn = tehranNow();
check("tehranNow structure", /^\d{4}-\d{2}-\d{2}$/.test(tn.date) && tn.minutes >= 0 && tn.minutes < 1440, JSON.stringify(tn));

// 13) toFaDigits
check("toFaDigits", toFaDigits("1405") === "۱۴۰۵" && toFaDigits("09:30") === "۰۹:۳۰");

console.log(`\n=== نتیجه: ${pass} موفق، ${fail} ناموفق ===`);
process.exit(fail === 0 ? 0 : 1);
