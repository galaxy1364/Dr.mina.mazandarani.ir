import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { appendEvent, findPromoByCode, maskPhone, normalizeCode, promoStatus, promoTimeline } from "@/lib/promo";

/**
 * ثبت استفادهٔ واقعی کد تخفیف در پذیرش کلینیک (پیگیری پایانی)
 * محافظت‌شده با کلید مدیریت — هدر x-admin-key
 * POST { code, note? }
 */

// امنیتی: کلید مدیریت فقط از env — بدون مقدار پیش‌فرض (fail-closed)
const ADMIN_KEY = process.env.ADMIN_PASSWORD;

function authorized(req: NextRequest): boolean {
  return !!ADMIN_KEY && req.headers.get("x-admin-key") === ADMIN_KEY;
}

const redeemSchema = z.object({
  code: z.string().min(4).max(24),
  note: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json(
      { ok: false, error: "کلید مدیریت نامعتبر است." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = redeemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "داده ارسالی نامعتبر است." }, { status: 400 });
  }

  const code = normalizeCode(parsed.data.code);
  if (!code) {
    return NextResponse.json({ ok: false, error: "کد تخفیف نامعتبر است." }, { status: 400 });
  }

  try {
    const row = await findPromoByCode(code);
    if (!row) {
      return NextResponse.json({ ok: false, error: "کد تخفیف یافت نشد." }, { status: 404 });
    }
    if (row.redeemedAt) {
      return NextResponse.json(
        {
          ok: false,
          error: `این کد قبلاً در پذیرش استفاده شده است (تاریخ: ${row.redeemedAt.toISOString().slice(0, 10)}).`,
          status: promoStatus(row),
          timeline: promoTimeline(row),
        },
        { status: 409 }
      );
    }
    const updated = await db.promoSignup.update({
      where: { code },
      data: {
        redeemedAt: new Date(),
        redeemedNote: parsed.data.note ?? null,
        events: appendEvent(row.events, "redeem", parsed.data.note ? { note: parsed.data.note } : undefined),
      },
    });
    return NextResponse.json({
      ok: true,
      code: updated.code,
      discount: updated.discount,
      phone: maskPhone(updated.phone),
      status: promoStatus(updated),
      timeline: promoTimeline(updated),
      message: "استفاده از کد ثبت شد.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "ثبت استفاده انجام نشد؛ دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
