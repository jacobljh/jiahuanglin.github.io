// w05.js — prototype for 05_watching_gods widget 「合作 vs 群体规模」 + prose / self-check numbers.
// Temptation g ~ U[0,2]; a person cooperates iff expected penalty >= g, so P(coop | penalty x) = F(x) = min(1, x/2).
// Acquaintance detection m = min(1, K/N), K = 150 (示意); worldly penalty P = 3.
// Believers (share β) add a felt supernatural penalty Ps if the god cares about morality (toggle), else 0.
// Coop(N) = (1−β)·F(m·P) + β·F(m·P + Ps_eff). Floor (N→∞) = β·F(Ps_eff). Radius = max N with Coop ≥ 0.5.
'use strict';
const K = 150, PW = 3;
const F = x => Math.min(1, Math.max(0, x / 2));
function coop(N, beta, Ps, moral) {
  const m = Math.min(1, K / N), pe = moral ? Ps : 0;
  const non = F(m * PW), bel = F(m * PW + pe);
  return { total: (1 - beta) * non + beta * bel, non, bel, floor: beta * F(pe) };
}
function radius(beta, Ps, moral) {
  if (coop(1e6, beta, Ps, moral).total >= 0.5) return Infinity;
  if (coop(10, beta, Ps, moral).total < 0.5) return 0;
  let lo = 1, hi = 6; // log10 N
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (coop(Math.pow(10, mid), beta, Ps, moral).total >= 0.5) lo = mid; else hi = mid; }
  return Math.pow(10, lo);
}
const pc = x => (x * 100).toFixed(1) + '%';
const presets = [['没有神', 0, 1.5, true], ['七成信管道德的神', 0.7, 1.5, true], ['神不管道德', 0.7, 1.5, false], ['信得更深', 0.7, 2, true]];
for (const [nm, b, ps, mo] of presets) {
  const r = radius(b, ps, mo);
  console.log(nm, '| radius', isFinite(r) ? r.toFixed(0) : '∞', '| floor', pc(coop(1e9, b, ps, mo).floor),
    '|', [100, 150, 300, 1000, 10000, 1e6].map(N => { const c = coop(N, b, ps, mo); return `N=${N}: ${pc(c.total)} (bel ${pc(c.bel)} non ${pc(c.non)})`; }).join(' ; '));
}
// self-check: β=0.3, Ps=1.5 -> floor 0.3*0.75 = 22.5%; radius?
for (const [b, ps] of [[0.3, 1.5], [0.5, 1.5], [0.7, 1], [0.7, 0.5], [1, 1]]) {
  const r = radius(b, ps, true);
  console.log(`β=${b} Ps=${ps}: floor ${pc(b * F(ps))} radius ${isFinite(r) ? r.toFixed(0) : '∞'} coop@1000 ${pc(coop(1000, b, ps, true).total)} coop@10000 ${pc(coop(10000, b, ps, true).total)}`);
}
// minimum β for an unlimited radius at Ps: β·F(Ps) ≥ 0.5
for (const ps of [1, 1.5, 2, 3]) console.log(`Ps=${ps}: β needed for floor ≥50% = ${(0.5 / F(ps)).toFixed(3)}`);
