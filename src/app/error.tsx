"use client";

/**
 * مدیریت خطاهای غیرمنتظرهٔ رندر — پیام فارسی و دکمهٔ تلاش دوباره
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-background px-6 text-center" dir="rtl">
      <span className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-amber-50 text-amber-600 shadow-inner">
        <svg viewBox="0 0 24 24" className="h-10 w-10" fill="currentColor" aria-hidden="true">
          <path d="M12 2 1 21h22L12 2Zm0 5.5c.7 0 1.2.5 1.1 1.2l-.4 5.3h-1.4l-.4-5.3c-.1-.7.4-1.2 1.1-1.2Zm0 9.3a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z" />
        </svg>
      </span>
      <h1 className="mt-6 text-xl font-black text-foreground">
        یک خطای غیرمنتظره رخ داد
      </h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
        مشکلی در نمایش این بخش پیش آمد. یک بار «تلاش دوباره» را بزنید؛ اگر درست
        نشد، لطفاً صفحه را رفرش کنید یا با پذیرش کلینیک تماس بگیرید.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-2xl bg-primary px-7 py-3.5 text-sm font-extrabold text-primary-foreground shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700"
        >
          تلاش دوباره
        </button>
        <a
          href="tel:+989105306142"
          className="rounded-2xl border border-teal-200 bg-white px-7 py-3.5 text-sm font-extrabold text-teal-800 transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
        >
          تماس با کلینیک
        </a>
      </div>
    </main>
  );
}
