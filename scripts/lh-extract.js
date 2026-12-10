#!/usr/bin/env node
/* Extract key Lighthouse diagnostics from JSON reports */
const fs = require('fs');
const path = require('path');

const dir = '/home/z/my-project/docs/evidence/lighthouse';
const file = process.argv[2];
const r = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
const a = r.audits;

console.log('=== ', file, ' ===');
console.log('URL:', r.finalDisplayedUrl);
for (const [k, v] of Object.entries(r.categories)) console.log(k, '=>', Math.round(v.score * 100));
console.log('LCP(ms):', a['largest-contentful-paint']?.numericValue?.toFixed(0));
console.log('TBT(ms):', a['total-blocking-time']?.numericValue?.toFixed(0));
console.log('CLS:', Number(a['cumulative-layout-shift']?.numericValue || 0).toFixed(4));
console.log('FCP(ms):', a['first-contentful-paint']?.numericValue?.toFixed(0));
console.log('SI(ms):', a['speed-index']?.numericValue?.toFixed(0));
console.log('TTFB(ms):', a['server-response-time']?.numericValue?.toFixed(0));
console.log('TotalMB:', ((a['total-byte-weight']?.numericValue || 0) / 1048576).toFixed(2));

// LCP element
const lcpEl = a['largest-contentful-paint-element'];
if (lcpEl?.details?.items) {
  for (const it of lcpEl.details.items) {
    const subs = it.items || [it];
    for (const s of subs) {
      const snip = s.node?.snippet || s.node?.selector || '';
      if (snip) console.log('LCP-EL:', snip.substring(0, 200));
      if (s.phase || s.percent) console.log('  phase:', s.phase, s.percent);
    }
  }
}

// All failed audits sorted by savings
console.log('\n-- Failed/low audits with numeric values --');
const rows = [];
for (const [k, v] of Object.entries(a)) {
  if (v && v.score !== null && v.score < 0.9 && v.score !== undefined) {
    rows.push({ k, score: v.score, ms: v.details?.overallSavingsMs || 0, kb: v.details?.overallSavingsBytes || 0, title: v.title });
  }
}
rows.sort((x, y) => y.ms - x.ms || y.kb - x.kb);
for (const rr of rows.slice(0, 22)) {
  console.log(`  [${rr.score === 0 ? 'FAIL' : 'partial'}] ${rr.k} (score ${rr.score.toFixed(2)})${rr.ms ? ' ~' + rr.ms + 'ms' : ''}${rr.kb ? ' ~' + Math.round(rr.kb / 1024) + 'KB' : ''} — ${rr.title?.substring(0, 60)}`);
}
