import { BadgeCheck, GraduationCap, Quote, Stethoscope } from "lucide-react";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";
import { Tilt3D } from "./tilt";
import { ParallaxImage } from "./parallax-image";

const credentials = [
  "دارای بورد تخصصی دندانپزشکی ترمیمی و زیبایی از دانشگاه علوم پزشکی تهران",
  "فارغ‌التحصیل دوره فلوشیپ ایمپلنت از دانشگاه فرایبورگ آلمان",
  "عضو انجمن ایمپلنتیست‌های ایران و انجمن دندانپزشکی زیبایی اروپا",
  "مدرس دوره‌های تخصصی طراحی لبخند دیجیتال (DSD)",
];

const chips = [
  "بورد تخصصی",
  "۱۵ سال سابقه",
  "ایمپلتیست رسمی",
  "طراحی لبخند DSD",
];

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-gradient-to-b from-white to-teal-50/60 py-20 md:py-28">
      <div className="dot-pattern absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="درباره دکتر"
          title="آشنایی با"
          highlight="دکتر مینا مازندرانی"
          description="متخصص ترمیمی و زیبایی دندان با بیش از یک دهه تجربه؛ هر درمان در این کلینیک شخصاً توسط دکتر مازندرانی انجام و پایش می‌شود"
        />

        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Image collage */}
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative">
              <Tilt3D intensity={6}>
                <ParallaxImage
                  src="/images/doctor-consult.webp"
                  alt="دکتر مینا مازندرانی در حال مشاوره به بیمار"
                  width={1344}
                  height={768}
                  sizes="(max-width: 1024px) 100vw, 560px"
                  amplitude={8}
                  kenburns
                  className="rounded-[2rem] border-8 border-white shadow-2xl shadow-teal-900/10"
                />
              </Tilt3D>
              <div className="absolute -bottom-8 -start-3 hidden w-52 sm:block md:-start-8">
                <ParallaxImage
                  src="/images/dr-chairside.webp"
                  alt="دکتر مینا مازندرانی در حال درمان بیمار روی صندلی دندانپزشکی"
                  width={1344}
                  height={768}
                  sizes="220px"
                  amplitude={12}
                  kenburns
                  className="rounded-3xl border-8 border-white shadow-xl"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-teal-950/85 to-transparent px-3 pb-2 pt-6 text-[10px] font-black text-white">
                  خودِ دکتر مازندرانی درمان می‌کند
                </span>
              </div>
              <div className="absolute -top-6 -end-3 rounded-3xl bg-gradient-to-br from-teal-600 to-teal-800 px-6 py-4 text-center text-white shadow-xl shadow-teal-900/25 md:-end-6">
                <p className="text-3xl font-black">۱۵+</p>
                <p className="mt-1 text-xs font-semibold text-teal-100">سال تجربه حرفه‌ای</p>
              </div>
            </div>
          </Reveal>

          {/* Bio */}
          <div className="order-1 lg:order-2">
            <Reveal>
              <div className="relative rounded-3xl border border-teal-100 bg-white p-4 text-foreground shadow-lg shadow-teal-900/5 md:p-6">
                <Quote className="absolute end-6 top-4 h-10 w-10 text-teal-100" aria-hidden="true" />
                <p className="text-lg font-extrabold md:text-xl">
                  «هر لبخند یک اثر هنری است؛ من با دقت، دانش و عشق، آن را خلق می‌کنم.»
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-6 leading-8 text-muted-foreground">
                دکتر مینا مازندرانی پس از اخذ بورد تخصصی دندانپزشکی ترمیمی و زیبایی از
                دانشگاه علوم پزشکی تهران، فعالیت حرفه‌ای خود را با تمرکز بر ایمپلنت و
                طراحی لبخند آغاز کرد. ایشان تاکنون بیش از ۱۲٬۰۰۰ بیمار را درمان کرده و
                با حضور مستمر در دوره‌های بین‌المللی، جدیدترین متدهای روز دنیا را به
                مطب خود در تهران آورده است. این مجموعه که مراجعان قدیمی با نام
                <span className="font-bold text-foreground"> دندانپزشکی تخصصی صدف </span>
                می‌شناسند، اکنون با نام دندانپزشکی دکتر مینا مازندرانی در شهرک چیتگر
                ادامه فعالیت دارد. فلسفه درمانی ایشان ساده است: درمان
                بدون درد، شفافیت کامل در هزینه‌ها و توجه به جزئیات هر لبخند.
              </p>
            </Reveal>

            <Reveal delay={0.15} className="mt-6 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-800"
                >
                  <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                  {chip}
                </span>
              ))}
            </Reveal>

            <Reveal delay={0.2}>
              <ul className="mt-6 space-y-3.5">
                {credentials.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-7 text-foreground">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                      <GraduationCap className="h-3.5 w-3.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.25} className="mt-8 flex items-center gap-4 rounded-2xl border border-teal-100 bg-white p-4 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <Stethoscope className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-foreground">
                  مشاوره و معاینه اولیه رایگان
                </p>
                <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                  برای برنامه‌ریزی درمان، ابتدا یک جلسه مشاوره بگیرید.
                </p>
              </div>
              <a
                href="#booking"
                className="ms-auto shrink-0 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-teal-700"
              >
                رزرو مشاوره
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
