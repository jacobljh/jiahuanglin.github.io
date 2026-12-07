// w13.js — prototype + self-check numbers for 13_drones_cyber. Same formulas as the lesson script.
// Model (示意): 100 opportunities a year to use limited force against a rival, values g evenly spread on (0,1): g_i = (i + 0.5)/100.
// κ = cost of using force (money, own people at risk, political cost); α = chance the attacker is identified; R = the cost it
// then pays (retaliation, sanctions, reputation). An opportunity is used iff g > κ + α·R   (same shape as lesson 12: g > d·P,
// with the cost of the act itself split out as κ).
// Coercion: an attack can only make the target concede if the target knows who is asking: coercive value of an attack = α·g.
// KPIs: uses n; expected attributed α·n; coercive value Σ α·g over used opportunities; deterrent weight α·R.
'use strict';
const f = (x, d) => x.toFixed(d);
function w13(k, a, R) {
  const thr = k + a * R; let n = 0, coerce = 0, sumg = 0;
  for (let i = 0; i < 100; i++) { const g = (i + 0.5) / 100; if (g > thr) { n++; sumg += g; coerce += a * g; } }
  return { thr, n, att: n * a, coerce, deter: a * R, perUse: n ? coerce / n : 0, sumg };
}
function show(lab, k, a, R) {
  const r = w13(k, a, R === undefined ? 0.6 : R);
  console.log(`${lab}: 门槛 ${f(r.thr, 2)} · 动手 ${r.n} 次 · 被认出 ${f(r.att, 1)} · 施压价值 ${f(r.coerce, 2)} · 每次平均 ${f(r.perUse, 3)} · 威慑力度 ${f(r.deter, 2)}`);
  return r;
}
show('昂贵、认得出 κ=.5 α=.9', 0.5, 0.9);
show('便宜、认得出 κ=.05 α=.9', 0.05, 0.9);
show('便宜、认不出 κ=.05 α=.1', 0.05, 0.1);
show('昂贵、认不出 κ=.5 α=.1', 0.5, 0.1);
show('α=0 κ=.05', 0.05, 0);
show('α=1 κ=0', 0, 1);
show('init κ=.3 α=.5', 0.3, 0.5);
// how much of the drop in coercion is "fewer uses" vs "each use says less": compare cheap+attributed vs cheap+deniable
// self-check Q1: κ=.2, α=.5, R=.6
show('Q1 κ=.2 α=.5', 0.2, 0.5);
// self-check Q2: victim names attackers more often: α .1 → .5 at κ=.05
show('Q2 before α=.1', 0.05, 0.1); show('Q2 after α=.5', 0.05, 0.5);
// claim-vs-deny: an attacker that steps forward to coerce sets α=1 for that attack; it pays R. Given g, claiming pays iff
// coercive gain g − κ − R > deny value? (illustrative only; not in widget)
// Coercive value is linear in α for fixed n: at κ=.05, α from .1 to .9 (R=.6): n 89 → 41
for (const a of [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1]) { const r = w13(0.05, a, 0.6); console.log(`  κ=.05 α=${a}: n=${r.n} coerce=${f(r.coerce, 2)}`); }
