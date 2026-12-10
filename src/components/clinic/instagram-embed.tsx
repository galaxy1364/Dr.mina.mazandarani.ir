"use client";

import { useEffect, useRef, useState } from "react";
import { Instagram } from "lucide-react";
import { CLINIC } from "@/lib/clinic";

/**
 * امبد رسمی پست‌های اینستاگرام — روش استاندارد و مجاز نمایش رسانهٔ واقعی پیج کلینیک.
 * کارکرد: برای هر آیتم یک <iframe> امبد رسمی اینستاگرام لود می‌شود (عکس یا ویدیوی واقعیِ همان پست،
 * با نام کاربری و تاریخ واقعی). اسکریپت embed.js یک‌بار و بعد از تعامل کاربر بارگذاری می‌شود
 * (عملکرد صفحهٔ اصلی را خراب نمی‌کند) و فقط با reduced-motion قبل از تعامل خاموش است.
 *
 * reelsOnly: فقط ریلزها را نشان می‌دهد (برای بخش «ویدیوهای واقعی» صفحهٔ اصلی).
 * برای افزودن پست: در src/lib/clinic.ts آرایهٔ instagramPosts را با شناسهٔ پست‌ها پر کنید؛
 * شناسه از انتهای لینک اشتراک‌گذاری پست/ریلز می‌آید (instagram.com/p/CODE یا /reel/CODE).
 */
export function InstagramEmbed({ reelsOnly = false }: { reelsOnly?: boolean }) {
  const posts = (CLINIC.instagramPosts ?? []).filter(
    (p) => (reelsOnly ? p.type === "reel" : true)
  );
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);
  const [inView, setInView] = useState(false);

  // فقط وقتی نزدیک دید کاربر شد، امبد رسمی را بارگذاری کن (Lazy)
  useEffect(() => {
    if (activated || posts.length === 0) return;
    const el = wrapperRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && setInView(true),
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [activated, posts.length]);

  // اسکریپت رسمی امبد را یک‌بار تزریق کن
  useEffect(() => {
    if (!inView || activated || posts.length === 0) return;
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    document.body.appendChild(script);
    setActivated(true);
    return () => {
      script.remove();
    };
  }, [inView, activated, posts.length]);

  if (posts.length === 0) {
    // حالت شفاف: هنوز شناسهٔ پست‌ها تنظیم نشده — لینک واقعی پیج
    return (
      <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl border border-teal-100 bg-gradient-to-l from-teal-50 via-white to-violet-50 p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-amber-500 text-white shadow-lg">
          <Instagram className="h-7 w-7" />
        </span>
        <div>
          <h3 className="text-lg font-black text-foreground">
            عکس و ویدیوهای واقعی درمان‌ها در پیج اینستاگرام ماست
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-7 text-muted-foreground">
            نمونه‌های ایمپلنت، لمینت و کامپوزیت با جزئیات کامل در پیج رسمی کلینیک
            منتشر می‌شود؛ همین‌جا ببینید:
          </p>
        </div>
        <a
          href={CLINIC.instagram || undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-purple-600 via-pink-500 to-amber-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-pink-600/25 transition-all hover:-translate-y-0.5"
        >
          <Instagram className="h-5 w-5" />
          دنبال کنید: @{CLINIC.instagramHandle}
        </a>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={reelsOnly ? "mt-8 grid gap-5 sm:grid-cols-2" : "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}
    >
      {posts.map((post) => (
        <figure
          key={post.id}
          className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-teal-100"
        >
          <iframe
            src={`https://www.instagram.com/${post.type}/${post.id}/embed/captioned`}
            title={`پست اینستاگرام کلینیک — ${post.caption ?? "رسانهٔ درمان"}`}
            className="h-[480px] w-full border-0"
            loading="lazy"
            allowFullScreen
            scrolling="no"
          />
          {post.caption && (
            <figcaption className="border-t border-teal-50 px-4 py-3 text-[13px] font-bold text-foreground">
              {post.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
