// w11.js — prototype + self-check numbers for 11_how_wars_end (一场一场地摊牌). Same formulas as the lesson script.
// True chance A wins a battle: p. Priors about that chance: A believes mA, B believes mB (< mA), each held with weight
// n0 ("as if already seen n0 battles"). Both see the same battles. After t battles with w A-wins:
//   p̂ = (m·n0 + w)/(n0 + t);  gap = p̂A − p̂B = (mA − mB)·n0/(n0 + t)   — w cancels: the gap shrinks whoever wins.
// Lesson 07's condition: a deal exists in both sides' eyes iff gap ≤ c (total cost of war, split evenly).
//   → stops after T = ceil(n0·((mA − mB)/c − 1)) battles; settlement = midpoint (p̂A + p̂B)/2.
// Commitment mode: learning does not end it (no deal can be trusted); it ends only by decision, when one side's net
// wins (wins − losses) reach ±M, M = 8 (示意). Cap 150 battles. Battles drawn with a seeded LCG, seed shown.
'use strict';
const M = 8, CAP = 150;
function lcg(seed) { let s = seed >>> 0; return () => (s = (1664525 * s + 1013904223) >>> 0) / 4294967296; }
function war(o) {
  const { p, mA, mB, n0, c, commit, seed } = o; const R = lcg(seed);
  let w = 0, net = 0, t, end = null;
  for (t = 0; t <= CAP; t++) {
    const a = (mA * n0 + w) / (n0 + t), b = (mB * n0 + w) / (n0 + t);
    if (!commit && a - b <= c + 1e-12) { end = { t, x: (a + b) / 2, how: 'deal' }; break; }
    if (commit && Math.abs(net) >= M) { end = { t, x: net > 0 ? 1 : 0, how: 'decision' }; break; }
    if (t === CAP) break;
    if (R() < p) { w++; net++; } else net--;
  }
  const T = Math.max(0, Math.ceil(n0 * ((mA - mB) / c - 1) - 1e-9));
  return { end, T, w };
}
const D = { p: 0.55, mA: 0.75, mB: 0.35, n0: 10, c: 0.1, commit: false, seed: 7 };
const run = (lab, o) => { const r = war(Object.assign({}, D, o)); console.log(`  ${lab}: ${r.end ? r.end.t + ' 场, ' + r.end.how + ', A 得 ' + r.end.x.toFixed(2) : '>150'} · 公式 ${r.T} · A 赢 ${r.w}`); };
console.log('== W11');
run('分歧小 .6/.45', { mA: 0.6, mB: 0.45 });
run('分歧大 .75/.35', {});
run('分歧大又固执 n0=30', { n0: 30 });
run('承诺问题 p=.55', { commit: true });
run('分歧大 p=.8', { p: 0.8 });
run('分歧大 p=.3', { p: 0.3 });
run('c=.2', { c: 0.2 });
run('承诺 p=.65', { commit: true, p: 0.65 });
run('承诺 p=.8', { commit: true, p: 0.8 });
run('承诺 p=.3', { commit: true, p: 0.3 });
for (let s = 1; s <= 20; s++) { const r1 = war(Object.assign({}, D, { seed: s })), r2 = war(Object.assign({}, D, { seed: s, commit: true })); process.stdout.write(`s${s}:${r1.end.t}/${r1.end.x.toFixed(2)}|${r2.end ? r2.end.t : '>150'} `); }
console.log();
// --- self-check ---
// Q1: gap .4, n0 = 10, decider's effective cost halves from .1 to .05 → T
console.log('Q1 T c=.1:', Math.ceil(10 * (0.4 / 0.1 - 1)), ' c=.05:', Math.ceil(10 * (0.4 / 0.05 - 1)));
// Q2: priors .7 vs .5, n0 = 20, c = .1 → T ; does true p matter?
console.log('Q2 T:', Math.ceil(20 * (0.2 / 0.1 - 1)));
run('Q2 p=.4', { mA: 0.7, mB: 0.5, n0: 20, p: 0.4 }); run('Q2 p=.7', { mA: 0.7, mB: 0.5, n0: 20, p: 0.7 });
// gap after t battles check
console.log('gap after 10 battles (.75/.35, n0 10):', (0.4 * 10 / 20).toFixed(3), ' after 30:', (0.4 * 10 / 40).toFixed(3));
// Commitment mode, theoretical mean duration (gambler's ruin from 0 with absorbing ±M, ignoring the cap):
//   p = 1/2: E = M²;  else with r = q/p: E = M/(q − p) − (2M/(q − p))·(1 − r^M)/(1 − r^(2M)).
function meanDecision(p) { const q = 1 - p; if (Math.abs(p - 0.5) < 1e-9) return M * M; const r = q / p; return M / (q - p) - (2 * M / (q - p)) * (1 - Math.pow(r, M)) / (1 - Math.pow(r, 2 * M)); }
for (const p of [0.3, 0.45, 0.5, 0.55, 0.65, 0.8, 0.85]) console.log(`  承诺问题理论平均场数 p=${p}: ${meanDecision(p).toFixed(1)}`);
// seeded Monte Carlo check of the mean at p=.55 (many seeds, cap ignored by using a large cap)
{ let tot = 0, n = 4000; for (let s = 1; s <= n; s++) { const R = lcg(s * 7919); let net = 0, t = 0; while (Math.abs(net) < M && t < 10000) { net += R() < 0.55 ? 1 : -1; t++; } tot += t; } console.log('  MC mean p=.55:', (tot / n).toFixed(1)); }
