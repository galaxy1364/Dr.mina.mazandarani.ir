import type { MetadataRoute } from "next";
import { CLINIC } from "@/lib/clinic";
import { SERVICE_PAGES } from "@/lib/service-pages";
import { articles } from "@/lib/articles";

/**
 * نقشهٔ سایت — تمام مسیرهای قابل ایندکس:
 * صفحهٔ اصلی فارسی، نسخهٔ انگلیسی /en، صفحات حقوقی، هشت لندینگ سئو خدمات
 * و شش مقالهٔ مجلهٔ آموزشی (/education/[id]).
 * توجه: فایل public/sitemap.xml (نسخهٔ دستی با بلوک video) در ارائهٔ نهایی
 * بر این روتر اولویت دارد؛ هر دو هم‌زمان به‌روز می‌شوند.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const SITE = CLINIC.siteUrl;
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/en`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE}/terms`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = SERVICE_PAGES.map((p) => ({
    url: `${SITE}/services/${p.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  /** مقالات مجلهٔ آموزشی — URL اختصاصی هر مقاله برای ایندکس و اشتراک‌گذاری */
  const educationRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${SITE}/education/${a.id}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...serviceRoutes, ...educationRoutes];
}
