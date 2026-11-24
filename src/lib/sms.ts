/**
 * ارسال پیامک — آمادهٔ اتصال به کاوه‌نگار.
 * کافی است در .env این را تنظیم کنید:
 *   KAVENEGAR_API_KEY=...
 *   KAVENEGAR_SENDER=...   (اختیاری؛ خط ارسال)
 * تا زمانی که کلید تنظیم نشده، ارسال «بی‌صدا» رد می‌شود و هیچ خطایی به کاربر نشان داده نمی‌شود.
 */

export interface SmsResult {
  ok: boolean;
  provider: "kavenegar" | "disabled";
  detail?: string;
}

export function toEnDigits(s: string): string {
  return s
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export async function sendSms(receptorPhone: string, message: string): Promise<SmsResult> {
  const apiKey = process.env.KAVENEGAR_API_KEY;
  if (!apiKey) {
    // حالت توسعه/آماده‌به‌کار: پیامک واقعی غیرفعال است
    console.info("[sms] KAVENEGAR_API_KEY تنظیم نشده؛ پیامک ارسال نشد:", receptorPhone);
    return { ok: false, provider: "disabled", detail: "no-api-key" };
  }
  try {
    const sender = process.env.KAVENEGAR_SENDER ?? "";
    const params = new URLSearchParams({
      receptor: toEnDigits(receptorPhone),
      message,
    });
    if (sender) params.set("sender", sender);
    const res = await fetch(
      `https://api.kavenegar.com/v1/${apiKey}/sms/send.json?${params.toString()}`,
      { method: "GET", cache: "no-store" }
    );
    if (!res.ok) {
      return { ok: false, provider: "kavenegar", detail: `http-${res.status}` };
    }
    return { ok: true, provider: "kavenegar" };
  } catch (err) {
    return { ok: false, provider: "kavenegar", detail: err instanceof Error ? err.message : "unknown" };
  }
}
