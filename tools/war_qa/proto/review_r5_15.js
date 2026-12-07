// review_r5_15.js — independent re-derivation of every number 15_finale quotes (reviewer R5).
// Written from the lesson's stated models, not from w15.js: info gap by brute-force demand search,
// commitment gap by 04's clamped threshold, indivisibility by geometry, misperception with a
// numerically integrated normal CDF (not the A–S polynomial).
'use strict';
const N = 200, DELTA = 0.9, SM = 0.08, G = 0.9;
const pc = x => (x * 100).toFixed(1) + '%';
// normal CDF by Simpson integration
function Phi(z) { if (z < -8) return 0; if (z > 8) return 1; const a = -8, n = 4000, h = (z - a) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const x = a + i * h, f = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); s += f * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); } return s * h / 3; }
// info gap: A (decider cost lam*cA) demands x = p + t from B, B accepts iff t <= cB_true, cB_true ~ U[lo,hi]; x <= 1.
// A's decider maximises P(acc)*(p+t) + P(rej)*(p - lam*cA). Brute force over t in [lo, min(hi,1-p)].
function infoP(p, cA, cB, sig, lam) {
  if (sig <= 1e-9) return 0;
  const lo = cB * (1 - sig), hi = cB * (1 + sig), tmax = Math.min(hi, 1 - p);
  if (tmax <= lo) return 0;
  let best = -1e9, bt = lo; const M = 20000;
  for (let i = 0; i <= M; i++) { const t = lo + (tmax - lo) * i / M, acc = (hi - t) / (hi - lo);
    const eu = acc * (p + t) + (1 - acc) * (p - lam * cA); if (eu > best + 1e-12) { best = eu; bt = t; } }
  return (bt - lo) / (hi - lo);
}
// commitment gap (04 clamped): war iff p - cA > 1 - delta AND D > (1-d)/d*(1 - p + cA)
function commitP(p, cA, D) { return (p - cA > 1 - DELTA + 1e-12 && D > (1 - DELTA) / DELTA * (1 - p + cA) + 1e-12) ? 1 : 0; }
// indivisible: feasible splits grid of k points, comp up to s
function indP(p, cA, cB, s, k) { const L = p - cA, H = p + cB; let need = 1e9;
  for (let j = 0; j < k; j++) { const g = j / (k - 1); need = Math.min(need, g < L ? L - g : g > H ? g - H : 0); } return need > s + 1e-12 ? 1 : 0; }
function misP(c, beta) { return Math.max(0, Phi(c / (SM * Math.SQRT2)) - Phi((c - 2 * beta) / (SM * Math.SQRT2))); }
function board(o, rx) {
  const cA = o.c / 2, cB = o.c / 2, sig = rx === 1 ? 0 : o.sig, D = rx === 2 ? o.D * (1 - G) : o.D, beta = rx === 4 ? 0 : o.beta;
  const acc = [0, 0, 0, 0]; let all = 0;
  for (let i = 0; i < N; i++) { const p = 0.05 + 0.9 * (i + 0.5) / N;
    const ps = [infoP(p, cA, cB, sig, o.lam), commitP(p, cA, D), o.ind ? indP(p, cA, cB, o.s, rx === 3 ? 11 : 2) : 0, misP(o.c, beta)];
    let prod = 1; ps.forEach((v, j) => { acc[j] += v; prod *= 1 - v; }); all += 1 - prod; }
  return { parts: acc.map(v => v / N), all: all / N };
}
const RX = ['none', '底牌可见', '担保', '轮流', '纠偏'];
function show(name, o) { console.log('\n== ' + name);
  for (let rx = 0; rx < 5; rx++) { const b = board(o, rx); console.log(RX[rx].padEnd(6), 'all', pc(b.all), '| parts', b.parts.map(pc).join(' / ')); } }
const base = { c: 0.2, lam: 1, sig: 0, beta: 0, D: 0, ind: false, s: 0 };
show('P0 什么漏洞都没有', base);
show('P1 看不清+决定者不付账 σ=1 λ=0.2', { ...base, sig: 1, lam: 0.2 });
show('P2 实力在变 Δ=0.1', { ...base, D: 0.1 });
show('P3 神圣之地+各自乐观 ind β=0.05', { ...base, ind: true, beta: 0.05 });
show('news σ=.6 λ=.5 Δ=.08 ind s=.1 β=.03', { c: 0.2, lam: 0.5, sig: 0.6, beta: 0.03, D: 0.08, ind: true, s: 0.1 });
// self-check 2: only indivisible, s = 0.3
show('SC2 ind only s=0.3', { ...base, ind: true, s: 0.3 });
let cnt = 0; for (let i = 0; i < N; i++) { const p = 0.05 + 0.9 * (i + 0.5) / N; if (p > 0.4 && p < 0.6) cnt++; }
console.log('SC2 grid count in (0.4,0.6):', cnt, '->', pc(cnt / N), '; continuous 0.2/0.9 =', pc(0.2 / 0.9));
// commitment threshold sanity (04): delta=.9, cA=.1, Δ* range over p where war possible
console.log('\nΔ* at p=0.95:', ((1 - DELTA) / DELTA * (1 - 0.95 + 0.1)).toFixed(4), '; at p=0.2 (just possible):', ((1 - DELTA) / DELTA * (1 - 0.2 + 0.1)).toFixed(4));
console.log('guarantee Δ=0.1 -> 0.01 < min Δ* =', ((1 - DELTA) / DELTA * 0.15).toFixed(4));
// W07 cross-check (07 uses σ=0.1): 7.9% -> 24.0%
const p7 = (c, b, s) => 1 - Phi((c - 2 * b) / (s * Math.SQRT2));
console.log('07 check σ=.1: β=0', pc(p7(0.2, 0, 0.1)), 'β=.05', pc(p7(0.2, 0.05, 0.1)));
