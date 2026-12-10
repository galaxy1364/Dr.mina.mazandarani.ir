# ACCESSIBILITY_AUDIT — ممیزی دسترس‌پذیری (هدف: WCAG 2.2 AA)

## پیاده‌شده (یافت‌شده در ممیزی کد)

| مورد | شواهد |
|---|---|
| `lang="fa"` + `dir="rtl"` روی html | qa → WEB-RTL-001 PASS |
| aria-label منوی موبایل + scroll-spy ناوبری | کامیت 7b4558e |
| tablist/tab + aria-selected + ناوبری کلیدی فلش چپ/راست در انتخاب نمونهٔ قبل/بعد | `gallery.tsx` |
| aria-label روی ستاره‌های امتیاز و کارت‌های پلتفرم | `testimonials.tsx` |
| `prefers-reduced-motion` — خاموشی کامل انیمیشن‌های SVG لوگو، Ken Burns، Reveal | `logo-3d.tsx`، `globals.css`، `reveal.tsx` |
| `bdi dir="ltr"` برای شمارهٔ تلفن در متن فارسی | `video-showcase.tsx` |
| alt توصیفی فارسی برای همهٔ تصاویر گالری | `gallery.tsx` |
| برچسب فیلدها و پیام خطای متنی در فرم‌ها | کامپوننت‌های shadcn + form |

## باقی‌مانده (NOT RUN — طبق G6)

- آزمون Screen Reader واقعی (VoiceOver/TalkBack) روی جریان رزرو — نیازمند دستگاه فیزیکی.
- بزرگ‌نمایی ۲۰۰٪ (Refine پوشش داده شد؛ ۲۰۰٪ روی دستگاه واقعی بازبینی می‌شود).
- زیرنویس ویدیوها (پس از رسیدن ویدیوی واقعی، زیرنویس فارسی الزامی می‌شود).

## چرخهٔ ۱۴۰۴/۱۲/۱۹ (۲۰۲۶-۱۲-۱۰) — گیت G6، سنجهٔ ابزاری (axe-core 4.14 + Lighthouse)

**ابزار**: axe-core 4.14 (قوانین wcag2a/2aa/21a/21aa/22aa/best-practice) روی ۶ صفحه (خانه، ۲ خدمت، مقاله، حریم خصوصی، شرایط) در viewport موبایل واقع‌گرا + آزمون Reflow 320px + Lighthouse 13.8.

**پیش از اصلاح**: axe — خانه ۱ نقص (region)، خدمات ۲ نقص (region + skip-link)، مقاله/حریم/شرایط هر کدام ۱–۲ نقص؛ Reflow مقاله: **سرریز افقی ۶۶۶px در 320px**؛ Lighthouse A11y ۹۲ — نقص‌ها: aria-command-name (نشانگر نقشه)، list/listitem (ساختار ol نامعتبر)، link-text (لینک «اینجا»)، color-contrast (نشان امتیاز amber-600/amber-50 = ۳.۰۷:۱).

**اصلاحات اجرا شده**:
1. `aria-command-name` — نام قابل‌دسترس روی نشانگر Leaflet (`aria-label` + `title`).
2. `list/listitem` — `<li>` فرزند مستقیم `<ol>` در `process-steps.tsx`؛ انیمیشن Reveal داخل li منتقل شد.
3. `link-text` — متن لینک توصیفی «دانلود کنید (ویدیوی معرفی کلینیک — نسخهٔ پیش‌نمایش)».
4. `skip-link` — `id="main-content"` به main در services/[slug]، privacy، terms اضافه شد (خانه/مقاله از قبل داشتند).
5. `region` — نوار CTA چسبان و استک شناور به `<nav>` با نام قابل‌دسترس تبدیل شدند؛ نوار پیشرفت اسکرول `aria-hidden` (نویز valuenow برای صفحه‌خوان حذف شد).
6. **Reflow 320px** — `overflow-x: clip` روی html/body (باکس‌های موقتِ پهنِ انیمیشن rotateX برش می‌خورند؛ sticky هدر دست‌نخورده).
7. `color-contrast` — نشان امتیاز هیرو به amber-700 (۴.۸:۱) اصلاح شد.

**پس از اصلاح (شواهد: `docs/evidence/a11y-axe.json`، `a11y-reflow.txt`)**:
- axe: **صفر نقص در هر ۶ صفحه** (خانه ۵۳ pass، خدمات ۴۳، مقاله ۴۲، حریم/شرایط ۴۰).
- Reflow 320px: همهٔ صفحات OK (بدون اسکرول افقی).
- Lighthouse Accessibility: **۱۰۰/۱۰۰** موبایل و دسکتاپ.
