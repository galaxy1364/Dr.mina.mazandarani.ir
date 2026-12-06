import { redirect } from "next/navigation";
import type { Metadata } from "next";

/**
 * نسخهٔ انگلیسی حذف شد — سایت فقط فارسی است (تصمیم مالک).
 * این مسیر فقط لینک‌های قدیمی /en را به صفحهٔ اصلی فارسی هدایت می‌کند
 * تا هیچ بازدیدکننده یا رباتی به ۴۰۴ نخورد (حفظ اعتبار سئو).
 */
export const metadata: Metadata = {
  title: "انتقال به صفحه اصلی | دندانپزشکی دکتر مینا مازندرانی",
  robots: { index: false, follow: true },
};

export default function EnglishRedirect() {
  redirect("/");
}
