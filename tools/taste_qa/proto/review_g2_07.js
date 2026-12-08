// review_g2_07.js — independent re-derivation of W07 「平均出来的形状」 and the reliability arithmetic in lesson 07 (reviewer G2).
// From BIBLE §5 W07: r(θ) = 1 + Σ_{k=2..6}(a_k cos kθ + b_k sin kθ) → 10 coefficients; member = μ_A + 0.12·N(0,1) per coefficient;
// composite of n = coefficient-wise mean; viewer prototype = mean of the world(s) seen; D = RMS radial difference; rating = exp(−D²/(2·0.15²)).
// Exact expectations (no Monte Carlo): RMS over θ of Σ(Δa cos kθ + Δb sin kθ) is √(ΣΔ²/2), so rating = exp(−t·ΣΔ²) with t = 1/(4·0.15²).
// Per coefficient Δ = δ + σz (δ = μ_A − prototype, σ = 0.12/√n): E[exp(−tΔ²)] = (1 + 2tσ²)^(−1/2) · exp(−tδ²/(1 + 2tσ²)).
// Run: node tools/taste_qa/proto/review_g2_07.js
'use strict';
const MU_A = [0.10, 0, 0.05, 0, 0, 0.04, 0, 0, 0, 0], MU_B = [-0.06, 0.08, 0, 0.06, 0.05, 0, 0, 0, 0, 0]; // the page's world means (示意)
const SD = 0.12, WID = 0.15, t = 1 / (4 * WID * WID);
// check the RMS identity numerically for one random-ish Δ
(function () { const d = [0.03, -0.02, 0.05, 0.01, -0.04, 0.02, 0.0, 0.01, -0.01, 0.02]; let s = 0; const N = 3600;
  for (let i = 0; i < N; i++) { const th = 2 * Math.PI * i / N; let r = 0; for (let k = 2; k <= 6; k++) r += d[2 * (k - 2)] * Math.cos(k * th) + d[2 * (k - 2) + 1] * Math.sin(k * th); s += r * r; }
  console.log('RMS identity: numeric', Math.sqrt(s / N).toFixed(5), ' √(ΣΔ²/2)', Math.sqrt(d.reduce((a, v) => a + v * v, 0) / 2).toFixed(5)); })();
const proto = v => MU_A.map((a, i) => v === 'A' ? a : v === 'B' ? MU_B[i] : (a + MU_B[i]) / 2);
function expRating(n, v) { const p = proto(v), s2 = SD * SD / n; let e = 1; for (let i = 0; i < 10; i++) { const del = MU_A[i] - p[i]; e *= Math.pow(1 + 2 * t * s2, -0.5) * Math.exp(-t * del * del / (1 + 2 * t * s2)); } return e; }
function expDist(n, v) { // E[D] by quadrature-free Monte Carlo with a good RNG (D itself has no closed form here)
  let a = 0x12345678 >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const p = proto(v), s = SD / Math.sqrt(n); let tot = 0; const M = 200000;
  for (let m = 0; m < M; m++) { let q = 0; for (let i = 0; i < 10; i += 2) { const u = r() || 1e-12, w = r(), R = Math.sqrt(-2 * Math.log(u)); const z1 = R * Math.cos(2 * Math.PI * w), z2 = R * Math.sin(2 * Math.PI * w);
    const d1 = MU_A[i] + s * z1 - p[i], d2 = MU_A[i + 1] + s * z2 - p[i + 1]; q += d1 * d1 + d2 * d2; } tot += Math.sqrt(q / 2); }
  return tot / M; }
for (const v of ['A', 'B', 'both']) console.log(`viewer ${v}: exact E[rating] n=1 ${expRating(1, v).toFixed(3)}  n=4 ${expRating(4, v).toFixed(3)}  n=32 ${expRating(32, v).toFixed(3)}  n=∞ ${expRating(1e9, v).toFixed(3)} | E[dist] n=1 ${expDist(1, v).toFixed(3)} n=32 ${expDist(32, v).toFixed(3)}`);

// --- the page's sampler: lcg(seed) for seeds 1..100, Box–Muller with cos only. Reproduce it and a warmed-up variant.
function lcg(seed, warm) { let s = seed >>> 0; const f = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; for (let i = 0; i < (warm || 0); i++) f(); return f; }
function gauss(r) { let u = 0; while (u === 0) u = r(); const v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function rate(c, p) { let s = 0; for (let i = 0; i < 10; i++) s += (c[i] - p[i]) ** 2; return Math.exp(-(s / 2) / (2 * WID * WID)); }
function pageStats(n, v, NB, warm) { const p = proto(v); let sr = 0, s1 = 0, beat = 0;
  for (let s = 1; s <= NB; s++) { const R = lcg(s, warm), mem = [], comp = new Array(10).fill(0);
    for (let j = 0; j < n; j++) { const c = []; for (let i = 0; i < 10; i++) { const x = MU_A[i] + SD * gauss(R); c.push(x); comp[i] += x / n; } mem.push(c); }
    const r = rate(comp, p); sr += r; s1 += rate(mem[0], p); beat += n > 1 ? mem.filter(m => rate(m, p) < r).length / n : 0; }
  return { r: sr / NB, s1: s1 / NB, beat: beat / NB }; }
for (const warm of [0, 1, 3]) for (const [n, v] of [[1, 'A'], [32, 'A'], [1, 'B'], [32, 'B'], [32, 'both']]) {
  const o = pageStats(n, v, 100, warm); console.log(`page sampler warm=${warm} n=${n} ${v}: composite ${o.r.toFixed(3)} single ${o.s1.toFixed(3)} beat ${(100 * o.beat).toFixed(0)}%`); }
const big = pageStats(1, 'A', 20000, 1); console.log('warm=1 single A, 20000 batches:', big.s1.toFixed(3));

// --- reliability of a k-rater mean (Spearman–Brown), derived on the page
const SB = (k, r) => k * r / (1 + (k - 1) * r);
console.log('R(k=20, r̄=0.3) =', SB(20, 0.3).toFixed(4), '; k for R=0.9 at r̄=0.2:', (0.9 * 0.8 / (0.2 * 0.1)).toFixed(2), ' check SB(36,0.2) =', SB(36, 0.2).toFixed(4));
// variance-share derivation: shared var r̄, own var 1−r̄; mean of k: shared r̄, own (1−r̄)/k; reliability = r̄/(r̄+(1−r̄)/k)
console.log('r̄/(r̄+(1−r̄)/k) at k=20, r̄=0.3:', (0.3 / (0.3 + 0.7 / 20)).toFixed(4));

// --- candidate fix: discard the first LCG output after seeding, and average more batches
for (const NB of [100, 200, 400]) for (const warm of [1, 2]) { const out = [[1, 'A'], [32, 'A'], [1, 'B'], [32, 'B'], [32, 'both'], [4, 'A']].map(([n, v]) => { const o = pageStats(n, v, NB, warm); return `${v}${n}: ${o.r.toFixed(3)}/s${o.s1.toFixed(3)}/b${(100 * o.beat).toFixed(0)}%`; });
  console.log(`NB=${NB} warm=${warm}: ` + out.join('  ')); }

// --- candidate fix 2: scramble the seed (integer hash) before the LCG, then discard one output
function lcgH(seed) { let x = (seed + 0x9e3779b9) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0; x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0; let s = (x ^ (x >>> 16)) >>> 0;
  const f = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; f(); return f; }
function pageStatsH(n, v, NB) { const p = proto(v); let sr = 0, s1 = 0, beat = 0, sd = 0;
  for (let s = 1; s <= NB; s++) { const R = lcgH(s), mem = [], comp = new Array(10).fill(0);
    for (let j = 0; j < n; j++) { const c = []; for (let i = 0; i < 10; i++) { const x = MU_A[i] + SD * gauss(R); c.push(x); comp[i] += x / n; } mem.push(c); }
    const r = rate(comp, p); sr += r; s1 += rate(mem[0], p); beat += n > 1 ? mem.filter(m => rate(m, p) < r).length / n : 0;
    let q = 0; for (let i = 0; i < 10; i++) q += (comp[i] - p[i]) ** 2; sd += Math.sqrt(q / 2); }
  return { r: sr / NB, s1: s1 / NB, beat: beat / NB, d: sd / NB }; }
for (const NB of [100, 200, 400]) { const out = [[1, 'A'], [4, 'A'], [32, 'A'], [1, 'B'], [32, 'B'], [1, 'both'], [32, 'both']].map(([n, v]) => { const o = pageStatsH(n, v, NB); return `${v}${n}: ${o.r.toFixed(3)}/d${o.d.toFixed(3)}/b${(100 * o.beat).toFixed(0)}%`; });
  console.log(`hashed NB=${NB}: ` + out.join('  ')); }
