"use client";

import { motion } from "framer-motion";
import { useCallback, useState } from "react";
import {
  BellRing,
  BadgeCheck,
  CircleCheck,
  ClipboardCheck,
  Download,
  Gift,
  Loader2,
  Search,
  Smartphone,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";
import { Tilt3D } from "./tilt";
import { faNum } from "@/lib/jalali";

/**
 * بنر بزرگ تبلیغ تخفیف + راستی‌آزمایی و پیگیری کد:
 *  ۱) نصب اپ  ۲) فعال‌سازی اعلان  ۳) صدور کد  ۴) استفاده در پذیرش
 * کد در سرور ثبت می‌شود و نصب/اعلان واقعاً راستی‌آزمایی می‌شوند؛
 * کاربر با کدش می‌تواند وضعیت دقیق را همین‌جا پیگیری کند.
 */

type TrackStatus = {
  installVerified: boolean;
  pushVerified: boolean;
  redeemed: boolean;
};

type TrackResult = {
  ok: boolean;
  code: string;
  discount: number;
  phone: string;
  status: TrackStatus;
  timeline: { ev: string; label: string; at: string }[];
  error?: string;
};

const steps = [
  { icon: Download, title: "نصب اپلیکیشن", desc: "کلینیک را روی گوشی خود نصب کنید" },
  { icon: BellRing, title: "فعال‌سازی اعلان", desc: "اجازهٔ اعلان را بزنید تا تخفیف قطعی شود" },
  { icon: Gift, title: "دریافت کد تخفیف", desc: "کد اختصاصی MINA فوراً صادر و پیامک می‌شود" },
  { icon: Store, title: "استفاده در پذیرش", desc: "کد را در پذیرش بدهید؛ قابل راستی‌آزمایی است" },
];

function faDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function PromoBanner() {
  const [code, setCode] = useState("");
  const [tracking, setTracking] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);

  const openInstallPopup = useCallback(() => {
    window.dispatchEvent(new CustomEvent("mina:open-install-popup"));
  }, []);

  async function trackCode(e: React.FormEvent) {
    e.preventDefault();
    const raw = code.trim();
    if (raw.length < 4) {
      toast.error("کد تخفیف را کامل وارد کنید (مثلاً MINA-A2B4).");
      return;
    }
    setTracking(true);
    setResult(null);
    try {
      const res = await fetch(`/api/promo?code=${encodeURIComponent(raw)}`);
      const data: TrackResult = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "کد یافت نشد.");
        setResult(data.ok ? null : data);
      } else {
        setResult(data);
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد.");
    } finally {
      setTracking(false);
    }
  }

  return (
    <section id="discount" className="relative overflow-hidden py-20 md:py-24">
      {/* پس‌زمینهٔ اورورا زنده */}
      <div className="aurora-bg absolute inset-0 -z-10" aria-hidden="true" />
      <div className="dot-pattern absolute inset-0 -z-10 opacity-40" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="پیشنهاد ویژه"
          title="۱۵٪ تخفیف نصب اپلیکیشن —"
          highlight="واقعی و قابل راستی‌آزمایی"
          description="اپلیکیشن کلینیک را نصب کنید، اعلان‌ها را روشن کنید و کد تخفیف اختصاصی بگیرید؛ کد شما در سیستم کلینیک ثبت و تا لحظهٔ استفاده قابل پیگیری است."
        />

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-5">
          {/* کارت اصلی تخفیف */}
          <Reveal className="lg:col-span-3">
            <Tilt3D intensity={5}>
              <div className="glow-border relative overflow-hidden rounded-[2rem] bg-gradient-to-bl from-teal-600 via-teal-700 to-violet-800 p-8 text-white md:p-10">
                <div className="dot-pattern absolute inset-0 opacity-15" aria-hidden="true" />
                {/* نشان درصد — چرخش آرام */}
                <motion.div
                  animate={{ rotate: [0, 6, 0, -6, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute end-6 top-6 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 shadow-2xl shadow-amber-900/40 md:h-28 md:w-28"
                  aria-hidden="true"
                >
                  <span className="text-3xl font-black text-white drop-shadow md:text-4xl">۱۵٪</span>
                  <span className="text-[10px] font-black text-amber-50">تخفیف</span>
                </motion.div>

                <p className="flex items-center gap-2 text-sm font-bold text-teal-100">
                  <Gift className="h-4 w-4" /> هدیهٔ نصب اپلیکیشن کلینیک
                </p>
                <h3 className="mt-3 max-w-md text-2xl font-black leading-relaxed md:text-3xl">
                  نصب کن، اعلان را روشن کن،
                  <span className="gradient-text"> ۱۵٪ کمتر پرداخت کن</span>
                </h3>
                <p className="mt-4 max-w-lg text-sm leading-7 text-teal-100/90">
                  کد تخفیف شما فقط پس از <b>نصب واقعی اپلیکیشن</b> و <b>فعال‌سازی اعلان‌ها</b> کامل
                  می‌شود و همین وضعیت در سیستم پذیرش ثبت و قابل بررسی است — کد کاغذی و قابل
                  جعل نیست.
                </p>

                {/* گام‌ها */}
                <ol className="mt-7 grid gap-3 sm:grid-cols-2">
                  {steps.map((s, i) => (
                    <li
                      key={s.title}
                      className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm transition-colors hover:bg-white/15"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                        <s.icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-black">
                          <span className="me-1.5 text-amber-300">{faNum(i + 1)}.</span>
                          {s.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-teal-100/80">{s.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <button
                  type="button"
                  onClick={openInstallPopup}
                  className="shine relative mt-8 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-l from-amber-400 to-amber-500 px-8 py-4 text-base font-black text-white shadow-xl shadow-amber-900/30 transition-all hover:-translate-y-0.5 hover:brightness-110 sm:w-auto"
                >
                  <Download className="h-5 w-5" />
                  نصب و دریافت کد تخفیف
                </button>
                <p className="mt-3 text-xs text-teal-100/75">
                  یادآوری تخفیف‌ها و نوبت شما هم از طریق اعلان روی گوشی‌تان ارسال می‌شود.
                </p>
              </div>
            </Tilt3D>
          </Reveal>

          {/* پیگیری و راستی‌آزمایی کد */}
          <Reveal delay={0.12} className="lg:col-span-2">
            <div className="rounded-[2rem] border border-teal-100 bg-white p-7 shadow-xl shadow-teal-900/5">
              <h3 className="flex items-center gap-2 text-lg font-black text-foreground">
                <ClipboardCheck className="h-5 w-5 text-primary" />
                پیگیری کد تخفیف
              </h3>
              <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
                کد خود را وارد کنید و وضعیت دقیق آن را ببینید: نصب تأیید شده؟ اعلان فعال است؟
                در پذیرش استفاده شده؟ — همه‌چیز شفاف و ثبت‌شده است.
              </p>

              <form onSubmit={trackCode} className="mt-5">
                <label htmlFor="track-code" className="sr-only">
                  کد تخفیف
                </label>
                <div className="flex gap-2">
                  <input
                    id="track-code"
                    type="text"
                    dir="ltr"
                    inputMode="text"
                    autoComplete="off"
                    placeholder="MINA-XXXX"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="w-full rounded-2xl border border-input bg-white px-4 py-3.5 text-center text-lg font-black tracking-widest shadow-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="submit"
                    disabled={tracking}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-black text-white shadow-lg shadow-teal-700/25 transition-all hover:bg-teal-700 disabled:opacity-60"
                    aria-label="بررسی کد تخفیف"
                  >
                    {tracking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    بررسی
                  </button>
                </div>
              </form>

              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 rounded-2xl border border-teal-100 bg-teal-50/50 p-4"
                >
                  {result.ok ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-black text-amber-600" dir="ltr">
                          {result.code}
                        </span>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-700">
                          {faNum(result.discount)}٪ تخفیف
                        </span>
                      </div>

                      <ul className="mt-4 space-y-2.5 text-[13px] font-bold">
                        <li className="flex items-center gap-2">
                          {result.status.installVerified ? (
                            <CircleCheck className="h-4 w-4 text-teal-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-amber-500" />
                          )}
                          <span className={result.status.installVerified ? "text-teal-800" : "text-muted-foreground"}>
                            نصب اپلیکیشن {result.status.installVerified ? "تأیید شده" : "هنوز ثبت نشده"}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          {result.status.pushVerified ? (
                            <CircleCheck className="h-4 w-4 text-teal-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-amber-500" />
                          )}
                          <span className={result.status.pushVerified ? "text-teal-800" : "text-muted-foreground"}>
                            اعلان‌ها {result.status.pushVerified ? "فعال شده" : "هنوز خاموش"}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          {result.status.redeemed ? (
                            <BadgeCheck className="h-4 w-4 text-violet-600" />
                          ) : (
                            <CircleCheck className="h-4 w-4 text-teal-600" />
                          )}
                          <span className="text-foreground">
                            {result.status.redeemed ? "در پذیرش استفاده شده" : "آمادهٔ استفاده در پذیرش"}
                          </span>
                        </li>
                      </ul>

                      {result.timeline.length > 0 && (
                        <ol className="mt-4 space-y-2 border-t border-teal-100 pt-3">
                          {result.timeline.map((ev, i) => (
                            <li key={i} className="flex items-start justify-between gap-2 text-[11px]">
                              <span className="font-bold text-teal-900">{ev.label}</span>
                              <span className="shrink-0 text-muted-foreground">{faDate(ev.at)}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
                        این وضعیت همان چیزی است که پذیرش کلینیک هنگام اعمال تخفیف بررسی می‌کند.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm font-bold text-destructive">
                      {result.error ?? "کد یافت نشد."}
                    </p>
                  )}
                </motion.div>
              )}

              <div className="mt-6 rounded-2xl bg-gradient-to-l from-teal-50 to-violet-50 p-4 text-[12px] leading-6 text-muted-foreground">
                <b className="text-foreground">پذیرش کلینیک:</b> هنگام مراجعه، کد بیمار را بررسی و
                پس از اعمال تخفیف، استفادهٔ آن در سیستم ثبت می‌شود تا هیچ کد دوبار استفاده نشود.
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
