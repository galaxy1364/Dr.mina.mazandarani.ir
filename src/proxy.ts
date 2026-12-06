import { NextResponse, type NextRequest } from "next/server";
import { SERVICE_PAGES } from "@/lib/service-pages";

/**
 * سخت‌سازی وضعیت ۴۰۴ برای اسلاگ‌های ناموجود در /services/[slug]
 * در Next 16 + output:standalone، مسیرهای ناهماهنگ با dynamicParams=false
 * با وضعیت ۲۰۰ سرو می‌شوند (soft-404 — برای سئو خطرناک).
 * این پروکسی اسلاگ نامعتبر را به مسیری بی‌همتا بازنویسی می‌کند تا
 * صفحهٔ ۴۰۴ سراسری با وضعیت صحیح ۴۰۴ برگردد.
 */

const VALID_SLUGS = new Set(SERVICE_PAGES.map((p) => p.slug));

export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  /** نسخهٔ انگلیسی حذف شده — ریدایرکت واقعی ۳۰۸ (به‌جای صفحهٔ ۲۰۰ با meta refresh) برای سئوی تمیز */
  if (pathname === "/en" || pathname === "/en/") {
    return NextResponse.redirect(new URL("/", req.url), 308);
  }

  const match = pathname.match(/^\/services\/([^/]+)$/);

  if (match) {
    let slug = match[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      /* اسلاگ خراب = نامعتبر */
    }
    if (!VALID_SLUGS.has(slug)) {
      return NextResponse.rewrite(new URL("/__no_such_page__", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/services/:path*", "/en", "/en/"],
};
