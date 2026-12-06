import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgePercent,
  CalendarCheck,
  Clock,
  FileText,
  Globe,
  Hand,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { CLINIC } from "@/lib/clinic";

/**
 * نسخهٔ انگلیسی فشرده — ردیف ۵ نقشهٔ اقدام سند الگوبرداری
 * «نسخه انگلیسی و آماده‌سازی چندزبانه» (الگوی مهرآسا):
 * لندینگ یک‌صفحه‌ای کامل برای بیماران بین‌المللی تهران؛ فرم رزرو کامل
 * فعلاً روی نسخهٔ فارسی است و دکمهٔ نوبت به آن لینک می‌شود.
 */

const SITE = CLINIC.siteUrl;

export const metadata: Metadata = {
  title: "Dr. Mina Mazandarani Dental Clinic | Cosmetic & Implant Dentistry in Tehran",
  description:
    "English-speaking dental clinic in Chitgar, District 22, Tehran. Implants, orthodontics, veneers, smile design and painless treatment by Dr. Mina Mazandarani. Transparent pricing, installment plans and online booking.",
  alternates: {
    canonical: "/en",
    languages: {
      "fa-IR": SITE,
      en: `${SITE}/en`,
      "x-default": SITE,
    },
  },
  openGraph: {
    title: "Dr. Mina Mazandarani Dental Clinic — Tehran",
    description:
      "Cosmetic, implant and restorative dentistry in Chitgar, Tehran. Online booking, transparent pricing, installment plans.",
    type: "website",
    locale: "en_US",
    url: "/en",
    siteName: "Dr. Mina Mazandarani Dental Clinic",
    images: [
      {
        url: "/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "Dr. Mina Mazandarani Dental Clinic — Chitgar, Tehran",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dr. Mina Mazandarani Dental Clinic — Tehran",
    description:
      "Cosmetic, implant and restorative dentistry in Chitgar, Tehran. Online booking, transparent pricing.",
    images: ["/images/og-cover.jpg"],
  },
  robots: { index: true, follow: true },
};

const services = [
  { title: "Dental Implants", desc: "Swiss & Korean implant systems, fully painless, with written lifetime warranty." },
  { title: "Orthodontics", desc: "Metal, ceramic braces and clear aligners for teens and adults." },
  { title: "Veneers & Smile Design", desc: "Hollywood smile with e.max ceramic veneers and digital smile design (DSD)." },
  { title: "Laser Teeth Whitening", desc: "Up to 8 shades brighter in a single session, sensitivity-free gels." },
  { title: "Root Canal Therapy", desc: "Single-session rotary endodontics with digital radiography." },
  { title: "Kids' Dentistry", desc: "Fear-free, playful dental visits designed for children." },
  { title: "Gum Treatment", desc: "Modern periodontal care — the foundation of a healthy smile." },
  { title: "Checkup & Cleaning", desc: "Full examination and professional scaling; first consultation is free." },
];

const tariffs = [
  { service: "Consultation & first exam", price: "Free" },
  { service: "Scaling & polishing", price: "2 – 4.5" },
  { service: "Composite veneer (per tooth)", price: "3.5 – 8" },
  { service: "Laser whitening (per session)", price: "4 – 8" },
  { service: "Root canal (single session)", price: "3.5 – 7" },
  { service: "Ceramic veneer e.max (per unit)", price: "7 – 12" },
  { service: "Implant with crown (per unit)", price: "12 – 25" },
  { service: "Fixed orthodontics (full case)", price: "35 – 70" },
];

const trust = [
  {
    icon: FileText,
    title: "Written quote before treatment",
    desc: "You receive a detailed written treatment plan and invoice before anything starts. No hidden fees, official invoice for every payment.",
  },
  {
    icon: BadgePercent,
    title: "Interest-free installments",
    desc: "Major treatments can be split into 4 to 18 monthly installments — light down payment, no hidden interest.",
  },
  {
    icon: HeartPulse,
    title: "Anxious patients welcome",
    desc: "Fully painless anesthesia, stop-on-demand hand signal, and a free meet-the-clinic visit before any treatment. Oral health is part of your whole-body health.",
  },
];

export default function EnglishLanding() {
  return (
    <div lang="en" dir="ltr" className="min-h-screen bg-white text-slate-900">
      {/* Top bar */}
      <div className="border-b border-teal-100 bg-teal-950 text-teal-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6">
          <div className="flex items-center gap-4">
            <a href="tel:+989105306142" className="flex items-center gap-1.5 font-bold transition-colors hover:text-teal-300">
              <Phone className="h-3.5 w-3.5" />
              09105306142
            </a>
            <span className="hidden items-center gap-1.5 text-teal-200 sm:flex">
              <Clock className="h-3.5 w-3.5" />
              Sat–Wed 9:00–20:00 · Thu 9:00–14:00
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-bold transition-colors hover:bg-white/20"
          >
            <Globe className="h-3.5 w-3.5" />
            نسخه فارسی
            <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-white to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-1.5 text-xs font-bold text-teal-700 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-teal-600" />
              Appointment-only reception · no waiting lines
            </span>
            <h1 className="mt-5 text-4xl font-black leading-tight md:text-5xl">
              A healthy, radiant smile —{" "}
              <span className="text-teal-600">crafted by the doctor herself</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              <b className="text-slate-900">Dr. Mina Mazandarani</b> — cosmetic &amp; restorative dentist
              with 15+ years of experience — personally performs every treatment, from implants
              and orthodontics to full smile design, using state-of-the-art digital technology in
              Chitgar, Tehran.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/#booking"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/30 transition-all hover:-translate-y-0.5 hover:bg-teal-700"
              >
                <CalendarCheck className="h-5 w-5" />
                Book an appointment
              </Link>
              <a
                href="tel:+989105306142"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-teal-200 bg-white px-7 py-3 text-sm font-bold text-teal-800 transition-all hover:-translate-y-0.5 hover:border-teal-600 hover:text-teal-600"
              >
                <MessageCircle className="h-5 w-5" />
                Free phone consultation
              </a>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm">
              <span className="flex items-center" aria-label="Rated 4.6 out of 5 on Google">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={i < 4 ? "h-4 w-4 fill-amber-400 text-amber-400" : "h-4 w-4 fill-amber-200 text-amber-300"}
                  />
                ))}
              </span>
              <b>{CLINIC.reviews.rating} / 5</b>
              <span className="text-slate-500">· {CLINIC.reviews.count} verified Google reviews</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="overflow-hidden rounded-[2.5rem] border-8 border-white shadow-2xl shadow-teal-900/15">
              <Image
                src="/images/hero-doctor.webp"
                alt="Dr. Mina Mazandarani, cosmetic and restorative dentist in Tehran"
                width={864}
                height={1152}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-4 shadow-xl backdrop-blur md:inset-x-6">
              <p className="truncate text-base font-black">Dr. Mina Mazandarani</p>
              <p className="truncate text-[11px] font-semibold text-slate-500">
                Cosmetic &amp; Restorative Dentistry · Smile Design (DSD)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-3xl font-extrabold">Specialty services</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-600">
          Every service starts with a free examination and a written treatment plan — you always know
          the price before treatment begins.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <div
              key={s.title}
              className="rounded-3xl border border-teal-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg"
            >
              <h3 className="text-[15px] font-extrabold">{s.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tariffs */}
      <section className="bg-teal-50/50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-extrabold">Transparent pricing</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-slate-600">
            Indicative price ranges in million tomans (1404 rates). The final quote always follows the
            clinical examination and is agreed in writing before treatment.
          </p>
          <div className="mx-auto mt-10 grid max-w-3xl gap-3">
            {tariffs.map((t) => (
              <div
                key={t.service}
                className="flex items-center justify-between gap-4 rounded-2xl border border-teal-100 bg-white px-5 py-3.5 shadow-sm"
              >
                <span className="text-sm font-bold">{t.service}</span>
                <span className={`text-sm font-black ${t.price === "Free" ? "text-emerald-600" : "text-teal-700"}`}>
                  {t.price}
                  {t.price !== "Free" && <span className="ms-1 text-[11px] font-semibold text-slate-500">M Toman</span>}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {trust.map((t) => (
            <div key={t.title} className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <t.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[15px] font-extrabold">{t.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Location & contact */}
      <section className="border-t border-teal-100 bg-gradient-to-b from-white to-teal-50/60 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold">Visit the clinic</h2>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                <span>
                  <b>{CLINIC.nameEn}</b>
                  <br />
                  Chitgar Phase 1, Yas 1st St, District 22, Tehran, Iran
                  <br />
                  <span className="text-xs text-slate-500">Plus code: {CLINIC.plusCode} · Previously known as &quot;Sadaf Dental Clinic&quot;</span>
                </span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                <span>
                  Saturday–Wednesday: 9:00–20:00
                  <br />
                  Thursday: 9:00–14:00 · Friday: closed (phone emergency only)
                </span>
              </p>
              <p className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                <span>
                  <a href="tel:+989105306142" className="font-bold text-teal-700 hover:underline">
                    09105306142
                  </a>{" "}
                  — reception &amp; WhatsApp (Persian / English)
                </span>
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href="https://maps.app.goo.gl/iW52c733hRMEUu568?g_st=ac"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition-all hover:-translate-y-0.5 hover:bg-teal-700"
              >
                <MapPin className="h-4.5 w-4.5" />
                Open in Google Maps
              </a>
              <Link
                href="/#booking"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-teal-200 bg-white px-6 py-2.5 text-sm font-bold text-teal-800 transition-all hover:-translate-y-0.5 hover:border-teal-600 hover:text-teal-600"
              >
                <CalendarCheck className="h-4.5 w-4.5" />
                Book online
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-extrabold">Booking — two easy ways</h3>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
              <li className="rounded-2xl bg-teal-50/60 p-4">
                <b>1. Call or WhatsApp</b> us at <bdi dir="ltr" className="font-black">09105306142</bdi> —
                reception confirms your slot immediately.
              </li>
              <li className="rounded-2xl bg-teal-50/60 p-4">
                <b>2. Use the online booking form</b> (Persian page) — pick your service, date and time
                with live capacity, and receive a tracking code instantly.
              </li>
            </ol>
            <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-100">
              A complete English experience (booking form in English) is on the way. For now, our
              reception speaks English by phone and WhatsApp — feel free to contact us in English.
            </p>
          </div>
        </div>
      </section>

      {/* Mini footer */}
      <footer className="border-t border-white/10 bg-teal-950 py-8 text-center text-xs text-teal-300/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p>
            © Dr. Mina Mazandarani Dental Clinic — Tehran, District 22, Chitgar. This page is for
            information only and does not replace an in-person examination.
          </p>
          <div className="mt-3 flex items-center justify-center gap-4">
            <Link href="/" className="transition-colors hover:text-white">
              Persian full site
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
