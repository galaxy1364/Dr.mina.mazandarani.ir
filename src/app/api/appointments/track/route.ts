import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/** Convert Persian/Arabic digits to Latin digits */
function normalizeDigits(input: string): string {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  return input.replace(/[۰-۹٠-٩]/g, (d) => {
    const p = persian.indexOf(d);
    if (p > -1) return String(p);
    return String(arabic.indexOf(d));
  });
}

/**
 * GET /api/appointments/track?code=DM-123456
 * Public booking-status lookup by tracking code.
 * Accepts Persian digits, spaces and dashes ("dm ۱۲۳۴۵۶" works too).
 * Phone number is masked for privacy.
 */
export async function GET(req: NextRequest) {
  // WEB-SEC-001: ضد حدس کد پیگیری — حداکثر ۲۰ جست‌وجو در ۱۰ دقیقه برای هر IP
  const rl = rateLimit(req, "track-lookup", 20, 10 * 60_000);
  if (!rl.allowed) return tooMany(rl.retryAfterSec);

  try {
    const raw = req.nextUrl.searchParams.get("code")?.trim() ?? "";
    const digits = normalizeDigits(raw).replace(/\D/g, "");

    if (!/^\d{6}$/.test(digits)) {
      return NextResponse.json(
        {
          ok: false,
          error: "کد پیگیری نامعتبر است؛ کد ۶ رقمی مانند DM-123456 را وارد کنید.",
        },
        { status: 400 }
      );
    }

    const appointment = await db.appointment.findUnique({
      where: { trackingCode: `DM-${digits}` },
    });

    if (!appointment) {
      return NextResponse.json({ ok: true, found: false });
    }

    return NextResponse.json({
      ok: true,
      found: true,
      appointment: {
        trackingCode: appointment.trackingCode,
        fullName: appointment.fullName,
        maskedPhone: `${appointment.phone.slice(0, 4)}***${appointment.phone.slice(-3)}`,
        service: appointment.service,
        preferredDate: appointment.preferredDate,
        preferredTime: appointment.preferredTime,
        status: appointment.status,
        createdAt: appointment.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Tracking error:", error);
    return NextResponse.json(
      { ok: false, error: "خطا در جستجوی نوبت" },
      { status: 500 }
    );
  }
}
