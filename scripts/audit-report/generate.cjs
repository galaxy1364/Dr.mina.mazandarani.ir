// گزارش ممیزی فوق مینادنتال — docx فارسی RTL با دستورالعمل skill docx
// کاور R1 (پاراگراف خالص) + فهرست رومی + بدنهٔ عربی از ۱ — پالت MC-1 (پزشکی)
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, PageNumber, NumberFormat, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, TableLayoutType, SectionType,
  TableOfContents,
} = require("docx");
const fs = require("fs");
const C = require("./content.cjs");

// ---------- پالت MC-1 (Medical Blue) ----------
const PAL = {
  bg: "F5F8FC", primary: "1A5276", accent: "2E86C1", body: "000000",
  cover: { titleColor: "1A5276", subtitleColor: "606060", metaColor: "707070", footerColor: "A0A0A0" },
  table: { headerBg: "2E86C1", headerText: "FFFFFF", accentLine: "1A5276", innerLine: "D0DDE8", surface: "EDF3F8" },
};
const FONT = { ascii: "Vazirmatn", hAnsi: "Vazirmatn", eastAsia: "Vazirmatn", cs: "Vazirmatn" };

const allNoBorders = {
  top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
  insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE },
};

// ---------- ابزارهای متن فارسی ----------
const run = (text, opts = {}) => new TextRun({
  // عدد فارسی در آغاز متن بدون RLM ترتیب bidi آن در بعضی موتورها می‌شکند («۳ روز» → «روز ۳»)
  text: /^[\u06F0-\u06F9]/.test(text) ? "\u200F" + text : text,
  rightToLeft: true, font: FONT,
  size: opts.size ?? 24, sizeComplexScript: opts.size ?? 24,
  bold: opts.bold ?? false, italics: opts.italics ?? false,
  color: opts.color ?? PAL.body,
});

const body = (runsOrText, opts = {}) => new Paragraph({
  bidirectional: true,
  alignment: AlignmentType.JUSTIFIED,
  spacing: { line: 312, after: opts.after ?? 120 },
  keepNext: opts.keepNext ?? false,
  children: Array.isArray(runsOrText) ? runsOrText : [run(runsOrText, opts)],
});

const head = (text, level) => new Paragraph({
  heading: level, bidirectional: true,
  spacing: { before: level === HeadingLevel.HEADING_1 ? 360 : 240, after: 140, line: 312 },
  children: [run(text, {
    bold: true, color: PAL.primary,
    size: level === HeadingLevel.HEADING_1 ? 32 : 28,
  })],
});

const cellText = (text, opts = {}) => new Paragraph({
  bidirectional: true,
  alignment: opts.align ?? AlignmentType.RIGHT,
  spacing: { line: 312 },
  children: [run(text, { size: 21, bold: opts.bold ?? false, color: opts.color ?? PAL.body })],
});

const cell = (children, { width, fill, bold, header } = {}) => new TableCell({
  children, width: { size: width, type: WidthType.PERCENTAGE },
  shading: header ? { type: ShadingType.CLEAR, fill: PAL.table.headerBg }
    : fill ? { type: ShadingType.CLEAR, fill } : undefined,
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
});

function rtlTable(headers, widths, rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    visuallyRightToLeft: true,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: PAL.table.accentLine },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: PAL.table.accentLine },
      left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: PAL.table.innerLine },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: [
      new TableRow({
        tableHeader: true, cantSplit: true,
        children: headers.map((h, i) => cell(
          [cellText(h, { bold: true, color: PAL.table.headerText, align: AlignmentType.CENTER })],
          { width: widths[i], header: true }
        )),
      }),
      ...rows.map((r, ri) => new TableRow({
        cantSplit: true,
        children: r.map((v, i) => cell(
          [cellText(v, { align: i === r.length - 1 ? AlignmentType.CENTER : AlignmentType.RIGHT })],
          { width: widths[i], fill: ri % 2 === 1 ? PAL.table.surface : undefined }
        )),
      })),
    ],
  });
}

const tableTitle = (text) => new Paragraph({
  bidirectional: true, keepNext: true,
  spacing: { before: 120, after: 100, line: 312 },
  children: [run(text, { bold: true, size: 21, color: PAL.primary })],
});

// ---------- چیدمان عنوان جلد (نسخهٔ فارسیِ calcTitleLayout) ----------
function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  // حرف فارسی ≈ pt×11 twip (باریک‌تر از CJK)
  const charWidth = (pt) => pt * 11;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 2) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) { lines = splitTitleLines(title, charsPerLine(minPt)); titlePt = minPt; }
  return { titlePt, titleLines: lines };
}
function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const breakAfter = new Set([..."\u060C\u061B! \t-_\u2013\u2014/"]);
  const lines = []; let remaining = title;
  while (remaining.length > charsPerLine) {
    let breakAt = -1;
    for (let i = charsPerLine; i >= Math.floor(charsPerLine * 0.6); i--) {
      if (i < remaining.length && breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
    }
    if (breakAt === -1) {
      const limit = Math.min(remaining.length, Math.ceil(charsPerLine * 1.3));
      for (let i = charsPerLine + 1; i < limit; i++) {
        if (breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
      }
    }
    if (breakAt === -1) breakAt = charsPerLine;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) lines.push(remaining);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) {
    const last = lines.pop(); lines[lines.length - 1] += last;
  }
  return lines;
}
function calcCoverSpacing(p) {
  const { titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false,
    metaLineCount = 0, fixedHeight = 400, pageHeight = 16838 } = p;
  const SAFETY = 1200;
  const usable = pageHeight - SAFETY;
  const titleH = titleLineCount * (titlePt * 23 + 200);
  const subH = hasSubtitle ? (12 * 23 + 600) : 0;
  const enH = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaH = metaLineCount * (10 * 23 + 100);
  const content = titleH + subH + enH + metaH + fixedHeight + 3 * 300;
  const remaining = Math.max(usable - content, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(remaining * 0.45), rawBottom = Math.floor(remaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  return { topSpacing, bottomSpacing };
}

// ---------- کاور R1 (نسخهٔ RTL) ----------
function buildCoverR1RTL(config) {
  const P = config.palette, padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const sp = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: sp.topSpacing } }));
  if (config.englishLabel) {
    children.push(new Paragraph({
      bidirectional: true, indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
      children: [new TextRun({
        text: config.englishLabel.split("").join("  "), size: 18, sizeComplexScript: 18,
        color: P.accent, font: FONT, characterSpacing: 40,
      })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      bidirectional: true, indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [run(titleLines[i], { size: titlePt * 2, bold: true, color: P.cover.titleColor })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      bidirectional: true, indent: { left: padL, right: padR }, spacing: { after: 800, line: 340, lineRule: "atLeast" },
      children: [run(config.subtitle, { size: 24, color: P.cover.subtitleColor })],
    }));
  }
  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      bidirectional: true, indent: { left: padL + 200, right: padR }, spacing: { after: 80, line: 312 },
      border: { left: accentLeft },
      children: [run(line, { size: 22, color: P.cover.metaColor })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: sp.bottomSpacing } }));
  children.push(new Paragraph({
    bidirectional: true, indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200, line: 288 },
    children: [
      run(config.footerLeft, { size: 16, color: P.cover.footerColor }),
      new TextRun({ text: "                                   ", font: FONT, size: 16 }),
      run(config.footerRight, { size: 16, color: P.cover.footerColor }),
    ],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: PAL.bg }, borders: allNoBorders,
        children,
      })],
    })],
  })];
}

// ---------- تاریخ جلالی دقیق ----------
const jalaliDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "long" }).format(new Date());

// ---------- جمع‌بندی جامع (فصل ۳) ----------
const masterRows = [
  ...C.sections.map(s => [s.title.replace("،", "،"), s.score, s.gaps[0][0], s.gaps.map(g => g[2]).sort()[0] === "۰" ? "۰" : s.gaps.map(g => g[2]).sort()[0]]),
  ...C.cross.map(s => [s.title, s.score, s.gaps[0][0], s.gaps.map(g => g[2]).sort()[0]]),
];

// ---------- بدنه ----------
const bodyChildren = [];
bodyChildren.push(head("۱. خلاصهٔ مدیریتی", HeadingLevel.HEADING_1));
C.exec.forEach(t => bodyChildren.push(body(t)));

bodyChildren.push(head("۲. روش‌شناسی، دامنه و مبنای مقایسه", HeadingLevel.HEADING_1));
C.method.forEach(t => bodyChildren.push(body(t)));

bodyChildren.push(head("۳. جمع‌بندی وضعیت همهٔ بخش‌ها", HeadingLevel.HEADING_1));
bodyChildren.push(body("جدول زیر نتیجهٔ کل ممیزی را در یک نگاه می‌دهد: درصد پوشش الگوهای جهانی هر بخش (تخمین نسبی چک‌لیست ممیزی)، مهم‌ترین شکاف و کم‌اولویت‌ترین اقدام آن. شرح کامل هر ردیف در فصل چهارم و پنجم آمده است.", { keepNext: true }));
bodyChildren.push(tableTitle("جدول ۱: جمع‌بندی پوشش جهانی و اولویت اقدام به تفکیک بخش"));
bodyChildren.push(rtlTable(
  ["بخش", "پوشش جهانی", "مهم‌ترین شکاف", "اولویت"],
  [26, 12, 51, 11],
  masterRows
));
bodyChildren.push(body("سه بخش ضعیف‌ترین پوشش را دارند: اندازه‌گیری و تحلیل (۱۰٪)، نسخهٔ انگلیسی (۴۰٪) و مجلهٔ آموزشی (۶۰٪)؛ و سه بخش قوی‌ترین‌اند: باشگاه بیماران و PWA (۹۰٪)، هیرو (۹۰٪) و سئو فنی (۸۵٪).", { after: 200 }));

bodyChildren.push(head("۴. ممیزی تفصیلی بخش‌های سایت", HeadingLevel.HEADING_1));
bodyChildren.push(body("برای هر بخش ابتدا وضعیت فعلی (فقط واقعیت‌های تأییدشده در کد) و سپس استاندارد جهانی مقایسه گزارش می‌شود؛ در پایان، شکاف‌های شناسایی‌شده با اولویت فهرست شده است: سطح صفر یعنی فوری، سطح یک یعنی این ماه و سطح دو یعنی فصل بعد."));
C.sections.forEach((s, idx) => {
  bodyChildren.push(head(`۴-${faIdx(idx + 1)}. ${s.title}`, HeadingLevel.HEADING_2));
  bodyChildren.push(body([
    run(`وضعیت فعلی (پوشش جهانی تخمینی ${s.score}): `, { bold: true, color: PAL.primary }),
    run(s.status),
  ]));
  bodyChildren.push(body([
    run("استاندارد جهانی: ", { bold: true, color: PAL.primary }),
    run(s.standard),
  ]));
  bodyChildren.push(tableTitle(`جدول شکاف‌های ${s.n} — ${s.title}`));
  bodyChildren.push(rtlTable(["شکاف شناسایی‌شده", "مبنای جهانی مقایسه", "اولویت"], [55, 33, 12], s.gaps));
});

bodyChildren.push(head("۵. ممیزی عرضی زیرساخت", HeadingLevel.HEADING_1));
bodyChildren.push(body("پنج لایهٔ عرضی، تجربهٔ همهٔ بخش‌ها را می‌سازند؛ ضعف در این لایه‌ها حتی بهترین محتوا را بی‌اثر می‌کند."));
C.cross.forEach((s, idx) => {
  bodyChildren.push(head(`۵-${faIdx(idx + 1)}. ${s.title}`, HeadingLevel.HEADING_2));
  bodyChildren.push(body([
    run(`وضعیت فعلی (پوشش جهانی تخمینی ${s.score}): `, { bold: true, color: PAL.primary }),
    run(s.body),
  ]));
  bodyChildren.push(tableTitle(`جدول شکاف‌های ${s.n} — ${s.title}`));
  bodyChildren.push(rtlTable(["شکاف شناسایی‌شده", "مبنای جهانی مقایسه", "اولویت"], [55, 33, 12], s.gaps));
});

bodyChildren.push(head("۶. نقشهٔ راه اولویت‌بندی‌شده", HeadingLevel.HEADING_1));
bodyChildren.push(body("فهرست زیر همهٔ اقدام‌های ممیزی را در یک نقشهٔ راه اجرایی با حجم کار تقریبی و اثر مورد انتظار جمع می‌کند؛ ترتیب اجرا بر اساس سطح اولویت و وابستگی‌ها تنظیم شده است (سنجش‌گر پیش از هر بهینه‌سازی نصب می‌شود تا اثر کارها قابل‌اندازه‌گیری باشد).", { keepNext: true }));
bodyChildren.push(tableTitle("جدول ۲: نقشهٔ راه سه‌سطحی — چهارده اقدام"));
bodyChildren.push(rtlTable(
  ["سطح", "اقدام", "حوزه", "حجم کار", "اثر مورد انتظار"],
  [8, 34, 12, 12, 34],
  C.roadmap
));
bodyChildren.push(body("مجموع کارهای فنی سطح صفر و یک، حدود پنج تا شش روز کاری است؛ تنها ویدئوی معرفی دکتر و جایگزینی کیس‌های واقعی گالری نیازمند تصمیم و هماهنگی در کلینیک است و فرآیند آن از فنی آن طولانی‌تر خواهد بود.", { after: 200 }));

bodyChildren.push(head("۷. نتیجه‌گیری", HeadingLevel.HEADING_1));
C.conclusion.forEach(t => bodyChildren.push(body(t)));

// ---------- فوترها ----------
const pageFooter = () => new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "808080", font: FONT })],
  })],
});
const docHeader = () => new Header({
  children: [new Paragraph({
    bidirectional: true, alignment: AlignmentType.CENTER,
    children: [run("گزارش ممیزی فوق مینادنتال — الگوبرداری از برترین سایت‌های دندانپزشکی جهان", { size: 18, color: "808080" })],
  })],
});

// ---------- سند ----------
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT, size: 24, color: PAL.body },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FONT, size: 32, bold: true, color: PAL.primary },
        paragraph: { spacing: { before: 360, after: 160, line: 312 }, outlineLevel: 0 },
      },
      heading2: {
        run: { font: FONT, size: 28, bold: true, color: PAL.primary },
        paragraph: { spacing: { before: 240, after: 120, line: 312 }, outlineLevel: 1 },
      },
    },
  },
  sections: [
    { // بخش ۱: کاور — حاشیه صفر، بدون شماره
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR1RTL({
        title: "ممیزی فوق مینادنتال در برابر استاندارد سایت‌های برتر جهان",
        subtitle: "گزارش تحلیل شکاف بخش‌به‌بخش و نقشهٔ راه اولویت‌بندی‌شده بر پایهٔ الگوی هفت سایت مرجع جهانی دندانپزشکی",
        englishLabel: "MINADENTAL WORLD-CLASS AUDIT",
        metaLines: [
          "دامنهٔ ممیزی: drmina-dental.ir — کامیت مبنا: 55e0200",
          "استانداردهای فنی: WCAG 2.2 AA، Core Web Vitals، Schema.org، PWA",
          "روش: بازبینی مستقیم کد منبع و صفحات عمومی — نه رتبه‌بندی رسمی و نه آزمایش دستگاهی",
          `تاریخ گزارش: ${jalaliDate}`,
        ],
        footerLeft: "کلینیک دندانپزشکی مینادنتال — دکتر مینا مازندرانی",
        footerRight: "ویژهٔ صاحب کلینیک",
        palette: PAL,
      }),
    },
    { // بخش ۲: فهرست — رومی از ۱
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
      },
      footers: { default: pageFooter() },
      children: [
        new Paragraph({
          bidirectional: true, alignment: AlignmentType.CENTER, spacing: { before: 480, after: 360, line: 480, lineRule: "atLeast" },
          children: [run("فهرست مطالب", { bold: true, size: 32, color: PAL.primary })],
        }),
        new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
        new Paragraph({
          bidirectional: true, spacing: { before: 200, line: 312 },
          children: [run("یادآوری: این فهرست با کد میدان تولید شده است؛ پس از بازکردن سند، برای به‌روزرسانی شمارهٔ صفحه‌ها روی فهرست راست‌کلیک کنید و «به‌روزرسانی فیلد» را بزنید.", { italics: true, size: 18, color: "888888" })],
        }),
        // شکاف صفحهٔ بخش ۳ از نوع nextPage تأمین می‌شود؛ PageBreak اضافی صفحهٔ خالی می‌سازد
      ],
    },
    { // بخش ۳: بدنه — عربی از ۱
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
      },
      headers: { default: docHeader() },
      footers: { default: pageFooter() },
      children: bodyChildren,
    },
  ],
});

function faIdx(n) {
  const fa = "۰۱۲۳۴۵۶۷۸۹";
  return String(n).split("").map(ch => fa[+ch]).join("");
}

Packer.toBuffer(doc).then(buf => {
  const out = "/home/z/my-project/download/گزارش-ممیزی-فوق-مینادنتال.docx";
  fs.writeFileSync(out, buf);
  console.log("WROTE", out, buf.length, "bytes; jalali:", jalaliDate);
});
