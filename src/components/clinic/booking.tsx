"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Loader2,
  MapPin,
  Phone,
  Search,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { JalaliCalendar } from "./jalali-calendar";
import { STATUS_LABELS, slotFaLabel, toFaDigits } from "@/lib/clinic";
import { isoToJalali, formatJalaliFull } from "@/lib/jalali";

const serviceOptions = [
  "ایمپلنت دندان",
  "ارتودنسی ثابت و متحرک",
  "لمینت و ونیر سرامیکی",
  "بلیچینگ و سفید کردن دندان",
  "عصب‌کشی و درمان ریشه",
  "دندانپزشکی کودکان",
  "درمان بیماری‌های لثه",
  "معاینه و پاکسازی تخصصی",
  "معاینه و مشاوره (رایگان)",
  "سایر خدمات",
];

interface DateOption {
  value: string;
  label: string;
}

interface Slot {
  time: string;
  remaining: number;
  full: boolean;
}

interface TrackResult {
  found: boolean;
  appointment?: {
    trackingCode: string;
    fullName: string;
    maskedPhone: string;
    service: string;
    preferredDate: string;
    preferredTime: string;
    status: string;
    createdAt: string;
  };
}

const workingHours = [
  { day: "شنبه تا چهارشنبه", time: "۹:۰۰ صبح تا ۸:۰۰ شب" },
  { day: "پنجشنبه", time: "۹:۰۰ صبح تا ۲:۰۰ ظهر" },
  { day: "جمعه", time: "تعطیل (فقط اورژانس تلفنی)" },
];

const statusBadge: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-teal-50 text-teal-700 border-teal-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  completed: "bg-gray-100 text-gray-700 border-gray-200",
};

function formatJalali(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date(`${iso}T00:00:00`));
  } catch {
    return iso;
  }
}

export function Booking() {
  const [tab, setTab] = useState<"book" | "track">("book");

  // ---------- Booking form ----------
  const [dateOptions, setDateOptions] = useState<DateOption[]>([]);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    service: "",
    preferredDate: "",
    preferredTime: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ trackingCode: string } | null>(null);

  // ---------- Tracking ----------
  const [trackCode, setTrackCode] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackResult, setTrackResult] = useState<TrackResult | null>(null);

  // پیشانتخاب هوشمند خدمت: اگر کاربر از کارت خدمات روی «رزرو این خدمت» کلیک کرده باشد،
  // عنوان خدمت در sessionStorage ذخیره شده و اینجا به نزدیک‌ترین گزینهٔ فرم نگاشت میشود.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem("preselectService");
      sessionStorage.removeItem("preselectService");
    } catch {
      return;
    }
    if (!saved) return;
    const match =
      serviceOptions.find((opt) => opt === saved) ??
      serviceOptions.find((opt) => opt.includes(saved!) || saved!.includes(opt)) ??
      (saved.startsWith("معاینه") ? serviceOptions.find((o) => o.startsWith("معاینه")) : undefined) ??
      "سایر خدمات";
    setForm((f) => ({ ...f, service: match }));
    toast.success(`خدمت «${saved}» برای رزرو انتخاب شد`, {
      description: "فقط تاریخ و ساعت دلخواهتان را برگزینید.",
    });
  }, []);

  // Generate Jalali-precise date labels (Tehran calendar, no UTC-midnight bug)
  useEffect(() => {
    const options: DateOption[] = [];
    const now = new Date();
    for (let i = 1; i <= 21 && options.length < 12; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      if (d.getDay() === 5) continue; // Friday closed
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      options.push({ value: iso, label: formatJalaliFull(isoToJalali(iso)) });
    }
    setDateOptions(options);
  }, []);

  // Fetch live slot availability whenever the date changes
  useEffect(() => {
    if (!form.preferredDate) {
      setSlots(null);
      return;
    }
    let cancelled = false;
    setSlotsLoading(true);
    fetch(`/api/availability?date=${form.preferredDate}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.ok && !data.closed) {
          setSlots(data.slots);
        } else {
          setSlots([]);
          if (data.closed && data.reason) toast.info(data.reason);
        }
      })
      .catch(() => !cancelled && setSlots([]))
      .finally(() => !cancelled && setSlotsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [form.preferredDate]);

  const isValid = useMemo(() => {
    return (
      form.fullName.trim().length >= 3 &&
      /^09\d{9}$/.test(toEnDigits(form.phone)) &&
      form.service !== "" &&
      form.preferredDate !== "" &&
      form.preferredTime !== ""
    );
  }, [form]);

  const update = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  /** تبدیل ارقام فارسی/عربی به لاتین — برای اعتبارسنجی و ارسال شماره موبایل */
  function toEnDigits(input: string): string {
    return input
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/[\s-]/g, "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (!isValid) {
      if (!/^09\d{9}$/.test(toEnDigits(form.phone))) {
        toast.error("شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
      } else {
        toast.error("لطفاً همه فیلدهای ستاره‌دار را کامل کنید.");
      }
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, phone: toEnDigits(form.phone) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "ثبت درخواست ناموفق بود.");
        // Refresh availability — the chosen slot may just have filled up
        if (res.status === 409 && form.preferredDate) {
          setForm((f) => ({ ...f, preferredTime: "" }));
        }
        return;
      }
      setSuccess({ trackingCode: data.trackingCode });
      toast.success("درخواست نوبت شما ثبت شد!");
      setForm({
        fullName: "",
        phone: "",
        service: "",
        preferredDate: "",
        preferredTime: "",
        message: "",
      });
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    if (tracking) return;
    const code = trackCode.trim();
    if (code.length < 5) {
      toast.error("کد پیگیری را کامل وارد کنید (مثال: DM-123456).");
      return;
    }
    setTracking(true);
    setTrackResult(null);
    try {
      const res = await fetch(
        `/api/appointments/track?code=${encodeURIComponent(code)}`
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "خطا در پیگیری نوبت.");
        return;
      }
      setTrackResult(data);
      if (!data.found) {
        toast.info("نوبتی با این کد پیگیری پیدا نشد.");
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setTracking(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-input bg-white px-4 py-3 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <section id="booking" className="relative overflow-hidden py-20 md:py-28">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-teal-50/80 via-white to-white" />
      <div className="dot-pattern absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="رزرو نوبت آنلاین"
          title="نوبت خود را در"
          highlight="۳۰ ثانیه رزرو کنید"
          description="فرم زیر را پر کنید؛ ظرفیت هر ساعت زنده به‌روزرسانی می‌شود و منشی کلینیک برای تأیید نهایی با شما تماس می‌گیرد."
        />

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Form card */}
          <Reveal className="lg:col-span-3">
            <div className="rounded-[2rem] border border-teal-100 bg-white p-6 shadow-xl shadow-teal-900/10 md:p-8">
              {/* Tabs — ناوبری کیبورد فلش راست/چپ مطابق الگوی ARIA */}
              <div
                className="mb-7 grid grid-cols-2 gap-1 rounded-2xl bg-teal-50 p-1"
                role="tablist"
                aria-label="رزرو و پیگیری نوبت"
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
                  e.preventDefault();
                  const next = e.key === "Home" ? "book" : e.key === "End" ? "track" : tab === "book" ? "track" : "book";
                  setTab(next);
                  (e.currentTarget.querySelector(`#${next === "book" ? "tab-book" : "tab-track"}`) as HTMLElement | null)?.focus();
                }}
              >
                <button
                  type="button"
                  id="tab-book"
                  role="tab"
                  aria-selected={tab === "book"}
                  aria-controls="panel-book"
                  tabIndex={tab === "book" ? 0 : -1}
                  onClick={() => setTab("book")}
                  className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-all ${
                    tab === "book"
                      ? "bg-white text-primary shadow-md"
                      : "text-teal-700 hover:text-primary"
                  }`}
                >
                  <CalendarClock className="h-4 w-4" />
                  رزرو نوبت جدید
                </button>
                <button
                  type="button"
                  id="tab-track"
                  role="tab"
                  aria-selected={tab === "track"}
                  aria-controls="panel-track"
                  tabIndex={tab === "track" ? 0 : -1}
                  onClick={() => setTab("track")}
                  className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-all ${
                    tab === "track"
                      ? "bg-white text-primary shadow-md"
                      : "text-teal-700 hover:text-primary"
                  }`}
                >
                  <Search className="h-4 w-4" />
                  پیگیری نوبت
                </button>
              </div>

              {tab === "track" ? (
                // ------------------- Tracking tab -------------------
                <div id="panel-track" role="tabpanel" aria-labelledby="tab-track">
                  <form onSubmit={handleTrack} className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      value={trackCode}
                      onChange={(e) => setTrackCode(e.target.value)}
                      placeholder="کد پیگیری، مثلاً DM-123456"
                      dir="ltr"
                      aria-label="کد پیگیری نوبت"
                      className={`${inputClass} text-center font-bold tracking-widest`}
                    />
                    <button
                      type="submit"
                      disabled={tracking}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3 text-sm font-extrabold text-primary-foreground shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700 disabled:opacity-70"
                    >
                      {tracking ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      جستجو
                    </button>
                  </form>

                  {trackResult && !trackResult.found && (
                    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50/60 p-5 text-sm leading-7 text-red-800">
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                      نوبتی با این کد پیگیری ثبت نشده است. کد را از پیام ثبت نوبت بررسی کنید
                      یا با پذیرش کلینیک تماس بگیرید.
                    </div>
                  )}

                  {trackResult?.found && trackResult.appointment && (
                    <div className="mt-6 rounded-3xl border border-teal-100 bg-teal-50/40 p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                          وضعیت نوبت شما
                        </h3>
                        <span
                          className={`rounded-full border px-4 py-1.5 text-xs font-extrabold ${
                            statusBadge[trackResult.appointment.status] ??
                            "border-gray-200 bg-gray-50 text-gray-700"
                          }`}
                        >
                          {STATUS_LABELS[trackResult.appointment.status]?.label ??
                            trackResult.appointment.status}
                        </span>
                      </div>
                      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
                          <dt className="font-bold text-foreground">کد پیگیری</dt>
                          <dd className="font-black tracking-widest text-primary" dir="ltr">
                            {trackResult.appointment.trackingCode}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
                          <dt className="font-bold text-foreground">نام بیمار</dt>
                          <dd className="text-muted-foreground">
                            {trackResult.appointment.fullName}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
                          <dt className="font-bold text-foreground">تاریخ نوبت</dt>
                          <dd className="text-muted-foreground">
                            {formatJalali(trackResult.appointment.preferredDate)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
                          <dt className="font-bold text-foreground">ساعت</dt>
                          <dd className="font-bold text-primary" dir="ltr">
                            {toFaDigits(trackResult.appointment.preferredTime)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
                          <dt className="font-bold text-foreground">خدمت</dt>
                          <dd className="text-muted-foreground">
                            {trackResult.appointment.service}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
                          <dt className="font-bold text-foreground">شماره تماس</dt>
                          <dd className="text-muted-foreground" dir="ltr">
                            {toFaDigits(trackResult.appointment.maskedPhone)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  )}

                  <p className="mt-5 text-xs leading-6 text-muted-foreground">
                    کد پیگیری هنگام ثبت درخواست نوبت نمایش داده می‌شود. اگر کد را ندارید، با
                    پذیرش کلینیک تماس بگیرید.
                  </p>
                </div>
              ) : success ? (
                // ------------------- Success state -------------------
                <div id="panel-book" role="tabpanel" aria-labelledby="tab-book" className="flex flex-col items-center py-8 text-center">
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-50 text-primary">
                    <CheckCircle2 className="h-11 w-11" />
                  </span>
                  <h3 className="mt-5 text-xl font-black text-foreground">
                    درخواست نوبت شما ثبت شد
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
                    منشی کلینیک حداکثر تا چند ساعت آینده برای تأیید نهایی با شما تماس
                    می‌گیرد. کد پیگیری خود را نزد خود نگه دارید:
                  </p>
                  <p
                    className="mt-5 rounded-2xl border-2 border-dashed border-primary/40 bg-teal-50/60 px-8 py-3 text-2xl font-black tracking-widest text-primary"
                    dir="ltr"
                  >
                    {success.trackingCode}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(success.trackingCode)
                        .then(() => toast.success("کد پیگیری کپی شد."),
                              () => toast.error("کپی انجام نشد؛ کد را دستی یادداشت کنید."))
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 underline decoration-teal-300 underline-offset-4 transition-colors hover:text-primary"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    کپی کد پیگیری
                  </button>
                  <button
                    type="button"
                    onClick={() => setSuccess(null)}
                    className="mt-7 rounded-full border border-teal-200 px-6 py-2.5 text-sm font-bold text-teal-800 transition-colors hover:border-primary hover:text-primary"
                  >
                    ثبت نوبت جدید
                  </button>
                </div>
              ) : (
                // ------------------- Booking form -------------------
                <div id="panel-book" role="tabpanel" aria-labelledby="tab-book">
                <form onSubmit={handleSubmit} noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="fullName" className="mb-2 block text-sm font-bold text-foreground">
                        نام و نام خانوادگی <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={form.fullName}
                        onChange={update("fullName")}
                        placeholder="مثلاً: زهرا حسینی"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="mb-2 block text-sm font-bold text-foreground">
                        شماره تماس <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        autoComplete="tel"
                        required
                        value={form.phone}
                        onChange={update("phone")}
                        placeholder="09xxxxxxxxx"
                        aria-describedby="phone-hint"
                        className={`${inputClass} text-center`}
                      />
                      <p id="phone-hint" className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
                        شماره ۱۱ رقمی با ۰۹ شروع می‌شود؛ ارقام فارسی هم پذیرفته می‌شود.
                      </p>
                    </div>
                    <div>
                      <label htmlFor="service" className="mb-2 block text-sm font-bold text-foreground">
                        نوع خدمت <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="service"
                        required
                        value={form.service}
                        onChange={update("service")}
                        className={inputClass}
                      >
                        <option value="" disabled>
                          انتخاب کنید…
                        </option>
                        {serviceOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="block text-sm font-bold text-foreground">
                          تاریخ مورد نظر <span className="text-red-500">*</span>
                        </span>
                        {form.preferredDate && (
                          <span className="rounded-full bg-teal-50 px-3 py-1 text-[11px] font-extrabold text-primary">
                            {formatJalaliFull(isoToJalali(form.preferredDate))}
                          </span>
                        )}
                      </div>
                      <JalaliCalendar
                        value={form.preferredDate}
                        onChange={(iso) => setForm((f) => ({ ...f, preferredDate: iso, preferredTime: "" }))}
                        disableFriday
                        disablePast
                      />
                      <select
                        id="date"
                        required
                        aria-label="تاریخ انتخاب‌شده"
                        value={form.preferredDate}
                        onChange={update("preferredDate")}
                        className={`${inputClass} mt-3`}
                      >
                        <option value="" disabled>
                          انتخاب کنید…
                        </option>
                        {dateOptions.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="mb-2 flex items-center justify-between">
                        <label htmlFor="time" className="block text-sm font-bold text-foreground">
                          ساعت پیشنهادی <span className="text-red-500">*</span>
                        </label>
                        {form.preferredDate && !slotsLoading && (
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-primary">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                            ظرفیت زنده
                          </span>
                        )}
                      </div>

                      {!form.preferredDate ? (
                        <p className="rounded-xl border border-dashed border-teal-200 bg-teal-50/50 px-4 py-6 text-center text-sm text-muted-foreground">
                          ابتدا تاریخ مورد نظر را انتخاب کنید تا ساعات خالی نمایش داده شود.
                        </p>
                      ) : slotsLoading ? (
                        <div className="flex items-center justify-center gap-2 rounded-xl border border-teal-100 bg-teal-50/40 px-4 py-6 text-sm font-bold text-teal-700">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          در حال دریافت ساعات خالی…
                        </div>
                      ) : slots && slots.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-red-200 bg-red-50/50 px-4 py-6 text-center text-sm text-red-700">
                          برای این روز ظرفیت خالی باقی نمانده یا کلینیک تعطیل است.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                          {slots?.map((s) => (
                            <button
                              key={s.time}
                              type="button"
                              disabled={s.full}
                              onClick={() =>
                                setForm((f) => ({ ...f, preferredTime: s.time }))
                              }
                              className={`relative rounded-xl border px-2 py-2.5 text-sm font-bold transition-all ${
                                form.preferredTime === s.time
                                  ? "border-primary bg-primary text-primary-foreground shadow-md shadow-teal-600/25"
                                  : s.full
                                    ? "cursor-not-allowed border-teal-50 bg-teal-50/60 text-muted-foreground/60 line-through decoration-red-400"
                                    : "border-teal-100 bg-white text-foreground hover:border-primary hover:text-primary"
                              }`}
                              aria-pressed={form.preferredTime === s.time}
                              title={s.full ? "ظرفیت تکمیل" : `${s.remaining} نوبت خالی`}
                            >
                              {slotFaLabel(s.time)}
                              {s.full ? (
                                <span className="absolute -top-2 start-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-black text-white no-underline">
                                  تکمیل
                                </span>
                              ) : s.remaining <= 2 ? (
                                <span className="absolute -top-2 start-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-white">
                                  {toFaDigits(String(s.remaining))} باقی
                                </span>
                              ) : null}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="message" className="mb-2 block text-sm font-bold text-foreground">
                        توضیحات (اختیاری)
                      </label>
                      <textarea
                        id="message"
                        rows={3}
                        value={form.message}
                        onChange={update("message")}
                        placeholder="اگر درد یا نگرانی خاصی دارید، اینجا بنویسید…"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-8 py-4 text-base font-extrabold text-primary-foreground shadow-xl shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        در حال ثبت…
                      </>
                    ) : (
                      <>
                        <Send className="h-5 w-5" />
                        ثبت درخواست نوبت
                      </>
                    )}
                  </button>
                  <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                    اطلاعات شما کاملاً محرمانه است و فقط برای هماهنگی نوبت استفاده می‌شود.
                  </p>
                </form>
                </div>
              )}
            </div>
          </Reveal>

          {/* Side info */}
          <Reveal delay={0.12} className="lg:col-span-2">
            <div className="flex h-full flex-col gap-5">
              <div className="rounded-[2rem] bg-gradient-to-br from-teal-700 to-teal-900 p-7 text-white shadow-xl shadow-teal-900/20">
                <h3 className="flex items-center gap-2 text-lg font-extrabold">
                  <Clock className="h-5 w-5 text-teal-300" />
                  ساعات کاری کلینیک
                </h3>
                <ul className="mt-5 space-y-3">
                  {workingHours.map((w) => (
                    <li
                      key={w.day}
                      className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm backdrop-blur"
                    >
                      <span className="font-bold">{w.day}</span>
                      <span className="text-teal-100">{w.time}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex-1 rounded-[2rem] border border-teal-100 bg-white p-7 shadow-lg shadow-teal-900/5">
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-foreground">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                  تماس مستقیم
                </h3>
                <div className="mt-4 space-y-3">
                  <a
                    href="tel:+989105306142"
                    className="flex items-center gap-3 rounded-2xl bg-teal-50/70 p-4 transition-colors hover:bg-teal-50"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                      <Phone className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-xs text-muted-foreground">تلفن پذیرش و اورژانس</span>
                      <span className="block text-sm font-extrabold text-foreground" dir="ltr">
                        09105306142
                      </span>
                    </span>
                  </a>
                  <div className="flex items-center gap-3 rounded-2xl bg-teal-50/70 p-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-xs text-muted-foreground">آدرس مطب</span>
                      <span className="block text-sm font-bold leading-6 text-foreground">
                        تهران، منطقه ۲۲، شهرک چیتگر — کد پلاس P6XX+G5J
                      </span>
                    </span>
                  </div>
                </div>
                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-dashed border-teal-300 bg-teal-50/50 p-4 text-xs leading-6 text-teal-900">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  اولین معاینه و طرح درمان برای بیماران جدید کاملاً رایگان است. کافیست در
                  فرم، گزینه «معاینه و مشاوره» را انتخاب کنید.
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-[2rem] border border-teal-100 bg-white p-5 shadow-lg shadow-teal-900/5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <CalendarClock className="h-6 w-6" />
                </span>
                <p className="text-sm font-bold leading-6 text-foreground">
                  میانگین زمان انتظار برای اولین ویزیت:
                  <span className="text-primary"> کمتر از ۴۸ ساعت</span>
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
