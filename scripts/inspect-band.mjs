#!/usr/bin/env node
/** بازرسی DOM ناحیهٔ خالی CTA (y≈21000-23000) در صفحهٔ خانه — WEB-E2E-002 */
import { execFileSync } from "node:child_process";

function ab(...args) {
  return execFileSync("agent-browser", args, { encoding: "utf8", timeout: 120_000 });
}

ab("open", "http://localhost:3000/");
try { ab("wait", "--load", "networkidle"); } catch {}
ab("eval", "window.scrollTo({top:21500,behavior:'instant'})");
ab("wait", "400");

const chainJs = `var el=document.elementFromPoint(720,450);var chain=[];var e=el;
while(e && chain.length<7){var cs=getComputedStyle(e);
chain.push({tag:e.tagName,cls:(''+e.className).slice(0,60),op:cs.opacity,vis:cs.visibility,disp:cs.display,tr:cs.transform.slice(0,40)});e=e.parentElement}
JSON.stringify({at:window.scrollY,chain:chain})`;
console.log("== element chain at y=21500 ==");
console.log(ab("eval", chainJs));

const sectionsJs = `var secs=[...document.querySelectorAll('main > section, main section[id]')];
var out=secs.map(function(s){var cs=getComputedStyle(s);var r=s.getBoundingClientRect();
return {id:s.id||'?',top:Math.round(r.top+window.scrollY),h:Math.round(r.height),op:cs.opacity,vis:cs.visibility}}).
filter(function(x){return x.top>19000&&x.top<25000});
JSON.stringify(out)`;
console.log("== sections between 19000-25000 ==");
console.log(ab("eval", sectionsJs));
ab("close");
