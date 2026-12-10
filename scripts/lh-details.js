#!/usr/bin/env node
/* Extract failing audit element details from Lighthouse JSON */
const fs = require('fs');
const path = require('path');
const r = JSON.parse(fs.readFileSync(path.join('/home/z/my-project/docs/evidence/lighthouse', process.argv[2]), 'utf8'));
const wanted = process.argv[3] ? process.argv[3].split(',') : ['aria-command-name', 'list', 'listitem', 'link-text', 'inspector-issues', 'third-party-cookies', 'forced-reflow-insight', 'cache-insight', 'render-blocking-insight', 'unused-javascript'];
for (const key of wanted) {
  const au = r.audits[key];
  if (!au) continue;
  console.log('\n###', key, '(score', au.score, ')');
  const items = (au.details && au.details.items) || [];
  for (const it of items.slice(0, 8)) {
    const snip = it.node && it.node.snippet ? it.node.snippet : '';
    const sel = it.node && it.node.selector ? it.node.selector : '';
    if (snip || sel) console.log(' •', (snip || sel).substring(0, 210));
    else if (it.url) console.log(' • url:', (it.url || '').substring(0, 150));
    else if (it.subItems && it.subItems.items) {
      for (const s of it.subItems.items.slice(0, 6)) console.log('   -', (s.url || s.extra || JSON.stringify(s)).substring(0, 150));
    } else console.log(' •', JSON.stringify(it).substring(0, 160));
  }
  if (!items.length) console.log(' (no items in details)');
}
