import type { MetadataRoute } from "next";
import { CLINIC } from "@/lib/clinic";

/**
 * robots.txt — اجازهٔ کامل ایندکس به همهٔ موتورها؛ فقط API و پنل مدیریت بسته است.
 */
export default function robots(): MetadataRoute.Robots {
  const SITE = CLINIC.siteUrl;
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
