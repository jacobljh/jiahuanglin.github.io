// review_g2_05.js — independent re-derivation of W05 「怎么排练习」 (reviewer G2). Written from BIBLE §5 W05, not from w05.js.
// Model: K = 6 features, feature 0 = style ±D/2 + N(0,1), features 1..5 = N(0,1). Learner weights w (start 0).
// Each new item is compared with a blurred memory of the previous item (prev + N(0, σm²) per feature), target y_t − y_{t−1},
// delta rule w += η (target − w·d) d, η = 0.015. side-by-side: one of each together, d = a − b, target 2, no blur.
// random feedback: interleaved items, target ∈ {0, +2, −2} unrelated to truth. Test: fresh pair, P = Φ(w0 D / (√2 |w|)).
// Run: node tools/taste_qa/proto/review_g2_05.js
'use strict';
// --- an RNG unrelated to the page's LCG: mulberry32 with a splitmix32-hashed seed; Box–Muller using both outputs
function hash(x) { x = (x + 0x9e3779b9) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0; x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0; return (x ^ (x >>> 16)) >>> 0; }
function mulberry(seed) { let a = hash(seed); return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function normals(r) { let spare = null; return () => { if (spare !== null) { const s = spare; spare = null; return s; } let u = 0; while (u === 0) u = r(); const v = r(); const R = Math.sqrt(-2 * Math.log(u)); spare = R * Math.sin(2 * Math.PI * v); return R * Math.cos(2 * Math.PI * v); }; }
// Φ via a high-accuracy erfc continued expansion (independent of the page's A&S 7.1.26)
function Phi(z) { // Hart / W. J. Cody-style via complementary error function series
  const x = Math.abs(z) / Math.SQRT2; let erfc;
  const t = 1 / (1 + 0.5 * x);
  erfc = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  const p = 1 - 0.5 * erfc; return z >= 0 ? p : 1 - p; }
const K = 6, D = 1, ETA = 0.015;
function learner(sched, T, sm, seed, B) {
  B = B || 6; const r = mulberry(seed), N = normals(r); const w = new Float64Array(K);
  const item = y => { const x = new Float64Array(K); x[0] = y * D / 2 + N(); for (let k = 1; k < K; k++) x[k] = N(); return x; };
  const upd = (d, tg) => { let s = 0; for (let k = 0; k < K; k++) s += w[k] * d[k]; const e = tg - s; for (let k = 0; k < K; k++) w[k] += ETA * e * d[k]; };
  if (sched === 'side') { for (let p = 0; p < T / 2; p++) { const a = item(1), b = item(-1), d = new Float64Array(K); for (let k = 0; k < K; k++) d[k] = a[k] - b[k]; upd(d, 2); } }
  else {
    let prev = null, py = 0;
    for (let t = 0; t < T; t++) {
      const y = sched === 'blocked' ? ((Math.floor(t / B) % 2) ? -1 : 1) : ((t % 2) ? -1 : 1); const x = item(y);
      if (prev) { const d = new Float64Array(K); for (let k = 0; k < K; k++) d[k] = x[k] - (prev[k] + sm * N());
        let tg = y - py; if (sched === 'random') { const u = r(); tg = u < 0.5 ? 0 : (u < 0.75 ? 2 : -2); } upd(d, tg); }
      prev = x; py = y;
    }
  }
  let n2 = 0; for (let k = 0; k < K; k++) n2 += w[k] * w[k];
  return { acc: n2 > 0 ? Phi(w[0] * D / (Math.SQRT2 * Math.sqrt(n2))) : 0.5, att: n2 > 0 ? w[0] * w[0] / n2 : 1 / K };
}
function avg(sched, T, sm, N, B) { let a = 0, a2 = 0, at = 0; for (let i = 0; i < N; i++) { const o = learner(sched, T, sm, 7000 + i, B); a += o.acc; a2 += o.acc * o.acc; at += o.att; }
  const m = a / N; return { acc: m, se: Math.sqrt((a2 / N - m * m) / N), att: at / N }; }
const pct = x => (100 * x).toFixed(1) + '%';
const S = ['blocked', 'interleaved', 'side', 'random'], NM = { blocked: '分块', interleaved: '交错', side: '并排', random: '乱给' };
const NBIG = 6000;
console.log('ceiling Φ(1/√2) =', pct(Phi(1 / Math.SQRT2)), '(2AFC at d′ = 1: Φ(d′/√2))');
for (const [T, sm] of [[24, 1], [48, 1], [48, 2], [96, 1], [24, 0], [48, 0]]) {
  console.log(`T=${T} σm=${sm}: ` + S.map(s => { const o = avg(s, T, sm, NBIG); return `${NM[s]} ${pct(o.acc)}±${(100 * o.se).toFixed(1)} att ${pct(o.att)}`; }).join(' | '));
}
// contrasts with correct feedback between the two painters (my own count)
function cons(s, T) { if (s === 'side') return T / 2; if (s === 'random') return 0; let c = 0; for (let t = 1; t < T; t++) { const y = s === 'blocked' ? ((Math.floor(t / 6) % 2) ? -1 : 1) : ((t % 2) ? -1 : 1), py = s === 'blocked' ? ((Math.floor((t - 1) / 6) % 2) ? -1 : 1) : (((t - 1) % 2) ? -1 : 1); if (y !== py) c++; } return c; }
console.log('contrasts T=24:', S.map(s => NM[s] + ' ' + cons(s, 24)).join(' '));
console.log('blocked block length T=48:', [2, 6, 12].map(B => 'B=' + B + ' ' + pct(avg('blocked', 48, 1, NBIG, B).acc)).join(' '));

// --- the page's own RNG pattern: first uniform of lcg(i) for i = 1..300
let lo = 1, hi = 0; for (let i = 1; i <= 300; i++) { const u = ((1664525 * i + 1013904223) >>> 0) / 4294967296; lo = Math.min(lo, u); hi = Math.max(hi, u); }
console.log(`page LCG: first uniform of seeds 1..300 lies in [${lo.toFixed(3)}, ${hi.toFixed(3)}] → first Box–Muller radius in [${Math.sqrt(-2 * Math.log(hi)).toFixed(2)}, ${Math.sqrt(-2 * Math.log(lo)).toFixed(2)}] for every learner (should be Rayleigh)`);
