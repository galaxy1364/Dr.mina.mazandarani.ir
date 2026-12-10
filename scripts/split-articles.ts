/**
 * WEB-PERF-002 — تفکیک متادیتا از متن کامل مقالات (یک‌بار اجرا، تولید کد):
 *  - articles-meta.ts   : فقط شناسنامهٔ مقاله‌ها (سبک — به باندل کلاینت می‌رود)
 *  - articles-content.ts: متن کامل (تنها با import پویا هنگام باز شدن خواننده)
 *  - articles.ts        : ادغام برای مصرف سمت سرور (sitemap، صفحهٔ مقاله) — API قبلی دست‌نخورده
 */
import { articles } from "../src/lib/articles";
import { writeFileSync } from "node:fs";

const META_FIELDS = ["id", "title", "category", "readMinutes", "excerpt", "image"] as const;
const FULL_FIELDS = ["intro", "sections", "tips", "warning"] as const;

const meta = articles.map((a) => {
  const m: Record<string, unknown> = {};
  for (const k of META_FIELDS) m[k] = a[k];
  return m;
});
const details: Record<string, Record<string, unknown>> = {};
for (const a of articles) {
  const d: Record<string, unknown> = {};
  for (const k of FULL_FIELDS) d[k] = a[k];
  details[a.id] = d;
}

const head = `/**
 * شناسنامهٔ مقالات مجلهٔ سلامت دهان — سبک (WEB-PERF-002)
 * متن کامل هر مقاله در articles-content.ts است و فقط هنگام باز شدن
 * خواننده با import پویا بارگیری می‌شود؛ این فایل به باندل کلاینت می‌رود.
 * منبع یگانه داده: همین فایل + articles-content.ts (تولیدشده از articles.ts اصلی).
 */

export type ArticleCategory = "پیشگیری" | "درمان" | "زیبایی" | "کودکان";

export interface ArticleMeta {
  id: string;
  title: string;
  category: ArticleCategory;
  readMinutes: number;
  excerpt: string;
  image: string;
}

/** مقالهٔ کامل = شناسنامه + متن (پس از ادغام با articles-content) */
export interface Article extends ArticleMeta {
  intro: string;
  sections: { heading: string; body: string }[];
  tips: string[];
  warning: string;
}

`;

const metaBody = `export const articles: ArticleMeta[] = ${JSON.stringify(meta, null, 2)} as ArticleMeta[];\n`;

writeFileSync(
  "src/lib/articles-meta.ts",
  head + metaBody,
  "utf8"
);

const contentHead = `/**
 * متن کامل مقالات مجلهٔ سلامت دهان (WEB-PERF-002)
 * ~۸۵KB متن فارسی که قبلاً در باندل صفحهٔ اصلی بود؛ اکنون فقط با
 * \`await import("@/lib/articles-content")\` هنگام باز شدن خواننده بارگیری می‌شود.
 */

import type { Article } from "./articles-meta";

export const articleDetails: Record<string, Omit<Article, keyof import("./articles-meta").ArticleMeta>> = ${JSON.stringify(details, null, 2)};
`;

writeFileSync("src/lib/articles-content.ts", contentHead, "utf8");

const merge = `/**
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
`;

writeFileSync("src/lib/articles.ts", merge, "utf8");
console.log("written: articles-meta.ts, articles-content.ts, articles.ts");
