import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sendSms, toEnDigits } from "@/lib/sms";
import { appendEvent, findPromoByCode, maskPhone, normalizeCode, promoStatus, promoTimeline } from "@/lib/promo";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/**
 * ثبت‌نام شماره موبایل برای دریافت کد تخفیف نصب اپلیکیشن (PWA) — تا ۱۵٪
 * POST { phone, source?: "install" | "visit", installed?: boolean }
 * GET  ?code=MINA-XXXX → وضعیت کامل + تایم‌لاین پیگیری (شماره ماسک‌شده)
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
  // WEB-SEC-001: ضد اسپم صدور کد — حداکثر ۱۰ در ساعت برای هر IP
  const rl = rateLimit(req, "promo-issue", 10, 60 * 60_000);
  if (!rl.allowed) return tooMany(rl.retryAfterSec);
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
        status: promoStatus(existing),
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

    const row = await db.promoSignup.create({
      data: {
        phone,
        code,
        discount,
        source: parsed.data.source,
        installed: parsed.data.installed,
        events: appendEvent(null, "issued", { source: parsed.data.source }),
      },
    });

    // ارسال پیامک کد تخفیف (در صورت تنظیم بودن KAVENEGAR_API_KEY در .env)
    const faCode = code.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
    void sendSms(
      phone,
      `دندانپزشکی دکتر مینا مازندرانی\nکد تخفیف ${discount}٪ شما: ${faCode}\nاین کد در پذیرش کلینیک قابل راستی‌آزمایی است؛ هم‌اکنون اعلان‌ها را نیز روشن کنید!`
    )
      .then(() =>
        db.promoSignup
          .update({
            where: { code },
            data: { events: appendEvent(row.events, "sms") },
          })
          .catch(() => {})
      )
      .catch(() => {});

    return NextResponse.json({
      ok: true,
      already: false,
      code,
      discount,
      status: promoStatus(row),
      message: "ثبت‌نام شما انجام شد و کد تخفیف صادر گردید.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "ثبت‌نام انجام نشد؛ دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}

/** پیگیری کامل کد — GET /api/promo?code=MINA-XXXX */
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("code");
  if (!raw) {
    return NextResponse.json({ ok: false, error: "کد ارسال نشده است." }, { status: 400 });
  }
  const code = normalizeCode(raw);
  if (!code) {
    return NextResponse.json(
      { ok: false, error: "قالب کد نامعتبر است؛ کد باید شبیه MINA-ABCD باشد." },
      { status: 400 }
    );
  }
  try {
    const row = await findPromoByCode(code);
    if (!row) {
      return NextResponse.json({ ok: false, error: "کد تخفیف یافت نشد." }, { status: 404 });
    }
    return NextResponse.json({
      ok: true,
      code: row.code,
      discount: row.discount,
      phone: maskPhone(row.phone),
      issuedAt: row.createdAt,
      status: promoStatus(row),
      timeline: promoTimeline(row),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "خطا در بررسی کد؛ دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
