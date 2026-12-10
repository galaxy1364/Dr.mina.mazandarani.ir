import { NextRequest, NextResponse } from "next/server";
import {
  SLOT_CAPACITY,
  slotsForDate,
  tehranNow,
} from "@/lib/clinic";
import { db } from "@/lib/db";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/**
 * GET /api/availability?date=YYYY-MM-DD
 * Returns live bookable slots with remaining capacity for the given date.
 * - Fridays are closed
 * - Thursdays run morning-only slots
 * - Slots already in the past (for today, Tehran time) are excluded
 */
export async function GET(req: NextRequest) {
  // WEB-SEC-001: محافظت ملایم — حداکثر ۶۰ درخواست تقویم در ۵ دقیقه برای هر IP
  const rl = rateLimit(req, "availability-get", 60, 5 * 60_000);
  if (!rl.allowed) return tooMany(rl.retryAfterSec);
  try {
    const date = req.nextUrl.searchParams.get("date")?.trim() ?? "";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { ok: false, error: "تاریخ نامعتبر است" },
        { status: 400 }
      );
    }

    const slots = slotsForDate(date);
    if (slots === null) {
      return NextResponse.json({
        ok: true,
        date,
        closed: true,
        reason: "کلینیک در روز جمعه تعطیل است؛ فقط اورژانس تلفنی فعال است.",
        slots: [],
      });
    }

    const tehran = tehranNow();
    if (date < tehran.date) {
      return NextResponse.json({
        ok: true,
        date,
        closed: true,
        reason: "تاریخ انتخاب‌شده گذشته است.",
        slots: [],
      });
    }

    // Count existing bookings per slot
    const counts = await db.appointment.groupBy({
      by: ["preferredTime"],
      where: {
        preferredDate: date,
        status: { not: "cancelled" },
      },
      _count: { _all: true },
    });
    const countMap = new Map(counts.map((c) => [c.preferredTime, c._count._all]));

    const slotMinutes = (t: string) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };

    const result = slots
      .filter((t) => !(date === tehran.date && slotMinutes(t) <= tehran.minutes + 60))
      .map((time) => {
        const used = countMap.get(time) ?? 0;
        return {
          time,
          remaining: Math.max(0, SLOT_CAPACITY - used),
          full: used >= SLOT_CAPACITY,
        };
      });

    return NextResponse.json({
      ok: true,
      date,
      closed: false,
      slots: result,
    });
  } catch (error) {
    console.error("Availability error:", error);
    return NextResponse.json(
      { ok: false, error: "خطا در دریافت ظرفیت نوبت‌ها" },
      { status: 500 }
    );
  }
}
