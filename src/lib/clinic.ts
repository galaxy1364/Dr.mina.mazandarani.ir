/**
 * Single source of truth for clinic information.
 * Used by UI components, APIs and SEO structured data (JSON-LD)
 * so that everything stays perfectly in sync.
 */

export const CLINIC = {
  name: "دندانپزشکی دکتر مینا مازندرانی",
  nameEn: "Dr. Mina Mazandarani Dental Clinic",
  /** Previous / local names — used for SEO (alternateName) so old patients find us too */
  aliases: ["دندانپزشکی تخصصی صدف", "دندانپزشکی صدف", "کلینیک دندانپزشکی صدف"],
  doctor: "دکتر مینا مازندرانی",
  doctorTitle: "دندانپزشک و متخصص زیبایی و ترمیمی لبخند",
  tagline: "دندانپزشکی تخصصی و زیبایی لبخند",
  siteUrl: "https://drmina-dental.ir",
  /** شمارهٔ رسمی و یکتای کلینیک — در لینک‌های tel: با قالب استاندارد E.164 */
  phone: "+989105306142",
  phoneDisplay: "09105306142",
  whatsapp: "https://wa.me/989105306142",
  email: "info@drmina-dental.ir",
  /**
   * پیج رسمی اینستاگرام — صحت‌سنجی‌شده: پست ژانویه ۲۰۲۵ همین پیج شمارهٔ
   * 0910 530 6142 و نام «صدف» را دارد (مشخصات رسمی کلینیک).
   */
  instagram: "https://www.instagram.com/dental.dr.mazandarani",
  instagramHandle: "dental.dr.mazandarani",
  /**
   * پست‌ها و ریلزهای واقعی پیج @dental.dr.mazandarani (تأییدشده — هر id با امبد رسمی
   * اینستاگرام چک شده و مالکیت پیج کلینیک تأیید شده است؛ دی ۱۴۰۴).
   * راهنمای افزودن پست جدید: در اپ اینستاگرام پست یا ریلز را باز کنید → ⋯ → «کپی لینک»؛
   * کد انتهای لینک همان id است. برای ریلز type را "reel" بگذارید.
   */
  instagramPosts: [
    { type: "reel", id: "DGeBd9Rsgts", caption: "خدمات فوق‌تخصصی کلینیک — ریلز رسمی پیج اینستاگرام" },
    { type: "p", id: "ChMelgRsn5t", caption: "کامپوزیت حرفه‌ای و درجه‌یک — نمونهٔ واقعی منتشرشده در پیج" },
    { type: "p", id: "CLEV9AHj-eD", caption: "لمینت سرامیکی لابراتواری — انتخاب رنگ به سلیقهٔ مراجعه‌کننده" },
    { type: "p", id: "C58JdZAiwz7", caption: "اعلامیهٔ رسمی خدمات پیج — ایمپلنت، ارتودنسی و لمینت" },
    { type: "p", id: "CdEfAJ-sQDo", caption: "نمونه کارهای دندانپزشکی — پیج رسمی کلینیک" },
    { type: "p", id: "Cf8ot5NqnUo", caption: "کامپوزیت فوق‌حرفه‌ای توسط متخصص زیبایی" },
    { type: "reel", id: "DE5ddOwsBSd", caption: "ریلز رسمی پیج اینستاگرام کلینیک" },
  ] as { type: "p" | "reel"; id: string; caption?: string }[],
  /**
   * آدرس رسمی — دقیقاً همان که در لینک Google Maps ارسال‌شده ثبت شده است:
   * «دندانپزشکی تخصصی صدف، District 22, Tehran, Tehran Province, Iran»
   * (استخراج‌شده از خود لینک maps.app.goo.gl/iW52c733hRMEUu568)
   */
  addressExact: "District 22, Tehran, Tehran Province, Iran",
  addressMapLine: "دندانپزشکی تخصصی صدف، District 22, Tehran, Tehran Province, Iran",
  /** آدرس فارسی توصیفی (برگرفته از همان پین نقشه با کد پلاس P6XX+G5J) */
  address: "تهران، منطقه ۲۲، شهرک چیتگر، فاز ۱ (گلستان)، خیابان یاس یکم",
  addressShort: "تهران، منطقه ۲۲، شهرک چیتگر (فاز ۱)",
  plusCode: "P6XX+G5J",
  city: "تهران",
  region: "تهران",
  regionCode: "IR-07",
  priceRange: "$$",
  /**
   * اسلات مجوزهای قانونی ایران — به‌محض ارائهٔ اطلاعات واقعی از پذیرش،
   * مقدار خالی را پر کنید تا در فوتر فعال شود:
   *  - medicalCouncilNo: شماره پروانهٔ نظام پزشکی دکتر مازندرانی
   *  - enamadUrl: لینک رسمی استعلام اینماد (مثل https://trustseal.enamad.ir/?id=…)
   *  - samandehiUrl: لینک استعلام نشان ساماندهی
   */
  licenses: {
    medicalCouncilNo: "",
    enamadUrl: "",
    samandehiUrl: "",
  },
  /** Real coordinates from the verified Google Maps plus code (8H7HP6XX+G5J),
   *  confirmed by reverse geocoding: Yas 1st St, Chitgar Phase 1, District 22 */
  geo: { lat: 35.748753, lng: 51.247875 },
  /** Canonical Google Maps place link (opens the actual business listing) */
  mapsPlaceUrl: "https://maps.google.com/?cid=18257097857608068688",
  /**
   * لینک اشتراک‌گذاری رسمی Google Maps (همان لینکی که صاحب کلینیک ارسال کرده)
   * — دکمهٔ اصلی «گوگل مپ» در بخش لوکیشن به همین لینک وصل است.
   */
  mapsShareUrl: "https://maps.app.goo.gl/iW52c733hRMEUu568?g_st=ac",
  /**
   * امتیاز واقعی ثبت‌شده در پروفایل Google Maps کلینیک — منبع یگانهٔ اعداد اثبات اجتماعی.
   * مهم: این اعداد در هیرو، بخش نظرات و JSON-LD باید همیشه یکسان باشند تا اعتماد و شفافیت
   * (قانون اطلا‌ع‌رسانی آگهی‌های پزشکی) حفظ شود.
   */
  reviews: { rating: 4.6, count: 37, source: "Google Maps" },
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
    googlePlace: CLINIC.mapsPlaceUrl,
    googleDir: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    neshan: `https://neshan.org/maps/@${lat},${lng},17z`,
    balad: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=17`,
  };
}

/**
 * Ride-hailing deep links (Iranian standards):
 * Snapp opens the app with the clinic as drop-off; Tapsi likewise.
 * UI falls back to Google Maps directions when the app is not installed.
 */
export function rideLinks() {
  const { lat, lng } = CLINIC.geo;
  const dest = encodeURIComponent("دندانپزشکی دکتر مینا مازندرانی");
  return {
    snapp: `snapp://trip?dropoff_lat=${lat}&dropoff_lng=${lng}&dropoff_name=${dest}`,
    tapsi: `tapsi://ride?dest-lat=${lat}&dest-lng=${lng}&dest-name=${dest}`,
  };
}

/**
 * فهرست خدمات — دقیقاً هم‌نام و هم‌راستا با کارت‌های صفحهٔ اصلی و هشت لندینگ سئو
 * (src/lib/service-pages.ts). هر تغییر در خدمات باید در هر سه‌جا هم‌زمان اعمال شود.
 */
export const SERVICE_LIST = [
  "ایمپلنت دندان",
  "ارتودنسی ثابت و متحرک",
  "لمینت و ونیر سرامیکی",
  "بلیچینگ و سفید کردن دندان",
  "عصب‌کشی و درمان ریشه",
  "دندانپزشکی کودکان",
  "درمان بیماری‌های لثه",
  "معاینه و پاکسازی تخصصی",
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
    a: "به ساده‌ترین روش، از فرم «رزرو نوبت آنلاین» همین صفحه استفاده کنید؛ درخواست شما بلافاصله ثبت و کد پیگیری دریافت می‌کنید و پذیرش برای تأیید نهایی با شما تماس می‌گیرد. همچنین در ساعات کاری می‌توانید با تلفن مطب 09105306142 تماس بگیرید.",
  },
  {
    q: "هزینه ایمپلنت چقدر است و اقساطی پرداخت می‌شود؟",
    a: "هزینه ایمپلنت به برند ایمپلنت، تعداد واحدها و نیاز به پیوند استخوان بستگی دارد؛ به همین دلیل هزینه دقیق فقط پس از معاینه و تصویربرداری اعلام می‌شود. خبر خوب اینکه تمام خدمات به‌صورت اقساطی (چک یا طرح درمان بیمه‌های تکمیلی) قابل پرداخت است.",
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
    a: "بلافاصله با تلفن مطب 09105306142 تماس بگیرید؛ در ساعات کاری سریع‌ترین وقت اورژانسی را برای شما هماهنگ می‌کنیم. تا رسیدن به مطب، تکه شکسته دندان را در شیر خنک نگه دارید و از روی دندان آسیب‌دیده غذا نخورید.",
  },
];

/** Appointment status labels for the tracking UI */
export const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "در انتظار تأیید منشی", color: "amber" },
  confirmed: { label: "تأیید شده", color: "teal" },
  cancelled: { label: "لغو شده", color: "red" },
  completed: { label: "انجام شده", color: "gray" },
};

/**
 * ─── ویدیوهای کلینیک ───
 * راهنمای جایگزینی با ویدیوی اصلی (وقتی صاحب کلینیک فایل نهایی را داد):
 *   ۱) فایل mp4 جدید را با همین نام در public/videos/clinic-intro.mp4 بگذارید
 *      (یا نام جدید + به‌روزرسانی src در همین‌جا).
 *   ۲) پوستر را با ffmpeg بسازید: ffmpeg -ss 8 -i ویدیو.mp4 -frames:v 1
 *      -c:v libwebp -quality 90 public/videos/clinic-intro-poster.webp
 *   ۳) durationISO و uploadDate را مطابق ویدیوی واقعی به‌روز کنید.
 * همان اطلاعات به‌صورت خودکار در VideoObject (JSON-LD)، OG video و
 * بخش «ویدیوی معرفی» صفحهٔ اصلی استفاده می‌شود — همه‌جا هم‌گام می‌ماند.
 */
export const VIDEOS = [
  {
    id: "clinic-intro",
    src: "/videos/clinic-intro.mp4",
    poster: "/videos/clinic-intro-poster.webp",
    title: "ویدیوی معرفی کلینیک دندانپزشکی دکتر مینا مازندرانی",
    shortTitle: "تور مجازی کلینیک",
    description:
      "ویدیوی معرفی کلینیک دندانپزشکی دکتر مینا مازندرانی در شهرک چیتگر، منطقه ۲۲ تهران؛ محیط کلینیک، خدمات تخصصی (ایمپلنت، ارتودنسی، لمینت و زیبایی لبخند) و روش رزرو نوبت آنلاین با تلفن 09105306142.",
    durationISO: "PT16S",
    uploadDate: "2026-12-04",
    isPreview: true,
  },
] as const;

