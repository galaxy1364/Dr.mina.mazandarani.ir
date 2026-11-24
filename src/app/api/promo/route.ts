import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sendSms, toEnDigits } from "@/lib/sms";

/**
 * ثبت‌نام شماره موبایل برای دریافت کد تخفیف نصب اپلیکیشن (PWA) — تا ۱۵٪
 * POST { phone, source?: "install" | "visit", installed?: boolean }
 */

/** کد تخفیف خوانا و یکتا: MINA-ABCD */
function makeCode(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `MINA-${s}`;
}

const promoSchema = z.object({
  phone: z.string().min(10).max(20),
  source: z.enum(["install", "visit"]).default("install"),
  installed: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = promoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "اطلاعات ارسالی کامل نیست." },
      { status: 400 }
    );
  }

  const phone = toEnDigits(parsed.data.phone).replace(/[\s-]/g, "");
  if (!/^09\d{9}$/.test(phone)) {
    return NextResponse.json(
      { ok: false, error: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد." },
      { status: 400 }
    );
  }

  try {
    const discount = parsed.data.installed || parsed.data.source === "install" ? 15 : 10;

    // ثبت‌نام تکراری → همان کد قبلی برگردد (رفتار دعوت‌نامه‌ای)
    const existing = await db.promoSignup.findUnique({ where: { phone } });
    if (existing) {
      return NextResponse.json({
        ok: true,
        already: true,
        code: existing.code,
        discount: existing.discount,
        message: "این شماره قبلاً ثبت شده است؛ کد تخفیف شما همان کد قبلی است.",
      });
    }

    let code = makeCode();
    // اطمینان از یکتا بودن کد
    for (let i = 0; i < 5; i++) {
      const clash = await db.promoSignup.findUnique({ where: { code } });
      if (!clash) break;
      code = makeCode();
    }

    await db.promoSignup.create({
      data: { phone, code, discount, source: parsed.data.source, installed: parsed.data.installed },
    });

    // ارسال پیامک کد تخفیف (در صورت تنظیم بودن KAVENEGAR_API_KEY در .env)
    const faCode = code.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
    void sendSms(
      phone,
      `دندانپزشکی دکتر مینا مازندرانی\nکد تخفیف ${discount}٪ شما: ${faCode}\nهمین امروز نوبت بگیرید!`
    ).catch(() => {});

    return NextResponse.json({
      ok: true,
      already: false,
      code,
      discount,
      message: "ثبت‌نام شما انجام شد و کد تخفیف صادر گردید.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "ثبت‌نام انجام نشد؛ دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}

/** بررسی وضعیت کد (برای پذیرش کلینیک) — GET /api/promo?code=MINA-XXXX */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ ok: false, error: "کد ارسال نشده است." }, { status: 400 });
  }
  const row = await db.promoSignup.findUnique({ where: { code: code.toUpperCase() } });
  if (!row) {
    return NextResponse.json({ ok: false, error: "کد تخفیف یافت نشد." }, { status: 404 });
  }
  return NextResponse.json({
    ok: true,
    code: row.code,
    discount: row.discount,
    phone: row.phone.replace(/^(\d{4})\d{4}(\d{3})$/, "$1****$2"),
    createdAt: row.createdAt,
  });
}
