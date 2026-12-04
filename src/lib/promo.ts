import { db } from "@/lib/db";

/**
 * ابزارهای مشترک سیستم کد تخفیف قابل راستی‌آزمایی:
 *  - صدور رخداد و نگهداری تایم‌لاین پیگیری
 *  - محاسبهٔ وضعیت واقعی کد (نصب تأییدشده + اعلان تأییدشده + استفاده‌شده)
 */

export type PromoEvent = {
  t: string; // ISO timestamp
  ev: "issued" | "install" | "push" | "redeem" | "sms" | "note";
  meta?: Record<string, string | number | boolean>;
};

export type PromoRow = {
  code: string;
  discount: number;
  installed: boolean;
  pushSubscribed: boolean;
  verifiedInstallAt: Date | null;
  verifiedPushAt: Date | null;
  pushEndpoint: string | null;
  redeemedAt: Date | null;
  redeemedNote: string | null;
  events: string | null;
  createdAt: Date;
};

/** افزودن رخداد به تایم‌لاین کد (بدون شکستن روند در صورت خرابی JSON قبلی) */
export function appendEvent(
  existing: string | null,
  ev: PromoEvent["ev"],
  meta?: PromoEvent["meta"]
): string {
  let events: PromoEvent[] = [];
  if (existing) {
    try {
      const parsed: unknown = JSON.parse(existing);
      if (Array.isArray(parsed)) events = parsed as PromoEvent[];
    } catch {
      /* تایم‌لاین خراب → از نو شروع می‌شود */
    }
  }
  events.push({
    t: new Date().toISOString(),
    ev,
    ...(meta ? { meta } : {}),
  });
  return JSON.stringify(events);
}

/** لیبل فارسی رخدادها برای UI پیگیری */
export function eventLabel(ev: PromoEvent["ev"]): string {
  switch (ev) {
    case "issued":
      return "صدور کد تخفیف";
    case "install":
      return "تأیید نصب اپلیکیشن روی دستگاه کاربر";
    case "push":
      return "فعال‌سازی اعلان‌های گوشی";
    case "redeem":
      return "استفاده در پذیرش کلینیک";
    case "sms":
      return "ارسال پیامک کد";
    case "note":
      return "یادداشت پذیرش";
  }
}

/** وضعیت یکتا و واقعی کد — منبع یگانهٔ نمایش در UI و API */
export function promoStatus(row: PromoRow) {
  return {
    installVerified: row.verifiedInstallAt != null,
    pushVerified: row.verifiedPushAt != null,
    redeemed: row.redeemedAt != null,
    fullyVerified: row.verifiedInstallAt != null && row.verifiedPushAt != null,
  };
}

/** تایم‌لاین خوانا برای نمایش در صفحهٔ پیگیری و پنل پذیرش */
export function promoTimeline(row: PromoRow) {
  let events: PromoEvent[] = [];
  if (row.events) {
    try {
      const parsed: unknown = JSON.parse(row.events);
      if (Array.isArray(parsed)) events = parsed as PromoEvent[];
    } catch {
      /* ignore */
    }
  }
  return events.map((e) => ({
    ev: e.ev,
    label: eventLabel(e.ev),
    at: e.t,
    meta: e.meta ?? null,
  }));
}

/** شماره موبایل ماسک‌شده برای نمایش عمومی */
export function maskPhone(phone: string): string {
  return phone.replace(/^(\d{4})\d{4}(\d{3})$/, "$1****$2");
}

/** یافتن کد تخفیف به‌همراه اعتبارسنجی ورودی */
export function normalizeCode(raw: string): string | null {
  // تبدیل ارقام فارسی به لاتین + حذف جداکننده‌ها → شکل استاندارد MINA-XXXX
  const cleaned = raw
    .trim()
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[\s\-_.]/g, "")
    .toUpperCase();
  // با یا بدون پیشوند MINA پذیرفته می‌شود
  const body = cleaned.startsWith("MINA") ? cleaned.slice(4) : cleaned;
  if (!/^[A-Z2-9]{4}$/.test(body)) return null;
  return `MINA-${body}`;
}

/** گرفتن ردیف کد تخفیف از دیتابیس */
export async function findPromoByCode(code: string) {
  return db.promoSignup.findUnique({ where: { code } });
}
