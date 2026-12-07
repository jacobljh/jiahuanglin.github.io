// w06.js — prototype + self-check numbers for 06_who_decides. Same formulas as the lesson script.
// Model (re-derived): W02's proposer. A demands x = p + t; B's war cost cB ~ U[lo, hi] is private; B accepts iff x ≤ p + cB.
// The decider bears a share λ of A's war cost cA and gets a private benefit b if there is war, so in the decider's sums
// war is worth p − cEff with cEff = λ·cA − b.  EU_dec(t) = [(hi − t)(p + t) + (t − lo)(p − cEff)]/(hi − lo)
// dEU/dt ∝ hi − 2t − cEff = 0  →  t* = clamp((hi − cEff)/2, lo, hi), also t* ≤ 1 − p.  P(war) = (t* − lo)/(hi − lo).
// The nation's welfare uses the full cost: W = (1 − P)·x + P·(p − cA).  The nation's own choice is the same problem with cEff = cA.
// Full information (cB known): the decider's range is [p − cEff, p + cB], width λcA + cB − b; it closes iff b > λcA + cB.
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pc = x => (x * 100).toFixed(1) + '%';
const f3 = x => x.toFixed(3), f2 = x => x.toFixed(2);
function info(p, c, lo, hi) {
  if (hi - lo < 1e-9) return { t: lo, war: 0, x: p + lo };
  let t = clamp((hi - c) / 2, lo, hi); t = Math.min(t, 1 - p);
  return { t, war: clamp((t - lo) / (hi - lo), 0, 1), x: p + t };
}
const P = 0.5, CA = 0.2, LO = 0, HI = 0.4;
function w06(lam, b) {
  const cEff = lam * CA - b, r = info(P, cEff, LO, HI);
  const nation = (1 - r.war) * r.x + r.war * (P - CA);
  const rn = info(P, CA, LO, HI), own = (1 - rn.war) * rn.x + rn.war * (P - CA);
  const fl = P - cEff, fh = P + 0.2;            // full information with cB = 0.2 (the middle of B's range)
  return { cEff, x: r.x, war: r.war, nation, own, warOwn: rn.war, full: [fl, fh], fullNation: [P - CA, fh] };
}
// brute-force check of the optimum (grid over t)
function brute(lam, b) { const cEff = lam * CA - b; let best = -1e9, bt = 0; for (let i = 0; i <= 40000; i++) { const t = i / 100000; const acc = clamp((HI - t) / (HI - LO), 0, 1); const eu = acc * (P + t) + (1 - acc) * (P - cEff); if (eu > best + 1e-15) { best = eu; bt = t; } } return bt; }
console.log('== presets');
for (const [lab, lam, b] of [['全民付账', 1, 0], ['决定者只付一半', 0.5, 0], ['几乎不付', 0.1, 0], ['打仗有私利', 0.5, 0.05]]) {
  const r = w06(lam, b);
  console.log(`  ${lab} λ=${lam} b=${b}: cEff ${f3(r.cEff)} · x ${f3(r.x)} · war ${pc(r.war)} · nation ${f3(r.nation)} vs own ${f3(r.own)} (own war ${pc(r.warOwn)}) · brute t ${f3(brute(lam, b))} · full [${f2(r.full[0])}, ${f2(r.full[1])}]`);
}
console.log('  λ=.1 b=.1:', w06(0.1, 0.1));
console.log('  λ=0 b=0:', pc(w06(0, 0).war), ' λ=0 b=.25:', pc(w06(0, 0.25).war), ' λ=1 b=.25:', pc(w06(1, 0.25).war));
// curve war vs λ for b=0
console.log('  curve b=0:', [0, 0.25, 0.5, 0.75, 1].map(l => pc(w06(l, 0).war)).join(' '));
// full-information closure, λ=.5 cB=.2: closes when b > 0.3; λ=.1: b > 0.22; λ=0: b > 0.2
for (const [lam, cB] of [[0.5, 0.2], [0.1, 0.2], [0, 0.2]]) console.log(`  full info closes when b > λcA + cB = ${f2(lam * CA + cB)} (λ=${lam})`);
// gambling for resurrection (model logic): leader loses office in peace anyway → λ≈0; office worth V, war wins with p → b = p·V
console.log('  gamble: λ=0, b=.1 →', pc(w06(0, 0.1).war), ' x', f3(w06(0, 0.1).x));

console.log('\n== self-check');
// Q1: decider X: λ=0.25, b=0; decider Y: λ=0.5, b=0.05 — same cEff = 0.05 → same demand and war prob.
const q1a = w06(0.25, 0), q1b = w06(0.5, 0.05);
console.log('  Q1:', f3(q1a.cEff), f3(q1a.x), pc(q1a.war), '|', f3(q1b.cEff), f3(q1b.x), pc(q1b.war), ' nation', f3(q1a.nation));
// Q2: full information, p = 0.5, cA = 0.2, cB = 0.05, λ = 0.1. Nation's range [0.30, 0.55]; decider's [0.48 + b, 0.55]; closes when b > 0.07.
const lam = 0.1, cB = 0.05; console.log('  Q2 nation', f2(P - CA), f2(P + cB), ' decider', f2(P - lam * CA), '+b ..', f2(P + cB), ' closes b >', f2(lam * CA + cB));
