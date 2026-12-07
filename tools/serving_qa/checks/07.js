// checks/07.js — every number lesson 07 (one token budget) quotes.
// Run from the repo root: node tools/serving_qa/checks/07.js
'use strict';
const path = require('path');
const f = (x, n) => Number(x).toFixed(n);
function line(k, v) { console.log(k.padEnd(62) + ' ' + v); }
// Llama-3.1-8B on one H100, same napkin model as lessons 06 and 08
const W = 32 * (2 * 4096 * (4096 + 2048) + 2 * 4096 * 4096 + 6 * 4096 * 14336) + 2 * 128256 * 4096 * 2;
const N = W / 2, KV = 2 * 32 * 8 * 128 * 2, BW = 3.35e12, PEAK = 989e12, MFU = 0.5, ATT = 4 * 32 * 128 * 32;
// one step: D decodes at context c, plus a prefill chunk of q tokens after p already-computed prompt tokens
function step(D, c, q, p) {
  const flops = D * (2 * N + ATT * (c + 1)) + q * 2 * N + ATT * q * (p + (q + 1) / 2);
  const bytes = W + D * KV * (c + 1) + KV * (p + q);
  const tc = flops / (PEAK * MFU), tm = bytes / BW;
  return { flops, bytes, tc: tc * 1e3, tm: tm * 1e3, t: Math.max(tc, tm) * 1e3 };
}
console.log('§1 the stall: 64 decodes at 2,048 tokens; a prompt of 8,192 tokens arrives');
const d = step(64, 2048, 0, 0), pf = step(0, 0, 8192, 0);
line('decode-only step: memory ms, compute ms', f(d.tm, 2) + ', ' + f(d.tc, 2));
line('compute idle in a decode step', f(100 * (1 - d.tc / d.tm), 0) + '%');
line('spare FLOPs in a decode step (TFLOP)', f((d.tm - d.tc) / 1e3 * PEAK * MFU / 1e12, 2));
line('prompt tokens that fit in the spare compute (2N each)', f((d.tm - d.tc) / 1e3 * PEAK * MFU / (2 * N), 0));
line('prefill of 8,192 alone: FLOPs, time ms', (pf.flops / 1e14).toFixed(2) + 'e14, ' + f(pf.t, 0));
line('gap seen by a running request (prefill + its decode step) ms', f(pf.t + step(65, 2048, 0, 0).t, 0));
line('ratio of that gap to a normal decode step', f((pf.t + step(65, 2048, 0, 0).t) / d.t, 0));
console.log('\n§2 mixed steps at budget B_tok (64 decodes + chunk = B_tok - 64), first chunk (p = 0)');
[256, 320, 512, 2048, 8192].forEach(b => { const s = step(64, 2048, b - 64, 0); line('budget ' + b + ': step ms (mem / compute)', f(s.t, 2) + ' (' + f(s.tm, 2) + ' / ' + f(s.tc, 2) + ')'); });
console.log('\n§2 attention cost of a late chunk: 448 tokens after 7,744 already computed');
const late = step(64, 2048, 448, 7744), early = step(64, 2048, 448, 0);
line('first chunk step ms / last chunk step ms', f(early.t, 2) + ' / ' + f(late.t, 2));

console.log('\n§3 a lone 8,192-token prompt in chunks (no decodes)');
[512, 128].forEach(c => { let t = 0; for (let p = 0; p < 8192; p += c) t += step(0, 0, c, p).t; line('chunks of ' + c + ': total ms', f(t, 0)); });
console.log('\nWidget readouts (dom_probe)');
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/07_one_token_budget.html'));
const ids = ['w07-dec', 'w07-gap', 'w07-ttft', 'w07-steps', 'w07-tok', 'w07-thr'];
function show(label) { console.log('  ' + label + ': ' + ids.map(id => id.slice(4) + '=' + page.text(id)).join(' | ')); }
show('default (budget 512, prompt 8192, 64 decodes, budget mode)');
page.set('w07-mode', 'whole'); show('whole-prefill mode');
page.set('w07-mode', 'budget');
[0, 1, 2, 4, 5, 6, 7].forEach(i => { page.set('w07-b', i); show('budget index ' + i + ' (' + page.text('w07-b-v') + ')'); });
page.set('w07-b', 3); page.set('w07-d', 0); show('budget 512, no decodes');
page.set('w07-d', 192); show('budget 512, 192 decodes');
page.set('w07-d', 64); page.set('w07-p', 5); show('budget 512, prompt 32768');
