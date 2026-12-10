import { NextResponse } from "next/server";
import { sendToSubscription } from "@/lib/push";
import { db } from "@/lib/db";
import { tehranNow } from "@/lib/clinic";
import { faNum } from "@/lib/jalali";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/**
 * یادآوری خودکار نوبت — GET /api/push/reminders
 *
 * کرون روزانه (ساعت ۹:۳۰ تهران) این مسیر را صدا می‌زند:
 *  1. نوبت‌های «فردا»ی تهران با وضعیت pending/confirmed را می‌خواند
 *  2. برای هر نوبت، مشترکین پوشی که با همان شماره موبایل ثبت‌نام کرده‌اند پیدا می‌کند
 *  3. اعلان «یادآوری نوبت فردا» با خدمت، ساعت و کد پیگیری می‌فرستد
 *  4. با فایل وضعیت (db/reminder-state.json) در هر روز فقط یک‌بار اجرا می‌شود — ایدمپوتنت
 *
 * امنیت: در صورت تنظیم REMINDER_TOKEN در env، فراخوانی باید
 * هدر x-reminder-token یا ?token=<رمز> بیاورد (fail-closed وقتی env ست شده باشد).
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const TEHRAN_OFFSET_MS = 3.5 * 60 * 60 * 1000;

/** ISO گریگوریِ فردا به وقت تهران — دقیق با همان منطق tehranNow */
function tomorrowTehranIso(): string {
  const tehranShifted = new Date(Date.now() + TEHRAN_OFFSET_MS);
  const tomorrow = new Date(tehranShifted.getTime() + DAY_MS);
  return tomorrow.toISOString().slice(0, 10);
}

/** نرمال‌سازی شماره موبایل به «09xxxxxxxxx» — پذیرش ارقام فارسی و جداکننده‌ها */
function normalizePhone(raw: string): string {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  return raw
    .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
    .replace(/[\s\-()]/g, "")
    .replace(/^\+98/, "0")
    .replace(/^98(?=9\d{9}$)/, "0");
}

const FA_WEEKDAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
/** نام فارسی روز هفتهٔ ISO گریگوری — شنبه‌محور */
function weekdayFa(iso: string): string {
  const [gy, gm, gd] = iso.split("-").map(Number);
  const days = Math.floor(Date.UTC(gy, gm - 1, gd) / DAY_MS);
  const dow = (days + 5) % 7; // ۱۹۷۰-۰۱-۰۱ پنجشنبه؛ ۵=شنبه‌محور
  return FA_WEEKDAYS[dow % 7];
}

export async function GET(req: Request) {
  // WEB-SEC-001: مسیر ارسال اعلان — حداکثر ۵ فراخوانی در ساعت برای هر IP (کرون روزانه به‌وفور کافی است)
  const rl = rateLimit(req, "push-reminders", 5, 60 * 60_000);
  if (!rl.allowed) return tooMany(rl.retryAfterSec);
  // گارد توکن — فقط وقتی REMINDER_TOKEN در env ست شده باشد اجباری می‌شود
  const token = process.env.REMINDER_TOKEN;
  if (token) {
    const urlToken = new URL(req.url).searchParams.get("token");
    if (req.headers.get("x-reminder-token") !== token && urlToken !== token) {
      return NextResponse.json({ ok: false, error: "توکن نامعتبر است." }, { status: 401 });
    }
  }

  const todayIso = tehranNow().date;
  const tomorrowIso = tomorrowTehranIso();

  try {
    const fs = await import("fs");
    const path = await import("path");
    const statePath = path.join(process.cwd(), "db", "reminder-state.json");
    fs.mkdirSync(path.dirname(statePath), { recursive: true });

    // ایدمپوتنس: در هر روزِ تهران فقط یک اجرای مؤثر
    let state: { lastRun?: string } = {};
    try {
      state = JSON.parse(fs.readFileSync(statePath, "utf8"));
    } catch {
      /* اولین اجرا */
    }
    if (state.lastRun === todayIso) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: `امروز قبلاً اجرا شده است (فردای آن اجرا: ${tomorrowIso})`,
        tomorrow: tomorrowIso,
      });
    }

    // نوبت‌های فردا
    const appointments = await db.appointment.findMany({
      where: {
        preferredDate: tomorrowIso,
        status: { in: ["pending", "confirmed"] },
      },
    });

    if (appointments.length === 0) {
      fs.writeFileSync(
        statePath,
        JSON.stringify({ lastRun: todayIso, sent: 0, tomorrow: tomorrowIso })
      );
      return NextResponse.json({
        ok: true,
        tomorrow: tomorrowIso,
        appointments: 0,
        sent: 0,
        note: "نوبتی برای فردا ثبت نشده بود.",
      });
    }

    // اعلان برای هر نوبت: فقط مشترکینی که با همان شماره موبایل پوش وصل کرده‌اند
    let sent = 0;
    let failed = 0;
    let noChannel = 0;
    const weekday = weekdayFa(tomorrowIso);

    for (const appt of appointments) {
      const phone = normalizePhone(appt.phone);
      const subs = phone
        ? await db.pushSubscriber.findMany({ where: { phone } })
        : [];
      if (subs.length === 0) {
        noChannel += 1;
        continue;
      }
      const payload = {
        title: "یادآوری نوبت فردا",
        body: `${appt.fullName} عزیز؛ نوبت ${appt.service} شما فردا (${weekday}) ساعت ${faNum(
          appt.preferredTime
        )} است. کد پیگیری: ${faNum(appt.trackingCode)}. پیگیری نوبت و مسیر رسیدن در سایت.`,
        url: "/#booking",
        tag: `appointment-reminder-${appt.id}`,
      };
      const results = await Promise.allSettled(
        subs.map((s) =>
          sendToSubscription(
            { endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth },
            payload
          )
        )
      );
      const anyOk = results.some((r) => r.status === "fulfilled" && r.value.ok);
      if (anyOk) sent += 1;
      else failed += 1;
    }

    fs.writeFileSync(
      statePath,
      JSON.stringify({ lastRun: todayIso, sent, total: appointments.length })
    );

    return NextResponse.json({
      ok: true,
      tomorrow: tomorrowIso,
      weekday,
      appointments: appointments.length,
      sent,
      failed,
      noChannel,
    });
  } catch (err) {
    console.error("reminders error:", err);
    return NextResponse.json(
      { ok: false, error: "خطای داخلی یادآوری نوبت." },
      { status: 500 }
    );
  }
}
