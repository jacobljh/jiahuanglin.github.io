// w16.js — prototype for W16 「一代换一代」. node tools/rel_qa/proto/w16.js
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
function model(o) {
  const C = []; let s = 0.9;
  for (let c = 0; c < 13; c++) {
    C.push(s);
    const s2 = s * s, s1 = 2 * s * (1 - s), s0 = (1 - s) * (1 - s);
    const w2 = s2 * (1 + o.f), w1 = s1 * (1 + o.f / 2), w0 = s0, tot = w2 + w1 + w0;
    const next = (w2 * o.p2 + w1 * o.p1 + w0 * 0.03) / tot;
    s = s + (next - s) / 3;
  }
  function at(Y) { let num = 0, den = 0, ch = 0;
    for (let c = 0; c < 13; c++) { const age = Y - (1880 + 10 * c); if (age >= 20 && age <= 80) { const v = Math.min(1, Math.max(0, C[c] + o.d * (age - 20) / 10)); num += v; ch += Math.abs(v - C[c]); den++; } }
    return { share: num / den, changed: ch / den }; }
  return { C, at };
}
const D = { p2: 0.8, p1: 0.4, f: 0, d: 0 };
const cases = [['默认', D], ['英国式 .5/.25', { ...D, p2: 0.5, p1: 0.25 }], ['传得很稳 .95/.6', { ...D, p2: 0.95, p1: 0.6 }], ['多生 f=.5', { ...D, f: 0.5 }],
  ['d=-.02', { ...D, d: -0.02 }], ['d=+.02', { ...D, d: 0.02 }], ['f=1', { ...D, f: 1 }], ['p1=0.2', { ...D, p1: 0.2 }], ['p1=0.6', { ...D, p1: 0.6 }]];
for (const [nm, o] of cases) {
  const m = model(o);
  console.log(nm.padEnd(18), 'cohorts', m.C.map(v => Math.round(v * 100)).join(' '), '|', [1960, 1990, 2020, 2040].map(y => y + ' ' + pc(m.at(y).share)).join('  '), '| changed/1000 2020', Math.round(1000 * m.at(2020).changed));
}
// fixed point default
const fp = (p2, p1, p0) => { let s = 0.9; for (let i = 0; i < 2000; i++) s = s * s * p2 + 2 * s * (1 - s) * p1 + (1 - s) * (1 - s) * p0; return s; };
console.log('fixed point default', pc(fp(0.8, 0.4, 0.03)), 'UK', pc(fp(0.5, 0.25, 0.03)), 'stable', pc(fp(0.95, 0.6, 0.03)));
// one full generation from s=0.9 under default
const g1 = (s, p2, p1) => s * s * p2 + 2 * s * (1 - s) * p1 + (1 - s) * (1 - s) * 0.03;
console.log('one generation from 90%:', pc(g1(0.9, 0.8, 0.4)), 'UK', pc(g1(0.9, 0.5, 0.25)));
// birth-cohort shares: 1880 vs 2000

// ---- v2 (used in the lesson): parents of cohort c = mean of cohorts born 20, 30, 40 years earlier (c−2..c−4);
// cohorts born before 1920 (c < 4) are all s0 = 0.9 ("their parents were born before the model starts").
console.log('\n=== v2 lagged-parent model ===');
function model2(o) {
  const C = [];
  for (let c = 0; c < 13; c++) {
    if (c < 4) { C.push(0.9); continue; }
    const s = (C[c - 2] + C[c - 3] + C[c - 4]) / 3;
    const s2 = s * s, s1 = 2 * s * (1 - s), s0 = (1 - s) * (1 - s);
    const w2 = s2 * (1 + o.f), w1 = s1 * (1 + o.f / 2), w0 = s0, tot = w2 + w1 + w0;
    C.push((w2 * o.p2 + w1 * o.p1 + w0 * 0.03) / tot);
  }
  function at(Y) { let num = 0, den = 0, ch = 0;
    for (let c = 0; c < 13; c++) { const age = Y - (1880 + 10 * c); if (age >= 20 && age <= 80) { const v = Math.min(1, Math.max(0, C[c] + o.d * (age - 20) / 10)); num += v; ch += Math.abs(v - C[c]); den++; } }
    return { share: num / den, changed: ch / den }; }
  return { C, at };
}
for (const [nm, o] of cases) {
  const m = model2(o);
  console.log(nm.padEnd(18), 'cohorts', m.C.map(v => Math.round(v * 100)).join(' '), '|', [1960, 1990, 2020, 2040].map(y => y + ' ' + pc(m.at(y).share)).join('  '), '| changed/1000 2020', Math.round(1000 * m.at(2020).changed));
}

// ---- self-check arithmetic for lesson 16 (spec model = model(), used in the lesson) ----
{ const m = model({ ...D, d: 0.02 }); console.log('Q1 d=+0.02: 1960', pc(m.at(1960).share), '2020', pc(m.at(2020).share), 'drop', ((m.at(1960).share - m.at(2020).share) * 100).toFixed(1), 'pp'); }
{ const m = model({ ...D, f: 0.5 }); console.log('Q3 f=0.5: 2020', pc(m.at(2020).share), 'vs default', pc(model(D).at(2020).share)); }
