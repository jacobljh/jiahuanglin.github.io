// w17.js — prototype for W17 「加钱，还是象征让步」. node tools/rel_qa/proto/w17.js
// non-absolutists u = u0 + β m, u0~U[-1,0.5]; absolutists u = u0 − λ m + γ s, u0~U[-1,0.3]; support iff u ≥ 0 (示意)
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
const B = 0.5, L = 0.3, G = 0.6;
const supp = (lo, hi, shift) => Math.max(0, Math.min(1, (hi + shift) / (hi - lo)));
function w(a, m, s) { const non = supp(-1, 0.5, B * m), abs = supp(-1, 0.3, -L * m + G * s); return { non, abs, tot: (1 - a) * non + a * abs }; }
function best(a, s) { let b = { m: 0, v: -1 }; for (let i = 0; i <= 40; i++) { const m = i * 0.05, v = w(a, m, s).tot; if (v > b.v + 1e-12) b = { m, v }; } return b; }
for (const a of [0, 0.2, 0.5, 0.6, 0.7, 0.75, 0.8, 1]) {
  const row = [[0, 0], [0.5, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 0.5]].map(([m, s]) => { const r = w(a, m, s); return `m${m}s${s}: ${pc(r.tot)}`; }).join(' | ');
  const b0 = best(a, 0), b1 = best(a, 1);
  console.log(`a=${a}`, row, `| best m (s=0) ${b0.m.toFixed(2)} → ${pc(b0.v)} | best m (s=1) ${b1.m.toFixed(2)} → ${pc(b1.v)}`);
}
console.log('groups: m0s0', JSON.stringify(w(0.8, 0, 0)), 'm1s0', JSON.stringify(w(0.8, 1, 0)), 'm0s1', JSON.stringify(w(0.8, 0, 1)), 'm1s1', JSON.stringify(w(0.8, 1, 1)), 'm0.5', JSON.stringify(w(0.8, 0.5, 0)));
// critical a at which a small money offer starts lowering total support: (1-a)·β/1.5 = a·λ/1.3
const ac = (B / 1.5) / (B / 1.5 + L / 1.3); console.log('a_c (small money hurts above) =', ac.toFixed(3));
// a at which m=2 still beats m=0 : (1-a)(1 - 1/3) = a*0.3/1.3
const a2 = (2 / 3) / (2 / 3 + 0.3 / 1.3); console.log('a where big money (m=2) stops beating m=0 =', a2.toFixed(3));
// absolutists: m at which support hits zero: 0.3 - 0.3 m = 0 -> m=1 ; s needed to fully offset m=1: 0.3*1/0.6 = 0.5
console.log('abs at m=1,s=0.5', pc(w(0.8, 1, 0.5).abs));
// self-check: a=0.5, m=0 -> m=1
console.log('a=0.5 m0', pc(w(0.5, 0, 0).tot), 'm1', pc(w(0.5, 1, 0).tot), 'm0 s1', pc(w(0.5, 0, 1).tot));
console.log('a=0.2 m=1 s=1', pc(w(0.2, 1, 1).tot), 'a=0.2 m=0 s=1', pc(w(0.2, 0, 1).tot));
// self-check arithmetic (lesson 17): Q1 a=0.8,s=1: m0 -> m1 ; Q2 a=0.5,s=0: m0 -> m1 and the two contributions
console.log('Q1', pc(w(0.8, 0, 1).tot), '->', pc(w(0.8, 1, 1).tot), '| Q2', pc(w(0.5, 0, 0).tot), '->', pc(w(0.5, 1, 0).tot), 'non gain pp', (0.5 * (w(0, 1, 0).non - w(0, 0, 0).non) * 100).toFixed(1), 'abs loss pp', (0.5 * w(1, 0, 0).abs * 100).toFixed(1));
