// w11.js — prototype of the lesson-11 widget (four-taxon Jukes–Cantor tree, UPGMA first join) + self-check arithmetic.
// Tree ((A:t1,B:t1):t2,(C:t1,D:t1):t2): A–B distance 2·t1, across pairs 2·(t1+t2) (substitutions per site).
// One branch of length t: each site is replaced by a uniformly random base (maybe the same) with prob 1−e^(−4t/3) → P(differ) = ¾(1−e^(−4t/3)).
'use strict';
const jcP = d => 0.75 * (1 - Math.exp(-4 * d / 3));
const jcD = p => p >= 0.75 ? Infinity : -0.75 * Math.log(1 - 4 * p / 3);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function run(L, t1, t2, seed) {
  const r = rng(seed), root = new Array(L);
  for (let i = 0; i < L; i++) root[i] = Math.floor(r() * 4);
  const ev = (src, t) => { const P = 1 - Math.exp(-4 * t / 3), o = new Array(L); for (let i = 0; i < L; i++) o[i] = r() < P ? Math.floor(r() * 4) : src[i]; return o; };
  const X = ev(root, t2), Y = ev(root, t2), S = [ev(X, t1), ev(X, t1), ev(Y, t1), ev(Y, t1)];
  const p = (a, b) => { let k = 0; for (let i = 0; i < L; i++) if (S[a][i] !== S[b][i]) k++; return k / L; };
  const P = {}; let best = null, bv = Infinity;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const v = p(i, j); P[i + '' + j] = v; if (v < bv - 1e-12) { bv = v; best = i + '' + j; } }
  const ok = best === '01' || best === '23';
  return { P, best, ok };
}
// seeds for the 100-run batch: base seed b → seeds b*1000 + k*31 + 7 (k = 1..100); the single run uses seed b*1000 + 1
function batch(L, t1, t2, b) { let ok = 0; for (let k = 1; k <= 100; k++) ok += run(L, t1, t2, b * 1000 + k * 31 + 7).ok; return ok; }
console.log('expected raw difference vs true distance:');
for (const d of [0.05, 0.2, 0.5, 1, 2, 5]) console.log(`  d=${d}: p=${(jcP(d) * 100).toFixed(1)}%`);
const cases = [['刚分开不久', 500, 0.1, 0.05], ['很久以前', 500, 1, 0.05], ['多读些字母', 2000, 1, 0.05], ['太久了多读也没用', 10000, 2, 0.05],
  ['t1=0.5', 500, 0.5, 0.05], ['t1=2 L500', 500, 2, 0.05], ['t1=2 L2000', 2000, 2, 0.05], ['t2=0.01', 500, 0.1, 0.01], ['t1=1 L10000', 10000, 1, 0.05], ['t1=3 L10000', 10000, 3, 0.05]];
for (const b of [1, 2, 3]) {
  console.log(`--- seed ${b}`);
  for (const [n, L, t1, t2] of cases) {
    const x = run(L, t1, t2, b * 1000 + 1), pac = x.P['02'], dhat = jcD(pac), dtrue = 2 * (t1 + t2);
    console.log(`  ${n} L=${L} t1=${t1} t2=${t2}: A–C raw ${(pac * 100).toFixed(1)}% (expected ${(jcP(dtrue) * 100).toFixed(1)}%), JC ${isFinite(dhat) ? dhat.toFixed(2) : 'inf'} vs true ${dtrue.toFixed(2)}, first join ${x.best} ok=${x.ok}; batch ${batch(L, t1, t2, b)}/100`);
  }
}
// signal vs noise: across-minus-within expected p gap vs sd of p
for (const t1 of [0.1, 0.5, 1, 2, 3]) {
  const gap = jcP(2 * (t1 + 0.05)) - jcP(2 * t1), pp = jcP(2 * t1), sd1 = Math.sqrt(pp * (1 - pp));
  console.log(`t1=${t1}: expected gap ${(gap * 100).toFixed(3)} pp; L for gap = 2 sd ≈ ${Math.round((2 * sd1 / gap) ** 2)}`);
}
// self-check
console.log('Q1: p=60% → JC d =', jcD(0.6).toFixed(3), '; t = d/(2·0.01) =', (jcD(0.6) / 0.02).toFixed(1), 'Myr; naive 0.6/0.02 =', 0.6 / 0.02);
console.log('Q2: fast gene d=2·0.01·2000 =', 2 * 0.01 * 2000, '→ p', (jcP(40) * 100).toFixed(2), '%; slow d=2·0.0001·2000 =', 2 * 0.0001 * 2000, '→ p', (jcP(0.4) * 100).toFixed(1), '%');
console.log('human–chimp 3.5e7 / 3e9 =', (3.5e7 / 3e9 * 100).toFixed(2), '%');
