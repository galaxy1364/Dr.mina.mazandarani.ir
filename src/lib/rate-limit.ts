import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";

/**
 * محدودکنندهٔ نرخ درخواست (WEB-SEC-001) — پنجرهٔ لغزان در حافظهٔ فرآیند.
 *
 * صداقت مهندسی (MD-WEB-030): این پیاده‌سازی برای استقرار تک‌نمونه‌ای
 * (Next.js standalone روی یک سرور) طراحی شده است؛ ری‌استارت سرور شمارنده‌ها را
 * صفر می‌کند و اگر در آینده چند نمونهٔ موازی مستقر شود باید با Redis/DB
 * جایگزین شود. ثبت شده در docs/SECURITY_AUDIT.md.
 *
 * سیاست: شمارش فقط روی «تلاش‌های ناموفق احراز» (ضد بروت‌فورس) و روی
 * endpointهای عمومی پر‌ریسک (ضد اسپم) — کاربر واقعی و پذیرش محدودیت حس نمی‌کند.
 */

interface Window {
  timestamps: number[];
}

const windows = new Map<string, Window>();

/** پاک‌سازی دوره‌ای حافظه — جلوگیری از رشد بی‌کران Map */
function sweep(now: number) {
  // هر ~۵ دقیقه یک‌بار
  if (now % 300_000 < 60_000) {
    for (const [k, w] of windows) {
      if (w.timestamps.length === 0) windows.delete(k);
    }
  }
}

/** استخراج IP واقعی کاربر از هدرهای پراکسی (ZCode/NGINX) */
export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("cf-connecting-ip") ||
    "unknown"
  );
}

export interface RateResult {
  allowed: boolean;
  retryAfterSec: number;
}

/**
 * پنجرهٔ لغزان: حداکثر `limit` رویداد در `windowMs` میلی‌ثانیه برای کلید نام‌دار.
 * با false برگرداندن، پاسخ ۴۲۹ آماده استاندارد (هدر Retry-After) بدهید.
 */
export function rateLimit(
  req: Request,
  name: string,
  limit: number,
  windowMs: number
): RateResult {
  const now = Date.now();
  sweep(now);
  const key = `${name}:${clientIp(req)}`;
  const w = windows.get(key) ?? { timestamps: [] };
  w.timestamps = w.timestamps.filter((t) => now - t < windowMs);

  if (w.timestamps.length >= limit) {
    const oldest = w.timestamps[0] ?? now;
    windows.set(key, w);
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }

  w.timestamps.push(now);
  windows.set(key, w);
  return { allowed: true, retryAfterSec: 0 };
}

/** پاسخ استاندارد ۴۲۹ — پیام فارسی + هدر Retry-After */
export function tooMany(retryAfterSec: number): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      error:
        "درخواست‌های بیش از حد. لطفاً کمی بعد دوباره تلاش کنید؛ یا با پذیرش تماس بگیرید.",
    },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
  );
}

/** مقایسهٔ زمان-امن رشته‌ها (hash هر دو طرف — بدون افشای طول یا مسیر بروت‌فورس) */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * گیت مدیریت — احراز با x-admin-key، محافظت ضد بروت‌فورس:
 * هر تلاشِ ناموفق در پنجرهٔ ۱۰ دقیقه‌ای شمرده می‌شود؛ پس از ۱۰ تلاش ناموفق،
 * IP تا پایان پنجره پاسخ ۴۲۹ می‌گیرد. تلاش‌های موفق شمرده نمی‌شوند تا پذیرش
 * در استفادهٔ عادی هرگز محدود نشود.
 * بازگشت: null = مجاز؛ NextResponse = پاسخ خطای ۴۰۱/۴۲۹ (Route باید آن را برگرداند).
 */
export function guardAdmin(req: Request): NextResponse | null {
  const ADMIN_KEY = process.env.ADMIN_PASSWORD;
  if (!ADMIN_KEY) {
    // fail-closed بدون env — بدون تغییر نسبت به سیاست موجود
    return NextResponse.json(
      { ok: false, error: "کلید مدیریت نامعتبر است." },
      { status: 401 }
    );
  }

  const provided = req.headers.get("x-admin-key") ?? "";
  if (safeEqual(provided, ADMIN_KEY)) return null; // موفق — بدون شمارش

  // تلاش ناموفق: شمارش ضد بروت‌فورس فقط اینجا
  const brute = rateLimit(req, "admin-auth-fail", 10, 10 * 60_000);
  return brute.allowed
    ? NextResponse.json(
        { ok: false, error: "کلید مدیریت نامعتبر است." },
        { status: 401 }
      )
    : tooMany(brute.retryAfterSec);
}
