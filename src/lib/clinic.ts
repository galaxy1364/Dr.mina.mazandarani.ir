/**
 * Single source of truth for clinic information.
 * Used by UI components, APIs and SEO structured data (JSON-LD)
 * so that everything stays perfectly in sync.
 */

export const CLINIC = {
  name: "کلینیک دندانپزشکی دکتر مینا مازندرانی",
  nameEn: "Dr. Mina Mazandarani Dental Clinic",
  doctor: "دکتر مینا مازندرانی",
  doctorTitle: "دندانپزشک و متخصص زیبایی و ترمیمی لبخند",
  tagline: "کلینیک تخصصی دندانپزشکی و زیبایی",
  siteUrl: "https://drmina-dental.ir",
  phone: "+982188776655",
  phoneFa: "۰۲۱-۸۸۷۷۶۶۵۵",
  emergencyPhone: "+989123456789",
  emergencyPhoneFa: "۰۹۱۲-۳۴۵-۶۷۸۹",
  email: "info@drmina-dental.ir",
  instagram: "https://instagram.com/dr.mina.dental",
  address: "تهران، سعادت‌آباد، بلوار دریا، برج پزشکان سلامت، طبقه ۴، واحد ۱۲",
  addressShort: "تهران، سعادت‌آباد، بلوار دریا، برج پزشکان سلامت",
  city: "تهران",
  region: "تهران",
  regionCode: "IR-07",
  postalCode: "1998745355",
  priceRange: "$$",
  /** Geo coordinates of the clinic (Saadat-Abad, Bolvar-e Darya, Tehran) */
  geo: { lat: 35.78863, lng: 51.36691 },
} as const;

/** Maximum bookings per single time slot */
export const SLOT_CAPACITY = 4;

/** Bookable time slots — Saturday to Wednesday (open 9–20) */
export const SLOTS_SAT_TO_WED = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
  "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00",
];

/** Bookable time slots — Thursday (open 9–14) */
export const SLOTS_THU = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00",
];

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Convert Latin digits to Persian digits */
export function toFaDigits(input: string): string {
  return input.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** Persian display label for an "HH:MM" slot */
export function slotFaLabel(time: string): string {
  return toFaDigits(time);
}

/** Weekday slots for a date string "YYYY-MM-DD" (UTC-based parse) */
export function slotsForDate(date: string): string[] | null {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const day = d.getUTCDay(); // 5 = Friday
  if (day === 5) return null; // Friday closed
  return day === 4 ? SLOTS_THU : SLOTS_SAT_TO_WED;
}

/** Current date/time in Tehran (UTC+3:30, no DST since 2022) */
export function tehranNow(): { date: string; minutes: number } {
  const shifted = new Date(Date.now() + 3.5 * 60 * 60 * 1000);
  return {
    date: shifted.toISOString().slice(0, 10),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

/** Haversine distance in km between two coordinates */
export function haversineKm(
  lat1: number, lng1: number, lat2: number, lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** External turn-by-turn navigation links for the clinic coordinates */
export function routeLinks() {
  const { lat, lng } = CLINIC.geo;
  return {
    google: `https://www.google.com/maps?q=${lat},${lng}`,
    neshan: `https://neshan.org/maps/@${lat},${lng},17z`,
    balad: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=17`,
  };
}

export const SERVICE_LIST = [
  "ایمپلنت دندان",
  "ارتودنسی ثابت و متحرک",
  "لمینت و ونیر سرامیکی",
  "طراحی لبخند هالیوودی",
  "بلیچینگ و سفید کردن دندان",
  "عصب‌کشی و درمان ریشه",
  "دندانپزشکی کودکان",
  "ترمیم و پر کردن دندان",
];

/** Opening hours used both on the UI and in structured data */
export const OPENING_HOURS_SPEC = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
    opens: "09:00",
    closes: "20:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Thursday"],
    opens: "09:00",
    closes: "14:00",
  },
];

/** FAQ content — shared between the on-page accordion and FAQPage schema */
export const faqs = [
  {
    q: "چگونه می‌توانم نوبت رزرو کنم؟",
    a: "به ساده‌ترین روش، از فرم «رزرو نوبت آنلاین» همین صفحه استفاده کنید؛ درخواست شما بلافاصله ثبت و کد پیگیری دریافت می‌کنید و منشی کلینیک برای تأیید نهایی تماس می‌گیرد. همچنین می‌توانید در ساعات کاری با تلفن پذیرش ۰۲۱-۸۸۷۷۶۶۵۵ تماس بگیرید.",
  },
  {
    q: "هزینه ایمپلنت چقدر است و اقساطی پرداخت می‌شود؟",
    a: "هزینه ایمپلنت به برند ایمپلنت، تعداد واحدها و نیاز به پیوند استخوان بستگی دارد؛ به همین دلیل هزینه دقیق فقط پس از معاینه و تصویربرداری اعلام می‌شود. خبر خوب اینکه تمام خدمات کلینیک به‌صورت اقساطی (چک یا طرح درمان بیمه‌های تکمیلی) قابل پرداخت است.",
  },
  {
    q: "آیا ایمپلنت درد دارد؟",
    a: "خیر. جراحی ایمپلنت با بی‌حسی موضعی کامل انجام می‌شود و در طول عمل هیچ دردی حس نخواهید کرد. بعد از عمل نیز با رعایت توصیه‌های دارویی، درد بسیار کمی احساس می‌شود که طی دو تا سه روز برطرف می‌شود.",
  },
  {
    q: "مناسب‌ترین سن برای ارتودنسی چه زمانی است؟",
    a: "بهترین زمان برای اولین ارزیابی ارتودنسی ۷ سالگی است؛ اما ارتودنسی ثابت معمولاً بین ۱۲ تا ۱۸ سالگی بیشترین اثر را دارد. نکته مهم این است که ارتودنسی بزرگسالان هم کاملاً موفق است و محدودیت سنی ندارد.",
  },
  {
    q: "تفاوت لمینت و کامپوزیت چیست؟",
    a: "لمینت پوسته سرامیکی است که در لابراتوار ساخته شده و دوام و رنگ‌پذیری بهتری دارد (۷ تا ۱۵ سال). کامپوزیت مستقیماً روی دندان اجرا می‌شود، ارزان‌تر و سریع‌تر است اما عمر کوتاه‌تری دارد. در جلسه مشاوره، متناسب با بودجه و شرایط دهان شما بهترین گزینه پیشنهاد می‌شود.",
  },
  {
    q: "در مواقع اورژانسی مثل شکستن دندان چه کنم؟",
    a: "بلافاصله با شماره اورژانس دندانی کلینیک (۰۹۱۲-۳۴۵-۶۷۸۹) تماس بگیرید؛ این خط به‌صورت ۲۴ ساعته فعال است. تکه شکسته دندان را در شیر خنک نگه دارید و تا رسیدن به کلینیک از روی دندان آسیب‌دیده غذا نخورید.",
  },
];

/** Appointment status labels for the tracking UI */
export const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "در انتظار تأیید منشی", color: "amber" },
  confirmed: { label: "تأیید شده", color: "teal" },
  cancelled: { label: "لغو شده", color: "red" },
  completed: { label: "انجام شده", color: "gray" },
};
