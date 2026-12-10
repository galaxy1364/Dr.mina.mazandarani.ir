/**
 * مجلهٔ سلامت دهان و دندان — نسخهٔ کامل (ادغام متا + متن)
 * مصرف سمت سرور: sitemap.ts و education/[slug]/page.tsx — API قبلی حفظ شده است.
 * نسخهٔ سبک برای کلاینت: articles-meta.ts
 */

import { articles as articlesMeta, type Article, type ArticleMeta } from "./articles-meta";
import { articleDetails } from "./articles-content";

export type { Article, ArticleMeta };
export type { ArticleCategory } from "./articles-meta";

export const articles: Article[] = articlesMeta.map((m) => ({
  ...m,
  ...articleDetails[m.id],
}));
