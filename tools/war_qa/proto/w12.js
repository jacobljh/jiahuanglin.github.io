// w12.js — prototype + self-check numbers for 12_durable_peace. Same formulas as the lesson script.
// Model (示意): each year a temptation g ~ U[0,1] (value of breaking the ceasefire to grab a bit more) arrives
// with prob q·D (D = difficulty of the case). The tempted side breaks iff g > d·P
// (d = chance the breach is seen and pinned on it; P = penalty if it is). → deliberate breach prob q·D·(1 − min(1, d·P)).
// Accidental clashes that spiral: a·(1 − z) (z = how well a buffer / separation absorbs them).
// Hazard h = 1 − (1 − qD(1 − min(1,dP)))·(1 − a(1−z)); survival S(T) = (1 − h)^T; median = ln 0.5 / ln(1 − h).
// Mechanisms change d, P, z — nobody's goals: peacekeepers d+.4 z+.4; buffer z+.4; guarantee P+1; commission d+.2.
// Selection panel: half the cases easy (D=1), half hard (D=3.5); peacekeepers sent to 90% of hard, 10% of easy cases.
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
const f1 = x => x.toFixed(1);
const BASE = { q: 0.08, d: 0.2, P: 1, a: 0.03, z: 0 };
function params(m) {
  const r = Object.assign({}, BASE);
  if (m.pk) { r.d += 0.4; r.z += 0.4; }
  if (m.dmz) r.z += 0.4;
  if (m.g) r.P += 1;
  if (m.jc) r.d += 0.2;
  r.z = Math.min(r.z, 0.95);
  return r;
}
function hazard(m, D) {
  const r = params(m), qq = Math.min(1, r.q * D), dP = Math.min(1, r.d * r.P);
  return 1 - (1 - qq * (1 - dP)) * (1 - r.a * (1 - r.z));
}
const S = (h, T) => Math.pow(1 - h, T);
const median = h => (h <= 1e-12 ? Infinity : Math.log(0.5) / Math.log(1 - h));
function selection(m) {           // m = the other mechanisms; compare with vs without peacekeepers
  const mw = Object.assign({}, m, { pk: 1 }), mo = Object.assign({}, m, { pk: 0 });
  const e1 = S(hazard(mw, 1), 10), e0 = S(hazard(mo, 1), 10), h1 = S(hazard(mw, 3.5), 10), h0 = S(hazard(mo, 3.5), 10);
  // naive: cases with peacekeepers = 0.1 of easy + 0.9 of hard (equal-sized groups) → weights .1/(1.0), .9/(1.0)
  const naiveW = (0.1 * e1 + 0.9 * h1) / 1.0, naiveO = (0.9 * e0 + 0.1 * h0) / 1.0;
  return { naiveW, naiveO, e1, e0, h1, h0 };
}
function show(lab, m, D) {
  const h = hazard(m, D || 1);
  console.log(`${lab}: 每年复燃 ${pc(h)} · 十年仍和平 ${pc(S(h, 10))} · 中位 ${f1(median(h))} 年 · 二十年 ${pc(S(h, 20))}`);
}
show('什么都没有', {});
show('缓冲区', { dmz: 1 });
show('维和部队', { pk: 1 });
show('联合委员会', { jc: 1 });
show('第三方担保', { g: 1 });
show('维和+担保+缓冲区', { pk: 1, g: 1, dmz: 1 });
show('维和+担保', { pk: 1, g: 1 });
show('全部四种', { pk: 1, g: 1, dmz: 1, jc: 1 });
show('看选择效应：难(D=3.5)+维和', { pk: 1 }, 3.5);
show('难(D=3.5) 什么都没有', {}, 3.5);
show('D=4 什么都没有', {}, 4);
const s = selection({});
console.log(`选择效应（其他机制都关）：粗看 有维和 ${pc(s.naiveW)} vs 没有 ${pc(s.naiveO)}；易 ${pc(s.e1)} vs ${pc(s.e0)}；难 ${pc(s.h1)} vs ${pc(s.h0)}`);
const s2 = selection({ g: 1, dmz: 1 });
console.log(`选择效应（担保+缓冲区开着）：粗看 ${pc(s2.naiveW)} vs ${pc(s2.naiveO)}；易 ${pc(s2.e1)} vs ${pc(s2.e0)}；难 ${pc(s2.h1)} vs ${pc(s2.h0)}`);
// deliberate vs accidental parts, base case
{ const r = params({}); console.log('base deliberate', (r.q * (1 - r.d * r.P)).toFixed(3), 'accident', (r.a * (1 - r.z)).toFixed(3)); }
// self-check Q1: commission (d .2→.4) vs guarantee (P 1→2): both d·P = 0.4 → same hazard
show('Q1 联合委员会', { jc: 1 }); show('Q1 第三方担保', { g: 1 });
// self-check Q2: peacekeepers + guarantee, no buffer: dP = .6·2 = 1.2 ≥ 1 → no deliberate breach; accident .03·.6 = .018
{ const h = hazard({ pk: 1, g: 1 }, 1); console.log('Q2 维和+担保：h', pc(h), 'median', f1(median(h)), '十年', pc(S(h, 10))); }
// numbers for the walk-through in section 二: deliberate .08×.8 = .064, accident .03 → h = 1 − .936×.97
console.log('walk:', (0.08 * 0.8).toFixed(3), (1 - 0.936 * 0.97).toFixed(4));
