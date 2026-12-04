"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, BellRing, CalendarCheck, Check, Copy, Download, Gift,
  Loader2, Smartphone, X, Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Logo3D } from "./logo-3d";
import { Mascot } from "./mascot";
import { faNum } from "@/lib/jalali";

/**
 * پاپ‌آپ مهندسی‌شدهٔ «نصب اپلیکیشن + تخفیف تا ۱۵٪ + اتصال اعلان»
 * - گرفتن رویداد beforeinstallprompt (اندروید/دسکتاپ کروم)
 * - راهنمای iOS (افزودن به صفحه اصلی)
 * - ثبت شماره موبایل → صدور کد تخفیف → ارسال پیامک (کاوه‌نگار) + نمایش آنی
 * - اتصال Web Push پس از نصب یا اولین بازدید — دائمی روی گوشی کاربر
 */

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const LS = {
  dismissedAt: "minaPwaDismissedAt",
  installed: "minaPwaInstalled",
  code: "minaPromoCode",
  discount: "minaPromoDiscount",
  pushOn: "minaPushOn",
  seen: "minaPwaSeenOnce",
};

const DISMISS_COOLDOWN = 24 * 60 * 60 * 1000; // یک روز

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  const arr = new Uint8Array(raw.length) as Uint8Array<ArrayBuffer>;
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

type Step = "install" | "phone" | "done";

/** فرمت ارسال درخواست راستی‌آزمایی کد تخفیف به سرور */
async function verifyPromo(payload: {
  code: string;
  kind: "install" | "push";
  endpoint?: string;
  standalone?: boolean;
}): Promise<{ ok: boolean; status?: { installVerified: boolean; pushVerified: boolean; redeemed: boolean } } | null> {
  try {
    const res = await fetch("/api/promo/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data.ok) return data;
    return null;
  } catch {
    return null;
  }
}

export function PwaInstall() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("install");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [discount, setDiscount] = useState<number | null>(null);
  const [pushState, setPushState] = useState<"off" | "on" | "loading">("off");
  const [verified, setVerified] = useState({ install: false, push: false });
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const openedOnce = useRef(false);

  /** ثبت سرویس‌ورکر (شرط اعلان و نصب) */
  const registerSW = useCallback(async () => {
    if (!("serviceWorker" in navigator)) return;
    try {
      await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    } catch {
      /* بی‌صدا — نصب/اعلان بدون SW ممکن نیست ولی سایت سالم می‌ماند */
    }
  }, []);

  /** اتصال اعلان‌ها: مجوز + اشتراک Push + ارسال به سرور */
  const connectNotifications = useCallback(async (phoneForLink?: string | null) => {
    if (pushState === "loading") return;
    setPushState("loading");
    try {
      if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        toast.error("مرورگر شما از اعلان پشتیبانی نمی‌کند.");
        setPushState("off");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast.info("اعلان‌ها خاموش ماند؛ هر زمان خواستید از آیکون قفل کنار آدرس روشن کنید.");
        setPushState("off");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      // کلید عمومی VAPID — از env بیلد؛ اگر env پاک شده بود، مقدار پیشفرض کد استفاده میشود
      const key =
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ??
        "BFnd0qeBHF46NnP66XLVhZDhpyeqO7llTjEUCGVLZTOhYUgdUys6puQvpB-gErlHVthXndJ-nORSu1Y8ZChKQ0s";
      if (!key) throw new Error("no-key");
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON(), phone: (phoneForLink ?? phone) || null }),
      });
      localStorage.setItem(LS.pushOn, "1");
      setPushState("on");
      toast.success("اعلان‌ها وصل شد! تخفیف‌ها و خبرهای کلینیک را همین‌جا می‌گیرید.");
      // راستی‌آزمایی واقعی کد تخفیف: فعال‌شدن اعلان سمت سرور ثبت می‌شود
      const savedCode = localStorage.getItem(LS.code);
      if (savedCode) {
        const v = await verifyPromo({ code: savedCode, kind: "push", endpoint: sub.endpoint });
        if (v?.status) setVerified({ install: v.status.installVerified, push: v.status.pushVerified });
      }
    } catch {
      setPushState("off");
      toast.error("اتصال اعلان انجام نشد؛ بعداً دوباره امتحان کنید.");
    }
  }, [phone, pushState]);

  useEffect(() => {
    void registerSW();

    const standaloneNow =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setStandalone(standaloneNow);
    const installedBefore = localStorage.getItem(LS.installed) === "1";
    setInstalled(installedBefore);
    setCode(localStorage.getItem(LS.code));
    setDiscount(Number(localStorage.getItem(LS.discount)) || null);
    setPushState(localStorage.getItem(LS.pushOn) === "1" ? "on" : "off");
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua) || (ua.includes("mac") && "ontouchend" in document));

    const onBip = (e: Event) => {
      e.preventDefault();
      promptRef.current = e as BeforeInstallPromptEvent;
      setDeferred(e as BeforeInstallPromptEvent);
      // بهترین لحظهٔ پیشنهاد: وقتی مرورگر خودش «قابل نصب» شد
      if (!openedOnce.current && !standaloneNow && !installedBefore) {
        const dismissed = Number(localStorage.getItem(LS.dismissedAt) ?? 0);
        if (Date.now() - dismissed > DISMISS_COOLDOWN) {
          setTimeout(() => setOpen(true), 1200);
          openedOnce.current = true;
          localStorage.setItem(LS.seen, "1");
        }
      }
    };
    const onInstalled = () => {
      localStorage.setItem(LS.installed, "1");
      setInstalled(true);
      setDeferred(null);
      promptRef.current = null;
      toast.success("تبریک! اپلیکیشن کلینیک روی گوشی شما نصب شد.");
      // بعد از نصب: مرحلهٔ ثبت شماره و تخفیف + اتصال اعلان
      setTimeout(() => {
        setStep((s) => (s === "install" ? "phone" : s));
        setOpen(true);
      }, 600);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);

    // اولین بازدید از جست‌وجو/انتخاب سایت → پاپ‌آپ خوش‌آمد
    const firstVisitTimer = setTimeout(() => {
      if (openedOnce.current || standaloneNow || installedBefore) return;
      const dismissed = Number(localStorage.getItem(LS.dismissedAt) ?? 0);
      if (Date.now() - dismissed > DISMISS_COOLDOWN && localStorage.getItem(LS.seen) !== "1") {
        setOpen(true);
        openedOnce.current = true;
        localStorage.setItem(LS.seen, "1");
      }
    }, 6000);

    // باز شدن دستی (از فوتر یا بنرها)
    const onOpen = () => {
      setOpen(true);
      openedOnce.current = true;
    };
    window.addEventListener("mina:open-install-popup", onOpen);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("mina:open-install-popup", onOpen);
      clearTimeout(firstVisitTimer);
    };
  }, [registerSW]);

  useEffect(() => {
    if (!open) return;
    if (installed && step === "install") setStep("phone");
    if (code && step === "install") setStep("done");
  }, [open, installed, code, step]);

  // بازیابی وضعیت راستی‌آزمایی از سرور — وقتی پاپ‌آپ باز می‌شود
  useEffect(() => {
    if (!open || !code) return;
    void (async () => {
      try {
        const res = await fetch(`/api/promo?code=${encodeURIComponent(code)}`);
        const data = await res.json();
        if (res.ok && data.ok) {
          setVerified({
            install: !!data.status?.installVerified,
            push: !!data.status?.pushVerified,
          });
          setDiscount(Number(data.discount) || discount);
        }
      } catch {
        /* بی‌صدا */
      }
    })();
  }, [open, code]);

  function dismiss() {
    setOpen(false);
    localStorage.setItem(LS.dismissedAt, String(Date.now()));
  }

  async function handleInstallClick() {
    const prompt = promptRef.current ?? deferred;
    if (!prompt) {
      // iOS / مرورگرهای بدون beforeinstallprompt → راهنما نمایش داده می‌شود
      return;
    }
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") {
        localStorage.setItem(LS.installed, "1");
        setInstalled(true);
        setStep("phone");
        toast.success("عالی! حالا شماره‌تان را بدهید تا کد تخفیف صادر شود.");
      } else {
        toast.info("هر وقت خواستید، از منوی مرورگر «نصب برنامه» در دسترس است.");
      }
      promptRef.current = null;
      setDeferred(null);
    } catch {
      toast.error("نصب آغاز نشد؛ لطفاً دوباره تلاش کنید.");
    }
  }

  async function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    const cleaned = phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[\s-]/g, "");
    if (!/^09\d{9}$/.test(cleaned)) {
      toast.error("شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleaned, source: installed ? "install" : "visit", installed }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "ثبت شماره انجام نشد.");
        return;
      }
      localStorage.setItem(LS.code, data.code);
      localStorage.setItem(LS.discount, String(data.discount));
      setCode(data.code);
      setDiscount(data.discount);
      setStep("done");
      toast.success(data.already ? "کد تخفیف شما از قبل فعال بود." : "کد تخفیف صادر شد و پیامک می‌شود!");

      // راستی‌آزمایی نصب: فقط وقتی واقعاً در حالت اپِ نصب‌شده هستیم معتبر است
      const standaloneNow =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      if (standaloneNow) {
        const v = await verifyPromo({
          code: data.code,
          kind: "install",
          standalone: true,
        });
        if (v?.status) setVerified({ install: v.status.installVerified, push: v.status.pushVerified });
      }
      // اگر اعلان‌ها از قبل وصل بوده‌اند، همین حالا ثبتشان کنیم
      if (localStorage.getItem(LS.pushOn) === "1" && "serviceWorker" in navigator) {
        try {
          const reg = await navigator.serviceWorker.ready;
          const sub = await reg.pushManager.getSubscription();
          if (sub) {
            const v2 = await verifyPromo({ code: data.code, kind: "push", endpoint: sub.endpoint });
            if (v2?.status) setVerified({ install: v2.status.installVerified, push: v2.status.pushVerified });
          }
        } catch {
          /* بی‌صدا */
        }
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد.");
    } finally {
      setSaving(false);
    }
  }

  function copyCode() {
    if (!code) return;
    navigator.clipboard.writeText(code).then(
      () => toast.success("کد تخفیف کپی شد."),
      () => toast.error("کپی انجام نشد؛ کد را دستی بنویسید.")
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-end justify-center bg-teal-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="پیشنهاد نصب اپلیکیشن کلینیک و تخفیف"
          onClick={(e) => e.target === e.currentTarget && dismiss()}
        >
          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="relative w-full max-w-md overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
          >
            {/* سرصفحهٔ گرادیانی */}
            <div className="relative overflow-hidden bg-gradient-to-bl from-teal-600 via-teal-700 to-violet-800 px-6 pb-8 pt-6 text-white">
              <div className="dot-pattern absolute inset-0 opacity-20" aria-hidden="true" />
              <button
                type="button"
                onClick={dismiss}
                aria-label="بستن"
                className="absolute end-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative flex items-center gap-4">
                <Logo3D className="h-16 w-16 shrink-0" title="لوگوی متحرک کلینیک" />
                <div>
                  <p className="text-xs font-semibold text-teal-100">دندانپزشکی دکتر مینا مازندرانی</p>
                  <h2 className="mt-1 text-xl font-black leading-7">
                    کلینیک را در گوشی‌ات
                    <br />
                    همیشه همراه داشته باش!
                  </h2>
                </div>
              </div>
              {/* نشان طلایی تخفیف */}
              <div className="absolute -bottom-5 start-6 flex items-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-l from-amber-400 to-amber-500 px-4 py-2 shadow-lg shadow-amber-900/30">
                <Gift className="h-5 w-5 text-white" />
                <span className="text-sm font-black text-white drop-shadow">
                  {discount ? `${faNum(discount)}٪` : "تا ۱۵٪"} تخفیف ویژهٔ نصب
                </span>
              </div>
            </div>

            <div className="px-6 pb-6 pt-9">
              {step === "install" && (
                <>
                  <ul className="space-y-2.5 text-[13px] font-semibold text-foreground">
                    <li className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-primary"><Zap className="h-4 w-4" /></span>
                      تا ۱۵٪ تخفیف اختصاصی نصب اپلیکیشن
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-primary"><CalendarCheck className="h-4 w-4" /></span>
                      رزرو نوبت با یک لمس — بدون جست‌وجو و معطلی
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-primary"><BellRing className="h-4 w-4" /></span>
                      اعلان تخفیف‌ها و یادآوری ویزیت، مستقیم روی گوشی شما
                    </li>
                  </ul>

                  {isIOS && !standalone ? (
                    <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 text-[13px] leading-6 text-teal-900">
                      <p className="font-black">نصب روی آیفون و آیپد:</p>
                      <ol className="mt-1.5 list-inside list-decimal space-y-0.5 text-teal-800">
                        <li>روی آیکون اشتراک‌گذاری (مربعی با فلش) در پایین سافاری بزنید</li>
                        <li>گزینهٔ «افزودن به صفحهٔ اصلی» را انتخاب کنید</li>
                        <li>«افزودن» را بزنید — همین!</li>
                      </ol>
                    </div>
                  ) : standalone ? (
                    <p className="mt-5 flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/60 px-4 py-3 text-[13px] font-bold text-teal-800">
                      <Smartphone className="h-4 w-4 text-primary" />
                      اپلیکیشن از قبل روی دستگاه شما نصب است — فقط شماره‌تان را بدهید و کد تخفیف بگیرید.
                    </p>
                  ) : null}

                  <button
                    type="button"
                    onClick={standalone ? () => setStep("phone") : handleInstallClick}
                    disabled={!deferred && !standalone && !isIOS}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-teal-600 to-teal-700 px-6 py-4 text-base font-black text-white shadow-xl shadow-teal-700/30 transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-50"
                  >
                    <Download className="h-5 w-5" />
                    {standalone ? "ثبت شماره و دریافت تخفیف" : "نصب اپلیکیشن و گرفتن تخفیف"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("phone")}
                    className="mt-2 w-full rounded-2xl border border-teal-100 px-6 py-3 text-sm font-bold text-teal-700 transition-colors hover:bg-teal-50"
                  >
                    فعلاً فقط کد تخفیف می‌خواهم
                  </button>
                </>
              )}

              {step === "phone" && (
                <>
                  <p className="text-[13px] leading-6 text-muted-foreground">
                    شماره موبایل خود را وارد کنید تا <b className="text-foreground">کد تخفیف</b> بلافاصله
                    همین‌جا صادر شود و پیامک شود؛ با همین کد در پذیرش کلینیک تا ۱۵٪ پرداخت کمتر می‌کنید.
                  </p>
                  <form onSubmit={handlePhoneSubmit} className="mt-4">
                    <label htmlFor="promo-phone" className="mb-2 block text-sm font-bold text-foreground">
                      شماره موبایل (۰۹…)
                    </label>
                    <input
                      id="promo-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      placeholder="09xxxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-2xl border border-input bg-white px-4 py-3.5 text-center text-lg font-bold tracking-widest shadow-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <button
                      type="submit"
                      disabled={saving || phone.trim().length < 10}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-amber-500 to-amber-600 px-6 py-4 text-base font-black text-white shadow-xl shadow-amber-600/30 transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Gift className="h-5 w-5" />}
                      صدور کد تخفیف
                    </button>
                  </form>
                  <p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">
                    شماره شما فقط برای تخفیف و یادآوری نوبت استفاده می‌شود؛ نه پیام مزاحم.
                  </p>
                </>
              )}

              {step === "done" && code && (
                <>
                  <div className="text-center">
                    <p className="text-sm font-bold text-foreground">کد تخفیف {faNum(discount ?? 15)}٪ شما:</p>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 px-5 py-4 text-center transition-colors hover:bg-amber-100"
                      aria-label="کپی کد تخفیف"
                    >
                      <span className="mx-auto text-2xl font-black tracking-widest text-amber-700" dir="ltr">{code}</span>
                      <Copy className="h-5 w-5 shrink-0 text-amber-600" />
                    </button>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      این کد در سیستم پذیرش کلینیک ثبت شده و قابل راستی‌آزمایی است؛ پیامک آن هم برای شما ارسال می‌شود.
                    </p>
                  </div>

                  {/* راستی‌آزمایی نصب و اعلان — وضعیت واقعی سمت سرور */}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <span
                      className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[12px] font-black ${
                        verified.install ? "bg-teal-600 text-white" : "border border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {verified.install ? <Check className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
                      نصب اپ {verified.install ? "تأیید شد" : "در انتظار"}
                    </span>
                    <span
                      className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[12px] font-black ${
                        verified.push ? "bg-teal-600 text-white" : "border border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {verified.push ? <Check className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                      اعلان‌ها {verified.push ? "فعال شد" : "خاموش"}
                    </span>
                  </div>
                  {!verified.install && (
                    <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                      برای قطعی‌شدن تخفیف، اپلیکیشن را نصب و از خودِ اپ وارد شوید تا «نصب» و «اعلان»
                      هر دو در سیستم ثبت شوند؛ وضعیت کد را می‌توانید از بخش «پیگیری کد تخفیف» صفحهٔ اصلی دنبال کنید.
                    </p>
                  )}

                  <div className="mt-5 rounded-2xl bg-gradient-to-l from-teal-50 to-violet-50 p-4">
                    <p className="flex items-center gap-2 text-[13px] font-black text-foreground">
                      <Bell className="h-4 w-4 text-primary" />
                      اعلان‌های کلینیک را روشن کن
                    </p>
                    <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                      تخفیف‌های محدود، اخبار کلینیک و یادآوری نوبت — دائمی روی گوشی شما، حتی وقتی سایت باز نیست.
                    </p>
                    {pushState === "on" ? (
                      <p className="mt-3 flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white">
                        <Check className="h-4 w-4" /> اعلان‌ها وصل شد — همه‌چیز آماده است!
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void connectNotifications()}
                        disabled={pushState === "loading"}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-teal-700/25 transition-all hover:bg-teal-700 disabled:opacity-60"
                      >
                        {pushState === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
                        اتصال اعلان‌های گوشی
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={dismiss}
                    className="mt-4 w-full rounded-2xl border border-teal-100 px-6 py-3 text-sm font-bold text-teal-700 transition-colors hover:bg-teal-50"
                  >
                    عالی شد، بستن
                  </button>
                </>
              )}
            </div>

            {/* ماسکوت */}
            <div className="pointer-events-none absolute bottom-1 end-3 opacity-90" aria-hidden="true">
              <Mascot className="h-20 w-20" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
