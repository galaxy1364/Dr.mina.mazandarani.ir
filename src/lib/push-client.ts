"use client";

/**
 * اتصال Web Push — منطق مشترک بین پاپ‌آپ نصب اپلیکیشن و دکمهٔ شناور اعلان‌ها.
 * مجوز نوتیفیکیشن را می‌گیرد، اشتراک VAPID می‌سازد و به سرور ثبت می‌کند
 * تا اعلان‌های تخفیف و تبلیغات کلینیک همیشه روی گوشی کاربر نمایش داده شود.
 */

export type PushResult =
  | "subscribed"    // مجوز گرفته شد و اشتراک جدید ثبت شد
  | "already"       // از قبل مشترک بود
  | "denied"        // کاربر مجوز را رد کرد
  | "unsupported"   // مرورگر پشتیبانی نمی‌کند
  | "error";        // خطای شبکه/سرور

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  const arr = new Uint8Array(raw.length) as Uint8Array<ArrayBuffer>;
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

export function pushSupported(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

/** سرویس‌ورکر را در صورت نیاز ثبت می‌کند (شرط اعلان و نصب) */
export async function ensureServiceWorker(): Promise<boolean> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return false;
  try {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    return true;
  } catch {
    return false;
  }
}

/**
 * جریان کامل اتصال اعلان: مجوز → اشتراک Push → ثبت در سرور.
 * اگر مجوز قبلاً داده شده باشد، بی‌صدا فقط اشتراک را تمدید/ثبت می‌کند.
 */
export async function connectPush(phone: string | null = null): Promise<PushResult> {
  if (!pushSupported()) return "unsupported";
  try {
    const swOk = await ensureServiceWorker();
    if (!swOk) return "error";

    const permission = await Notification.requestPermission();
    if (permission !== "granted") return "denied";

    const reg = await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    let sub = existing;
    if (!sub) {
      // کلید عمومی VAPID — از env بیلد؛ اگر env پاک شده بود، مقدار پیش‌فرض کد استفاده می‌شود
      const key =
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ??
        "BFnd0qeBHF46NnP66XLVhZDhpyeqO7llTjEUCGVLZTOhYUgdUys6puQvpB-gErlHVthXndJ-nORSu1Y8ZChKQ0s";
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
    }

    const res = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON(), phone }),
    });
    if (!res.ok) return "error";

    localStorage.setItem("minaPushOn", "1");
    return existing ? "already" : "subscribed";
  } catch {
    return "error";
  }
}
