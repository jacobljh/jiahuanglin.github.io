// w02.js — prototype + self-check numbers for 02_private_information. Same formulas as the lesson script.
// Model (re-derived, Fearon 1995 §"private information", one take-it-or-leave-it demand):
//   A proposes x = p + t. B's cost cB is private, uniform on [lo, hi] = [m(1−σ), m(1+σ)], m = 0.2.
//   B accepts iff 1 − x ≥ 1 − p − cB  ⇔  t ≤ cB.   P(accept | t) = (hi − t)/(hi − lo) for lo ≤ t ≤ hi.
//   EU_A(t) = P(acc)(p + t) + (1 − P(acc))(p − cA) = (p − cA) + P(acc)(t + cA).
//   d/dt [(hi − t)(t + cA)] = 0 ⇒ t* = (hi − cA)/2 ; clamp to [lo, hi] (and t ≤ 1 − p: A cannot ask for more than all).
//   P(war) = (t* − lo)/(hi − lo). Interior (war > 0) iff (hi − cA)/2 > lo ⇔ σ > (m + cA)/(3m)  (= 2/3 when cA = m).
//   σ = 0: degenerate (hi = lo): demand p + lo, war 0 (no NaN).
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const f3 = x => x.toFixed(3), f2 = x => x.toFixed(2), pc = x => (x * 100).toFixed(1) + '%';
const M = 0.2;
function solve(p, cA, sig) {
  const lo = M * (1 - sig), hi = M * (1 + sig);
  const cap = 1 - p;
  if (hi - lo < 1e-9) { const t = Math.min(lo, cap); return { lo, hi, t, x: p + t, war: 0, eu: p + t, safe: p + t }; }
  let t = clamp((hi - cA) / 2, lo, hi); t = Math.min(t, cap);
  const war = clamp((t - lo) / (hi - lo), 0, 1);
  const eu = (1 - war) * (p + t) + war * (p - cA);
  const safe = p + Math.min(lo, cap);
  return { lo, hi, t, x: p + t, war, eu, safe };
}
function EU(p, cA, sig, x) { // expected value of demand x (for the curve)
  const lo = M * (1 - sig), hi = M * (1 + sig), t = x - p;
  let acc; if (hi - lo < 1e-9) acc = t <= lo + 1e-12 ? 1 : 0; else acc = clamp((hi - t) / (hi - lo), 0, 1);
  return acc * x + (1 - acc) * (p - cA);
}
console.log('== presets (p = .5)');
for (const [lab, sig, cA] of [['看得清', 0.3, 0.2], ['看不太清', 0.7, 0.2], ['完全看不清', 1, 0.2], ['打仗对 A 很便宜', 1, 0.05]]) {
  const r = solve(0.5, cA, sig);
  console.log(`  ${lab} σ=${sig} cA=${cA}: x*=${f3(r.x)} war=${pc(r.war)} EU=${f3(r.eu)} safe=${f3(r.safe)} refusers(100 strip)=${strip(0.5, cA, sig)}`);
}
function strip(p, cA, sig) { const r = solve(p, cA, sig); let n = 0; for (let i = 0; i < 100; i++) { const cb = r.lo + (i + 0.5) / 100 * (r.hi - r.lo); if (r.t > cb + 1e-12) n++; } return n; }
console.log('== σ sweep (p=.5, cA=.2)');
for (const sig of [0, 0.3, 0.5, 0.6, 0.66, 2 / 3, 0.7, 0.8, 0.9, 1]) { const r = solve(0.5, 0.2, sig); console.log(`  σ=${f3(sig)}: x*=${f3(r.x)} war=${pc(r.war)} EU=${f3(r.eu)} safe=${f3(r.safe)}`); }
console.log('== cA sweep (σ=1, p=.5)');
for (const cA of [0.02, 0.05, 0.1, 0.2, 0.3, 0.4]) { const r = solve(0.5, cA, 1); console.log(`  cA=${cA}: x*=${f3(r.x)} war=${pc(r.war)} EU=${f3(r.eu)} safe=${f3(r.safe)}  σ*=${f3((M + cA) / (3 * M))}`); }
console.log('== p sweep (σ=1, cA=.2) — war risk does not depend on p unless the cap binds');
for (const p of [0.2, 0.5, 0.8]) { const r = solve(p, 0.2, 1); console.log(`  p=${p}: x*=${f3(r.x)} war=${pc(r.war)}`); }
for (const p of [0.8]) { const r = solve(p, 0.05, 1); console.log(`  p=${p} cA=.05: x*=${f3(r.x)} war=${pc(r.war)} (cap 1−p=${f2(1 - p)})`); }
// numeric check of the closed form against a brute-force search over x
let maxErr = 0;
for (const sig of [0.1, 0.4, 0.7, 1]) for (const cA of [0.02, 0.1, 0.25, 0.4]) for (const p of [0.2, 0.5, 0.8]) {
  let best = -9, bx = 0; for (let x = 0; x <= 1.000001; x += 0.0005) { const v = EU(p, cA, sig, x); if (v > best) { best = v; bx = x; } }
  maxErr = Math.max(maxErr, Math.abs(best - solve(p, cA, sig).eu));
}
console.log('brute-force max |EU* − closed form| =', maxErr.toExponential(2));
// mutual optimism: A thinks p, B thinks its own chance r; range [p − cA, 1 − r + cB] has width cA + cB − (p + r − 1)
const mo = (p, r, cA, cB) => cA + cB - (p + r - 1);
console.log('mutual optimism width: p=.6 r=.6 c=.1/.1 →', f2(mo(0.6, 0.6, 0.1, 0.1)), '; p=.65 r=.65 →', f2(mo(0.65, 0.65, 0.1, 0.1)));

// ---- self-check numbers ----
// Q1: p = .5, cA = .1, cB ~ U[0, .4] (σ = 1). Optimal t* = (.4 − .1)/2 = .15 → x* = .65, war = .15/.4 = 37.5%; safe = .5
const q1 = solve(0.5, 0.1, 1); console.log('Q1', f3(q1.x), pc(q1.war), 'EU', f3(q1.eu), 'safe', f3(q1.safe));
// Q2: threshold σ* when cA = .1 (m = .2): (m + cA)/(3m) = .3/.6 = .5 ; at σ = .4 → war 0 ; at σ = .8 → ?
console.log('Q2 σ*(cA=.1)=', f3((M + 0.1) / (3 * M)), ' σ=.4:', pc(solve(0.5, 0.1, 0.4).war), ' σ=.8:', pc(solve(0.5, 0.1, 0.8).war), 'x*', f3(solve(0.5, 0.1, 0.8).x));
// Q3: B could say "my cost is low"; every type would say so → no info. (no numbers)
