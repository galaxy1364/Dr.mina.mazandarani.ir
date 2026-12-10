/**
 * ژنراتور PAGE_INVENTORY.md و COMPONENT_CATALOG.md — اسکن واقعی کد (MD-WEB-030)
 * اجرا: bun scripts/gen-docs-inventory.mjs
 */
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = "/home/z/my-project";
const APP = join(ROOT, "src/app");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// ─── PAGE_INVENTORY ───
const appFiles = walk(APP).filter((f) => /\/(page|route|layout|sitemap|robots)\.tsx?$/.test(f));
const pages = [];
for (const f of appFiles) {
  const rel = relative(APP, f);
  let url = "/" + rel.replace(/\/(page|route)\.(tsx|ts)$/, "").replace(/(sitemap|robots)\.tsx?$/, "$1.xml").replace(/^(sitemap\.xml|robots\.xml)$/, "$1");
  url = url.replace(/\/+/g, "/").replace(/\((.*?)\)\//g, "");
  if (url === "/layout.tsx") continue;
  url = url.replace(/\/page\.tsx?$/, "/").replace(/\/route\.tsx?$/, "/");
  url = url.replace(/\/$/, url === "/" ? "" : "");
  const kind = /\/route\.tsx?$/.test(rel) ? "API" : /\[(.*?)\]/.test(url) ? "داینامیک" : "استاتیک";
  pages.push({ url: url || "/", kind, file: "src/app/" + rel });
}
const md = `# PAGE_INVENTORY — فهرست کامل صفحات و مسیرها
> تولید خودکار با اسکن کد (${new Date().toISOString().slice(0, 10)}) — منبع: src/app

| مسیر | نوع | فایل |
|---|---|---|
${pages.map((p) => `| \`${p.url}\` | ${p.kind} | ${p.file} |`).join("\n")}

جمع مسیرهای برنامه‌ای: **${pages.length}**
مسیرهای تولیدشده در build: ۱۸ مقالهٔ \`/education/[slug]\` + ۸ صفحهٔ \`/services/[slug]\` (SSG)
`;
writeFileSync(`${ROOT}/docs/PAGE_INVENTORY.md`, md);

// ─── COMPONENT_CATALOG ───
const compDir = join(ROOT, "src/components");
const rows = [];
for (const dir of ["clinic", "ui"]) {
  const d = join(compDir, dir);
  if (!existsSync(d)) continue;
  for (const f of readdirSync(d).filter((n) => n.endsWith(".tsx"))) {
    const src = readFileSync(join(d, f), "utf8");
    const exports = [...src.matchAll(/export (?:function|const) ([A-Za-z0-9_]+)/g)].map((m) => m[1]);
    const client = /"use client"/.test(src) ? "Client" : "Server";
    if (exports.length) rows.push({ dir, file: f, exports: exports.join("، "), client });
  }
}
const md2 = `# COMPONENT_CATALOG — کاتالوگ کامپوننت‌ها
> تولید خودکار با اسکن کد (${new Date().toISOString().slice(0, 10)}) — منبع: src/components

| پوشه | فایل | خروجی‌ها | نوع |
|---|---|---|---|
${rows.map((r) => `| ${r.dir} | \`${r.file}\` | ${r.exports} | ${r.client} |`).join("\n")}

جمع کامپوننت‌های پروژه: **${rows.length} فایل**
`;
writeFileSync(`${ROOT}/docs/COMPONENT_CATALOG.md`, md2);
console.log(`PAGE_INVENTORY: ${pages.length} routes; COMPONENT_CATALOG: ${rows.length} files`);
