import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { tehranNow } from "@/lib/clinic";

/**
 * Receptionist admin API — protected by a shared secret sent as `x-admin-key`.
 * GET    → list all appointments + live stats
 * PATCH  → { id, status } update appointment status
 * DELETE → { id } remove an appointment
 */

// امنیتی: کلید مدیریت فقط از env — بدون مقدار پیش‌فرض (fail-closed)
const ADMIN_KEY = process.env.ADMIN_PASSWORD;

if (!ADMIN_KEY) {
  console.warn(
    "ADMIN_PASSWORD env is not set — admin endpoints are locked (fail-closed)."
  );
}

const STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;

function authorized(req: NextRequest): boolean {
  return !!ADMIN_KEY && req.headers.get("x-admin-key") === ADMIN_KEY;
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(STATUSES),
});

const deleteSchema = z.object({ id: z.string().min(1) });

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json(
      { ok: false, error: "کلید مدیریت نامعتبر است." },
      { status: 401 }
    );
  }

  try {
    const rows = await db.appointment.findMany({
      orderBy: [{ preferredDate: "desc" }, { preferredTime: "desc" }],
    });

    const tehran = tehranNow();

    const stats = {
      total: rows.length,
      pending: rows.filter((r) => r.status === "pending").length,
      confirmed: rows.filter((r) => r.status === "confirmed").length,
      completed: rows.filter((r) => r.status === "completed").length,
      cancelled: rows.filter((r) => r.status === "cancelled").length,
      today: rows.filter((r) => r.preferredDate === tehran.date).length,
      upcoming: rows.filter(
        (r) =>
          r.preferredDate >= tehran.date &&
          (r.status === "pending" || r.status === "confirmed")
      ).length,
    };

    return NextResponse.json({ ok: true, stats, appointments: rows });
  } catch (error) {
    console.error("Admin list error:", error);
    return NextResponse.json(
      { ok: false, error: "خطا در دریافت فهرست نوبت‌ها" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json(
      { ok: false, error: "کلید مدیریت نامعتبر است." },
      { status: 401 }
    );
  }

  try {
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "داده ارسالی نامعتبر است." },
        { status: 400 }
      );
    }

    const updated = await db.appointment.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json({
      ok: true,
      appointment: { id: updated.id, status: updated.status },
    });
  } catch (error) {
    console.error("Admin patch error:", error);
    return NextResponse.json(
      { ok: false, error: "نوبت یافت نشد یا تغییر وضعیت ناموفق بود." },
      { status: 404 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json(
      { ok: false, error: "کلید مدیریت نامعتبر است." },
      { status: 401 }
    );
  }

  try {
    const parsed = deleteSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "داده ارسالی نامعتبر است." },
        { status: 400 }
      );
    }

    await db.appointment.delete({ where: { id: parsed.data.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin delete error:", error);
    return NextResponse.json(
      { ok: false, error: "نوبت یافت نشد یا حذف ناموفق بود." },
      { status: 404 }
    );
  }
}
