// w28.js — 宣发 toy (示意): reach a = 1 − e^{−M/0.5}; first week = 950 万人 × 42 元 × a; every later week × r.
'use strict';
const POT = 950e4*42/1e8, M0 = 0.5;
const reach = M => 1 - Math.exp(-M/M0), open = M => POT*reach(M), tot = (M, r) => open(M)/(1 - r);
const f = (x, d = 2) => x.toFixed(d);
for (const [M, r] of [[.5,.5],[1,.5],[.5,.65],[1,.35],[.2,.7],[1.5,.5],[2,.5]]) {
  // brute-force sum of weeks as an independent check of the closed form
  let s = 0, w = open(M); for (let i = 0; i < 400; i++) { s += w; w *= r; }
  console.log(`M=${M} r=${r} reach=${f(100*reach(M),1)}% open=${f(open(M))} total=${f(tot(M,r))} sum=${f(s)} mult=${f(1/(1-r))} tickets万=${f(tot(M,r)*1e4/42,0)} +1000万→${f((tot(M+.1,r)-tot(M,r))*1e4,0)}万 vs base ${f(100*(tot(M,r)/tot(.5,.5)-1),1)}%`);
}
