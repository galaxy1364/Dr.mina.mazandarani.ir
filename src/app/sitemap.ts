import type { MetadataRoute } from "next";
import { CLINIC } from "@/lib/clinic";
import { SERVICE_PAGES } from "@/lib/service-pages";

/**
 * نقشهٔ سایت — تمام مسیرهای قابل ایندکس:
 * صفحهٔ اصلی فارسی، نسخهٔ انگلیسی /en، صفحات حقوقی و هشت لندینگ سئو خدمات.
 * (گام «ممیزی سئو» بخش ۷ سند الگوبرداری — تا امروز نقشهٔ سایت وجود نداشت)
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

  return [...staticRoutes, ...serviceRoutes];
}
