// w06.js — prototype for 06_strict_churches widget 「严格度的俱乐部模型」 + prose / self-check numbers.
// 1000 people, outside option w_i = (i+0.5)/1000. Strictness σ ∈ [0,1].
// Participation of a member r = 1 − w(1−σ) (strict rules pull everyone's participation up towards 1).
// Group quality Q = mean r over members. Utility of joining u = G·Q·r − σ²·(c0 + C·w); join iff u ≥ 0.
// Q solved by damped fixed-point iteration Q ← (Q + Q_new)/2 from Q = 1 (largest equilibrium; from Q = 0.1 a strict club can collapse to 0 — a second, empty equilibrium), ≤ 400 iterations.
// Re-derivation: σ=0 → r = 1−w, u = G·Q·(1−w) ≥ 0 for all → 1000 members, Q = 0.5, avg u = G·0.5·0.5 = 0.5 (G=2).
//                σ=1 → r = 1, Q = 1, u = G − c0 − C·w ≥ 0 ⇔ w ≤ (G−c0)/C = 0.4 → 400 members, avg u = 1.2 − 3·0.2 = 0.6.
'use strict';
function w06(sig, G = 2, C = 3, c0 = 0.8, N = 1000) {
  let Q = 1, mem = 0, it; // start optimistic: monotone damped iteration converges to the largest fixed point
  for (it = 0; it < 400; it++) {
    let sr = 0, cnt = 0;
    for (let i = 0; i < N; i++) { const w = (i + 0.5) / N, r = 1 - w * (1 - sig), u = G * Q * r - sig * sig * (c0 + C * w); if (u >= 0) { sr += r; cnt++; } }
    const nQ = cnt ? sr / cnt : 0; mem = cnt; if (Math.abs(nQ - Q) < 1e-10) break; Q = 0.5 * Q + 0.5 * nQ;
  }
  let su = 0, cnt = 0;
  for (let i = 0; i < N; i++) { const w = (i + 0.5) / N, r = 1 - w * (1 - sig), u = G * Q * r - sig * sig * (c0 + C * w); if (u >= 0) { su += u; cnt++; } }
  return { Q, mem: cnt, avgU: cnt ? su / cnt : 0, totU: su / N, it };
}
const f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
function best(G, C) {
  let bA = { s: 0, v: -1 }, bT = { s: 0, v: -1 };
  for (let k = 0; k <= 100; k++) { const s = k / 100, x = w06(s, G, C); if (x.avgU > bA.v + 1e-12) bA = { s, v: x.avgU }; if (x.totU > bT.v + 1e-12) bT = { s, v: x.totU }; }
  return { bA, bT };
}
for (const s of [0, 0.2, 0.28, 0.4, 0.6, 0.68, 0.8, 0.9, 1.0]) { const x = w06(s); console.log(`σ=${s.toFixed(2)} members ${x.mem} Q ${f2(x.Q)} avgU ${f3(x.avgU)} totU ${f3(x.totU)} iters ${x.it}`); }
for (const [G, C] of [[2, 3], [2, 1], [2, 5], [3, 3], [1, 3], [1.5, 3]]) { const b = best(G, C); console.log(`G=${G} C=${C}: best σ avg member ${b.bA.s.toFixed(2)} (${f3(b.bA.v)}); best σ total ${b.bT.s.toFixed(2)} (${f3(b.bT.v)})`); }
// stability check: start Q at 1.0 instead of 0.5 — same answer?
function w06Q0(sig, Q0) { let Q = Q0, cnt = 0; for (let it = 0; it < 400; it++) { let sr = 0; cnt = 0; for (let i = 0; i < 1000; i++) { const w = (i + 0.5) / 1000, r = 1 - w * (1 - sig), u = 2 * Q * r - sig * sig * (0.8 + 3 * w); if (u >= 0) { sr += r; cnt++; } } const nQ = cnt ? sr / cnt : 0; if (Math.abs(nQ - Q) < 1e-10) break; Q = 0.5 * Q + 0.5 * nQ; } return [Q, cnt]; }
for (const s of [0.3, 0.6, 0.9, 1]) console.log('σ', s, 'Q0=0.5', w06Q0(s, 0.5).map(f3).join('/'), 'Q0=1', w06Q0(s, 1).map(f3).join('/'), 'Q0=0.1', w06Q0(s, 0.1).map(f3).join('/'));
// self-check: C from 3 to 1 (cheaper strictness for people with good outside options)
for (const C of [1, 3, 5]) { const x = w06(1, 2, C), y = w06(0.6, 2, C); console.log(`C=${C}: σ=1 members ${x.mem} avgU ${f3(x.avgU)}; σ=0.6 members ${y.mem} avgU ${f3(y.avgU)}`); }
console.log('--- fine grid around the optimum (Q0 = 1) ---');
for (let k = 55; k <= 75; k++) { const s = k / 100, x = w06(s); console.log(`σ=${s.toFixed(2)} members ${x.mem} Q ${f3(x.Q)} avgU ${x.avgU.toFixed(4)} totU ${f3(x.totU)} it ${x.it}`); }
for (let k = 20; k <= 36; k += 2) { const s = k / 100, x = w06(s); console.log(`σ=${s.toFixed(2)} members ${x.mem} avgU ${f3(x.avgU)} totU ${x.totU.toFixed(4)} it ${x.it}`); }
// ---- continuous version (used in the widget): u(w) is linear and decreasing in w, so members are w ≤ w*.
// w* = clamp((G·Q − σ²c0) / (G·Q(1−σ) + σ²C), 0, 1); Q = 1 − (1−σ)·w*/2 (mean r on [0, w*]).
// avg member u = G·Q·Q − σ²(c0 + C·w*/2); total per head = w*·avg.  Fixed point from Q = 1, damped.
function cont(sig, G = 2, C = 3, c0 = 0.8) {
  let Q = 1, ws = 0, it;
  for (it = 0; it < 2000; it++) {
    const den = G * Q * (1 - sig) + sig * sig * C;
    ws = den > 0 ? Math.max(0, Math.min(1, (G * Q - sig * sig * c0) / den)) : (G * Q - sig * sig * c0 >= 0 ? 1 : 0);
    const nQ = ws > 0 ? 1 - (1 - sig) * ws / 2 : 0;
    if (Math.abs(nQ - Q) < 1e-13) { Q = nQ; break; } Q = 0.5 * Q + 0.5 * nQ;
  }
  const avg = ws > 0 ? G * Q * Q - sig * sig * (c0 + C * ws / 2) : 0;
  return { Q, ws, mem: 1000 * ws, avgU: avg, totU: ws * avg, it };
}
console.log('--- continuous ---');
for (const s of [0, 0.2, 0.28, 0.4, 0.6, 0.65, 0.68, 0.8, 0.9, 1.0]) { const x = cont(s); console.log(`σ=${s.toFixed(2)} members ${x.mem.toFixed(1)} Q ${f3(x.Q)} avgU ${x.avgU.toFixed(4)} totU ${x.totU.toFixed(4)} it ${x.it}`); }
function bestC(G, C) { let bA = { s: 0, v: -1 }, bT = { s: 0, v: -1 }; for (let k = 0; k <= 1000; k++) { const s = k / 1000, x = cont(s, G, C); if (x.ws > 0 && x.avgU > bA.v) bA = { s, v: x.avgU }; if (x.totU > bT.v) bT = { s, v: x.totU }; } return { bA, bT }; }
for (const [G, C] of [[2, 3], [2, 0], [2, 1], [2, 5], [3, 3], [1, 3]]) { const b = bestC(G, C); console.log(`cont G=${G} C=${C}: best σ avg ${b.bA.s.toFixed(3)} (${b.bA.v.toFixed(3)}, members ${cont(b.bA.s, G, C).mem.toFixed(0)}); best σ total ${b.bT.s.toFixed(3)} (${b.bT.v.toFixed(3)})`); }
for (const C of [0, 1, 3, 5]) { const x = cont(1, 2, C), y = cont(0.6, 2, C); console.log(`cont C=${C}: σ=1 members ${x.mem.toFixed(0)} avgU ${f3(x.avgU)}; σ=0.6 members ${y.mem.toFixed(0)} avgU ${f3(y.avgU)}`); }
console.log('--- step-0.01 grid (slider) ---');
function grid(G, C) { let bA = { s: 0, v: -1 }, bT = { s: 0, v: -1 }; for (let k = 0; k <= 100; k++) { const s = k / 100, x = cont(s, G, C); if (x.ws > 0 && x.avgU > bA.v + 1e-12) bA = { s, v: x.avgU }; if (x.totU > bT.v + 1e-12) bT = { s, v: x.totU }; } return { bA, bT }; }
for (const [G, C] of [[2, 3], [2, 1], [2, 5], [3, 3], [1, 3]]) { const b = grid(G, C), xa = cont(b.bA.s, G, C), xt = cont(b.bT.s, G, C); console.log(`G=${G} C=${C}: member-best σ ${b.bA.s.toFixed(2)} avg ${xa.avgU.toFixed(3)} members ${Math.round(xa.mem)} total ${xa.totU.toFixed(3)} | total-best σ ${b.bT.s.toFixed(2)} total ${xt.totU.toFixed(3)} members ${Math.round(xt.mem)} avg ${xt.avgU.toFixed(3)}`); }
for (const s of [0.66, 0.67]) { const x = cont(s); console.log(s, x.avgU.toFixed(5), x.mem.toFixed(1), x.totU.toFixed(4)); }
