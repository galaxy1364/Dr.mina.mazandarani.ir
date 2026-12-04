import { sendNotification, setVapidDetails } from "web-push";
import { db } from "@/lib/db";

/**
 * لایهٔ ارسال Web Push — کلیدهای VAPID فقط از متغیرهای محیطی
 * (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_SUBJECT) خوانده می‌شوند.
 * امنیتی: هرگز کلید خصوصی را در سورس هاردکد نکنید؛ بدون env ارسال غیرفعال است.
 */

let configured: boolean | null = null;

function ensureConfigured(): boolean {
  if (configured !== null) return configured;
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!pub || !priv || !subject) {
    console.warn(
      "web-push: VAPID env vars are missing — push sending is disabled (fail-closed)."
    );
    configured = false;
    return configured;
  }
  setVapidDetails(subject, pub, priv);
  configured = true;
  return configured;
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
): Promise<{ ok: boolean; expired?: boolean; disabled?: boolean }> {
  if (!ensureConfigured()) return { ok: false, disabled: true };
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
export async function sendToAll(
  payload: PushPayload
): Promise<{ sent: number; failed: number; disabled?: boolean }> {
  if (!ensureConfigured()) return { sent: 0, failed: 0, disabled: true };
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
