import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendToAll } from "@/lib/push";
import { guardAdmin } from "@/lib/rate-limit";

/**
 * ارسال گروهی اعلان به همهٔ نصب‌کننده‌ها/بازدیدکنندگان مشترک.
 * محافظت‌شده با کلید مدیریت (x-admin-key) — از پنل منشی ارسال می‌شود.
 * POST { title, body, url? }
 * WEB-SEC-001: مقایسهٔ زمان-امن + محدودیت ضد بروت‌فورس (۱۰ تلاش ناموفق در ۱۰ دقیقه).
 */

const broadcastSchema = z.object({
  title: z.string().min(2).max(120),
  body: z.string().min(2).max(400),
  url: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const gate = guardAdmin(req);
  if (gate) return gate;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = broadcastSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "عنوان و متن اعلان لازم است." },
      { status: 400 }
    );
  }

  try {
    const result = await sendToAll({
      title: parsed.data.title,
      body: parsed.data.body,
      url: parsed.data.url,
      tag: "clinic-promo",
    });
    if (result.disabled) {
      return NextResponse.json(
        { ok: false, error: "وب‌پوش روی این سرور پیکربندی نشده است (VAPID env)." },
        { status: 503 }
      );
    }
    return NextResponse.json({
      ok: true,
      ...result,
      message: `اعلان به ${result.sent} دستگاه ارسال شد.`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "ارسال اعلان ناموفق بود." },
      { status: 500 }
    );
  }
}
