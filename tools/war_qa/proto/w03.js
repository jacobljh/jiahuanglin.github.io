// w03.js — prototype + self-check numbers for 03_credible_threats. Same formulas as the lesson script.
// Model (re-derived; spec W03 with one correction, see "CHANGE" below).
//   Defender: resolute (share π) values the stake VH = 1; bluffer values VL = 0.4. If challenged and it fights, it wins with
//   pD = 0.5 at cost cD = 0.3 → war value wH = 0.2 (> 0: fights), wL = −0.1 (< 0: backs down, gets 0).
//   Not challenged → keeps V. Challenged and yields → 0.
//   Challenger: +G = 0.5 if the defender yields, −C = 0.5 if war → challenges iff P(resolute) < μ* = G/(G+C) = 0.5.
//   Prior π = 0.4 < μ*, so with no information the challenger always challenges.
//   Misreading: with prob ε the challenger ignores the signal and acts on the prior (→ challenges).
//
//   空口 (cheap talk): everyone says "I will fight" → no information → challenged 1, war π, burned 0.
//   烧钱 k (paid up front by whoever signals). Value of deterrence: bluffer VL, resolute VH − wH = 0.8; a signal that is read
//   deters with prob (1 − ε), so:
//     nobody   iff k ≥ (1−ε)(VH − wH)                    → challenged 1, war π, burned 0
//     separate iff (1−ε)VL < k < (1−ε)(VH − wH)          → challenged π·ε + (1−π), war π·ε, burned π·k
//     hybrid   iff k ≤ (1−ε)VL                           → the bluffer mixes: signals with prob q so that the posterior after a
//              signal is exactly μ* (q = π(1−μ*)/((1−π)μ*) = 2/3); the challenger, after a signal, challenges with total prob R
//              that makes the bluffer indifferent: (1 − R)VL − k = 0 ⇒ R = 1 − k/VL  (R ≥ ε ⇔ k ≤ (1−ε)VL).
//              challenged = πR + (1−π)(qR + 1 − q), war = πR, burned = (π + (1−π)q)·k.
//   绑手 a (paid only if you tied hands, are challenged, and then back down):
//     a > −wL = 0.1: a bluffer who tied hands would fight (−a < wL) → everyone ties, everyone who is challenged fights;
//              challenged only by mistake: challenged ε, war ε, burned 0. (Bluffer ties iff (1−ε)VL + ε·wL > 0 ⇔ ε < 0.8.)
//     a ≤ 0.1: tying does not change the bluffer's behaviour → hybrid again with bluffer indifference (1 − R)VL − R·a = 0 ⇒
//              R = VL/(VL + a); challenged = πR + (1−π)(qR + 1 − q), war = πR, burned = (1−π)·q·R·a.
// CHANGE vs spec: the spec's "pooling" (k ≤ VL: both types pay and the challenger still always challenges; loose ties likewise)
//   is not an equilibrium — nobody pays for a signal that buys nothing. The hybrid (semi-separating) equilibrium replaces it;
//   it is continuous with 空口 at k = 0 / a = 0 and with separation at k = (1−ε)VL. The windows also scale with (1 − ε).
//   Unchanged spec numbers at ε = .1: 空口; k = .5 (64.0% / 4.0% / 0.20); k = .9; a = .2 (10.0% / 10.0% / 0); a = .2, ε = .3 (30.0%).
//   Changed: k = .2 → challenged 60.0%, war 20.0%, burned 0.16 (spec: 100%, 40%, 0.20); a = .05 → war 35.6% (spec 40%).
'use strict';
const pc = x => (x * 100).toFixed(1) + '%', f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
const P = { pi: 0.4, VH: 1, VL: 0.4, pD: 0.5, cD: 0.3, G: 0.5, C: 0.5 };
function w03(mode, cost, eps) {
  const { pi, VH, VL, pD, cD, G, C } = P;
  const wH = pD * VH - cD, wL = pD * VL - cD, mu = G / (G + C);
  const q = Math.min(1, pi * (1 - mu) / ((1 - pi) * mu));
  const r = { regime: '', challenge: 1, war: pi, burned: 0, bluffSig: 0, resSig: 0, R: 1, q: 0, bluffWar: 0 };
  if (mode === 'talk') { r.regime = 'talk'; return r; }
  if (mode === 'sink') {
    const k = cost, top = (1 - eps) * (VH - wH), bot = (1 - eps) * VL;
    if (k >= top) { r.regime = 'none'; }
    else if (k > bot) { r.regime = 'separate'; r.challenge = pi * eps + (1 - pi); r.war = pi * eps; r.burned = pi * k; r.resSig = 1; r.R = eps; }
    else { const R = 1 - k / VL; r.regime = 'hybrid'; r.R = R; r.q = q; r.resSig = 1; r.bluffSig = q;
      r.challenge = pi * R + (1 - pi) * (q * R + 1 - q); r.war = pi * R; r.burned = (pi + (1 - pi) * q) * k; }
    return r;
  }
  const a = cost;
  if (a > -wL + 1e-12) { r.regime = 'bound'; r.challenge = eps; r.war = eps; r.burned = 0; r.resSig = 1; r.bluffSig = 1; r.R = eps; r.bluffWar = (1 - pi) * eps; }
  else { const R = VL / (VL + a); r.regime = 'loose'; r.R = R; r.q = q; r.resSig = 1; r.bluffSig = q;
    r.challenge = pi * R + (1 - pi) * (q * R + 1 - q); r.war = pi * R; r.burned = (1 - pi) * q * R * a; }
  return r;
}
const show = (lab, m, c, e) => { const r = w03(m, c, e); console.log(`  ${lab}: ${r.regime} challenged ${pc(r.challenge)} war ${pc(r.war)} burned ${f3(r.burned)} R=${f3(r.R)} q=${f3(r.q)} bluffWar=${pc(r.bluffWar)}`); };
console.log('== presets + spec cases (ε = .1)');
show('空口', 'talk', 0, 0.1); show('烧钱 k=.2', 'sink', 0.2, 0.1); show('烧钱 k=.5', 'sink', 0.5, 0.1); show('烧钱 k=.9', 'sink', 0.9, 0.1);
show('绑手 a=.05', 'tie', 0.05, 0.1); show('绑手 a=.2', 'tie', 0.2, 0.1); show('绑手 a=.2 ε=.3', 'tie', 0.2, 0.3);
console.log('== windows'); for (const e of [0, 0.1, 0.3, 0.4]) console.log(`  ε=${e}: separate (${f3((1 - e) * 0.4)}, ${f3((1 - e) * 0.8)})`);
console.log('== sink sweep ε=.1'); for (const k of [0, 0.1, 0.2, 0.3, 0.35, 0.36, 0.37, 0.4, 0.5, 0.7, 0.72, 0.73, 0.9]) show('k=' + k, 'sink', k, 0.1);
console.log('== tie sweep ε=.1'); for (const a of [0, 0.05, 0.09, 0.1, 0.11, 0.2, 0.5]) show('a=' + a, 'tie', a, 0.1);
console.log('== ε sweep'); for (const e of [0, 0.2, 0.4]) { show('k=.5 ε=' + e, 'sink', 0.5, e); show('a=.2 ε=' + e, 'tie', 0.2, e); }
// equilibrium sanity: in the hybrid the challenger is indifferent after a signal (posterior = μ*) and the bluffer is indifferent
{ const { pi } = P; const q = 2 / 3; console.log('posterior after signal in hybrid =', f3(pi / (pi + (1 - pi) * q))); }
// bluffer payoff when it ties hands (a > .1) vs. not: (1−ε)VL + ε wL
for (const e of [0.1, 0.3]) console.log(`bluffer tie payoff ε=${e}: ${f3((1 - e) * 0.4 + e * -0.1)} (vs 0 if it does not tie)`);
// ---- self-check numbers ----
// Q1: ε = 0, k = .3 (sink): hybrid? (1−0)·.4 = .4 > .3 → hybrid. R = 1 − .3/.4 = .25 → war = .4·.25 = 10%; k = .45 → separate, war 0
show('Q1 k=.3 ε=0', 'sink', 0.3, 0); show('Q1 k=.45 ε=0', 'sink', 0.45, 0);
// Q2: tie a = .2, ε = .2: war 20%; bluffers in war = .6·.2 = 12%
show('Q2 a=.2 ε=.2', 'tie', 0.2, 0.2);
// Q3: VL rises to .6 (bluffer cares more), ε=.1: window lower edge (1−ε)VL = .54 → k = .5 now hybrid
{ const save = P.VL; P.VL = 0.6; show('Q3 VL=.6 k=.5', 'sink', 0.5, 0.1); console.log('   wL =', f2(0.5 * 0.6 - 0.3), 'window low', f3(0.9 * 0.6)); P.VL = save; }
