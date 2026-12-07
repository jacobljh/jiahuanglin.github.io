// w10.js — prototype + self-check numbers for 10_civil_war (缴械与担保). Same formulas as the lesson script.
// Lesson 04's algebra with the rebels as the side that will get weaker. Rebels' chance now p = .4, cost c = .1, δ = .9.
//   Disarming a share d cuts their chance tomorrow by Δ = p·d·(1 − g) (a guarantor restores a share g of the loss).
//   War now (while armed):  W = (p − c)/(1 − δ)
//   Best credible peace:     V = 1 + δ·F/(1 − δ),  F = max(σ, p − Δ − c) = the share the rebels can count on tomorrow
//   Deal ⇔ V ≥ W ⇔ F ≥ F* = ((p − c) − (1 − δ))/δ        (with σ = 0: ⇔ Δ ≤ Δ* = (1 − δ)(1 − p + c)/δ, lesson 04's threshold)
'use strict';
const P = 0.4, C = 0.1, DEL = 0.9;
function civ(d, g, sigma, p = P, c = C, del = DEL) {
  const D = p * d * (1 - g);
  const W = (p - c) / (1 - del);
  const F = Math.max(sigma, p - D - c);
  const V = 1 + del * F / (1 - del);
  const Fstar = ((p - c) - (1 - del)) / del;
  const Dstar = (1 - del) * (1 - p + c) / del;
  return { D, W, V, F, Fstar, Dstar, deal: V >= W - 1e-12, dStar: Dstar / (p * (1 - g)) };
}
const show = (lab, r) => console.log(`  ${lab}: Δ ${r.D.toFixed(3)} (门槛 ${r.Dstar.toFixed(3)}) · 明天有保障 ${r.F.toFixed(3)} vs 需要 ${r.Fstar.toFixed(3)} · 打 ${r.W.toFixed(2)} vs 和 ${r.V.toFixed(2)} → ${r.deal ? '谈成' : '谈不成'} · d* ${r.dStar.toFixed(3)}`);
console.log('== W10');
show('全部缴械 无担保 d=1', civ(1, 0, 0));
show('缴一成 d=.1', civ(0.1, 0, 0));
show('缴一半 d=.5', civ(0.5, 0, 0));
show('全部缴械+担保 g=.9', civ(1, 0.9, 0));
show('全部缴械+担保 g=.8', civ(1, 0.8, 0));
show('全部缴械+权力分享 σ=.3', civ(1, 0, 0.3));
show('全部缴械+权力分享 σ=.2', civ(1, 0, 0.2));
show('全部缴械+权力分享 σ=.23', civ(1, 0, 0.23));
// minimum guarantee for full disarmament: p(1−g) ≤ Δ* → g ≥ 1 − Δ*/p
const r0 = civ(1, 0, 0); console.log('  g_min (d=1):', (1 - r0.Dstar / P).toFixed(3), ' σ* =', r0.Fstar.toFixed(3), ' d* (g=0) =', r0.dStar.toFixed(3));
// --- self-check ---
// Q1: δ = .8 instead of .9 (rebels care less about the future): Δ* and d*
const q1 = civ(1, 0, 0, P, C, 0.8); console.log('Q1 δ=.8: Δ*', q1.Dstar.toFixed(3), 'd*', q1.dStar.toFixed(3));
// Q2: d = .5, what guarantee g is needed? p·.5·(1−g) ≤ Δ* → g ≥ 1 − Δ*/(.5p)
console.log('Q2 d=.5 g_min:', (1 - r0.Dstar / (0.5 * P)).toFixed(3)); show('Q2 check g=.62', civ(0.5, 0.62, 0)); show('Q2 check g=.60', civ(0.5, 0.60, 0));
