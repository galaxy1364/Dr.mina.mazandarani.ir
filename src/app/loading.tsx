/**
 * وضعیت بارگذاری مسیر — اسپینر برند با متن فارسی
 */
export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background" dir="rtl" role="status" aria-label="در حال بارگذاری">
      <span className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 animate-ring-pulse rounded-full" />
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-violet-500 text-white shadow-lg">
          <svg viewBox="0 0 24 24" className="h-7 w-7 animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-9-9" />
          </svg>
        </span>
      </span>
      <p className="text-sm font-extrabold text-teal-800">در حال بارگذاری…</p>
    </div>
  );
}
