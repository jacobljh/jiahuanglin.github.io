// w08.js — prototype of the lesson-08 widget model (遗传力的三个陷阱) and the self-check arithmetic.
// Model: P = G + E + γ·G·E, G = σG·z_g, E = μE + σE·z_e, z ~ N(0,1) by Box–Muller on a seeded LCG.
// h² is computed as Var(genotypic value)/Var(P), genotypic value = E[P | G] = G·(1+γ·μE) + μE (with γ = 0 this is Var(G)/Var(P)).
// Mode "people": the same 2000 people before (μE = 0) and after (μE = Δ) an across-the-board improvement.
// Mode "fields": 1000 genotypes, each planted once in a poor field (μE = 0) and once in a rich field (μE = Δ);
//   the genetic gap between fields is exactly 0 because both fields hold the same genotypes.
'use strict';
function lcg(sd){ let s = sd >>> 0; return () => { s = (Math.imul(s,1664525)+1013904223) >>> 0; return s/4294967296; }; }
function draws(seed, n){ const r = lcg(seed), zg = [], ze = []; for(let i=0;i<n;i++){ const u1 = Math.max(r(),1e-12), u2 = r(), u3 = Math.max(r(),1e-12), u4 = r();
  zg.push(Math.sqrt(-2*Math.log(u1))*Math.cos(6.283185307179586*u2)); ze.push(Math.sqrt(-2*Math.log(u3))*Math.cos(6.283185307179586*u4)); } return {zg, ze}; }
const mean = a => a.reduce((x,y)=>x+y,0)/a.length;
const vr = a => { const m = mean(a); return a.reduce((x,y)=>x+(y-m)*(y-m),0)/a.length; };
function model(sg, se, d, gm, mode, seed=99){
  const N = 2000, z = draws(seed, N);
  let A = {G:[],P:[]}, B = {G:[],P:[]};
  if(mode === 'people'){
    for(let i=0;i<N;i++){ const g = sg*z.zg[i], e = se*z.ze[i]; A.G.push(g); A.P.push(g+e+gm*g*e); const e2 = e + d; B.G.push(g); B.P.push(g+e2+gm*g*e2); }
  } else {
    for(let i=0;i<N/2;i++){ const g = sg*z.zg[i], e0 = se*z.ze[i], e1 = d + se*z.ze[N/2+i]; A.G.push(g); A.P.push(g+e0+gm*g*e0); B.G.push(g); B.P.push(g+e1+gm*g*e1); }
  }
  const vA = vr(A.P), vB = vr(B.P);
  const muA = 0, muB = d; // environment mean in each group
  const gvA = A.G.map(g => g*(1+gm*muA)+muA), gvB = B.G.map(g => g*(1+gm*muB)+muB);
  const h2A = vA > 1e-12 ? vr(gvA)/vA : NaN, h2B = vB > 1e-12 ? vr(gvB)/vB : NaN;
  const shiftSD = vA > 1e-12 ? (mean(B.P)-mean(A.P))/Math.sqrt(vA) : NaN;
  const vG = vr(gvB), vE = se*se, vP = vB;
  return {h2A, h2B, shiftSD, gap: mean(B.P)-mean(A.P), ggap: mean(B.G)-mean(A.G), vG, vE, vP, eff: [1+gm*(d-se), 1+gm*(d+se)]};
}
const f = x => x.toFixed(2);
for(const [lab, a] of [
  ['P0 高遗传力也会长高 σG2 σE1 Δ3', [2,1,3,0,'people']],
  ['σE=2 Δ0', [2,2,0,0,'people']], ['σE=1 Δ0', [2,1,0,0,'people']], ['P1 σE=0.5 Δ0', [2,0.5,0,0,'people']],
  ['P2 两块地 σE0.3 Δ3', [2,0.3,3,0,'fields']], ['P3 G×E γ0.5 Δ0', [2,1,0,0.5,'people']], ['γ0.5 Δ3', [2,1,3,0.5,'people']]]){
  const x = model(...a);
  console.log(`${lab}: h²(before/poor)=${f(x.h2A)} h²(after/rich)=${f(x.h2B)} shift=${f(x.shiftSD)} SD gap=${f(x.gap)} ggap=${x.ggap.toFixed(3)} VarG=${f(x.vG)} VarE=${f(x.vE)} VarP=${f(x.vP)} +1G effect poor/good=${f(x.eff[0])}/${f(x.eff[1])}`);
}
for(const sd of [1,2,3,4,5]){ const x = model(2,1,3,0,'people',sd); console.log(`seed ${sd}: h²=${f(x.h2B)} shift=${f(x.shiftSD)}`); }
// theory
console.log('theory: h² = 4/(4+1) =', 4/5, '; shift 3/√5 =', (3/Math.sqrt(5)).toFixed(3), '; σE 2 → 4/8 =', 0.5, '; σE .5 → 4/4.25 =', (4/4.25).toFixed(3), '; γ=.5 → 4/(4+1+.25·4·1) =', (4/6).toFixed(3));
// self-check arithmetic
console.log('Q1: VarG 4, VarE 4 → h² =', 4/8, '; VarE → 1 → h² =', 4/5, '; VarE → 0.25 →', (4/4.25).toFixed(2));
console.log('Q2: h² 0.8, SD 5 cm, everyone +5 cm → shift', 5/5, 'SD; variance unchanged → h² stays 0.8');
