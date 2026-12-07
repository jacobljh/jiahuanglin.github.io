// w15.js — prototype for lesson 15 「漏斗图」 (node tools/med_qa/proto/w15.js)
// Same RNG order as spec_check3.js funnel(): per trial r() → n, gauss (2 r()) → est, r() → publish.
'use strict';
function lcg(s){ s = s >>> 0; return function(){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s/4294967296; }; }
function gauss(r){ var u = 0, v; while(u === 0) u = r(); v = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
var K = 40;
function run(seed, theta, q){
  var r = lcg(seed), all = [], i, n, se, est, z, pp;
  for(i = 0; i < K; i++){
    n = Math.round(10*Math.pow(40, r())); se = Math.sqrt(2/n); est = theta + se*gauss(r); z = est/se;
    pp = z > 1.96 ? 1 : (z > 0 ? q : q*q);
    all.push({n: n, se: se, est: est, z: z, pub: r() < pp});
  }
  return all;
}
function pool(a){ var w = 0, s = 0; a.forEach(function(t){ var wi = 1/(t.se*t.se); w += wi; s += wi*t.est; }); return w ? {est: s/w, se: Math.sqrt(1/w), z: (s/w)/Math.sqrt(1/w)} : null; }
function summary(seed, theta, q){
  var all = run(seed, theta, q), pub = all.filter(function(t){ return t.pub; });
  var A = pool(all), P = pool(pub), sigInd = all.filter(function(t){return t.z > 1.96;}).length, sigPub = pub.filter(function(t){return t.z>1.96;}).length;
  return {npub: pub.length, A: A, P: P, sigInd: sigInd, sigPub: sigPub};
}
function rep(theta, q, R){
  var sig = 0, sigAll = 0, npub = 0, zero = 0, mp = 0, mpn = 0, s;
  for(s = 1; s <= R; s++){ var S = summary(s, theta, q); if(S.P && S.P.z > 1.96) sig++; if(S.A.z > 1.96) sigAll++; npub += S.npub; if(!S.npub) zero++; if(S.P){ mp += S.P.est; mpn++; } }
  return {sig: (100*sig/R).toFixed(1)+'%', sigAll: (100*sigAll/R).toFixed(1)+'%', meanPub: (npub/R).toFixed(1), zeroPub: zero, meanPooledPub: (mp/mpn).toFixed(3)};
}
function fmt(S){ return 'pub ' + S.npub + '/40 (sig among pub ' + S.sigPub + ', sig among all ' + S.sigInd + ')  all ' + S.A.est.toFixed(3) + ' (z ' + S.A.z.toFixed(2) + ')  pub ' + (S.P ? S.P.est.toFixed(3) + ' (z ' + S.P.z.toFixed(2) + ')' : '—'); }
[[0,1],[0,0.5],[0,0.3],[0,0.1],[0.1,1],[0.1,0.5],[0.1,0.3]].forEach(function(c){
  console.log('θ', c[0], 'q', c[1], ' R200', JSON.stringify(rep(c[0], c[1], 200)), ' R400', JSON.stringify(rep(c[0], c[1], 400)));
});
console.log('--- seed 2 runs');
[[0,1],[0,0.5],[0,0.1],[0.1,0.5],[0.1,1]].forEach(function(c){ console.log('seed 2 θ', c[0], 'q', c[1], fmt(summary(2, c[0], c[1]))); });
for (var sd = 1; sd <= 6; sd++) console.log('seed', sd, 'θ0 q.5', fmt(summary(sd, 0, 0.5)));
// self-check numbers
// inverse-variance: two trials est 0.4 se 0.4 and est 0.0 se 0.1
(function(){ var a = [{est:0.4,se:0.4},{est:0.0,se:0.1}]; var P = pool(a); console.log('self-check pool 0.4±0.4 & 0±0.1 →', P.est.toFixed(3), 'weights', (1/0.16).toFixed(2), (1/0.01).toFixed(0), 'share small', ((1/0.16)/((1/0.16)+100)*100).toFixed(1)+'%'); })();
// se for n per arm: n=10 → se, n=400 → se
console.log('se n10', Math.sqrt(2/10).toFixed(3), 'se n400', Math.sqrt(2/400).toFixed(3), 'se ratio', (Math.sqrt(2/10)/Math.sqrt(2/400)).toFixed(1));
// ISIS-2 arithmetic
console.log('ISIS-2 both vs neither ARR', (13.2-8.0).toFixed(1), 'NNT', (1/0.052).toFixed(1), '; SK vs placebo ARR', (12.0-9.2).toFixed(1), 'NNT', (1/0.028).toFixed(1));
console.log('Turner 38/74', (38/74*100).toFixed(1)+'%', ' published pos-looking (37+11)/(37+11+3)', ((37+11)/(51)*100).toFixed(1)+'%', 'published n', 37+11+3, 'unpublished', 1+22, '23/74', (23/74*100).toFixed(0)+'%');
console.log('Lau later 25 trials 34,542; by 1973 8 trials 2,432; total trials 33');
