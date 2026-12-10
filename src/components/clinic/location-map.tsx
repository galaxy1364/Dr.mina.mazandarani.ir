"use client";

import { useEffect, useRef, useState } from "react";
import {
  Car,
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Radar,
} from "lucide-react";
import { toast } from "sonner";
import { CLINIC, haversineKm, rideLinks, routeLinks, toFaDigits } from "@/lib/clinic";

declare global {
  interface Window {
    L?: any;
  }
}

const LEAFLET_CSS = "/leaflet/leaflet.css"; // سلف‌هاست — بدون وابستگی به unpkg (تحریم/کندی)
const LEAFLET_JS = "/leaflet/leaflet.js";
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

type MapState = "idle" | "loading" | "ready" | "failed";

export function LocationMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [state, setState] = useState<MapState>("idle");
  const [mapVisible, setMapVisible] = useState(false);
  const [locating, setLocating] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const links = routeLinks();
  const rides = rideLinks();

  /* نقشه فقط وقتی به دید کاربر نزدیک شد بارگذاری می‌شود (Leaflet.js + تایل‌های OSM
     پیش از اسکرول هیچ بایتی نمی‌گیرند — گیت G5: جلوگیری از رقابت پهنای‌باند با LCP). */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMapVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /**
   * Open a ride-hailing deep link (Snapp / Tapsi) with the clinic pre-set
   * as destination. If the app is not installed, falls back to Google Maps
   * directions so the button never dead-ends.
   */
  function openRide(url: string, label: string) {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) {
      toast.info(`روی گوشی، دکمه «${label}» مستقیماً اپلیکیشن را با مقصد کلینیک باز می‌کند.`);
      window.open(links.googleDir, "_blank", "noopener");
      return;
    }
    let leftPage = false;
    const onHide = () => {
      if (document.hidden) leftPage = true;
    };
    document.addEventListener("visibilitychange", onHide);
    window.location.href = url;
    setTimeout(() => {
      document.removeEventListener("visibilitychange", onHide);
      if (!leftPage && !document.hidden) {
        toast.info(`اپلیکیشن ${label} پیدا نشد؛ مسیریابی با گوگل مپ باز شد.`);
        window.open(links.googleDir, "_blank", "noopener");
      }
    }, 1600);
  }

  // Initialize Leaflet map — فقط پس از نزدیک‌شدن به دید (mapVisible)
  useEffect(() => {
    if (!mapVisible) return;
    setState("loading");
    let cancelled = false;

    function injectCss() {
      if (document.getElementById("leaflet-css")) return;
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }

    function init() {
      if (cancelled || !containerRef.current || !window.L) return;
      const L = window.L;
      const { lat, lng } = CLINIC.geo;

      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 16,
        scrollWheelZoom: false,
        attributionControl: true,
      });

      L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map);

      const clinicIcon = L.divIcon({
        className: "",
        html: `
          <div style="position:relative;filter:drop-shadow(0 6px 8px rgba(13,148,136,.45));">
            <div style="width:46px;height:46px;border-radius:16px 16px 16px 4px;transform:rotate(0deg);background:linear-gradient(135deg,#14b8a6,#0f766e);display:flex;align-items:center;justify-content:center;border:3px solid #fff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><path d="M12 3.5c-1.5 0-2.4.8-3.7.8C6 4.3 4.4 6.1 4.4 8.5c0 1.1.3 2.1.7 3.1.4 1 .8 2.1.9 3.3l.4 4.2c.2 1.5 1.3 2.6 2.7 2.6 1.3 0 2.4-1 2.6-2.2l.3-2.1.3 2.1c.2 1.2 1.3 2.2 2.6 2.2 1.4 0 2.5-1.1 2.7-2.6l.4-4.2c.1-1.2.5-2.3.9-3.3.4-1 .7-2 .7-3.1 0-2.4-1.6-4.2-3.9-4.2-1.3 0-2.2-.8-3.7-.8z"/></svg>
            </div>
            <div style="position:absolute;bottom:-10px;left:50%;transform:translateX(-50%);width:18px;height:7px;border-radius:50%;background:rgba(13,148,136,.35);"></div>
          </div>`,
        iconSize: [46, 46],
        iconAnchor: [23, 46],
        popupAnchor: [0, -48],
      });

      L.marker([lat, lng], { icon: clinicIcon })
        .addTo(map)
        .bindPopup(
          `<div dir="rtl" style="font-family:Vazirmatn,sans-serif;text-align:right;">
            <b style="color:#0f766e;">${CLINIC.name}</b><br/>
            <span style="font-size:12px;color:#555;">${CLINIC.address}</span><br/>
            <a href="tel:${CLINIC.phone}" style="font-size:12px;color:#0d9488;"><bdi dir="ltr">${CLINIC.phoneDisplay}</bdi></a>
          </div>`
        )
        .openPopup();

      /* دسترس‌پذیری (گیت G6): نشانگر Leaflet به‌طور پیش‌فرض role="button" بدون نام دارد؛
         نام قابل‌دسترس صریح برای خوانندهٔ صفحه (VoiceOver/TalkBack) اضافه می‌شود. */
      const markerEl = containerRef.current.querySelector(
        ".leaflet-marker-icon[role='button']"
      );
      if (markerEl) {
        markerEl.setAttribute("aria-label", "موقعیت کلینیک روی نقشه — نمایش آدرس و شمارهٔ تماس");
        markerEl.setAttribute("title", "کلینیک دندانپزشکی — آدرس و تماس");
      }

      mapRef.current = map;
      setState("ready");
    }

    injectCss();

    if (window.L) {
      init();
    } else {
      const script = document.createElement("script");
      script.src = LEAFLET_JS;
      script.async = true;
      script.onload = init;
      script.onerror = () => !cancelled && setState("failed");
      document.head.appendChild(script);

      // Graceful fallback if CDN is unreachable
      const timeout = setTimeout(() => {
        if (!cancelled && !mapRef.current) setState("failed");
      }, 12000);

      return () => {
        cancelled = true;
        clearTimeout(timeout);
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }
      };
    }

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mapVisible]);

  /** Locate the visitor and draw the live path to the clinic */
  function locateMe() {
    if (!navigator.geolocation) {
      toast.error("مرورگر شما از دریافت موقعیت پشتیبانی نمی‌کند.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const { lat, lng } = CLINIC.geo;

          if (mapRef.current) {
            const L = window.L;
            const map = mapRef.current;

            const userIcon = L.divIcon({
              className: "",
              html: `<div style="position:relative;">
                <div style="width:18px;height:18px;border-radius:50%;background:#3b82f6;border:3px solid #fff;box-shadow:0 0 0 6px rgba(59,130,246,.25);"></div>
              </div>`,
              iconSize: [18, 18],
              iconAnchor: [9, 9],
            });

            const userMarker = L.marker([latitude, longitude], { icon: userIcon }).addTo(map);
            userMarker.bindPopup(
              `<div dir="rtl" style="font-family:Vazirmatn,sans-serif;"><b>موقعیت شما</b></div>`
            );

            L.polyline(
              [[latitude, longitude], [lat, lng]],
              { color: "#0d9488", weight: 3, dashArray: "8 8", opacity: 0.8 }
            ).addTo(map);

            map.fitBounds(
              L.latLngBounds([[latitude, longitude], [lat, lng]]),
              { padding: [50, 50] }
            );
            map.setZoom(map.getZoom() > 15 ? 15 : map.getZoom());
          }

          const km = haversineKm(latitude, longitude, CLINIC.geo.lat, CLINIC.geo.lng);
          setDistance(km);
          setLocating(false);
          toast.success(
            km < 1
              ? `شما فقط حدود ${toFaDigits(String(Math.round(km * 1000)))} متر از کلینیک فاصله دارید!`
              : `فاصله مستقیم شما تا کلینیک حدود ${toFaDigits(km.toFixed(1))} کیلومتر است.`
          );
        } catch {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        toast.error("دسترسی به موقعیت مکانی داده نشد؛ از دکمه‌های مسیریابی استفاده کنید.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="overflow-hidden rounded-[2rem] border border-teal-100 bg-white shadow-xl shadow-teal-900/10">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-100 bg-gradient-to-l from-teal-50 to-white px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-teal-600/30">
            <Radar className="h-5 w-5" />
            <span className="absolute inset-0 animate-ping rounded-2xl bg-primary/30 [animation-duration:2.5s]" />
          </span>
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
              لوکیشن زنده کلینیک
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-200" />
            </h3>
            <p className="text-xs text-muted-foreground">{CLINIC.addressShort}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-extrabold text-primary-foreground shadow-md shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700 disabled:opacity-70"
          >
            {locating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Compass className="h-3.5 w-3.5" />
            )}
            موقعیت من و مسیر
          </button>
          <a
            href={CLINIC.mapsShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-bold text-teal-800 transition-colors hover:border-primary hover:text-primary"
          >
            <Navigation className="h-3.5 w-3.5" />
            گوگل مپ
          </a>
          <button
            type="button"
            onClick={() => openRide(rides.snapp, "اسنپ")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#00a96e] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-emerald-600/25 transition-all hover:-translate-y-0.5 hover:bg-[#009661]"
          >
            <Car className="h-3.5 w-3.5" />
            اسنپ تا مطب
          </button>
          <button
            type="button"
            onClick={() => openRide(rides.tapsi, "تپسی")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e60054] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-rose-600/25 transition-all hover:-translate-y-0.5 hover:bg-[#cc0049]"
          >
            <Car className="h-3.5 w-3.5" />
            تپسی تا مطب
          </button>
          <a
            href={links.neshan}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-bold text-teal-800 transition-colors hover:border-primary hover:text-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            نشان
          </a>
          <a
            href={links.balad}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-bold text-teal-800 transition-colors hover:border-primary hover:text-primary sm:inline-flex"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            بلد
          </a>
        </div>
      </div>

      {/* Live distance banner */}
      {distance !== null && (
        <div className="flex items-center gap-2 border-b border-teal-100 bg-teal-50/70 px-6 py-2.5 text-sm font-bold text-teal-900">
          <MapPin className="h-4 w-4 text-primary" />
          فاصله مستقیم شما تا کلینیک:
          <span className="text-primary">
            {distance < 1
              ? `${toFaDigits(String(Math.round(distance * 1000)))} متر`
              : `${toFaDigits(distance.toFixed(1))} کیلومتر`}
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            (خط سبز روی نقشه)
          </span>
        </div>
      )}

      {/* Map canvas */}
      <div className="relative">
        <div
          ref={containerRef}
          dir="ltr"
          className="h-[340px] w-full bg-teal-50 md:h-[420px]"
          role="application"
          aria-label="نقشه تعاملی موقعیت کلینیک"
        />

        {state === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_center,#f0fdfa_0%,#ccfbf1_70%)]">
            <span className="flex h-14 w-14 items-center justify-center rounded-3xl bg-primary text-white shadow-lg">
              <MapPin className="h-7 w-7" />
            </span>
            <p className="text-sm font-bold text-teal-800">برای مشاهدهٔ نقشهٔ زنده، به پایین اسکرول کنید…</p>
          </div>
        )}

        {state === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-teal-50/80">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-bold text-teal-800">در حال بارگذاری نقشه زنده…</p>
          </div>
        )}

        {state === "failed" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_center,#ccfbf1_0%,#f0fdfa_70%)] p-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-white shadow-lg">
              <MapPin className="h-8 w-8" />
            </span>
            <div>
              <p className="text-base font-extrabold text-foreground">موقعیت کلینیک روی نقشه</p>
              <p className="mt-1 text-sm text-muted-foreground">{CLINIC.address}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground" dir="ltr">
                {CLINIC.geo.lat}, {CLINIC.geo.lng}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href={links.google}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white"
              >
                مشاهده روی گوگل مپ
              </a>
              <a
                href={links.neshan}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-teal-300 bg-white px-5 py-2.5 text-sm font-bold text-teal-800"
              >
                مسیریابی با نشان
              </a>
            </div>
          </div>
        )}

        {/* Address chip overlay */}
        {state === "ready" && (
          <div className="pointer-events-none absolute bottom-3 start-3 z-[500] max-w-[75%] rounded-2xl border border-teal-100 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur">
            <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              {CLINIC.address}
            </p>
            <a href={`tel:${CLINIC.phone}`} className="mt-0.5 flex items-center gap-1.5 text-[11px] font-bold text-primary" dir="ltr">
              <Phone className="h-3 w-3" />
              {CLINIC.phoneDisplay}
            </a>
          </div>
        )}
      </div>

      {/* Access info strip */}
      <div className="grid gap-3 border-t border-teal-100 bg-white px-6 py-4 text-xs leading-6 text-muted-foreground sm:grid-cols-2">
        <p className="flex items-start gap-2">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          مترو: ایستگاه چیتگر (خط ۵)؛ سپس حدود ۵ دقیقه با خودرو تا مطب.
        </p>
        <p className="flex items-start gap-2">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          دکمه‌های اسنپ و تپسی اپلیکیشن را با مقصد کلینیک باز می‌کنند؛ اگر اپ نصب نباشد، مسیریابی گوگل به‌طور خودکار باز می‌شود.
        </p>
      </div>
    </div>
  );
}
