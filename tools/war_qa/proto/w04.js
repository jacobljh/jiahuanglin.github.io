// w04.js — prototype + self-check numbers for 04_commitment_problems. Same formulas as the lesson script.
// Model (re-derived; Fearon 1995 "preventive war as a commitment problem", Powell 2006 per-period form):
//   Each period the stake (size 1) is divided. A's win prob is p0 today and p1 = max(0, p0 − Δ) from tomorrow on, forever.
//   Fighting ends the game: A gets p·1 − cA per period for ever → war value now W = (p0 − cA)/(1 − δ).
//   Peace: from tomorrow on B can always hold A down to A's then war value (p1 − cA) per period (B cannot promise more:
//   nothing enforces it); today B can give at most the whole stake 1. Best credible peace for A:
//       P = 1 + δ (p1 − cA)/(1 − δ).
//   War iff W > P  ⇔  (p0 − cA) > (1 − δ) + δ (p1 − cA)  ⇔  δΔ > (1 − δ)(1 − p0 + cA)   (Δ ≤ p0)
//   Threshold Δ* = (1 − δ)/δ · (1 − p0 + cA).
//   If B could sign an enforceable contract "A gets p0 − cA + ε every period", both would beat war (A by ε/(1−δ); B by
//   (cA + cB − ε)/(1−δ) relative to its own war value) — so the war is not about a missing deal but about enforcement.
// First-strike variant (derived on the page, Fearon 1995 p. 403 "first-strike advantages narrow the de facto bargaining range"):
//   whoever strikes first adds f to its win chance → A's floor p + f − cA, B's ceiling (for A's share) p − f + cB,
//   width cA + cB − 2f, empty iff f > (cA + cB)/2.
'use strict';
const f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
// CORNER FIX vs spec: tomorrow B owes A only max(0, p1 − cA) (a share cannot be negative), so
//   P = 1 + δ·max(0, p1 − cA)/(1 − δ). Then war is possible at all only if (p0 − cA) > (1 − δ) (fighting must beat taking
//   the whole stake today and nothing after); when it is, Δ* = (1 − δ)/δ·(1 − p0 + cA) and automatically p1 ≥ cA at Δ*,
//   so the spec's threshold is unchanged wherever it is finite. Otherwise Δ* = ∞ ("no shift is enough"; spec printed 0.600
//   at δ = .5, p0 = .5, cA = .1 — larger than anything A can lose, same conclusion).
function w04(p0, D, d, cA) {
  const De = Math.min(D, p0), p1 = p0 - De;
  const W = (p0 - cA) / (1 - d), P = 1 + d * Math.max(0, p1 - cA) / (1 - d);
  const thr = (p0 - cA) > (1 - d) + 1e-12 ? (1 - d) / d * (1 - p0 + cA) : Infinity;
  return { p1, W, P, thr, fight: W > P + 1e-12 };
}
const show = (lab, a) => { const r = w04(...a); console.log(`  ${lab}: Δ*=${f3(r.thr)} W=${f2(r.W)} P=${f2(r.P)} → ${r.fight ? '开战' : '不打'}`); };
console.log('== presets (p0=.5, cA=.1, δ=.9 unless stated)');
show('慢慢变弱 Δ=.03', [0.5, 0.03, 0.9, 0.1]); show('急剧变弱 Δ=.1', [0.5, 0.1, 0.9, 0.1]);
show('不太在乎将来 δ=.5 Δ=.1', [0.5, 0.1, 0.5, 0.1]); show('打仗很贵 cA=.3 Δ=.08', [0.5, 0.08, 0.9, 0.3]);
console.log('== Δ* vs δ'); for (const d of [0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.97]) console.log(`  δ=${d}: Δ*=${f3(w04(0.5, 0, d, 0.1).thr)}`);
console.log('== spec checks'); for (const D of [0.06, 0.1]) show('δ=.9 Δ=' + D, [0.5, D, 0.9, 0.1]);
console.log('  cA=.3 Δ*', f3(w04(0.5, 0, 0.9, 0.3).thr), ' p0=.8 Δ*', f3(w04(0.8, 0, 0.9, 0.1).thr), ' p0=.3 Δ*', f3(w04(0.3, 0, 0.9, 0.1).thr));
// brute check of the closed form: sign(W − P) vs sign(δΔ − (1−δ)(1−p0+cA))
let bad = 0; for (let p0 = 0.2; p0 <= 0.9; p0 += 0.05) for (let D = 0; D <= 0.3; D += 0.01) for (let d = 0.5; d <= 0.97; d += 0.03) for (let c = 0.02; c <= 0.4; c += 0.04) {
  const r = w04(p0, D, d, c); const De = Math.min(D, p0); const lhs = De - r.thr;
  if (Math.abs(lhs) > 1e-9 && (lhs > 0) !== r.fight) bad++; }
console.log('closed-form mismatches:', bad);
// per-period averages for the prose (×(1−δ)) at the default
{ const r = w04(0.5, 0.1, 0.9, 0.1); console.log('per-period: war', f3(r.W * 0.1), 'peace', f3(r.P * 0.1)); }
// enforceable contract at the default (Δ=.1): A gets p0 − cA = .4 every period → value .4/.1 = 4.00 = W (tie); +ε beats war
console.log('contract value for A at x = p0 − cA:', f2(0.4 / 0.1));
// first strike
const fs = (p, f, cA, cB) => ({ lo: p + f - cA, hi: p - f + cB, w: cA + cB - 2 * f });
for (const f of [0, 0.05, 0.1, 0.12]) { const r = fs(0.5, f, 0.1, 0.1); console.log(`first-strike f=${f}: [${f2(r.lo)}, ${f2(r.hi)}] width ${f2(r.w)}`); }
// ---- self-check numbers ----
// Q1: δ = .8, p0 = .6, cA = .1: Δ* = (.2/.8)(.5) = .125 → Δ = .1 no war; Δ = .15 war
{ const a = w04(0.6, 0.1, 0.8, 0.1), b = w04(0.6, 0.15, 0.8, 0.1); console.log('Q1 Δ*', f3(a.thr), 'Δ=.1', a.fight, f2(a.W), f2(a.P), 'Δ=.15', b.fight, f2(b.W), f2(b.P)); }
// Q2: δ from .9 to .95 at p0=.5, cA=.1: Δ* .067 → .032; with Δ = .05: no war at .9, war at .95
{ const a = w04(0.5, 0.05, 0.9, 0.1), b = w04(0.5, 0.05, 0.95, 0.1); console.log('Q2', f3(a.thr), a.fight, f3(b.thr), b.fight, f2(a.W), f2(a.P), f2(b.W), f2(b.P)); }
// Q3: first strike, c = .1/.1: range empty iff f > .1
console.log('Q3 f*=', f2((0.1 + 0.1) / 2));
