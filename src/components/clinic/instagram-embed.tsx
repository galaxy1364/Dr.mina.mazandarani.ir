"use client";

import { useEffect, useRef, useState } from "react";
import { Instagram, PlayCircle } from "lucide-react";
import { CLINIC } from "@/lib/clinic";

/**
 * امبد رسمی پست‌های اینستاگرام — الگوی استاندارد «click-to-load».
 *
 * چرا click-to-load؟
 * - هر امبد، بیش از ۱ مگابایت CSS/JS/تصویر از CDN اینستاگرام بارگذاری می‌کند
 *   (سنجش Lighthouse ۲۰۲۶-۱۲-۱۰: ۹۴ درخواست / ۱.۷۳MB — دو‌سوم وزن کل صفحهٔ اصلی).
 * - با این الگو، در بارگذاری اولیه «صفر بایت» از اینستاگرام می‌آید؛ سرعت LCP
 *   موبایل و سهمیهٔ دادهٔ کاربر حفظ می‌شود و کوکی شخص ثالث فقط با تعامل صریح
 *   کاربر ست می‌شود (منطبق با گیت G5/G6 و بهترین رویهٔ حفظ حریم خصوصی).
 * - هیچ محتوای جعلی نشان داده نمی‌شود: کارت، برچسب شفاف «بارگذاری از
 *   اینستاگرام» دارد و لینک رسمی پست همیشه در دسترس است (MD-WEB-025).
 *
 * reelsOnly: فقط ریلزها را نشان می‌دهد (برای بخش «ویدیوهای واقعی» صفحهٔ اصلی).
 * برای افزودن پست: در src/lib/clinic.ts آرایهٔ instagramPosts را با شناسهٔ پست‌ها پر کنید؛
 * شناسه از انتهای لینک اشتراک‌گذاری پست/ریلز می‌آید (instagram.com/p/CODE یا /reel/CODE).
 */
export function InstagramEmbed({ reelsOnly = false }: { reelsOnly?: boolean }) {
  const posts = (CLINIC.instagramPosts ?? []).filter(
    (p) => (reelsOnly ? p.type === "reel" : true)
  );
  const [activated, setActivated] = useState(false);

  /* WEB-IG-EMBED-001 — ارتفاع واکنش‌گرای iframe:
     امبد رسمی اینستاگرام ارتفاع واقعی محتوا را با postMessage
     ({type:"MEASURE"}) اعلام می‌کند؛ به همان iframe (مقایسهٔ contentWindow)
     اعمال می‌شود تا پست‌های بلند کراپ نشوند. در نبود پیام، ۴۸۰px قبلی می‌ماند. */
  const frameRefs = useRef<Map<string, HTMLIFrameElement>>(new Map());
  const [heights, setHeights] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!activated) return;
    const onMsg = (e: MessageEvent) => {
      let host = "";
      try {
        host = new URL(e.origin).hostname;
      } catch {
        return;
      }
      if (!/(^|\.)instagram\.com$/.test(host)) return;
      const d = e.data as { type?: string; details?: { height?: number } } | null;
      if (!d || d.type !== "MEASURE" || !d.details?.height) return;
      const h = Math.round(Number(d.details.height));
      if (!Number.isFinite(h) || h < 320 || h > 4000) return;
      for (const [id, el] of frameRefs.current) {
        if (el.contentWindow === e.source) {
          setHeights((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }));
        }
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [activated]);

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

  // پس از فعال‌سازی: امبد رسمی واقعی — iframe رسمی اینستاگرام (بدون نیاز به embed.js)
  if (activated) {
    return (
      <div
        className={
          reelsOnly ? "mt-8 grid gap-5 sm:grid-cols-2" : "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {posts.map((post) => (
          <figure
            key={post.id}
            className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-teal-100"
          >
            <iframe
              ref={(el) => {
                if (el) frameRefs.current.set(post.id, el);
                else frameRefs.current.delete(post.id);
              }}
              src={`https://www.instagram.com/${post.type}/${post.id}/embed/captioned`}
              title={`پست اینستاگرام کلینیک — ${post.caption ?? "رسانهٔ درمان"}`}
              style={{ height: heights[post.id] ? `${heights[post.id]}px` : undefined }}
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

  // پیش از فعال‌سازی: کارت شفاف بارگذاری — بدون هیچ بایت شخص ثالث
  return (
    <div
      className={
        reelsOnly ? "mt-8 grid gap-5 sm:grid-cols-2" : "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {posts.map((post) => (
        <figure
          key={post.id}
          className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-teal-100"
        >
          <div className="flex h-[480px] flex-col items-center justify-center gap-4 bg-gradient-to-b from-white via-pink-50/50 to-white p-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-amber-500 text-white shadow-lg shadow-pink-500/25">
              {post.type === "reel" ? (
                <PlayCircle className="h-7 w-7" />
              ) : (
                <Instagram className="h-7 w-7" />
              )}
            </span>
            <div className="space-y-1.5">
              <p className="text-sm font-black text-foreground">
                {post.type === "reel" ? "ریلز رسمی پیج کلینیک" : "پست رسمی پیج کلینیک"}
              </p>
              <p className="text-xs font-bold text-muted-foreground" dir="ltr">
                @{CLINIC.instagramHandle}
              </p>
              {post.caption && (
                <p className="mx-auto max-w-[16rem] pt-1 text-[13px] font-bold leading-6 text-foreground/80">
                  {post.caption}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActivated(true)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-purple-600 via-pink-500 to-amber-500 px-5 py-2.5 text-sm font-black text-white shadow-lg shadow-pink-600/25 transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600"
            >
              <Instagram className="h-4 w-4" />
              نمایش رسانهٔ واقعی (بارگذاری از اینستاگرام)
            </button>
            <a
              href={`https://www.instagram.com/${post.type}/${post.id}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-muted-foreground underline decoration-pink-300 underline-offset-4 transition-colors hover:text-pink-600"
            >
              یا همین حالا در اپ اینستاگرام ببینید ↗
            </a>
          </div>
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
