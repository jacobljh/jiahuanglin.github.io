// w05.js — prototype + self-check numbers for 05_indivisible_stakes. Same formulas as the lesson script.
// Model (re-derived): the stake is [0,1] (x = A's share). Only k evenly spaced splits are possible: g_j = j/(k−1), j = 0..k−1
// (k = ∞ → any split). A side payment of at most s (in stake units) can move a split by ±s, so the reachable shares near g_j
// are [g_j − s, g_j + s] ∩ [0,1]. Full information, costs cA = cB = c/2: the range is [p − c/2, p + c/2] (lesson 01).
// Deal iff some reachable interval meets the range. Needed compensation = min_j dist(g_j, range).
// Without payments, a deal is guaranteed for every p iff the spacing 1/(k−1) ≤ c (the range is c wide, so it always catches a point).
// "Compensation treated as an insult": s counts as 0.
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pc = x => (x * 100).toFixed(1) + '%';
const f2 = x => x.toFixed(2);
function pts(k) { const r = []; for (let j = 0; j < k; j++) r.push(k === 1 ? 0 : j / (k - 1)); return r; }
function single(p, c, k, s) {
  const lo = p - c / 2, hi = p + c / 2;
  if (!isFinite(k)) return { ok: true, need: 0, lo, hi };
  let need = Infinity, best = null;
  for (const g of pts(k)) { const d = g < lo ? lo - g : g > hi ? g - hi : 0; if (d < need - 1e-12) { need = d; best = g; } }
  return { ok: need <= s + 1e-12, need, best, lo, hi };
}
const GRID = Array.from({ length: 1000 }, (_, i) => 0.05 + 0.9 * (i + 0.5) / 1000);
function share(c, k, s) { let n = 0; for (const p of GRID) if (!single(p, c, k, s).ok) n++; return n / GRID.length; }

console.log('== presets (c = 0.2, insult off)');
for (const [lab, c, k, s] of [['可以随意切', 0.2, Infinity, 0], ['只能整个给', 0.2, 2, 0], ['整个给＋补偿 0.2', 0.2, 2, 0.2], ['轮流坐庄 k=11', 0.2, 11, 0]]) {
  const r = single(0.5, c, k, s);
  console.log(`  ${lab}: share ${pc(share(c, k, s))} · single p=.5 ok=${r.ok} need=${f2(r.need)}`);
}
console.log('  insult (k=2, s=.2 → 0):', pc(share(0.2, 2, 0)));
console.log('  k=2 c=.4:', pc(share(0.4, 2, 0)), ' k=2 s=.1:', pc(share(0.2, 2, 0.1)), ' k=3:', pc(share(0.2, 3, 0)), ' k=5:', pc(share(0.2, 5, 0)), ' k=2 s=.3:', pc(share(0.2, 2, 0.3)), ' k=2 s=.4:', pc(share(0.2, 2, 0.4)));
// analytic k=2: war iff c/2 + s < p < 1 − c/2 − s → length (1 − c − 2s)/0.9 (when c/2 + s ≥ 0.05)
console.log('  analytic k=2 c=.2 s=0:', pc((1 - 0.2) / 0.9), ' s=.2:', pc((1 - 0.2 - 0.4) / 0.9));
// curve for the canvas: war share vs s for k=2
console.log('  curve k=2:', [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45].map(s => pc(share(0.2, 2, s))).join(' '));
// single dispute at p=.7: k=2 needs 0.20 (give it all to A, A pays back up to 0.2 → 0.8 = top of range)
console.log('  single p=.7 k=2:', single(0.7, 0.2, 2, 0));
// prose: k=3 single p=.5 → 0.5 is in [0.4, 0.6] ok; p=.3 → points 0, .5 → need min(0.2, 0.1)=0.1
console.log('  single p=.3 k=3:', single(0.3, 0.2, 3, 0));

console.log('\n== self-check');
// Q1: p = 0.3, c = 0.1 total (0.05 each). k=2: range [0.25, 0.35]; nearest point 0 → need 0.25. k=3: 0.5 → need 0.15.
console.log('  Q1 k=2:', single(0.3, 0.1, 2, 0), ' k=3:', single(0.3, 0.1, 3, 0));
// Q2: war cost doubles c = 0.2 → 0.4 with k=2: 88.8% → 66.6%
console.log('  Q2:', pc(share(0.2, 2, 0)), '→', pc(share(0.4, 2, 0)));
// Q3: one port, p = 0.6, c = 0.15. Yearly alternation in a 4-year cycle: k = 5 (0, .25, .5, .75, 1). Monthly over a year: k = 13 (spacing 1/12).
console.log('  Q3 k=5:', single(0.6, 0.15, 5, 0), ' k=13:', single(0.6, 0.15, 13, 0), ' spacing 1/12 =', (1 / 12).toFixed(3));
