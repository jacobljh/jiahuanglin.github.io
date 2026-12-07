#!/usr/bin/env node
// w14.js — prototype of the 14_insanity_responsibility widget 「责任能力的线画在哪里」 (same model as spec_check W14) + self-check numbers.
// Impairment θ ~ N(0,1) among evaluated defendants; each expert reads θ + N(0,σ) independently; categories by lines:
// θ ≥ t1 → 不负刑事责任 (2); t2 ≤ θ < t1 → 可以从轻或者减轻 (1, only when the second line is on); else → 应当负刑事责任 (0).
// Midpoint grid over θ ∈ [−4, 4], 800 cells.
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function phi(x){ return 0.3989423*Math.exp(-x*x/2); }
function w14(t1, t2, sig){ var two = t2 !== null, u2 = two ? Math.min(t2, t1) : t1, n=800, dx=8/n, i, ex=0, dim=0, ag=0, mis=0, oneSays=0;
  for(i=0;i<n;i++){ var th=-4+(i+0.5)*dx, w=phi(th)*dx, p2=1-Phi((t1-th)/sig), p1=two? Phi((t1-th)/sig)-Phi((u2-th)/sig) : 0, p0=1-p2-p1;
    var cat = th>=t1?2:(two && th>=u2?1:0), pc=[p0,p1,p2][cat];
    ag += w*(p0*p0*p0+p1*p1*p1+p2*p2*p2); mis += w*(1-pc); ex += w*(th>=t1?1:0); dim += w*(cat===1?1:0); oneSays += w*p2; }
  return {ex:ex, dim:dim, agree:ag, mis:mis, saysEx:oneSays}; }
function show(k,r){ console.log(k.padEnd(30),'真不负责',(100*r.ex).toFixed(1)+'%','真从轻',(100*r.dim).toFixed(1)+'%','三人一致',(100*r.agree).toFixed(1)+'%','单人归错',(100*r.mis).toFixed(1)+'%','单人判不负责',(100*r.saysEx).toFixed(1)+'%'); return r; }
show('p0 one line t1 1.5 σ.5', w14(1.5,null,.5));
show('p1 two lines t2 .75 σ.5', w14(1.5,.75,.5));
show('p2 two lines σ.25', w14(1.5,.75,.25));
show('p3 one line t1 1.0', w14(1.0,null,.5));
console.log('-- self-check');
show('Q1 one line σ.25', w14(1.5,null,.25));
show('Q2 two lines t1 1.0 t2 .75', w14(1.0,.75,.5));
show('Q2b two lines t1 2.0 t2 .75', w14(2.0,.75,.5));
show('σ1 one line', w14(1.5,null,1)); show('σ1 two', w14(1.5,.75,1));
module.exports = w14;
