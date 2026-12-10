import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/**
 * ثبت اشتراک Web Push مرورگر — پس از نصب اپ یا اولین بازدید.
 * POST { subscription: { endpoint, keys: { p256dh, auth } }, phone? }
 */

const subSchema = z.object({
  subscription: z.object({
    endpoint: z.string().url().min(1),
    keys: z.object({
      p256dh: z.string().min(1),
      auth: z.string().min(1),
    }),
  }),
  phone: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  // WEB-SEC-001: ضد اسپم اشتراک پوش — حداکثر ۲۰ ثبت در ساعت برای هر IP
  const rl = rateLimit(req, "push-subscribe", 20, 60 * 60_000);
  if (!rl.allowed) return tooMany(rl.retryAfterSec);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = subSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "ساختار اشتراک نامعتبر است." },
      { status: 400 }
    );
  }

  const { endpoint, keys } = parsed.data.subscription;
  const phone = parsed.data.phone
    ? parsed.data.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[\s-]/g, "")
    : null;

  try {
    await db.pushSubscriber.upsert({
      where: { endpoint },
      update: { p256dh: keys.p256dh, auth: keys.auth, phone: phone ?? undefined },
      create: { endpoint, p256dh: keys.p256dh, auth: keys.auth, phone },
    });
    return NextResponse.json({ ok: true, message: "اشتراک اعلان ثبت شد." });
  } catch {
    return NextResponse.json(
      { ok: false, error: "ثبت اشتراک انجام نشد." },
      { status: 500 }
    );
  }
}

/** خروج از اشتراک — POST با unsubscribe:true از سرویس‌ورکر هم پشتیبانی می‌شود */
export async function DELETE(req: NextRequest) {
  const endpoint = req.nextUrl.searchParams.get("endpoint");
  if (!endpoint) {
    return NextResponse.json({ ok: false, error: "endpoint لازم است." }, { status: 400 });
  }
  await db.pushSubscriber.deleteMany({ where: { endpoint } });
  return NextResponse.json({ ok: true });
}
