"use client";

import dynamic from "next/dynamic";

/**
 * WEB-PERF-002: پنل ادمین و پاپ‌آپ نصب در بارگذاری اولیه هیچ چیزی رندر نمی‌کنند؛
 * کدشان از مسیر بوت حذف و فقط هنگام باز شدن بارگیری می‌شود (ssr:false).
 */
const AdminPanel = dynamic(
  () => import("@/components/clinic/admin-panel").then((m) => m.AdminPanel),
  { ssr: false }
);
const PwaInstall = dynamic(
  () => import("@/components/clinic/pwa-install").then((m) => m.PwaInstall),
  { ssr: false }
);

export function LazyOverlays() {
  return (
    <>
      <AdminPanel />
      <PwaInstall />
    </>
  );
}
