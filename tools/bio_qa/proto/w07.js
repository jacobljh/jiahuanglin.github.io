// w07.js — prototype of the lesson-07 widget model (融合 vs 颗粒) and the self-check arithmetic.
// One locus, alleles A / a, q = freq(a). Trait value: additive A-count (AA 2, Aa 1, aa 0) or complete dominance (A_ 2, aa 0).
// Start "cross" (Mendel's design): gen 0 = pure lines, half AA, half aa; gen 1 = F1 (every cross AA×aa → all Aa);
//   gen 2 = F2 (Aa×Aa → 1:2:1); afterwards random mating keeps 1/4, 1/2, 1/4 (q = 0.5).
// Start "hw": the population is already in Hardy–Weinberg at q: p², 2pq, q² every generation.
// Blending: a child's value = mean of two random parents' values. Random mating → Var halves each generation.
//   Under "cross" the blending F1 is all exactly 1 (Var 0) and stays there.
'use strict';
function geno(start, q, t){ if(start === 'cross'){ if(t === 0) return [0.5, 0, 0.5]; if(t === 1) return [0, 1, 0]; return [0.25, 0.5, 0.25]; } const p = 1-q; return [p*p, 2*p*q, q*q]; }
function varOf(g, dom){ const v = dom ? [2,2,0] : [2,1,0]; const m = g[0]*v[0]+g[1]*v[1]+g[2]*v[2]; return g[0]*(v[0]-m)**2 + g[1]*(v[1]-m)**2 + g[2]*(v[2]-m)**2; }
function state(start, q, t, dom){
  const g = geno(start, q, t), g0 = geno(start, q, 0), v0 = varOf(g0, dom);
  const vPart = varOf(g, dom), vBlend = start === 'cross' ? (t === 0 ? v0 : 0) : v0/Math.pow(2, t);
  return {AA: g[0], Aa: g[1], aa: g[2], partPct: v0 > 0 ? vPart/v0*100 : NaN, blendPct: v0 > 0 ? vBlend/v0*100 : NaN, ratio: g[2] > 0 ? g[1]/g[2] : Infinity};
}
const f = x => isFinite(x) ? (+x.toFixed(4)).toString() : '∞';
for(const [lab, st, q, t, dom] of [
  ['P0 纯种杂交 dominance t=0', 'cross', 0.5, 0, true], ['… t=1 (F1)', 'cross', 0.5, 1, true], ['… t=2 (F2)', 'cross', 0.5, 2, true], ['… additive t=2', 'cross', 0.5, 2, false], ['… t=10', 'cross', 0.5, 10, true],
  ['P1 稀有隐性 q=0.01 t=5 dom', 'hw', 0.01, 5, true], ['q=0.1', 'hw', 0.1, 5, true], ['q=0.02', 'hw', 0.02, 5, true],
  ['P2 融合 10 代 hw q=.5 additive t=10', 'hw', 0.5, 10, false], ['hw additive t=5', 'hw', 0.5, 5, false], ['hw additive t=7', 'hw', 0.5, 7, false], ['hw additive t=20', 'hw', 0.5, 20, false]]){
  const x = state(st, q, t, dom);
  console.log(`${lab}: AA ${f(x.AA*100)}% Aa ${f(x.Aa*100)}% aa ${f(x.aa*100)}%  blend ${f(x.blendPct)}%  particulate ${f(x.partPct)}%  carriers/affected ${f(x.ratio)}`);
}
// Mendel's F2 (FACTS [~], teaching figures)
console.log('5474/1850 =', (5474/1850).toFixed(2), '; 6022/2001 =', (6022/2001).toFixed(2), '; 5474+1850 =', 5474+1850);
// Jenkin: a +d variant mated to average partners each generation → d/2^t
console.log('blending a single variant: after 1,2,3,10 gens:', [1,2,3,10].map(t => (1/Math.pow(2,t)).toPrecision(3)).join(', '));
// selection against a recessive: remove every aa → q' = q/(1+q), 1/q' = 1/q + 1
function halve(q0){ let q = q0, g = 0; while(q > q0/2*(1+1e-9)){ q = q/(1+q); g++; } return g; }
console.log('remove all aa each gen: q 0.01 → 0.005 takes', halve(0.01), 'gens (1/q: 100 → 200, +1 per gen)');
console.log('q 0.02 → 0.01 takes', halve(0.02), 'gens (1/q: 50 → 100)');
// self-check numbers
{ const qq = 1/50, p = 1-qq; console.log('Q1: q²=1/2500 → q=', qq, '; carriers 2pq =', (2*p*qq*100).toFixed(2)+'%', '≈ 1 in', (1/(2*p*qq)).toFixed(1), '; carriers/affected =', (2*p*qq/(qq*qq)).toFixed(0)); }
console.log('Q2: blending variance below 1%: t =', Math.ceil(Math.log(100)/Math.log(2)), '→', (100/Math.pow(2,7)).toFixed(2)+'%');
console.log('loci demo: number of distinct additive values with n loci = 2n+1:', [1,2,4,20].map(n => n+'→'+(2*n+1)).join(', '));
function binomRow(m){ const r=[1]; for(let i=1;i<=m;i++) r.push(r[i-1]*(m-i+1)/i); const tot=Math.pow(2,m); return r.map(x => x/tot); }
for(const n of [1,2,4,20]){ const row = binomRow(2*n); const mid = row[n]; const within1 = row.slice(Math.max(0,n-Math.round(n/2)), n+Math.round(n/2)+1).reduce((a,b)=>a+b,0); console.log(`n=${n} loci (2n=${2*n} allele copies, each A w.p. 1/2): extreme class (all A) share = 1/${Math.pow(2,2*n).toExponential(2)}; middle class share = ${(mid*100).toFixed(1)}%`); }
