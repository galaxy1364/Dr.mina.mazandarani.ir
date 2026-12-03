import { sendNotification, setVapidDetails } from "web-push";
import { db } from "@/lib/db";

/**
 * لایهٔ ارسال Web Push — با کلیدهای VAPID از .env
 * (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_SUBJECT)
 * اگر env در دسترس نباشد، مقدار پیشفرض کد استفاده میشود تا وب‌پوش همیشه فعال بماند.
 */

const FALLBACK_VAPID = {
  publicKey:
    "BFnd0qeBHF46NnP66XLVhZDhpyeqO7llTjEUCGVLZTOhYUgdUys6puQvpB-gErlHVthXndJ-nORSu1Y8ZChKQ0s",
  privateKey: "FtB8fO20IGBJS9roi7p457XgodH9Di7VkQagMVaZ_zo",
  subject: "mailto:info@drmina-dental.ir",
} as const;

let configured = false;

function ensureConfigured() {
  if (configured) return;
  const pub = process.env.VAPID_PUBLIC_KEY ?? FALLBACK_VAPID.publicKey;
  const priv = process.env.VAPID_PRIVATE_KEY ?? FALLBACK_VAPID.privateKey;
  setVapidDetails(
    process.env.VAPID_SUBJECT ?? FALLBACK_VAPID.subject,
    pub,
    priv
  );
  configured = true;
}

export interface PushPayload {
  title: string;
  body: string;
  /** لینک مقصد هنگام لمس اعلان (مثلاً صفحه رزرو یا بنر تخفیف) */
  url?: string;
  tag?: string;
}

/** ارسال به یک اشتراک؛ در صورت انقضا، اشتراک حذف می‌شود */
export async function sendToSubscription(
  sub: { endpoint: string; p256dh: string; auth: string },
  payload: PushPayload
): Promise<{ ok: boolean; expired?: boolean }> {
  ensureConfigured();
  try {
    await sendNotification(
      {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth },
      },
      JSON.stringify(payload),
      { TTL: 60 * 60 * 24 * 7 } // یک‌هفته اعتبار
    );
    return { ok: true };
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) {
      await db.pushSubscriber.deleteMany({ where: { endpoint: sub.endpoint } });
      return { ok: false, expired: true };
    }
    return { ok: false };
  }
}

/** ارسال گروهی به همهٔ مشترکین اعلان */
export async function sendToAll(payload: PushPayload): Promise<{ sent: number; failed: number }> {
  ensureConfigured();
  const subs = await db.pushSubscriber.findMany();
  let sent = 0;
  let failed = 0;
  await Promise.allSettled(
    subs.map(async (s) => {
      const r = await sendToSubscription(s, payload);
      if (r.ok) sent += 1;
      else failed += 1;
    })
  );
  return { sent, failed };
}
