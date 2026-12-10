/**
 * تاریخ به‌روزرسانی محتوا — در زمان build محاسبه می‌شود؛
 * هر بار که سایت کامپایل و منتشر شود، این تاریخ خودکار جلو می‌رود
 * و schema.org JSON-LD (dateModified) همیشه واقعی می‌ماند.
 */
export const CONTENT_LAST_UPDATED: string = new Date().toISOString().slice(0, 10);

/** تاریخ با فرمت ISO ایران (+03:30) برای JSON-LD */
export function contentUpdatedIso(hour = 9): string {
  return `${CONTENT_LAST_UPDATED}T${String(hour).padStart(2, "0")}:00:00+03:30`;
}
