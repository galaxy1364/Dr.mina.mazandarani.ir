"use client";

import { useEffect, useState } from "react";
import { Download, Gift } from "lucide-react";

/**
 * دکمهٔ «نصب اپلیکیشن و تخفیف» — پاپ‌آپ نصب را باز می‌کند.
 * وضعیت نصب‌شده را هم نشان می‌دهد.
 */
export function InstallAppButton({ className = "" }: { className?: string }) {
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const check = () =>
      setInstalled(
        localStorage.getItem("minaPwaInstalled") === "1" ||
          window.matchMedia("(display-mode: standalone)").matches
      );
    check();
    window.addEventListener("appinstalled", check);
    return () => window.removeEventListener("appinstalled", check);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("mina:open-install-popup"))}
      className={className}
    >
      {installed ? <Download className="h-4 w-4 shrink-0" /> : <Gift className="h-4 w-4 shrink-0" />}
      {installed ? "اپلیکیشن نصب شد — کد تخفیف شما" : "نصب اپلیکیشن + تا ۱۵٪ تخفیف"}
    </button>
  );
}
