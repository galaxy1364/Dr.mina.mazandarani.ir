"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PhoneCall } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { faqs } from "@/lib/clinic";

export function Faq() {
  return (
    <section id="faq" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          eyebrow="سوالات متداول"
          title="پاسخ سوالات پرتکرار"
          highlight="بیماران عزیز"
          description="اگر پاسخ سوال خود را پیدا نکردید، با پذیرش کلینیک تماس بگیرید؛ مشاوره تلفنی رایگان است."
        />

        <div className="grid gap-8 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, i) => (
                <AccordionItem
                  key={faq.q}
                  value={`faq-${i}`}
                  className="rounded-3xl border border-teal-100 bg-white px-6 shadow-sm data-[state=open]:border-teal-300 data-[state=open]:shadow-md"
                >
                  <AccordionTrigger className="py-5 text-start text-[15px] font-extrabold text-foreground hover:no-underline [&[data-state=open]]:text-primary [&>svg]:text-primary">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-8 text-muted-foreground">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-1">
            <div className="flex h-full flex-col items-center justify-center rounded-[2rem] bg-gradient-to-b from-teal-700 to-teal-900 p-8 text-center text-white shadow-xl shadow-teal-900/20">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15">
                <PhoneCall className="h-8 w-8 text-teal-200" />
              </span>
              <h3 className="mt-5 text-xl font-black">سوال دیگری دارید؟</h3>
              <p className="mt-3 text-sm leading-7 text-teal-100">
                تیم پذیرش کلینیک همه‌روزه پاسخگوی شماست. مشاوره تلفنی اولیه رایگان است.
              </p>
              <a
                href="tel:+989105306142"
                className="mt-6 w-full rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-teal-800 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-teal-50"
              >
                <bdi dir="ltr">۰۹۱۰ ۵۳۰ ۶۱۴۲</bdi>
              </a>
              <a
                href="#booking"
                className="mt-3 w-full rounded-2xl border-2 border-white/30 px-6 py-3.5 text-sm font-extrabold text-white transition-colors hover:bg-white/10"
              >
                رزرو نوبت آنلاین
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
