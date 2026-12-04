import Link from "next/link";

/**
 * صفحهٔ ۴۰۴ فارسی و راست‌چین — مطابق استانداردهای سایت‌های ایران
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-center" dir="rtl">
      <span className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-teal-50 text-primary shadow-inner">
        <svg viewBox="0 0 24 24" className="h-12 w-12" fill="currentColor" aria-hidden="true">
          <path d="M12 2C8 2 5 5 5 9c0 2.2.8 3.6 1.5 5 .6 1.2 1 3.4 1.4 5.6.2 1.3.8 2.4 1.9 2.4 1.6 0 1.6-2.2 2.2-4.4.4-1.5.9-2.6 2-2.6s1.6 1.1 2 2.6c.6 2.2.6 4.4 2.2 4.4 1.1 0 1.7-1.1 1.9-2.4.4-2.2.8-4.4 1.4-5.6.7-1.4 1.5-2.8 1.5-5 0-4-3-7-7-7-1.2 0-2.2.4-3 .8-.8-.4-1.8-.8-3-.8Z" />
        </svg>
      </span>
      <p className="mt-8 bg-gradient-to-l from-teal-500 to-teal-700 bg-clip-text text-7xl font-black text-transparent" aria-hidden="true">
        ۴۰۴
      </p>
      <h1 className="mt-4 text-2xl font-black text-foreground">
        این صفحه مثل دندان عقل گم شده!
      </h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
        صفحه‌ای که دنبالش بودید وجود ندارد یا جابه‌جا شده است. نگران نباشید؛
        همان‌طور که دندان عقل به درد نمی‌خورد، این صفحه هم مهم نیست.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-2xl bg-primary px-7 py-3.5 text-sm font-extrabold text-primary-foreground shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700"
        >
          بازگشت به صفحه اصلی
        </Link>
        <Link
          href="/#booking"
          className="rounded-2xl border border-teal-200 bg-white px-7 py-3.5 text-sm font-extrabold text-teal-800 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
        >
          رزرو نوبت آنلاین
        </Link>
        <a
          href="tel:+989105306142"
          className="rounded-2xl border border-teal-200 bg-white px-7 py-3.5 text-sm font-extrabold text-teal-800 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
        >
          تماس با کلینیک: <bdi dir="ltr">۰۹۱۰ ۵۳۰ ۶۱۴۲</bdi>
        </a>
      </div>
    </main>
  );
}
