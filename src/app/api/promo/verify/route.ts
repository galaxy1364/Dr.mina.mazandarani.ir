import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { appendEvent, findPromoByCode, normalizeCode, promoStatus } from "@/lib/promo";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/**
 * راستی‌آزمایی واقعی کد تخفیف — ثابت می‌کند که کاربر واقعاً:
 *   kind = "install" → اپلیکیشن (PWA) روی دستگاه خود نصب کرده است
 *                      (فقط از حالت standalone پذیرفته می‌شود)
 *   kind = "push"    → اعلان‌ها را فعال کرده است
 *                      (endpoint اشتراک باید در جدول PushSubscriber ثبت باشد)
 * POST { code, kind, endpoint?, standalone?, ua? }
 */

const verifySchema = z.object({
  code: z.string().min(4).max(24),
  kind: z.enum(["install", "push"]),
  endpoint: z.string().url().max(500).optional(),
  standalone: z.boolean().optional(),
  ua: z.string().max(220).optional(),
});

export async function POST(req: NextRequest) {
  // WEB-SEC-001: ضد حدس کد تخفیف — حداکثر ۲۰ بررسی در ۱۰ دقیقه برای هر IP
  const rl = rateLimit(req, "promo-verify", 20, 10 * 60_000);
  if (!rl.allowed) return tooMany(rl.retryAfterSec);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "اطلاعات راستی‌آزمایی ناقص است." },
      { status: 400 }
    );
  }

  const { kind, endpoint, standalone, ua } = parsed.data;
  const code = normalizeCode(parsed.data.code);
  if (!code) {
    return NextResponse.json({ ok: false, error: "کد تخفیف نامعتبر است." }, { status: 400 });
  }

  try {
    const row = await findPromoByCode(code);
    if (!row) {
      return NextResponse.json({ ok: false, error: "کد تخفیف یافت نشد." }, { status: 404 });
    }

    if (kind === "install") {
      // مدرک نصب: فقط اجرا در حالت نصب‌شدهٔ اپ (standalone) معتبر است
      if (!standalone) {
        return NextResponse.json(
          { ok: false, error: "مدرک نصب معتبر نیست؛ اپلیکیشن را نصب و از خود اپ وارد شوید." },
          { status: 422 }
        );
      }
      if (row.verifiedInstallAt) {
        return NextResponse.json({ ok: true, kind, status: promoStatus(row), already: true });
      }
      const updated = await db.promoSignup.update({
        where: { code },
        data: {
          verifiedInstallAt: new Date(),
          installed: true,
          events: appendEvent(row.events, "install", ua ? { ua } : undefined),
        },
      });
      return NextResponse.json({
        ok: true,
        kind,
        already: false,
        status: promoStatus(updated),
        message: "نصب اپلیکیشن تأیید شد.",
      });
    }

    // kind === "push" — مدرک اعلان: endpoint باید واقعاً در PushSubscriber ثبت شده باشد
    if (!endpoint) {
      return NextResponse.json(
        { ok: false, error: "endpoint اشتراک اعلان ارسال نشده است." },
        { status: 422 }
      );
    }
    const sub = await db.pushSubscriber.findUnique({ where: { endpoint } });
    if (!sub) {
      return NextResponse.json(
        { ok: false, error: "اشتراک اعلان معتبری یافت نشد؛ ابتدا اعلان‌ها را روشن کنید." },
        { status: 422 }
      );
    }
    if (row.verifiedPushAt) {
      return NextResponse.json({ ok: true, kind, status: promoStatus(row), already: true });
    }
    const updated = await db.promoSignup.update({
      where: { code },
      data: {
        verifiedPushAt: new Date(),
        pushSubscribed: true,
        pushEndpoint: endpoint,
        events: appendEvent(row.events, "push"),
      },
    });
    return NextResponse.json({
      ok: true,
      kind,
      already: false,
      status: promoStatus(updated),
      message: "فعال‌سازی اعلان‌ها تأیید شد.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "راستی‌آزمایی انجام نشد؛ دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
