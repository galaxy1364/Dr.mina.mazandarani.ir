import type { ReactNode } from "react";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { LocationMap } from "./location-map";
import { PhoneNum, PHONE_TEL } from "./phone-number";
import { routeLinks } from "@/lib/clinic";

const links = routeLinks();

const contactCards: { icon: typeof MapPin; title: string; lines: ReactNode[]; action: { label: string; href: string } }[] = [
  {
    icon: MapPin,
    title: "آدرس مطب",
    lines: [
      "تهران، منطقه ۲۲، شهرک چیتگر، فاز ۱ (گلستان)، خیابان یاس یکم",
      "ثبت‌شده در گوگل‌مپ با نام «دندانپزشکی تخصصی صدف»",
      "کد پلاس: P6XX+G5J",
    ],
    action: { label: "دریافت مسیر", href: links.googlePlace },
  },
  {
    icon: Phone,
    title: "تلفن تماس",
    lines: [
      "پذیرش و هماهنگی نوبت:",
      <PhoneNum key="tel" className="text-lg font-black text-teal-800" />,
    ],
    action: { label: "تماس فوری", href: PHONE_TEL },
  },
  {
    icon: Mail,
    title: "ایمیل و واتساپ",
    lines: [
      "info@drmina-dental.ir",
      "واتساپ: ",
      <PhoneNum key="wa" className="font-bold text-teal-800" />,
    ],
    action: { label: "ارسال ایمیل", href: "mailto:info@drmina-dental.ir" },
  },
  {
    icon: Clock,
    title: "ساعات پذیرش",
    lines: ["شنبه تا چهارشنبه: ۹ الی ۲۰", "پنجشنبه: ۹ الی ۱۴ — جمعه: تعطیل"],
    action: { label: "رزرو آنلاین", href: "#booking" },
  },
];

export function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden bg-gradient-to-b from-white to-teal-50/70 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="تماس با ما"
          title="منتظر دیدار شما"
          highlight="در کلینیک هستیم"
          description="برای هماهنگی ویزیت، دریافت مشاوره یا هر سوالی، از هر یک از راه‌های زیر با ما در ارتباط باشید."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {contactCards.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.07}>
              <div className="glass-card flex h-full flex-col rounded-3xl p-6 transition-all hover:-translate-y-1.5 hover:shadow-xl hover:shadow-teal-900/10">
                <span className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-secondary p-3 text-primary">
                  <card.icon className="h-7 w-7" />
                </span>
                <h3 className="text-base font-extrabold text-foreground">{card.title}</h3>
                <div className="mt-3 flex-1 space-y-1">
                  {card.lines.map((line, j) => (
                    <p key={j} className="text-sm leading-7 text-muted-foreground">
                      {line}
                    </p>
                  ))}
                </div>
                <a
                  href={card.action.href}
                  target={card.action.href.startsWith("http") ? "_blank" : undefined}
                  rel={card.action.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-all hover:gap-2.5"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  {card.action.label}
                </a>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Live location map */}
        <Reveal delay={0.15} className="mt-10">
          <div id="map" className="scroll-mt-32">
            <LocationMap />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
