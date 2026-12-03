"use client";

import { type ReactNode } from "react";

/**
 * لینک هوشمند رزرو: عنوان خدمت را در sessionStorage ذخیره میکند تا
 * فرم رزرو («بخش booking») هنگام mount، همان خدمت را خودکار پیشانتخاب کند.
 */
export function BookingLink({
  service,
  className,
  children,
}: {
  service: string;
  className?: string;
  children: ReactNode;
}) {
  function handleBookingClick() {
    try {
      sessionStorage.setItem("preselectService", service);
    } catch {
      /* حالت خصوصی مرورگر — بی‌اهمیت */
    }
  }

  return (
    <a href="#booking" className={className} onClick={handleBookingClick}>
      {children}
    </a>
  );
}
