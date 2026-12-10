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

- آزمون آزمایشگاهی کنتراست رنگ‌ها (هدف ≥4.5:1 متن معمول) با ابزار.
- آزمون Screen Reader واقعی (VoiceOver/TalkBack) روی جریان رزرو.
- آزمون Reflow در 320px و بزرگ‌نمایی ۲۰۰٪.
- زیرنویس ویدیوها (پس از رسیدن ویدیوی واقعی، زیرنویس فارسی الزامی می‌شود).
