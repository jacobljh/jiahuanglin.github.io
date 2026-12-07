// w04.js — prototype for lesson 04 widget 「一千个人」 + prose/self-check arithmetic. Run: node tools/med_qa/proto/w04.js
// Model (BIBLE §5 04): ARR = p0·(1 − RR); NNT = ⌈1/|ARR|⌉ (NNH when RR > 1); per 1000: benefit = 1000·ARR, harm = 1000·hr (+ 1000·p0·(RR−1) if RR > 1)
'use strict';
const nnt = a => Math.ceil(1 / Math.abs(a) - 1e-9);
function calc(p0, RR, hr = 0) {
  const arr = p0 * (1 - RR);
  return { rrr: +(100 * (1 - RR)).toFixed(0) + '%', arrPts: +(100 * arr).toFixed(3), nnt: arr === 0 ? null : nnt(arr), ben: +(1000 * Math.max(0, arr)).toFixed(2), harm: +(1000 * (hr + Math.max(0, -arr))).toFixed(2), nnhSide: hr ? nnt(hr) : null };
}
const P = [['高风险的人 p0 20% RR .7', 0.2, 0.7, 0], ['低风险的人 p0 1% RR .7', 0.01, 0.7, 0], ['风险翻倍 p0 1/7000 RR 2', 1 / 7000, 2, 0], ['好处与伤害 p0 1% RR .7 hr 1%', 0.01, 0.7, 0.01],
  ['p0 20% RR .7 hr 1%', 0.2, 0.7, 0.01], ['p0 5% RR .7', 0.05, 0.7, 0], ['p0 0.1% RR .7', 0.001, 0.7, 0], ['p0 3% RR .7 hr 1%', 0.03, 0.7, 0.01], ['p0 5% RR .7 hr 1%', 0.05, 0.7, 0.01],
  ['self-check: p0 2% RR .5', 0.02, 0.5, 0], ['self-check: p0 20% RR .5', 0.2, 0.5, 0], ['self-check: p0 1/10000 RR 3', 1e-4, 3, 0], ['p0 2% RR .7', 0.02, 0.7, 0], ['p0 10% RR .7', 0.1, 0.7, 0]];
for (const [lab, p0, RR, hr] of P) console.log(lab.padEnd(32), JSON.stringify(calc(p0, RR, hr)));
console.log('break-even p0 for RR .7, hr 1%:', (0.01 / 0.3 * 100).toFixed(2) + '%');
// per-7000 for the pill scare
console.log('pill: extra per 7000 =', (7000 * (1 / 7000) * (2 - 1)).toFixed(2), '; NNH =', Math.round(1 / ((1 / 7000) * 1)));
// ASCOT-LLA (FACTS 04): 2.67% vs 1.65%
{ const a = 0.0267 - 0.0165; console.log('ASCOT: ARR', (100 * a).toFixed(2), 'pts; 1/ARR =', (1 / a).toFixed(2), '; crude RRR', (100 * a / 0.0267).toFixed(1) + '% (FACTS reports 36%)'); }
// WOSCOPS crude (FACTS 04 [~]): 248/3293 vs 174/3302
{ const pc = 248 / 3293, pt = 174 / 3302, a = pc - pt; console.log('WOSCOPS crude: ', (100 * pc).toFixed(1), (100 * pt).toFixed(1), 'ARR', (100 * a).toFixed(2), 'NNT', (1 / a).toFixed(1)); }
// mammography: 25% ↔ 1 in 1000 ⇒ implied baseline 4 per 1000
console.log('mammography: 1/1000 ÷ 25% → baseline per 1000 =', (1 / 0.25).toFixed(0));
// worked example in §一: 1000 treated, control 20% vs treated 14%
console.log('§一: 200 vs 140 per 1000 → ARR 6%, NNT', nnt(0.06), '(1/0.06 =', (1 / 0.06).toFixed(2) + ')');
// slider list used by the widget
console.log('P0 list (%):', [0.1, 0.2, 0.5, 1, 2, 3, 5, 10, 15, 20, 30, 50].join(' '));
// §一 breakdown of the 17 treated (control 20%, treated 14%)
console.log('17 treated: fine anyway', (17 * 0.8).toFixed(1), '; event anyway', (17 * 0.14).toFixed(2), '; spared', (17 * 0.06).toFixed(2));
// self-check 3: 1/10000 → 3/10000 per year: extra per 10000 and NNH
console.log('SC3: extra per 10000 =', (10000 * (3e-4 - 1e-4)).toFixed(1), '; NNH =', Math.round(1 / 2e-4));
// grid counts the widget draws (per 1000, rounded): red = round(1000·p0·RR), green = round(1000·p0) − red
for (const [p0, RR] of [[0.2, 0.7], [0.01, 0.7], [0.05, 0.7], [0.001, 0.7]]) { const red = Math.round(1000 * p0 * RR), g = Math.round(1000 * p0) - red; console.log(`grid p0 ${p0}: red ${red}, green ${g}, slate ${1000 - red - g}`); }
