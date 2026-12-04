"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BellRing,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Loader2,
  Lock,
  LogOut,
  Megaphone,
  RefreshCw,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { STATUS_LABELS, toFaDigits } from "@/lib/clinic";

/**
 * Receptionist panel (پنل منشی) — opens when URL hash is "#admin".
 * Lives on the same page as an overlay; session key kept in sessionStorage.
 * The admin key is configured on the server via the ADMIN_PASSWORD env var
 * (never hardcode or display it here).
 */

interface Appointment {
  id: string;
  trackingCode: string;
  fullName: string;
  phone: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  message: string | null;
  status: string;
  createdAt: string;
}

interface Stats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  today: number;
  upcoming: number;
}

const FILTERS = [
  { key: "all", label: "همه" },
  { key: "pending", label: "در انتظار تأیید" },
  { key: "confirmed", label: "تأیید شده" },
  { key: "completed", label: "انجام شده" },
  { key: "cancelled", label: "لغو شده" },
] as const;

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-teal-50 text-teal-700 border-teal-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  completed: "bg-gray-100 text-gray-700 border-gray-200",
};

function faJalali(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${iso}T00:00:00`));
  } catch {
    return iso;
  }
}

export function AdminPanel() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(false);

  const [rows, setRows] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // ارسال اعلان گروهی
  const [tab, setTab] = useState<"appointments" | "broadcast">("appointments");
  const [bcTitle, setBcTitle] = useState("");
  const [bcBody, setBcBody] = useState("");
  const [bcUrl, setBcUrl] = useState("");
  const [bcSending, setBcSending] = useState(false);

  // Open when navigating to #admin (also handles back/forward)
  useEffect(() => {
    const sync = () => setOpen(window.location.hash === "#admin");
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const load = useCallback(async (key: string, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/appointments", {
        headers: { "x-admin-key": key },
        cache: "no-store",
      });
      if (res.status === 401) {
        sessionStorage.removeItem("adminKey");
        setAuthed(false);
        toast.error("کلید مدیریت نامعتبر است.");
        return;
      }
      const data = await res.json();
      if (data.ok) {
        setRows(data.appointments);
        setStats(data.stats);
        setAuthed(true);
      } else {
        toast.error(data.error ?? "خطا در دریافت داده‌ها");
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Auto-login from sessionStorage when opened
  useEffect(() => {
    if (!open) return;
    const saved = sessionStorage.getItem("adminKey");
    if (saved) void load(saved, true);
  }, [open, load]);

  function close() {
    setOpen(false);
    setPassword("");
    if (window.location.hash === "#admin") {
      history.replaceState(null, "", window.location.pathname);
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (checking) return;
    setChecking(true);
    await load(password.trim());
    if (sessionStorage.getItem("adminKey")) {
      setPassword("");
      toast.success("خوش آمدید! پنل منشی آماده است.");
    } else {
      sessionStorage.setItem("adminKey", password.trim());
    }
    setChecking(false);
  }

  async function mutate(id: string, action: "confirm" | "complete" | "cancel" | "delete") {
    if (busyId) return;
    const key = sessionStorage.getItem("adminKey") ?? "";
    if (action === "delete" && !confirm("این نوبت برای همیشه حذف شود؟")) return;

    setBusyId(id);
    try {
      const res =
        action === "delete"
          ? await fetch("/api/admin/appointments", {
              method: "DELETE",
              headers: { "Content-Type": "application/json", "x-admin-key": key },
              body: JSON.stringify({ id }),
            })
          : await fetch("/api/admin/appointments", {
              method: "PATCH",
              headers: { "Content-Type": "application/json", "x-admin-key": key },
              body: JSON.stringify({
                id,
                status:
                  action === "confirm"
                    ? "confirmed"
                    : action === "complete"
                      ? "completed"
                      : "cancelled",
              }),
            });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "عملیات ناموفق بود.");
        return;
      }
      toast.success(
        action === "delete"
          ? "نوبت حذف شد."
          : action === "confirm"
            ? "نوبت تأیید شد؛ وضعیت برای بیمار قابل مشاهده است."
            : action === "complete"
              ? "نوبت به «انجام شده» تغییر یافت."
              : "نوبت لغو شد و ظرفیت آن آزاد گشت."
      );
      await load(key, true);
    } catch {
      toast.error("ارتباط با سرور برقرار نشد.");
    } finally {
      setBusyId(null);
    }
  }

  if (!open) return null;

  async function handleBroadcast(e: React.FormEvent) {
    e.preventDefault();
    if (bcSending) return;
    if (bcTitle.trim().length < 2 || bcBody.trim().length < 2) {
      toast.error("عنوان و متن اعلان را کامل کنید.");
      return;
    }
    setBcSending(true);
    try {
      const key = sessionStorage.getItem("adminKey") ?? "";
      const res = await fetch("/api/push/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify({ title: bcTitle.trim(), body: bcBody.trim(), url: bcUrl.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "ارسال اعلان ناموفق بود.");
        return;
      }
      toast.success(data.message);
      setBcTitle("");
      setBcBody("");
      setBcUrl("");
    } catch {
      toast.error("ارتباط با سرور برقرار نشد.");
    } finally {
      setBcSending(false);
    }
  }

  const visible =
    filter === "all" ? rows : rows.filter((r) => r.status === filter);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-teal-950/60 p-3 backdrop-blur-sm md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="پنل مدیریت نوبت‌های منشی"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[1.75rem] border border-teal-100 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-teal-100 bg-gradient-to-l from-teal-50 to-white px-5 py-4 md:px-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-teal-600/30">
              <ClipboardList className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-foreground md:text-lg">
                پنل مدیریت نوبت‌ها — منشی کلینیک
              </h2>
              <p className="text-xs text-muted-foreground">
                تأیید، لغو و پیگیری درخواست‌های رزرو آنلاین بیماران
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {authed && (
              <>
                <button
                  type="button"
                  onClick={() => load(sessionStorage.getItem("adminKey") ?? "")}
                  aria-label="به‌روزرسانی فهرست"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200 bg-white text-teal-700 transition-colors hover:border-primary hover:text-primary"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.removeItem("adminKey");
                    setAuthed(false);
                    setRows([]);
                    setStats(null);
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  خروج
                </button>
              </>
            )}
            <button
              type="button"
              onClick={close}
              aria-label="بستن پنل"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-950/5 text-teal-900 transition-colors hover:bg-teal-950/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!authed ? (
          <form onSubmit={handleLogin} className="mx-auto w-full max-w-sm px-6 py-14 text-center">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-teal-50 text-primary">
              <Lock className="h-7 w-7" />
            </span>
            <h3 className="text-lg font-extrabold text-foreground">ورود منشی</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              برای مشاهده و مدیریت نوبت‌ها، کلید مدیریت را وارد کنید.
            </p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="کلید مدیریت"
              aria-label="کلید مدیریت"
              autoComplete="current-password"
              className="mt-6 w-full rounded-xl border border-input bg-white px-4 py-3 text-center font-bold tracking-wider shadow-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <button
              type="submit"
              disabled={checking || password.trim() === ""}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-extrabold text-primary-foreground shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700 disabled:opacity-60"
            >
              {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              ورود به پنل
            </button>
            <p className="mt-5 text-[11px] leading-5 text-muted-foreground">
              کلید ورود توسط مدیر سایت روی سرور با متغیر محیطی
              <span className="font-mono font-bold" dir="ltr"> ADMIN_PASSWORD </span>
              تنظیم می‌شود.
            </p>
          </form>
        ) : (
          <>
            {/* Stats */}
            {stats && (
              <div className="grid grid-cols-2 gap-3 border-b border-teal-100 bg-teal-50/50 px-5 py-4 sm:grid-cols-3 md:grid-cols-6 md:px-7">
                {[
                  { label: "کل نوبت‌ها", value: stats.total, icon: ClipboardList },
                  { label: "در انتظار تأیید", value: stats.pending, icon: Clock3, accent: "text-amber-600" },
                  { label: "تأیید شده", value: stats.confirmed, icon: CheckCircle2, accent: "text-teal-600" },
                  { label: "نوبت‌های امروز", value: stats.today, icon: CalendarDays, accent: "text-primary" },
                  { label: "پیش‌رو", value: stats.upcoming, icon: CalendarDays },
                  { label: "لغو شده", value: stats.cancelled, icon: XCircle, accent: "text-red-500" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border border-teal-100 bg-white px-3 py-2.5 text-center shadow-sm"
                  >
                    <s.icon className={`mx-auto h-4 w-4 ${s.accent ?? "text-teal-500"}`} />
                    <p className="mt-1 text-lg font-extrabold leading-6 text-foreground">
                      {toFaDigits(String(s.value))}
                    </p>
                    <p className="text-[10px] font-bold text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tabs: نوبت‌ها / ارسال اعلان */}
            <div className="flex gap-2 px-5 pt-4 md:px-7">
              <button
                type="button"
                onClick={() => setTab("appointments")}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
                  tab === "appointments" ? "bg-teal-950 text-white shadow-md" : "bg-teal-50 text-teal-700 hover:bg-teal-100"
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                نوبت‌ها
              </button>
              <button
                type="button"
                onClick={() => setTab("broadcast")}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
                  tab === "broadcast" ? "bg-teal-950 text-white shadow-md" : "bg-teal-50 text-teal-700 hover:bg-teal-100"
                }`}
              >
                <Megaphone className="h-3.5 w-3.5" />
                ارسال اعلان به نصب‌کننده‌ها
              </button>
            </div>

            {tab === "broadcast" ? (
              <form onSubmit={handleBroadcast} className="mx-auto w-full max-w-lg px-5 py-6 md:px-7">
                <div className="rounded-3xl border border-teal-100 bg-teal-50/40 p-5">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                    <BellRing className="h-4 w-4 text-primary" />
                    اعلان فوری برای همهٔ کاربرانی که اپ را نصب کرده‌اند
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    اعلان روی گوشی فرد نمایش داده می‌شود و با لمس آن، لینک مورد نظر (مثلاً بنر تخفیف یا صفحهٔ رزرو) باز می‌شود.
                  </p>
                  <label htmlFor="bc-title" className="mt-4 mb-1.5 block text-xs font-bold text-foreground">عنوان اعلان</label>
                  <input
                    id="bc-title"
                    value={bcTitle}
                    onChange={(e) => setBcTitle(e.target.value)}
                    placeholder="مثلاً: تا پایان هفته ۱۵٪ تخفیف ویژه ایمپلنت!"
                    className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-sm font-bold outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <label htmlFor="bc-body" className="mt-3 mb-1.5 block text-xs font-bold text-foreground">متن اعلان</label>
                  <textarea
                    id="bc-body"
                    value={bcBody}
                    onChange={(e) => setBcBody(e.target.value)}
                    rows={3}
                    placeholder="جزئیات تخفیف یا خبر مهم را اینجا بنویسید…"
                    className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <label htmlFor="bc-url" className="mt-3 mb-1.5 block text-xs font-bold text-foreground">
                    لینک مقصد هنگام لمس (اختیاری)
                  </label>
                  <input
                    id="bc-url"
                    value={bcUrl}
                    onChange={(e) => setBcUrl(e.target.value)}
                    dir="ltr"
                    placeholder="/#booking یا /?promo=15"
                    className="w-full rounded-xl border border-input bg-white px-4 py-2.5 text-sm font-mono outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="submit"
                    disabled={bcSending}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-teal-600 to-violet-700 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-teal-700/25 transition-all hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {bcSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Megaphone className="h-4 w-4" />}
                    ارسال به همهٔ دستگاه‌ها
                  </button>
                </div>
              </form>
            ) : (
            <>
            {/* Filters */}
            <div className="flex flex-wrap gap-2 px-5 pt-4 md:px-7">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition-all ${
                    filter === f.key
                      ? "bg-primary text-primary-foreground shadow-md shadow-teal-600/25"
                      : "bg-teal-50 text-teal-700 hover:bg-teal-100"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* List */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-3 md:px-7">
              {visible.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-14 text-center">
                  <ClipboardList className="h-10 w-10 text-teal-200" />
                  <p className="text-sm font-bold text-muted-foreground">
                    نوبتی در این دسته وجود ندارد.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {visible.map((r) => (
                    <li
                      key={r.id}
                      className="rounded-2xl border border-teal-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-extrabold text-foreground">{r.fullName}</h4>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${statusStyles[r.status] ?? ""}`}
                            >
                              {STATUS_LABELS[r.status]?.label ?? r.status}
                            </span>
                            <span className="font-mono text-[10px] font-bold text-muted-foreground" dir="ltr">
                              {r.trackingCode}
                            </span>
                          </div>
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-bold text-primary">{r.service}</span>
                            <span>{faJalali(r.preferredDate)}</span>
                            <span>ساعت {toFaDigits(r.preferredTime)}</span>
                            <span dir="ltr" className="font-mono">{r.phone}</span>
                          </p>
                          {r.message && (
                            <p className="mt-1.5 rounded-lg bg-teal-50/70 px-3 py-1.5 text-xs leading-5 text-teal-900">
                              {r.message}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          {r.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => mutate(r.id, "confirm")}
                              disabled={busyId === r.id}
                              className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-[11px] font-extrabold text-primary-foreground shadow-sm transition-all hover:bg-teal-700 disabled:opacity-60"
                            >
                              {busyId === r.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3 w-3" />
                              )}
                              تأیید
                            </button>
                          )}
                          {(r.status === "pending" || r.status === "confirmed") && (
                            <>
                              <button
                                type="button"
                                onClick={() => mutate(r.id, "complete")}
                                disabled={busyId === r.id}
                                className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-[11px] font-bold text-teal-700 transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
                              >
                                انجام شد
                              </button>
                              <button
                                type="button"
                                onClick={() => mutate(r.id, "cancel")}
                                disabled={busyId === r.id}
                                className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-[11px] font-bold text-amber-700 transition-colors hover:bg-amber-50 disabled:opacity-60"
                              >
                                لغو
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => mutate(r.id, "delete")}
                            disabled={busyId === r.id}
                            aria-label={`حذف نوبت ${r.trackingCode}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-2 text-[11px] font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                          >
                            <Trash2 className="h-3 w-3" />
                            حذف
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
