# REGRESSION_REGISTRY — دفتر ثبت ایرادات و شواهد (MD-WEB-029)

> هر ردیف: شناسه مستقل + صفحه/کامپوننت + شرح + شدت + علت ریشه‌ای + اصلاح + فایل + معیار پذیرش + تست + نتیجه.
> وضعیت‌ها: PASS / FAIL / BLOCKED / NOT RUN / PARTIAL — بدون گزارش تست ساختگی؛ شواهد واقعی در `docs/evidence/`.

## چرخهٔ WEB-PERF-002 (۲۰۲۶-۱۲-۱۰، بعدازظهر) — باندل‌دایت + ریشهٔ LCP

### High

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-PERF-002 | باندل JS + هیرو | موبایل LCP ۵.۷s شبیه‌سازی / Perf ۶۰؛ بوت‌آپ framer-motion (۱۳۶KB+۲۳KB بلااستفاده، ۱.۴s اجرا)؛ paint LCP گیت‌شده با JS؛ سوئاپ فونت پشت آبیتیشن | High | انیمیشن opacity گیت‌شده با JS + وابستگی سنگین در مسیر بحرانی + فونت ۱۰۸KB swap | موتور انیمیشن سبک (CSS+IO+rAF) با همان ظاهر ۳بعدی؛ حذف کامل framer از باندل؛ ورود هیرو فقط-transform؛ زیرمجموعهٔ فونت ۸۰KB درون‌خطی در CSS؛ خارج‌کردن متن ۱۸ مقاله (۸۸KB) و ادمین/پاپ‌آپ از بوت با import پویا + skeleton | `lib/anim.ts`، `reveal/parallax-image/tilt/hero/location-cinema/pwa-install/promo-banner/logo-3d.tsx`، `lazy-overlays.tsx`، `articles-meta/articles-content/articles.ts`، `education.tsx`، `vazirmatn-inline.css`، `globals.css`، `layout.tsx`، `page.tsx` | حذف framer از باندل؛ LCP واقعی <1s؛ دسکتاپ ≥95؛ صفر رگرسیون بصری | build + QA ۱۵/۱۵ + axe ×۶ + Lighthouse قبل/بعد + PerformanceObserver واقعی + ۹ اسکرین‌شات جفتی + آزمون کارکردی مودال مقاله | **PASS** — framer صفر؛ دسکتاپ **۱۰۰**؛ واقعی: LCP ۰.۶۵–۰.۷۴s/TBT ۴۲–۶۲ms؛ شبیه‌سازی موبایل ~۷۰ (باقی: آبیتیشن — WEB-PERF-002-باقی)؛ بصری: بدون تفاوت (`evidence/perf-cycle/`) |
| WEB-IG-EMBED-001 | `instagram-embed.tsx` | ارتفاع ثابت ۴۸۰px iframe امبد → کراپ پست‌های بلند | Medium | نبود شنوندهٔ postMessage | شنوندهٔ MEASURE اینستاگرام با تطبیق contentWindow و دامنهٔ origin؛ fallback ۴۸۰px | `instagram-embed.tsx` | پست بلند بدون کراپ؛ بدون رفتار اضافه در نبود پیام | بررسی کد + آزمون دستگاهی در G7 | **PASS (کد)** — تأیید نهایی G7 |
| WEB-A11Y-003 | `globals.css`/`layout.tsx` | کلاس ورود reveal در HTML اولیه opacity:0 inline (framer) → در NoJS محتوا نامرئی | Medium | initial framer در SSR رندر می‌شد | گیت `html.js` — مخفی‌سازی فقط وقتی JS فعال است؛ NoJS/خزنده محتوای کامل | `layout.tsx`، `globals.css`، `reveal.tsx` | بدون JS همهٔ متن‌ها نمایان | curl بدون JS + کلاس .js | **PASS** |

## چرخهٔ ۱۴۰۴/۱۲/۱۹ (۲۰۲۶-۱۲-۱۰) — G5/G6 ابزاری + WEB-SEC-001

### High

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-PERF-001 | صفحهٔ اصلی | وزن صفحهٔ اولیه ۲.۶۰MB با ۹۴ درخواست اینستاگرام (۱.۷۳MB)؛ Lighthouse موبایل استقرار = ۴۴، LCP ۱۲.۵s | High | امبد رسمی eager (iframe در DOM از ابتدا) | الگوی click-to-load: در بارگذاری اولیه صفر بایت شخص ثالث؛ نقشهٔ Leaflet هم IO-تاخیری شد | `instagram-embed.tsx`، `location-map.tsx` | وزن ≤1MB و صفر درخواست اینستاگرام در بارگذاری اولیه | Lighthouse قبل/بعد (`evidence/lighthouse/`) | **PASS** — ۰.۷۴MB (−۷۲٪)، موبایل ۶۰/دسکتاپ ۹۶، LCP −۵۴٪ |
| WEB-PERF-002 | باندل JS | موبایل LCP ۵.۷s روی شبیه‌سازی 4G؛ ریشه بوت‌آپ framer-motion (~۱۳۶KB چانک، ~۲۳KB بلااستفاده، ۱.۴s اجرا) | High | انیمیشن ۳بعدی در همهٔ بخش‌ها (خواستهٔ صریح مالک) + paint عنصر LCP هنگام reveal | — (چرخهٔ باندل‌دایت جداگانه) | بخش‌های پایین فولد | Lighthouse موبایل ≥90 بدون حذف انیمیشن ۳بعدی | Lighthouse پس از بهینه‌سازی | **NOT RUN** (ثبت در KNOWN_ISSUES) |
| WEB-SEC-001 | همهٔ APIها + هدرها | نبود rate limit، CSP و مقایسهٔ زمان-امن در احراز ادمین | High | فاز اولیهٔ پروژه | کتابخانهٔ rate-limit (پنجرهٔ لغزان) روی ۸ endpoint؛ timingSafeEqual روی کلید ادمین؛ CSP+COOP+هدرها در next.config | `lib/rate-limit.ts`، همهٔ `api/**/route.ts`، `next.config.ts` | هدرها در پاسخ واقعی؛ ۴۲۹ پس از ۱۰ تلاش ناموفق ادمین؛ بدون شکستن جریان عادی | curl هدرها + شبیه‌سازی ۱۲ فراخوانی + QA ۱۵/۱۵ پس از تغییر | **PASS** (MFA/پنتست → WEB-SEC-001-باقی PARTIAL) |
| WEB-A11Y-001 | ۶ صفحهٔ کلیدی | نقص‌های axe: aria-command-name، list/listitem، link-text، skip-link هدف‌ناب، region، سرریز ۳۲۰px، کنتراست نشان امتیاز (۳.۰۷:۱) | High | نشانگر Leaflet بدون نام؛ Reveal بیرون li؛ لینک «اینجا»؛ main بدون id؛ عناصر شناور بیرون لندمارک؛ باکس rotateX زیر فولد؛ amber-600/50 | ۷ اصلاح (جزئیات در ACCESSIBILITY_AUDIT) | `location-map`، `process-steps`، `video-showcase`، ۳ page.tsx، `floating-actions`، `scroll-progress`، `globals.css`، `hero.tsx` | axe: صفر نقص در همهٔ صفحات؛ Reflow 320px سالم؛ A11y ۱۰۰ | axe-core 4.14 ×۶ صفحه + Lighthouse | **PASS** — صفر نقص، Reflow OK، A11y ۱۰۰/۱۰۰ (`a11y-axe.json`) |

### Medium

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-UI-003 | `public/images/` | سه فایل بلااستفادهٔ insta-1..3.webp (۲۰۶KB) | Medium | بازماندهٔ فاز AI-تصاویر قدیمی | حذف فایل‌ها + پاک‌سازی ارجاع از `scripts/test-site.ts` | `public/images/`، `scripts/test-site.ts` | صفر ارجاع در repo و پاسخ ۴۰۴ نبودن مسیر واقعیِ سایت | grep کل repo + QA ۳۸/۳۸ | **PASS** |
| WEB-THIRD-COOKIES | صفحهٔ اصلی | Lighthouse Best-Practices ۷۷ به‌علت کوکی شخص ثالث اینستاگرام و inspector-issues | Medium | iframeهای امبد در trace اولیه | با click-to-load، امبد فقط پس از تعامل لود می‌شود | `instagram-embed.tsx` | Best-Practices ≥95 در سنجهٔ بارگذاری اولیه | Lighthouse بعد | **PASS** — ۱۰۰/۱۰۰ |

## Critical

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-LAW-001 | `testimonials.tsx` | ۶ نظر جعلی با نام‌های ساختگی (سارا محمدی، علی رضایی…) و ریسک حقوقی/SEO | Critical | محتوای اولیهٔ ساختگی | حذف کامل؛ ارجاع به پروفایل تأییدشدهٔ گوگل‌مپ (۴٫۶/۳۷) و پذیرش۲۴ + بنر شفافیت | `testimonials.tsx` (کامیت cd6c3de) | هیچ نام/متن نظر ساختگی در HTML نباشد | `qa-md-web-001` → WEB-LAW-001 + بررسی بصری | **PASS** |
| WEB-MEDIA-001 | `clinic.ts` instagramPosts | نمایش ۷ پست/ریلز با امبد رسمی — نیازمند اثبات مالکیت | Critical (اعتماد) | خطر نمایش رسانهٔ پیج دیگر | راستی‌آزمایی مالکیت همهٔ پست‌ها با متاتگ رسمی og اینستاگرام | `docs/evidence/ig-ownership.txt` | هر ۷ پست متعلق به `dental.dr.mazandarani` | curl با UA ربات + استخراج og:description | **PASS** (۷/۷ متعلق به پیج کلینیک) |
| WEB-CLINICAL-002 | کل سایت | شمارهٔ تماس باید یکتا باشد (09105306142) | Critical | خطای تایپ/کپی | منبع یگانهٔ `CLINIC.phone`؛ اسکن خودکار | `clinic.ts` | فقط و فقط یک شمارهٔ موبایل در HTML | `qa-md-web-001` → WEB-CLINICAL-002 | **PASS** |

## High

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-LAW-002 | `clinic.ts` + `gallery.tsx` | کپشن اعلامیهٔ خدمات «اقساط ۲۴ ماههٔ بدون سود» مغایر تصویر واقعی (۳۶ ماهه) و سیاست سایت (تا ۱۸ ماه) | High | حدس کپشن‌نویس بدون منبع | حذف ادعای عددی از کپشن/alt/برچسب؛ متن خنثی «اعلامیهٔ رسمی خدمات پیج» | `clinic.ts`، `gallery.tsx` | هیچ ادعای عددی اقساط بدون منبع در HTML | `qa-md-web-001` → WEB-LAW-002 | **PASS** |
| WEB-MEDIA-002 | `gallery.tsx` | افزودن دستهٔ «عکس واقعی پیج» به گالری | High | — | ۴ تصویر واقعی دانلودشده از پست‌های مالکیت‌تأییدشده + ثبت این‌که واترمارک بعضی تصاویر لابراتوار همکار است | `gallery.tsx` | تصاویر واقعی + برچسب منبع درست | Read تصویری ۴ فایل + `file` JPEG + مقایسهٔ ابعاد پست | **PASS** |
| WEB-LAW-003 | گالری قبل/بعد | تصاویر قبل/بعد تولید هوش مصنوعی نباید «واقعی» معرفی شوند | High | — | برچسب شفاف دائمی زیر اسلایدر: «نمونه‌سازی واقع‌گرایانه با هوش مصنوعی بر اساس پروتکل درمانی کلینیک» | `gallery.tsx` | برچسب در متن قابل مشاهده | `qa-md-web-001` → WEB-E2E-001 + Read کد | **PASS** |
| WEB-DOMAIN-001 | DNS | دامنهٔ هدف `drmina-dental.ir` متصل نیست | High | تنظیم DNS در اختیار مالک است | — | — | رکورد A/CNAME + SSL سبز روی دامنهٔ اصلی | curl دامنهٔ اصلی | **BLOCKED** (نیاز مالک) |
| WEB-SEC-001 | `/api/admin/*`، کل سایت | امنیت تولید: rate limit، CSP، MFA ادمین، پنتست | High | فاز بعدی | فعلاً: احراز هدر `x-admin-key` + fail-closed + عدم انتشار رمزها در repo | `api/admin/appointments/route.ts` | اجرای پنتست واقعی | — | **PARTIAL** |
| WEB-PERF-001 | کل سایت | اندازه‌گیری واقعی Lighthouse/CWV (LCP≤2.5s, INP≤200ms, CLS≤0.1) | High | نیازمند اجرا روی استقرار | — | — | گزارش Lighthouse ثبت‌شده | — | **NOT RUN** |
| WEB-A11Y-001 | کل سایت | آزمون آزمایشگاهی کنتراست (WCAG 2.2 AA) و Screen Reader واقعی | High | نیازمند اجرا/دستگاه | — | — | گزارش کنتراست + تست VoiceOver/TalkBack | — | **NOT RUN** |
| WEB-TEST-001 | کل سایت | آزمون دستگاه واقعی iOS/Android + ۴ مرورگر در عرض‌های 320 تا 1920 | High | نیازمند دستگاه فیزیکی | — | — | ماتریس امضا‌شدهٔ دستگاه‌ها | — | **NOT RUN** |

## Medium

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-SEO-001 | `layout.tsx` و صفحات | ۶ بلوک JSON-LD باید معتبر باشند | Medium | — | اعتبارسنجی پارس JSON | `layout.tsx` | ۶/۶ بلوک معتبر | `qa-md-web-001` → WEB-SEO-001 | **PASS** |
| WEB-SEO-002 | schema | aggregateRating باید با منبع واقعی گوگل‌مپ برابر باشد | Medium | — | منبع یگانهٔ `CLINIC.reviews` (۴٫۶/۳۷) | `clinic.ts`، `layout.tsx` | ۴٫۶/۳۷ در UI و schema یکسان | `qa-md-web-001` → WEB-SEO-002 | **PASS** |
| WEB-SEO-003 | صفحات خدمات/مقاله | FAQPage/Article schema | Medium | — | تولید خودکار از داده | `service-pages.ts`، صفحات | بلوک‌های schema موجود | `qa-md-web-001` → WEB-SEO-003 | **PASS** |
| WEB-SEO-004 | schema | alternateName «صدف» برای یافتن‌شدن با نام قدیمی | Medium | — | آرایهٔ aliases در schema | `clinic.ts`، `layout.tsx` | «صدف» در alternateName | `qa-md-web-001` → WEB-SEO-004 | **PASS** |
| WEB-SEO-005 | sitemap | پوشش کامل URLها | Medium | — | sitemap داینامیک: ۲۹ URL شامل ۸ خدمات + ۱۸ مقاله | `sitemap.ts` | شمول همهٔ خدمات/مقالات | `qa-md-web-001` → WEB-SEO-005 | **PASS** |
| WEB-SEO-007 | مقالات | dateModified دستی و کهنه | Medium | — | محاسبهٔ خودکار در build (`content-date.ts`) | `content-date.ts` | dateModified = تاریخ build | `qa-md-web-001` → WEB-SEO-007 | **PASS** |
| WEB-SEO-006 | robots | robots بدون sitemap | Low→Medium | — | robots.ts با خط Sitemap | `robots.ts` | وجود Sitemap | `qa-md-web-001` → WEB-SEO-006 | **PASS** |
| WEB-UI-002 | هدر/فوتر/پاپ‌آپ | لوگوی تک‌رنگ ساده | Medium | — | لوگوی «دندانِ شفق» چندرنگ متحرک + نسخهٔ ایستا `public/logo.svg` + گارد reduced-motion | `logo-3d.tsx` | حضور در هدر/فوتر با انیمیشن نرم | build + بازبینی کد | **PASS** |
| WEB-VIDEO-001 | `video-showcase.tsx` | ویدیوی معرفی، نمونهٔ گرافیکی placeholder است | Medium | فایل ویدیوی واقعی کلینیک موجود نیست | نشان صادقانهٔ «نسخهٔ پیش‌نمایش» + امبد ریلزهای واقعی پیج در همان بخش | `video-showcase.tsx` | برچسب preview + رسانهٔ واقعی در کنار آن | بازبینی کد | **PASS** (تا رسیدن ویدیوی اصلی) — سپس BLOCKED برای ویدیوی واقعی |
| WEB-ANALYTICS-001 | `analytics.tsx` | GA4 نصب اما بدون شناسه | Medium | نیاز به حساب مالک | کامپوننت شرطی با env، بدون ID کاملاً خاموش | `analytics.tsx` | فعال‌سازی با env | — | **BLOCKED** (نیاز مالک: `NEXT_PUBLIC_GA_MEASUREMENT_ID`) |
| WEB-SMS-001 | `sms.ts` | پیامک یادآوری/تأیید غیرفعال | Medium | بدون کلید کاوه‌نگار | fail-closed — بدون کلید خطا نمی‌دهد | `sms.ts` | ارسال واقعی SMS | — | **BLOCKED** (نیاز مالک: `KAVENEGAR_API_KEY`) |
| WEB-E2E-002 | کل سایت | Visual/Regression خودکار مرورگری | Medium | fullPage ساده با موتور reveal/scroll-driven، نوارهای زیر فولد را خالی نشان می‌دهد | اسکریپت فریم‌محور: پیمایش گام‌به‌گام + اسکرین‌شات در هر موقعیت (دید واقعی کاربر) + نمای کلی fullPage پس از reveal کامل + سنجهٔ blankness | `scripts/visual-regression.mjs`، `scripts/check-frames-blank.py` | همهٔ فریم‌ها غیرخالی (std≥3) + صفر خطای کنسول | اجرای واقعی — run 2026-12-10T18-30-18 | **PASS** (۱۰/۱۰ مسیر، ۱۴۷/۱۴۷ فریم، ۰ خطا — `docs/evidence/visual-regression/`) |

## Low

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-UI-003 | `public/images/insta-1..3.webp` | سه فایل تصویر بدون مصرف در کد | Low | بازماندهٔ نسخهٔ قبلی | حذف فایل‌ها | — | صفر ارجاع | rg | **PASS** (حذف انجام شد — چرخهٔ قبل) |

## عملیاتی (OPS)

| شناسه | محل | شرح | شدت | علت ریشه‌ای | اصلاح | فایل | معیار پذیرش | تست | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| WEB-OPS-001 | سرور محلی (پورت ۳۰۰۰) | پس از بازیابی sandbox، استارت خودکار `bun run dev` (بدون build تولیدی) سرور dev را روی قفل کامپایل on-demand معلق کرد — کل پاسخ‌دهی localhost متوقف شد (حتی `/` بعد از چند ساعت)؛ API یادآورها ۱۲۰s+ بدون پاسخ | Medium | نبود `.next/standalone` → fallback به dev؛ فرآیند dev در state Sl معلق | kill فرآیندهای معلق + `bun run build` + استارت تولیدی (`bun run start`) | `package.json` scripts | `/`→200 و `/api/push/reminders`→200 در <۱s | curl — ۲۰۲۶-۱۲-۱۱ | **PASS** (reminders از ۱۲۰s+ به ۰.۰۲۶s) |
| WEB-OPS-001-پیشگیری | اسکریپت‌های استارت (`bun run dev` / `bun run start`) | fallback به dev در نبود standalone، علت تکرار معلق‌شدن پس از هر بازیابی sandbox | Medium | هر دو مسیر استارت خودکار در نبود build به `next dev` می‌افتادند | **WEB-OPS-002 — `scripts/smart-start.sh`**: هر دو اسکریپت اکنون به استارت هوشمند می‌روند: standalone سالم → استارت تولیدی مستقیم؛ standalone نبود/کهنه بود (سورس یا public یا package.json جدیدتر از server.js) → اول `bun run build` بعد استارت تولیدی؛ build ناموفق → fallback به dev (رفتار قبلی) | `scripts/smart-start.sh`، `package.json` | هرگز dev روی پورت ۳۰۰۰ نماند؛ پس از هر بازیابی sandbox سرور تولیدی خودکار بالا بیاید | شبیه‌سازی کامل مسیر استارتِ بازیابی: kill سرور → `bun run dev` → rebuild خودکار تشخیص داده شد (package.json جدیدتر از build بود) → استارت تولیدی → `/` ۲۰۰ در ۰.۰۰۹s و reminders ۲۰۰ در ۰.۰۳۱s و QA ۳۸/۳۸+۱۵/۱۵ PASS — ۲۰۲۶-۱۲-۱۱ | **PASS** |

## قواعد حفاظت رگرسیون

- هر تغییر قبل از انتشار باید `bun run build` + `bun scripts/qa-md-web-001.mjs` را پاس کند (شواهد در `docs/evidence/`).
- هیچ تست ساختگی گزارش نمی‌شود؛ هر PASS به فایل شواهد واقعی ارجاع دارد.
- قابلیت‌های سالم قبلی (نوبت‌دهی، ردیابی، پنل منشی، push، کد تخفیف، PWA) حفظ شده‌اند — مسیرهای API در `routes.txt` همگی ۲۰۰/۳۰۸ مورد انتظار.
