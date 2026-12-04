// تولید گزارش فوق‌ممیزی فارسی RTL — docx-js
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, PageNumber, NumberFormat, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, TableLayoutType, SectionType,
  TableOfContents, PageBreak,
} = require("docx");
const fs = require("fs");
const { AXES_1 } = require("./data1.cjs");
const { AXES_2, SCORECARD, BENCHMARK, BENCHMARK_SOURCES, ROADMAP } = require("./data2.cjs");

const AXES = [...AXES_1, ...AXES_2];
const ALL_ITEMS = AXES.flatMap((a) => a.items.map((it) => ({ ...it, axis: a.code, axisName: a.title })));

// ---------- ثابت‌ها ----------
const PAL = {
  bg: "F5F8FC", primary: "1A5276", accent: "2E86C1",
  cover: { titleColor: "1A5276", subtitleColor: "606060", metaColor: "707070", footerColor: "A0A0A0" },
  table: { headerBg: "2E86C1", headerText: "FFFFFF", accentLine: "1A5276", innerLine: "D0DDE8", surface: "EDF3F8" },
};
const SEV = {
  "بحرانی": "C0392B",
  "زیاد": "D68910",
  "متوسط": "2471A3",
  "کم": "7F8C8D",
  "قوت": "1E8449",
};
const FA_FONT = { ascii: "Tahoma", hAnsi: "Tahoma", cs: "Tahoma", eastAsia: "Tahoma" };
const NB = { style: BorderStyle.NONE, size: 0, color: "auto" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };

const faDigits = (s) => String(s).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]).replace(/\./g, "٫");
function safeText(v, ph) {
  if (v === undefined || v === null || v === "" || String(v) === "NaN" || String(v) === "undefined") return ph || "«تکمیل شود»";
  return String(v);
}

// ---------- سازنده‌های پایه ----------
function rfa(text, opts = {}) {
  const o = { text, rightToLeft: true, font: FA_FONT, sizeComplexScript: true, ...opts };
  if (o.bold) o.boldComplexScript = true;
  if (o.italics) o.italicsComplexScript = true;
  return new TextRun(o);
}
function pfa(opts, runs) {
  return new Paragraph({ bidirectional: true, ...opts, children: runs });
}
function h1(text) {
  return pfa(
    { heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 180, line: 312 } },
    [rfa(text, { bold: true, size: 32, color: PAL.primary })],
  );
}
function h2(text) {
  return pfa(
    { heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 140, line: 312 } },
    [rfa(text, { bold: true, size: 28, color: PAL.primary })],
  );
}
function body(text, opts = {}) {
  return pfa(
    { alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 312 }, ...opts.para },
    [rfa(text, { size: 24, color: "000000", ...opts.run })],
  );
}
function note(text) {
  return pfa(
    { alignment: AlignmentType.JUSTIFIED, spacing: { after: 160, line: 312 } },
    [rfa(text, { size: 21, color: "606060", italics: true })],
  );
}
function finding(it) {
  const sevColor = SEV[it.sev] || "7F8C8D";
  const head = pfa(
    {
      keepNext: true,
      spacing: { before: 220, after: 80, line: 312 },
      border: { right: { style: BorderStyle.SINGLE, size: 10, color: sevColor, space: 10 } },
    },
    [
      rfa(safeText(it.id + " — " + it.title), { bold: true, size: 24, color: "1B2631" }),
      rfa("   [شدت: " + it.sev + "]", { bold: true, size: 22, color: sevColor }),
    ],
  );
  const detail = pfa(
    { alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 312 }, indent: { right: 220 } },
    [
      rfa("شرح و شواهد: ", { bold: true, size: 23, color: PAL.primary }),
      rfa(safeText(it.detail), { size: 23, color: "1C2833" }),
    ],
  );
  const fix = pfa(
    { alignment: AlignmentType.JUSTIFIED, spacing: { after: 140, line: 312 }, indent: { right: 220 } },
    [
      rfa("راهکار پیشنهادی: ", { bold: true, size: 23, color: "1E8449" }),
      rfa(safeText(it.fix), { size: 23, color: "1C2833" }),
    ],
  );
  return [head, detail, fix];
}
function cellPara(text, opts = {}) {
  return pfa(
    { alignment: opts.align || AlignmentType.RIGHT, spacing: { line: 276 } },
    [rfa(safeText(text, "—"), { size: opts.size || 21, color: opts.color || "1C2833", bold: opts.bold })],
  );
}
function mkTable(headers, rows, widths, opts = {}) {
  const headerRow = new TableRow({
    tableHeader: true, cantSplit: true,
    children: headers.map((t, i) => new TableCell({
      children: [cellPara(t, { bold: true, color: PAL.table.headerText, align: AlignmentType.CENTER, size: 21 })],
      shading: { type: ShadingType.CLEAR, fill: PAL.table.headerBg },
      margins: { top: 70, bottom: 70, left: 100, right: 100 },
      width: { size: widths[i], type: WidthType.PERCENTAGE },
    })),
  });
  const dataRows = rows.map((r, ri) => new TableRow({
    cantSplit: true,
    children: r.map((cell, ci) => new TableCell({
      children: [typeof cell === "object" && cell.__para ? cell.p : cellPara(String(cell), { align: opts.aligns ? opts.aligns[ci] : AlignmentType.RIGHT })],
      shading: { type: ShadingType.CLEAR, fill: ri % 2 === 1 ? PAL.table.surface : "FFFFFF" },
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      width: { size: widths[ci], type: WidthType.PERCENTAGE },
    })),
  }));
  return new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: PAL.table.accentLine },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: PAL.table.accentLine },
      left: NB, right: NB,
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: PAL.table.innerLine },
      insideVertical: NB,
    },
    rows: [headerRow, ...dataRows],
  });
}
function tableTitle(text) {
  return pfa({ keepNext: true, spacing: { before: 200, after: 100, line: 312 } }, [
    rfa(text, { bold: true, size: 22, color: PAL.primary }),
  ]);
}

// ---------- پوستهٔ R1 (اقتباس RTL) ----------
function calcTitleLayoutFa(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  const charWidth = (pt) => pt * 12; // میانگین عرض حرف فارسی
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  const split = (t, cpl) => {
    if (t.length <= cpl) return [t];
    const words = t.split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      const cand = cur ? cur + " " + w : w;
      if (cand.length <= cpl) cur = cand;
      else { if (cur) lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length > 1 && lines[lines.length - 1].length <= 4) {
      const last = lines.pop();
      lines[lines.length - 1] += " " + last;
    }
    return lines;
  };
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 4) { titlePt -= 2; continue; }
    lines = split(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) { lines = split(title, charsPerLine(minPt)); titlePt = minPt; }
  return { titlePt, titleLines: lines };
}
function calcCoverSpacing(params) {
  const { titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false,
    metaLineCount = 0, fixedHeight = 800, pageHeight = 16838, marginTop = 0, marginBottom = 0 } = params;
  const SAFETY = 1200;
  const usableHeight = pageHeight - marginTop - marginBottom - SAFETY;
  const titleHeight = titleLineCount * (titlePt * 23 + 200);
  const subtitleHeight = hasSubtitle ? (12 * 23 + 600) : 0;
  const englishLabelHeight = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaHeight = metaLineCount * (10 * 23 + 100);
  const implicitParaHeight = 3 * 300;
  const contentHeight = titleHeight + subtitleHeight + englishLabelHeight + metaHeight + fixedHeight + implicitParaHeight;
  const remainingSpace = usableHeight - contentHeight;
  const safeRemaining = Math.max(remainingSpace, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(safeRemaining * 0.45);
  const rawBottom = Math.floor(safeRemaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  const midSpacing = Math.max(safeRemaining - topSpacing - bottomSpacing, 0);
  return { topSpacing, midSpacing, bottomSpacing };
}
function buildCoverR1(config) {
  const P = config.palette;
  const padL = 1200, padR = 1200;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayoutFa(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentRight = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));
  if (config.englishLabel) {
    children.push(new Paragraph({
      alignment: AlignmentType.RIGHT,
      indent: { right: padL, left: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
      children: [new TextRun({ text: config.englishLabel.split("").join(" "), size: 18, color: P.accent, font: FA_FONT, characterSpacing: 40 })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(pfa({
      indent: { right: padL, left: padR },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
    }, [rfa(titleLines[i], { size: titleSize, bold: true, color: P.cover.titleColor })]));
  }
  if (config.subtitle) {
    children.push(pfa({
      indent: { right: padL, left: padR }, spacing: { after: 800, line: 312 },
    }, [rfa(config.subtitle, { size: 24, color: P.cover.subtitleColor })]));
  }
  for (const line of (config.metaLines || [])) {
    children.push(pfa({
      indent: { right: padL + 200, left: padR }, spacing: { after: 80, line: 312 },
      border: { right: accentRight },
    }, [rfa(line, { size: 24, color: P.cover.metaColor })]));
  }
  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));
  children.push(pfa({
    indent: { right: padL, left: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200, line: 276 },
  }, [rfa(config.footerLine || "", { size: 16, color: P.cover.footerColor })]));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders,
        children,
      })],
    })],
  })];
}

// ---------- آمار ----------
const sevCount = { "بحرانی": 0, "زیاد": 0, "متوسط": 0, "کم": 0, "قوت": 0 };
for (const it of ALL_ITEMS) sevCount[it.sev] = (sevCount[it.sev] || 0) + 1;
const totalFindings = ALL_ITEMS.length;
const overallScore = Math.round((SCORECARD.reduce((s, x) => s + x.score, 0) / SCORECARD.length) * 10) / 10;
function scoreLabel(sc) {
  if (sc >= 8.5) return "عالی";
  if (sc >= 7) return "خوب";
  if (sc >= 5) return "نیازمند بهبود";
  return "بحرانی";
}
function scoreColor(sc) {
  if (sc >= 8.5) return "1E8449";
  if (sc >= 7) return "2E86C1";
  if (sc >= 5) return "D68910";
  return "C0392B";
}

// ---------- محتوا ----------
const bodyChildren = [];

// خلاصهٔ مدیریتی
bodyChildren.push(h1("خلاصهٔ مدیریتی"));
bodyChildren.push(body("این گزارش نتیجهٔ ممیزی فوق عمیق وب‌سایت کلینیک دندانپزشکی دکتر مینا مازندرانی (drmina-dental.ir) است که در تاریخ جمعه ۱۳ آذر ۱۴۰۵ اجرا شد و در آن کل سورس‌کد، صفحات تولیدی، پاسخ‌های زندهٔ سرور و فایل‌های سئو و PWA به‌صورت مورد به مورد بازبینی شد. ممیزی تطبیقی بر پایهٔ بیست وب‌سایت مرجع دندانپزشکی ایران و جهان انجام شده است: هفت مرجع از اکوسیستم دندانپزشکی ایران، یک نمونهٔ درس‌آموز از شکست نگهداشت و دوازده مرجع برگزیدهٔ جهانی سال ۲۰۲۵. مجموع یافته‌ها " + faDigits(totalFindings) + " مورد است: " + faDigits(sevCount["بحرانی"]) + " یافتهٔ بحرانی، " + faDigits(sevCount["زیاد"]) + " یافتهٔ با شدت زیاد، " + faDigits(sevCount["متوسط"]) + " متوسط، " + faDigits(sevCount["کم"]) + " کم و " + faDigits(sevCount["قوت"]) + " نقطهٔ قوت ثبت‌شده برای حفظ و تقویت."));
bodyChildren.push(body("تصویر کلی روشن است: سایت در فارسی‌سازی و تقویم جلالی (نمرهٔ ۹.۵ از ۱۰)، زیرساخت PWA و نوتیفیکیشن (۸.۵) و دسترس‌پذیری (۸) به‌مراتب بالاتر از مراجع ایرانی است و انیمیشن اختصاصی هشت خدمت، دارایی متمایزکنندهٔ برند است. در مقابل، سه محور زیر فشار قرار دارند و باید در اولویت فوری باشند: امنیت (نمرهٔ ۴) به دلیل کلید خصوصی VAPID و رمز پنل در سورس‌کد؛ پایش و بهره‌برداری (۳.۵) به دلیل نبود مطلق آنالیتیکس، هشدار خطا و بکاپ؛ و انطباق حقوقی-اعتمادی (۵) به دلیل دو ادعای ناسازگار دربارهٔ امتیاز بیماران، آمار ساختگی شبکهٔ اجتماعی و خالی‌بودن شماره پروانه و اینماد. نمرهٔ میانگین پانزده محور فعلاً " + faDigits(overallScore) + " از ۱۰ است."));
bodyChildren.push(body("پیام اصلی گزارش این است: زیرساخت فنی برای رسیدن به جایگاه نخست جست‌وجوی محلی و تجربهٔ سایت‌های فوق مدرن، از اکثر رقبا جلوتر بسته شده، اما تا سه گرهٔ بحرانی باز است — کلیدهای محرمانه در کد، خاموش‌بودن موتورهای سنجش (آنالیتیکس و Search Console) و نشدن حلقهٔ تأیید پیامکی نوبت — این سایت در عمل «نمونهٔ پیشرفتهٔ قابل نمایش» است نه «سایت عملیاتی درجه‌یک». نقشهٔ راه سه‌فازی انتهای گزارش دقیقاً همین ترتیب را پیشنهاد می‌کند: ابتدا امنیت و اعتماد، سپس موتور محتوا و تبدیل، و در پایان رسانهٔ واقعی و جزئیات تجربهٔ در سطح جهانی."));

// جدول شدت‌ها
bodyChildren.push(tableTitle("جدول ۱ — توزیع شدت یافته‌ها در " + faDigits(totalFindings) + " مورد"));
bodyChildren.push(mkTable(
  ["شدت", "تعداد", "معنا و ترتیب اقدام"],
  [
    ["بحرانی", faDigits(sevCount["بحرانی"]), "باید پیش از انتشار عمومی دامنه رفع شود — ریسک امنیتی، حقوقی یا شکست عملیاتی"],
    ["زیاد", faDigits(sevCount["زیاد"]), "در فاز ۱ و ۲ نقشهٔ راه؛ اثر مستقیم بر سئو، اعتماد یا تبدیل"],
    ["متوسط", faDigits(sevCount["متوسط"]), "در فاز ۲ و ۳؛ بهبود کیفیت، نگهداشت و تجربه"],
    ["کم", faDigits(sevCount["کم"]), "پرداخت در فرصت‌های آزاد؛ اثر جزئی"],
    ["قوت", faDigits(sevCount["قوت"]), "دارایی‌های رقابتی که باید حفظ و در بازاریابی دیده شوند"],
  ],
  [14, 12, 74],
));
bodyChildren.push(note("قاعدهٔ خوانش: هر یافته با کد اختصاصی (مانند A-1) ثبت شده تا در backlog و نقشهٔ راه و در گیت‌هاب (پیام‌های commit) قابل ارجاع باشد."));

// ۱. روش‌شناسی
bodyChildren.push(h1("۱. روش‌شناسی، دامنه و معیارهای ممیزی"));
bodyChildren.push(h2("۱.۱ معیارها و فرایند ممیزی"));
bodyChildren.push(body("ممیزی در پنج لایه اجرا شد. لایهٔ نخست، بازخوانی کامل سورس‌کد بود: همهٔ مسیرهای اپ، کامپوننت‌ها، مسیرهای API، اسکیمای پرisma، تنظیمات next و کانفیگ‌های سئو و PWA خط به خط بررسی و شواهد با نشانی فایل و شمارهٔ سطر ثبت شد. لایهٔ دوم، آزمون زندهٔ نسخهٔ تولیدی روی پورت ۳۰۰۰ بود: هدرهای امنیتی، وضعیت HTTP صفحات و فایل‌ها (شامل تأیید ۴۰۴ بودن /favicon.ico و /about و /blog)، حجم واقعی HTML صفحهٔ اصلی (۵۷۸ کیلوبایت)، تعداد بلوک‌های JSON-LD و شمار URLهای sitemap اندازه‌گیری شد."));
bodyChildren.push(body("لایهٔ سوم، تطبیق با بیست مرجع بود (جدول ۲) و لایهٔ چهارم، تطبیق با الزامات حقوقی ایران: مادهٔ ۵۶ قانون تجارت الکترونیک در باب داده‌های شخصی، مادهٔ ۷ در باب تبلیغ خلاف واقع، ضوابط تبلیغات علوم پزشکی و الزامات متعارف اینماد و ساماندهی. لایهٔ پنجم، ارزیابی خروجی با چک‌لیست‌های عملکرد، دسترس‌پذیری، سئو فنی، سئو محلی (GEO)، امنیت و تبدیل بود و هر یافته در یکی از پانزده محور گزارش، با شدت، شواهد و راهکار ثبت شد. ارقام و مسیر فایل‌ها در متن یافته‌ها، دقیقاً همان چیزی است که در زمان ممیزی مشاهده شده است."));
bodyChildren.push(h2("۱.۲ جدول ۲ — بیست وب‌سایت مرجع تطبیق"));
const benchRows = BENCHMARK.map((b) => [faDigits(b.n), b.name, b.url, b.cat, b.why]);
bodyChildren.push(mkTable(
  ["#", "وب‌سایت", "نشانی / منبع", "دسته", "عامل برتری مورد توجه"],
  benchRows,
  [6, 22, 20, 14, 38],
));
bodyChildren.push(note(BENCHMARK_SOURCES));

// ۲. کارنامه
bodyChildren.push(h1("۲. کارنامهٔ ابعادی سایت"));
bodyChildren.push(body("جدول زیر نمرهٔ هر محور را از ۱۰ بر اساس شواهد لایه‌های ممیزی و سطح مراجع برتر ثبت می‌کند. نمرهٔ میانگین فعلی " + faDigits(overallScore) + " است؛ هدف برنامه‌ریزی‌شده پس از فاز ۲ بالای ۷.۵ و پس از فاز ۳ بالای ۸.۵ تعریف شده است. جزئیات هر نمره در یافته‌های فصل ۳ آمده است."));
bodyChildren.push(tableTitle("جدول ۳ — کارنامهٔ پانزده محور"));
bodyChildren.push(mkTable(
  ["محور", "نمره از ۱۰", "وضعیت", "کدهای یافته"],
  SCORECARD.map((s) => {
    const items = AXES.find((a) => a.code === s.code).items.map((i) => i.id).join("، ");
    return [s.name, faDigits(s.score), { __para: true, p: cellPara(scoreLabel(s.score), { align: AlignmentType.CENTER, bold: true, color: scoreColor(s.score) }) }, items];
  }),
  [34, 13, 17, 36],
));
bodyChildren.push(body("خوانش کارنامه: سه نمرهٔ بالای ۸.۵ (فارسی و تقویم، PWA، دسترس‌پذیری) دارایی‌های رقابتی‌اند که در هیچ مرجع ایرانی بررسی‌شده به این شکل دیده نمی‌شود و باید در محتوای برندینگ و ارائهٔ کلینیک به‌عنوان تمایز روایت شود. سه نمرهٔ زیر ۵ (امنیت، سئو محتوایی، پایش) موانع مستقیم هدف «جایگاه نخست گوگل» هستند، چون بدون دادهٔ Search Console و آنالیتیکس هیچ بهینه‌سازی قابل اندازه‌گیری نیست و بدون رفع ادعاهای ناسازگار، سیگنال اعتماد گوگل و کاربر هر دو آسیب می‌بیند."));

// ۳. یافته‌ها
bodyChildren.push(h1("۳. یافته‌های تفصیلی به تفکیک پانزده محور"));
bodyChildren.push(body("در این فصل، تمام " + faDigits(totalFindings) + " یافته به تفکیک محور آمده است؛ ترتیب محورها از A تا O ثابت است و در هر محور ابتدا یک جمع‌بندی وضعیت و سپس یافته‌ها با کد، شدت، شرح و شواهد و راهکار آمده است. یافته‌های «قوت» نیز ثبت شده‌اند تا در بازسازی‌های بعدی از بین نروند."));
for (const axis of AXES) {
  bodyChildren.push(h2("محور " + axis.code + " — " + axis.title + " (نمرهٔ " + faDigits(axis.score) + ")"));
  bodyChildren.push(body(axis.intro));
  for (const it of axis.items) bodyChildren.push(...finding(it));
}

// ۴. backlog
bodyChildren.push(h1("۴. جدول اولویت‌بندی اقدامات (Backlog)"));
bodyChildren.push(body("جدول زیر فقط یافته‌های بحرانی و زیاد را به ترتیب اولویت اجرا می‌آورد؛ زمان‌ها تخمین تجربی برای یک توسعه‌دهندهٔ آشنا با پروژه‌اند و ستون اثر، حوزهٔ اصلی بهره‌مندی از اقدام را نشان می‌دهد. یافته‌های متوسط و کم در نقشهٔ راه فاز ۲ و ۳ پخش شده‌اند."));
const PRIORITY_EFFECT = {
  "A-1": ["امنیت", "۲–۴ ساعت"], "A-2": ["امنیت", "۱ روز"], "A-3": ["امنیت", "۳–۴ ساعت"], "A-4": ["امنیت", "۴–۶ ساعت"],
  "B-1": ["اعتماد و قانون", "۱ ساعت"], "B-2": ["اعتماد و قانون", "۱ ساعت"], "B-3": ["اعتماد و قانون", "۱۵ دقیقه"],
  "B-4": ["اعتماد و قانون", "فرایند اخذ، ۱–۲ هفته"], "B-6": ["اعتماد و قانون", "۲–۳ ساعت"],
  "C-1": ["سئو", "۱–۲ روز"], "C-2": ["سئو", "۲–۳ روز"], "C-4": ["سئو", "۱ ساعت"], "C-5": ["سئو و پایش", "۲–۳ ساعت"],
  "D-1": ["سئو و اعتماد", "نیم روز"],
  "F-1": ["عملکرد", "۱ روز"], "F-2": ["عملکرد", "۱–۲ روز"],
  "H-1": ["برند", "۲–۳ روز"],
  "J-1": ["تبدیل", "۱ روز"], "J-2": ["تبدیل", "۳–۴ ساعت"], "J-3": ["تبدیل", "۲ ساعت"],
  "K-1": ["رسانه", "یک نشست عکاسی + ادغام"],
  "N-1": ["پایش", "۱ روز"],
};
const backlogRows = ALL_ITEMS
  .filter((it) => it.sev === "بحرانی" || it.sev === "زیاد")
  .map((it) => [it.id, it.title, { __para: true, p: cellPara(it.sev, { align: AlignmentType.CENTER, bold: true, color: SEV[it.sev] }) }, PRIORITY_EFFECT[it.id] ? PRIORITY_EFFECT[it.id][0] : "—", PRIORITY_EFFECT[it.id] ? PRIORITY_EFFECT[it.id][1] : "—"]);
bodyChildren.push(tableTitle("جدول ۴ — " + faDigits(backlogRows.length) + " اقدام با اولویت بحرانی و زیاد"));
bodyChildren.push(mkTable(
  ["کد", "عنوان اقدام", "شدت", "اثر اصلی", "زمان تخمینی"],
  backlogRows,
  [8, 42, 12, 18, 20],
));

// ۵. نقشه راه
bodyChildren.push(h1("۵. نقشهٔ راه اجرایی سه‌فازی"));
bodyChildren.push(body("ترتیب فازها از منطق «اول ریسک، بعد رشد، بعد تمایز» می‌آید: تا وقتی کلیدها در کد هستند و دادهٔ گوگل ثبت نیست، هیچ سرمایه‌گذاری تبلیغاتی عاقلانه نیست؛ پس از تثبیت، موتور محتوا و تبدیل باید روشن شود؛ و تمایز بصری و رسانهٔ واقعی در پایان کار است تا روی پایهٔ سالم بنا شود."));
for (const ph of ROADMAP) {
  bodyChildren.push(h2(ph.phase));
  bodyChildren.push(body("هدف فاز: " + ph.goal));
  ph.items.forEach((it, i) => {
    bodyChildren.push(pfa(
      { alignment: AlignmentType.RIGHT, spacing: { after: 60, line: 312 }, indent: { right: 240 } },
      [rfa(faDigits(i + 1) + ". " + it, { size: 23, color: "1C2833" })],
    ));
  });
  bodyChildren.push(pfa(
    { spacing: { before: 80, after: 160, line: 312 }, border: { right: { style: BorderStyle.SINGLE, size: 8, color: PAL.accent, space: 10 } } },
    [rfa("خروجی فاز: " + ph.outcome, { bold: true, size: 22, color: PAL.primary })],
  ));
}

// ۶. جمع‌بندی
bodyChildren.push(h1("۶. جمع‌بندی"));
bodyChildren.push(body("این ممیزی نشان داد که وب‌سایت کلینیک، از نظر زیرساخت فارسی، تقویم جلالی، PWA و انیمیشن اختصاصی، در میان بیست مرجع بررسی‌شده جایی در سه‌تاییِ برتر خواهد داشت؛ اما برای هدف اعلام‌شده — رتبهٔ نخست جست‌وجوی محلی و تجربهٔ سایت‌های فوق مدرن — سه کار باید در دو هفتهٔ اول انجام شود: حذف و چرخش کلیدهای محرمانه از سورس‌کد، روشن‌کردن موتورهای سنجش (Search Console و آنالیتیکس) و برقراری حلقهٔ تأیید پیامکی و اطلاع‌رسانی پذیرش. سپس در فاز دوم، موتور محتوایی (بلاگ، دربارهٔ ما، پرسش‌های متداول) و بهینه‌سازی سرعت و در فاز سوم، رسانهٔ واقعی و بستهٔ هویت شفق، سایت را به سطحی می‌رسانند که هم گوگل و هم بیمار ایرانی، آن را «برترین» انتخاب کند."));
bodyChildren.push(body("همهٔ یافته‌ها با کد اختصاصی ثبت شده‌اند و پیشنهاد می‌شود پس از هر اقدام اصلاحی، کد آن در پیام commit گیت‌هاب ذکر شود تا پیشرفت اجرای این گزارش به‌صورت شفاف قابل پیگیری باشد. ممیزی‌های دوره‌ای فصلی با همین چک‌لیست، از پس‌رفتگی‌ها جلوگیری می‌کند."));

// ---------- سند ----------
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FA_FONT, size: 24, color: "000000" },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FA_FONT, size: 32, bold: true, color: PAL.primary },
        paragraph: { spacing: { before: 360, after: 180, line: 312 } },
      },
      heading2: {
        run: { font: FA_FONT, size: 28, bold: true, color: PAL.primary },
        paragraph: { spacing: { before: 280, after: 140, line: 312 } },
      },
    },
  },
  sections: [
    // بخش ۱ — پوسته
    {
      properties: {
        page: { size: { width: 11906, height: 16838 }, margin: { top: 0, bottom: 0, left: 0, right: 0 } },
      },
      children: buildCoverR1({
        title: "گزارش فوق‌ممیزی وب‌سایت کلینیک دندانپزشکی",
        subtitle: "ممیزی تطبیقی عمیق بر پایهٔ ۲۰ وب‌سایت مرجع دندانپزشکی ایران و جهان",
        englishLabel: "DEEP AUDIT REPORT",
        metaLines: [
          "کلینیک دندانپزشکی دکتر مینا مازندرانی — شهرک چیتگر، منطقهٔ ۲۲ تهران",
          "دامنه: drmina-dental.ir — تلفن: ۰۹۱۰۵۳۰۶۱۴۲",
          "تاریخ ممیزی: جمعه ۱۳ آذر ۱۴۰۵ (برابر با ۴ دسامبر ۲۰۲۶)",
          "نسخهٔ گزارش: ۱٫۰ — طبقه‌بندی: محرمانه",
        ],
        footerLine: "تدوین‌شده برای مدیریت کلینیک — مبنای اجرای اصلاحات در گیت‌هاب",
        palette: PAL,
      }),
    },
    // بخش ۲ — فهرست
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
        },
      },
      children: [
        pfa(
          { alignment: AlignmentType.CENTER, spacing: { before: 480, after: 360, line: 312 } },
          [rfa("فهرست مطالب", { bold: true, size: 32, color: PAL.primary })],
        ),
        new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
        pfa(
          { spacing: { before: 200, line: 276 } },
          [rfa("یادآوری: این فهرست با کد میدانی ساخته شده است؛ پس از هر ویرایش در ورد، روی فهرست راست‌کلیک کنید و «Update Field» را بزنید تا شمارهٔ صفحه‌ها به‌روز شود.", { italics: true, size: 18, color: "888888" })],
        ),
      ],
    },
    // بخش ۳ — متن اصلی
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      headers: {
        default: new Header({
          children: [pfa(
            { alignment: AlignmentType.CENTER, spacing: { after: 0, line: 240 } },
            [rfa("گزارش فوق‌ممیزی وب‌سایت کلینیک دندانپزشکی دکتر مینا مازندرانی — آذر ۱۴۰۵", { size: 16, color: "8A98A5" })],
          )],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, font: FA_FONT, color: "8A98A5" })],
          })],
        }),
      },
      children: bodyChildren,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  const out = "/home/z/my-project/download/audit-report-drmina-azar1405.docx";
  fs.writeFileSync(out, buf);
  console.log("WROTE", out, buf.length, "bytes");
  console.log("findings:", totalFindings, JSON.stringify(sevCount), "overall:", overallScore, "backlog:", backlogRows.length);
});
