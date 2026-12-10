/**
 * شناسنامهٔ مقالات مجلهٔ سلامت دهان — سبک (WEB-PERF-002)
 * متن کامل هر مقاله در articles-content.ts است و فقط هنگام باز شدن
 * خواننده با import پویا بارگیری می‌شود؛ این فایل به باندل کلاینت می‌رود.
 * منبع یگانه داده: همین فایل + articles-content.ts (تولیدشده از articles.ts اصلی).
 */

export type ArticleCategory = "پیشگیری" | "درمان" | "زیبایی" | "کودکان";

export interface ArticleMeta {
  id: string;
  title: string;
  category: ArticleCategory;
  readMinutes: number;
  excerpt: string;
  image: string;
}

/** مقالهٔ کامل = شناسنامه + متن (پس از ادغام با articles-content) */
export interface Article extends ArticleMeta {
  intro: string;
  sections: { heading: string; body: string }[];
  tips: string[];
  warning: string;
}

export const articles: ArticleMeta[] = [
  {
    "id": "implant-aftercare",
    "title": "راهنمای کامل مراقبت پس از جراحی ایمپلنت دندان",
    "category": "درمان",
    "readMinutes": 6,
    "excerpt": "موفقیت ایمپلنت تا ۹۰٪ به مراقبت‌های شما در هفته‌های اول بستگی دارد؛ از تغذیه و خواب تا نحوه مسواک زدن و علائم هشدار.",
    "image": "/images/treatment.webp"
  },
  {
    "id": "brushing-flossing",
    "title": "مسواک زدن اصولی: روشی که ۹۰٪ افراد اشتباه می‌کنند",
    "category": "پیشگیری",
    "readMinutes": 5,
    "excerpt": "مسواک زدن بیش از حد و با فشار، شایع‌ترین عامل تحلیل لثه است. بیاموزید روش استاندارد «Bass» و تکنیک صحیح نخ دندان را.",
    "image": "/images/clinic-interior.webp"
  },
  {
    "id": "whitening-guide",
    "title": "بلیچینگ دندان؛ آنچه پیش از سفید کردن باید بدانید",
    "category": "زیبایی",
    "readMinutes": 5,
    "excerpt": "تفاوت بلیچینگ مطب و خانه، آنچه در مورد حساسیت واقعیت دارد و چرا بارداری و پوسیدگی مانع بلیچینگ است.",
    "image": "/images/smile-2.webp"
  },
  {
    "id": "extraction-aftercare",
    "title": "مراقبت بعد از کشیدن دندان؛ از گاز گرفتن تا کاشت",
    "category": "درمان",
    "readMinutes": 4,
    "excerpt": "چرا لخته خونی بهترین دوست شماست، دندان‌دردهای فک چه هستند و کی می‌توانید مسواک بزنید.",
    "image": "/images/doctor-consult.webp"
  },
  {
    "id": "kids-dental",
    "title": "دندان‌های شیری؛ سرمایه‌گذاری که والدین نادیده می‌گیرند",
    "category": "کودکان",
    "readMinutes": 6,
    "excerpt": "چرا پوسیدگی دندان شیری خطرناک‌تر از دندان دائمی است، از کی اولین معاینه و چطور ترس کودک را از بین ببریم.",
    "image": "/images/smile-3.webp"
  },
  {
    "id": "gum-health",
    "title": "خون‌ریزی لثه؛ زنگ خطر که نباید نادیده بگیرید",
    "category": "پیشگیری",
    "readMinutes": 5,
    "excerpt": "از ژنژیویت قابل درمان تا پریودنتیت بی‌بازگشت؛ نقشه کامل سلامت لثه، پیوند با دیابت و قلب و درمان‌های مدرن.",
    "image": "/images/clinic-reception.webp"
  },
  {
    "id": "sensitive-teeth",
    "title": "دندان‌های حساس: چرا هنگام خوردن بستنی سوزش می‌کنیم و چه باید کرد؟",
    "category": "درمان",
    "readMinutes": 5,
    "excerpt": "حساسیت دندان به سردی و شیرینی، شایع‌ترین شکایت بی‌سروصدا است؛ شناخت علت واقعی (از عقب‌رفتن لثه تا ترک دندان) مسیر درمان درست را تعیین می‌کند.",
    "image": "/images/treatment.webp"
  },
  {
    "id": "braces-care",
    "title": "مراقبت از ارتودنسی ثابت: ۱۸ ماه صبر، یک عمر لبخند",
    "category": "درمان",
    "readMinutes": 6,
    "excerpt": "پارگی براکت، گیر افتادن نخ در سیم، غذاهای ممنوعه و شست‌وشوی اصولی؛ چک‌لیست کامل دوره ارتودنسی ثابت برای رسیدن به نتیجه بدون خرابی.",
    "image": "/images/dr-ortho.webp"
  },
  {
    "id": "pregnancy-dental",
    "title": "دندانپزشکی در بارداری؛ امن، لازم و زمان‌بندی‌شده",
    "category": "پیشگیری",
    "readMinutes": 5,
    "excerpt": "تغییرات هورمونی بارداری لثه را بی‌پناه می‌کند؛ معاینه تری‌مستر دوم امن‌ترین زمان درمان است و رادیوگرافی با روکش سربی مجاز است.",
    "image": "/images/dr-cleaning.webp"
  },
  {
    "id": "first-dentist-visit",
    "title": "اولین ملاقات کودک با دندانپزشک؛ چگونه بدون ترس شروع کنیم",
    "category": "کودکان",
    "readMinutes": 4,
    "excerpt": "اولین جلسه نه برای درمان، برای «آشنایی» است؛ زمان‌بندی درست، کلمه‌های درست و بازی، سه‌گانه‌ای که کودک را برای یک عمر عاشق دندانپزشکی می‌کند.",
    "image": "/images/dr-kids.webp"
  },
  {
    "id": "implant-vs-bridge",
    "title": "ایمپلنت یا پل؟ راهنمای تصمیم‌گیری جایگزینی دندان",
    "category": "درمان",
    "readMinutes": 7,
    "excerpt": "دو راه اصلی جایگزینی دندان ازدست‌رفته، دو نتیجه بلندمدت متفاوت می‌دهند؛ مقایسه شفاف مزایا، هزینه، مدت درمان و پیامدهای دندان‌های کناری.",
    "image": "/images/treatment.webp"
  },
  {
    "id": "smile-design-guide",
    "title": "طراحی لبخند دیجیتال؛ قبل از لمینت، لبخندتان را ببینید",
    "category": "زیبایی",
    "readMinutes": 6,
    "excerpt": "شبیه‌سازی دیجیتال لبخند، طرح درمان را پیش از اولین تراش قابل دیدن می‌کند؛ روند کامل از عکس و اسکن تا تست موک‌آپ و لمینت نهایی.",
    "image": "/images/smile-1.webp"
  },
  {
    "id": "implant-one-day",
    "title": "ایمپلنت فوری یک‌روزه؛ کی امکان‌پذیر است و کی نه؟",
    "category": "درمان",
    "readMinutes": 6,
    "excerpt": "رویکرد «همان روز ایمپلنت بگذارید و برگردید» برای همه صادق نیست؛ شفاف‌ترین راهنمای شرایط کاندیدایی، مراحل، ریسک‌ها و مراقبت ۷۲ ساعت اول.",
    "image": "/images/treatment.webp"
  },
  {
    "id": "dental-anxiety",
    "title": "ترس از دندانپزشک؛ راهنمای درمان بدون درد و بدون استرس",
    "category": "درمان",
    "readMinutes": 5,
    "excerpt": "از تکنیک‌های تنفسی و بی‌حسی مدرن تا پروتکل «توقف هر لحظه»؛ روش‌های عملی برای این‌که جلسهٔ دندانپزشکی دیگر کابوس نباشد.",
    "image": "/images/dr-chairside.webp"
  },
  {
    "id": "root-canal-single-visit",
    "title": "عصب‌کشی در یک جلسه؛ افسانه یا واقعیت؟",
    "category": "درمان",
    "readMinutes": 5,
    "excerpt": "با روتاری و رادیوگرافی دیجیتال، عصب‌کشی تک‌جلسه‌ای برای بیشتر دندان‌ها استاندارد جهانی شده است؛ بیایید دقیق ببینیم چطور و برای چه دندان‌هایی.",
    "image": "/images/dr-xray.webp"
  },
  {
    "id": "teeth-grinding",
    "title": "دندان‌قروچه و فشردن شبانه؛ علت‌ها، صداها و نایت‌گارد",
    "category": "پیشگیری",
    "readMinutes": 5,
    "excerpt": "سردرد صبحگاهی، حساسیت بی‌دلیل دندان‌ها و شکستن کامپوزیت‌ها؛ شاید شما هم شب‌ها دندان می‌قروچید. راهنمای کامل تشخیص و درمان.",
    "image": "/images/doctor-consult.webp"
  },
  {
    "id": "gum-heart-link",
    "title": "لثهٔ سالم، قلب سالم‌تر؛ پیوندی که جدی‌تر از همیشه شناخته می‌شود",
    "category": "پیشگیری",
    "readMinutes": 6,
    "excerpt": "پریودنتیت فقط باعث لثه‌خون‌ریزی و لق دندان نیست؛ پژوهش‌ها آن را به سلامت قلب، دیابت و حتی حافظه گره می‌زنند. آنچه باید بدانید و انجام دهید.",
    "image": "/images/dr-cleaning.webp"
  },
  {
    "id": "baby-tooth-decay",
    "title": "پوسیدگی دندان شیری؛ آنچه هر والد باید همین هفته بداند",
    "category": "کودکان",
    "readMinutes": 6,
    "excerpt": "از پوسیدگی شیشه شیر و فلوراید تا ترمیم بدون ترس؛ چرا دندان شیری «موقت» نیست و حفظش تا زمان طبیعی افتادن، سرمایهٔ فک دائمی است.",
    "image": "/images/dr-kids.webp"
  }
] as ArticleMeta[];
