// w10.js — prototype of the lesson-10 widget model (运气 vs 优势) and the self-check arithmetic.
// Haploid Wright–Fisher: N copies; each generation p' = k(1+s)/(k(1+s)+N−k), next k ~ Binomial(N, p').
// Binomial draw: exact inversion on the smaller tail when N·min(p,1−p) < 30, else normal approximation (rounded, clamped).
// Theory (diffusion, stated as a result): u = (1 − e^(−2N s p0)) / (1 − e^(−2N s)); s = 0 → p0.
'use strict';
function lcg(sd){ let s = sd >>> 0; return () => { s = (Math.imul(s,1664525)+1013904223) >>> 0; return s/4294967296; }; }
function gauss(r){ const u1 = Math.max(r(),1e-12), u2 = r(); return Math.sqrt(-2*Math.log(u1))*Math.cos(6.283185307179586*u2); }
function binom(n, p, r){
  if(p <= 0) return 0; if(p >= 1) return n;
  const flip = p > 0.5, q = flip ? 1-p : p;
  let k;
  if(n*q < 30){ const ratio = q/(1-q); let f = Math.pow(1-q, n), c = f, u = r(); k = 0; while(u > c && k < n){ f *= (n-k)/(k+1)*ratio; k++; c += f; } }
  else { k = Math.round(n*q + Math.sqrt(n*q*(1-q))*gauss(r)); if(k < 0) k = 0; if(k > n) k = n; }
  return flip ? n-k : k;
}
const kimura = (N, s, p0) => s === 0 ? p0 : Math.expm1(-2*N*s*p0)/Math.expm1(-2*N*s);
function wf(N, s, k0, lines, maxG, seed){
  const r = lcg(seed); let fix = 0, lost = 0, tfix = 0, tlost = 0;
  for(let l=0;l<lines;l++){ let k = k0, g = 0; while(k > 0 && k < N && g < maxG){ const w = k*(1+s); k = binom(N, w/(w+N-k), r); g++; }
    if(k === N){ fix++; tfix += g; } else if(k === 0){ lost++; tlost += g; } }
  return {fix: fix/lines, lost: lost/lines, open: (lines-fix-lost)/lines, tfix: fix ? tfix/fix : NaN, nfix: fix, nlost: lost};
}
const pc = x => (x*100).toFixed(1)+'%';
const K0 = (N, f) => f === 'one' ? 1 : Math.max(1, Math.round(N*f));
for(const [lab, N, s, f, lines, maxG] of [
  ['P0 大群体新好突变 N1000 s1% k1', 1000, 0.01, 'one', 200, 20000],
  ['P1 小群体坏突变 N20 s−2% 25%', 20, -0.02, 0.25, 200, 20000],
  ['P2 纯运气 N100 s0 50%', 100, 0, 0.5, 200, 20000],
  ['P3 Buri 式 N32 s0 50% 19 代', 32, 0, 0.5, 200, 19],
  ['N20 s−5% 25%', 20, -0.05, 0.25, 200, 20000],
  ['N1000 s−2% 25%', 1000, -0.02, 0.25, 200, 20000],
  ['N20 s+1% k1', 20, 0.01, 'one', 200, 20000],
  ['N1000 s0 k1', 1000, 0, 'one', 200, 20000],
  ['N2000 s0 50% 400 lines', 2000, 0, 0.5, 400, 20000],
  ['N100 s1% k1', 100, 0.01, 'one', 200, 20000]]){
  for(const seed of [1]){ const k0 = K0(N, f); const x = wf(N, s, k0, lines, maxG, seed);
    console.log(`${lab} (k0=${k0}) seed ${seed}: fixed ${pc(x.fix)} (Kimura ${pc(kimura(N, s, k0/N))}) lost ${pc(x.lost)} open ${pc(x.open)} tfix ${isNaN(x.tfix)?'—':x.tfix.toFixed(0)}  [${x.nfix}/${x.nlost}]`); }
}
// spread over seeds for the key preset
for(const seed of [1,2,3,4,5,6]){ const x = wf(1000, 0.01, 1, 200, 20000, seed); console.log(`P0 seed ${seed}: fixed ${pc(x.fix)} lost ${pc(x.lost)} tfix ${isNaN(x.tfix)?'—':x.tfix.toFixed(0)}`); }
for(const seed of [1,2,3,4,5,6]){ const x = wf(20, -0.02, 5, 200, 20000, seed); console.log(`P1 seed ${seed}: fixed ${pc(x.fix)}`); }
for(const seed of [1,2,3]){ const x = wf(32, 0, 16, 200, 19, seed); console.log(`P3 seed ${seed}: fixed ${x.nfix} lost ${x.nlost} of 200 after 19 gens`); }
// self-check arithmetic
console.log('Q1: N=1000, s=0.1%, new mutant: u =', pc(kimura(1000, 0.001, 1/1000)), ' neutral 1/N =', pc(1/1000), ' ratio', (kimura(1000,0.001,1/1000)/(1/1000)).toFixed(2), '; s=1% →', pc(kimura(1000,0.01,1/1000)), '; 2s =', pc(0.02));
console.log('Q1b: N=20, s=0.1% →', pc(kimura(20,0.001,1/20)), ' vs neutral', pc(1/20));
console.log('heterozygosity H_t/H_0 = (1−1/N)^t: N=32, t=19 →', Math.pow(1-1/32,19).toFixed(3), '; N=2000 →', Math.pow(1-1/2000,19).toFixed(4), '; N=20,t=19 →', Math.pow(1-1/20,19).toFixed(3));
console.log('clock: N μ new neutral mutations × 1/N = μ; e.g. N=1000 vs 1e6 same rate');
console.log('time to halve H: N=32 →', (Math.log(0.5)/Math.log(1-1/32)).toFixed(1), 'gens');
// self-check Q1 (slider steps are 0.5%):
console.log('Q1: N=1000 s=0.5% new mutant →', pc(kimura(1000,0.005,1/1000)), 'vs neutral', pc(1/1000), '; N=20 s=0.5% →', pc(kimura(20,0.005,1/20)), 'vs neutral', pc(1/20), '; Ns =', 1000*0.005, 'and', 20*0.005);
// one-generation sampling sd of frequency: sqrt(p(1−p)/N)
for(const N of [10, 1000]) console.log(`sd of p after one draw, N=${N}, p=0.5: ${(Math.sqrt(0.25/N)*100).toFixed(1)} percentage points`);
console.log('Q3 diploid 16 individuals = 32 copies, 19 gens: H left', Math.pow(1-1/32,19).toFixed(2), '; 1000 individuals = 2000 copies:', Math.pow(1-1/2000,19).toFixed(3));
