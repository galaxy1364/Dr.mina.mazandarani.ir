import type { Metadata } from "next";
import { Header } from "@/components/clinic/header";
import { Footer } from "@/components/clinic/footer";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = {
  title: `قوانین و شرایط استفاده | ${CLINIC.name}`,
  description:
    "شرایط استفاده از وب‌سایت دندانپزشکی دکتر مینا مازندرانی؛ قواعد رزرو نوبت آنلاین، محدودیت محتوای آموزشی، تعرفه‌ها و قواعد حقوقی فعالیت سایت.",
  alternates: { canonical: "/terms" },
};

const sections = [
  {
    h: "۱. دربارهٔ این وب‌سایت",
    body: "این وب‌سایت مرجع اطلاع‌رسانی و رزرو پیش‌نوبتِ مطب دندانپزشکی دکتر مینا مازندرانی است — همان مجموعهٔ سابق با نام «دندانپزشکی تخصصی صدف» در شهرک چیتگر، منطقهٔ ۲۲ تهران. استفاده از سایت به معنای پذیرش این قوانین است.",
  },
  {
    h: "۲. قواعد رزرو نوبت آنلاین",
    list: [
      "ثبت فرم رزرو، «درخواست پیش‌نوبت» است؛ تأیید نهایی پس از تماس پذیرش در ساعات کاری انجام می‌شود.",
      "کد پیگیری شخصی است؛ مسئولیت حفظ آن با شماست.",
      "در صورت عدم امکان حضور، لطفاً حداقل چند ساعت قبل با پذیرش اطلاع دهید تا وقت برای بیمار دیگری آزاد شود.",
      "درخواست‌های تکراری با یک شمارهٔ موبایل در یک روز، به‌صورت خودکار و برای پیشگیری از رزرو مزاحم مسدود می‌شود.",
    ],
  },
  {
    h: "۳. محتوای آموزشی؛ جایگزین ویزیت نیست",
    body: "مقالات، توضیح خدمات و همهٔ مطالب این سایت صرفاً جنبهٔ اطلاع‌رسانی عمومی دارند و جایگزین معاینهٔ حضوری، تصویربرداری و تشخیص پزشک نیستند. تصمیم درمانی فقط پس از معاینهٔ حضوری و در گفت‌وگوی مستقیم با دکتر مازندرانی گرفته می‌شود. در موارد اورژانسی (درد شدید، تورم، شکستگی دندان) بلافاصله با تلفن مطب تماس بگیرید.",
  },
  {
    h: "۴. تعرفه‌ها و پرداخت",
    body: "هر عدد و رنج قیمتی در سایت، تقریبی و برای شفافیت ذهنی است؛ تعرفهٔ قطعی پس از معاینه و بر اساس طرح درمان اعلام و مکتوب می‌شود. پرداخت اقساطی (چک یا طرح بیمه‌های تکمیلی) طبق توافق در جلسهٔ مشاوره انجام می‌شود. این سایت درگاه پرداخت آنلاین ندارد؛ هیچ پرداخت مالی از طریق همین وب‌سایت انجام نگیرد.",
  },
  {
    h: "۵. مالکیت محتوا",
    body: "متون، انیمیشن‌ها، تصاویر و طراحی این وب‌سایت متعلق به کلینیک است. بازنشر تجاری بدون اجازهٔ کتبی ممنوع است؛ استناد آموزشی با ذکر منبع و لینک آزاد است.",
  },
  {
    h: "۶. چارچوب قانونی فعالیت",
    body: "فعالیت این وب‌سایت تابع قوانین جمهوری اسلامی ایران، از جمله قانون تجارت الکترونیکی و مقررات اطلاع‌رسانی امور پزشکی سازمان نظام پزشکی است. تبلیغات و محتوای درمانی سایت در همین چارچوب تنظیم می‌شود و هرگونه تخلف قابل اعلام به سازمان نظام پزشکی استان تهران است.",
  },
  {
    h: "۷. ارتباط با ما",
    body: "برای هر پرسش حقوقی یا دریافت اصلاح اطلاعات، با تلفن ‎09105306142‎ یا ایمیل info@drmina-dental.ir در ارتباط باشید. آخرین بازنگری این قوانین: آذر ۱۴۰۵.",
  },
];

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header basePath="/" />
      <main id="main-content" className="flex-1">
        <section className="relative overflow-hidden pt-[112px] md:pt-[152px]">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-teal-50 via-white to-white" />
          <div className="mx-auto max-w-4xl px-4 pb-16 md:px-6">
            <h1 className="text-3xl font-black leading-[1.4] text-foreground md:text-4xl">
              قوانین و شرایط استفاده
            </h1>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              قواعد شفاف استفاده از وب‌سایت کلینیک؛ از رزرو نوبت تا محدودهٔ مسئولیت محتوای آموزشی.
            </p>

            <div className="mt-8 space-y-6">
              {sections.map((s) => (
                <article key={s.h} className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm md:p-8">
                  <h2 className="text-lg font-extrabold text-foreground md:text-xl">{s.h}</h2>
                  {s.body && <p className="mt-3 text-[15px] leading-8 text-muted-foreground">{s.body}</p>}
                  {s.list && (
                    <ul className="mt-4 space-y-2.5">
                      {s.list.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[15px] leading-8 text-muted-foreground">
                          <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-primary/70" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer basePath="/" />
    </div>
  );
}
