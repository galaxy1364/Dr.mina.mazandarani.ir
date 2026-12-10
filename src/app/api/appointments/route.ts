import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SLOT_CAPACITY, slotsForDate, tehranNow } from "@/lib/clinic";
import { db } from "@/lib/db";
import { sendSms, toEnDigits } from "@/lib/sms";
import { rateLimit, tooMany } from "@/lib/rate-limit";

// Convert Persian/Arabic digits to Latin digits
function normalizeDigits(input: string): string {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  return input.replace(/[۰-۹٠-٩]/g, (d) => {
    const p = persian.indexOf(d);
    if (p > -1) return String(p);
    return String(arabic.indexOf(d));
  });
}

const appointmentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "نام و نام خانوادگی را کامل وارد کنید")
    .max(80, "نام بیش از حد طولانی است"),
  phone: z
    .string()
    .transform((v) => normalizeDigits(v).replace(/[\s-]/g, ""))
    .refine(
      (v) => /^09\d{9}$/.test(v) || /^0\d{10}$/.test(v),
      "شماره تماس معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)"
    ),
  service: z.string().trim().min(2, "نوع خدمت را انتخاب کنید").max(60),
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ را انتخاب کنید"),
  preferredTime: z
    .string()
    .transform((v) => normalizeDigits(v).replace(/\s/g, ""))
    .refine((v) => /^\d{2}:\d{2}$/.test(v), "ساعت را انتخاب کنید"),
  message: z
    .string()
    .trim()
    .max(500, "توضیحات حداکثر ۵۰۰ کاراکتر است")
    .optional()
    .or(z.literal("")),
});

function generateTrackingCode(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `DM-${digits}`;
}

export async function POST(req: NextRequest) {
  // WEB-SEC-001: ضد اسپم — حداکثر ۸ ثبت در ساعت برای هر IP (کاربر واقعی هرگز به این حد نمی‌رسد)
  const rl = rateLimit(req, "appointments-post", 8, 60 * 60_000);
  if (!rl.allowed) return tooMany(rl.retryAfterSec);

  try {
    const body = await req.json();
    const parsed = appointmentSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ?? "اطلاعات وارد شده معتبر نیست";
      return NextResponse.json(
        { ok: false, error: firstError },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const date = data.preferredDate;
    const time = data.preferredTime;

    // --- Real scheduling rules -------------------------------------------
    const tehran = tehranNow();
    if (date < tehran.date) {
      return NextResponse.json(
        { ok: false, error: "تاریخ انتخاب‌شده گذشته است؛ لطفاً تاریخ دیگری انتخاب کنید." },
        { status: 400 }
      );
    }
    if (date > new Date(Date.now() + 3.5 * 3600 * 1000 + 60 * 86400000)
        .toISOString().slice(0, 10)) {
      return NextResponse.json(
        { ok: false, error: "رزرو فقط تا ۶۰ روز آینده امکان‌پذیر است." },
        { status: 400 }
      );
    }

    // ساعات گذشتهٔ امروز هم قابل رزرو نیستند (هم‌راستا با API ظرفیت)
    const slotMinutes = (t: string) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };
    if (date === tehran.date && slotMinutes(time) <= tehran.minutes + 60) {
      return NextResponse.json(
        { ok: false, error: "این ساعت امروز گذشته است؛ لطفاً ساعت دیگری انتخاب کنید." },
        { status: 400 }
      );
    }

    const daySlots = slotsForDate(date);
    if (daySlots === null) {
      return NextResponse.json(
        { ok: false, error: "کلینیک در روز جمعه تعطیل است؛ لطفاً روز دیگری انتخاب کنید." },
        { status: 400 }
      );
    }
    if (!daySlots.includes(time)) {
      return NextResponse.json(
        { ok: false, error: "ساعت انتخاب‌شده در این روز پذیرش ندارد." },
        { status: 400 }
      );
    }

    // --- جلوگیری از ثبت تکراری برای همان شماره و روز
    const dup = await db.appointment.findFirst({
      where: {
        phone: data.phone,
        preferredDate: date,
        status: { not: "cancelled" },
      },
    });
    if (dup) {
      return NextResponse.json(
        { ok: false, error: "برای این شماره در این روز یک درخواست فعال وجود دارد؛ لطفاً با پذیرش تماس بگیرید یا روز دیگری انتخاب کنید." },
        { status: 409 }
      );
    }

    // --- Slot capacity check ---------------------------------------------
    const used = await db.appointment.count({
      where: {
        preferredDate: date,
        preferredTime: time,
        status: { not: "cancelled" },
      },
    });
    if (used >= SLOT_CAPACITY) {
      return NextResponse.json(
        {
          ok: false,
          error: "ظرفیت این ساعت تکمیل شده است؛ لطفاً ساعت دیگری انتخاب کنید.",
        },
        { status: 409 }
      );
    }

    const appointment = await db.appointment.create({
      data: {
        trackingCode: generateTrackingCode(),
        fullName: data.fullName,
        phone: data.phone,
        service: data.service,
        preferredDate: date,
        preferredTime: time,
        message: data.message || null,
        status: "pending",
      },
    });

    // پیامک تأیید ثبت درخواست (در صورت تنظیم بودن KAVENEGAR_API_KEY)
    const smsText =
      "دندانپزشکی دکتر مینا مازندرانی\n" +
      "درخواست نوبت شما با کد پیگیری " + appointment.trackingCode + " ثبت شد؛ پس از تأیید منشی پیام ‌می‌گیرید.";
    void sendSms(toEnDigits(data.phone), smsText).catch(() => {});

    return NextResponse.json({
      ok: true,
      trackingCode: appointment.trackingCode,
      message: "درخواست نوبت شما با موفقیت ثبت شد",
    });
  } catch (error) {
    console.error("Appointment creation error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "خطایی در ثبت درخواست رخ داد. لطفاً دوباره تلاش کنید.",
      },
      { status: 500 }
    );
  }
}
