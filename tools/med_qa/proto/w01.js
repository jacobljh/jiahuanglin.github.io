// w01.js — prototype for lesson 01 widget 「自己拉回来」 + self-check numbers. Run: node tools/med_qa/proto/w01.js
// Model (BIBLE §5 01, re-derived): discrete PI regulator. x = deviation from normal (示意单位).
// each step: c = clamp(g·x + I, ±CAP); x ← x + d + u − c; I ← clamp(I + h·x, ±CAP)
// d = outside disturbance (pulse at t=10 for 1 step, or sustained from t=10), u = drug push (t 20–80).
'use strict';
const CAP = 3, T = 140;
function run({ mode = 'pulse', size = 5, weak = false }) {
  const g = weak ? 0.05 : 0.3, h = weak ? 0.005 : 0.05;
  let x = 0, I = 0; const xs = [], cs = [], ds = [];
  for (let t = 0; t < T; t++) {
    const d = mode === 'pulse' ? (t === 10 ? size : 0) : mode === 'sus' ? (t >= 10 ? size : 0) : 0;
    const u = mode === 'drug' && t >= 20 && t < 80 ? size : 0;
    let c = g * x + I; if (c > CAP) c = CAP; if (c < -CAP) c = -CAP;
    x = x + d + u - c; I = I + h * x; if (I > CAP) I = CAP; if (I < -CAP) I = -CAP;
    xs.push(x); cs.push(c); ds.push(d + u);
  }
  return { xs, cs, ds };
}
function summarize(r, mode) {
  const xs = r.xs; let mx = 0, iMax = 0;
  const lim = mode === 'drug' ? 80 : T; // in drug mode the "first" deviation is the drug's own push
  for (let i = 0; i < lim; i++) if (Math.abs(xs[i]) > Math.abs(mx)) { mx = xs[i]; iMax = i; }
  let back = -1;
  for (let i = iMax; i < T; i++) if (Math.abs(xs[i]) <= 1) { let ok = true; for (let j = i; j < Math.min(T, i + 10); j++) if (Math.abs(xs[j]) > 1) ok = false; if (ok) { back = i - iMax; break; } }
  if (back >= 0 && mode === 'drug' && iMax + back >= 80) back = -1;
  let left = null, reb = null, rebAt = -1;
  if (mode === 'drug') { left = xs[79] / mx; reb = 0; for (let i = 80; i < T; i++) if (xs[i] < reb) { reb = xs[i]; rebAt = i; } }
  return { max: mx, at: iMax, back, left, reb, rebAt, x30: xs[30], x60: xs[60], x139: xs[139], minAfter: Math.min(...xs.slice(iMax + 1)) };
}
const f = (v, d = 2) => (v === null ? null : Number(v.toFixed(d)));
const cases = [
  ['p0 一次扰动 pulse 5', { mode: 'pulse', size: 5 }],
  ['p1 调节变弱 pulse 5 weak', { mode: 'pulse', size: 5, weak: true }],
  ['p2 超出能力 sustained 3.5', { mode: 'sus', size: 3.5 }],
  ['p3 药与耐受 drug 2', { mode: 'drug', size: 2 }],
  ['sustained 1.0', { mode: 'sus', size: 1 }],
  ['sustained 2.5 (self-check)', { mode: 'sus', size: 2.5 }],
  ['sustained 3.0 (= cap)', { mode: 'sus', size: 3 }],
  ['pulse 8', { mode: 'pulse', size: 8 }],
  ['drug 2 weak', { mode: 'drug', size: 2, weak: true }],
  ['drug 4', { mode: 'drug', size: 4 }],
];
for (const [lab, o] of cases) {
  const r = run(o), s = summarize(r, o.mode);
  console.log(lab.padEnd(30), JSON.stringify({ max: f(s.max), at: s.at, back: s.back, minAfter: f(s.minAfter), x30: f(s.x30), x60: f(s.x60), x139: f(s.x139), left: s.left === null ? null : f(100 * s.left, 1) + '%', reb: f(s.reb), rebAt: s.rebAt, cEnd: f(r.cs[139]), c79: f(r.cs[79]) }));
}
// drug: when does x first return within ±1 while the drug is still on (tolerance)?
{ const r = run({ mode: 'drug', size: 2 }); let pk = 0, ip = 0; for (let i = 20; i < 80; i++) if (r.xs[i] > pk) { pk = r.xs[i]; ip = i; }
  let k = -1; for (let i = ip; i < 80; i++) if (Math.abs(r.xs[i]) <= 1) { k = i; break; }
  console.log('drug 2: peak', f(pk), 'at', ip, '; first back inside ±1 at step', k, '; x at 79', r.xs[79].toExponential(2));
  const half = []; for (let i = 20; i < 80; i++) half.push(f(r.xs[i])); console.log('  x 20..40:', half.slice(0, 21).join(' '));
  console.log('  x 80..95:', r.xs.slice(80, 96).map(v => f(v)).join(' ')); }
// sustained 2.5: c at saturation?
{ const r = run({ mode: 'sus', size: 2.5 }); console.log('sus 2.5 max c', f(Math.max(...r.cs)), 'x at 60', f(r.xs[60]), 'x139', f(r.xs[139])); }
{ const r = run({ mode: 'sus', size: 3.5 }); console.log('sus 3.5: c from step', r.cs.findIndex(c => c >= 3), 'pinned at cap; growth per step', f(r.xs[139] - r.xs[138], 3)); }
