// Lesson 21 prototype — Solow per-effective-worker dynamics, two economies (rich R at steady state, catch-up C).
// k_{t+1} = k_t + s k_t^a - (d+n+g) k_t ;  k* = (s/(d+n+g))^(1/(1-a)) ;  y_t = A_t k_t^a, A_t = A_0 (1+g)^t.
// Convergence speed near k*: lambda = (1-a)(d+n+g)  (continuous approx; discrete: 1-(1-lambda)).
// Run:  node tools/econ_qa/proto/w21.js
var AL = 0.6, DEL = 0.05, T = 100;

function sim(p, T){               // p: {g,n,sR,sC,aGap}  (aGap = A_C/A_R level, 0..1)
  var x = p.g + p.n + DEL;
  var kR = Math.pow(p.sR / x, 1/(1-AL));            // rich: steady state
  var kC0 = 0.10 * kR;                               // catch-up starts at 10% of the rich country's k
  var kCs = Math.pow(p.sC / x, 1/(1-AL));
  var A0 = 100 / Math.pow(kR, AL);                   // index: rich economy at t=0 equals 100
  var yR = [], yC = [], k = kC0, kseq = [k];
  for (var t = 0; t <= T; t++){
    var A = A0 * Math.pow(1 + p.g, t);
    yR.push(A * Math.pow(kR, AL));
    yC.push(p.aGap * A * Math.pow(k, AL));
    k = k + p.sC * Math.pow(k, AL) - x * k; kseq.push(k);
  }
  return {kR:kR, kCs:kCs, kC0:kC0, yR:yR, yC:yC, k:kseq, lam:(1-AL)*x};
}
function grw(y, a, b){ return Math.pow(y[b]/y[a], 1/(b-a)) - 1; }
function kpi(p){
  var r = sim(p, T), ratio = r.yC.map(function(v,i){ return v / r.yR[i]; });
  var yr50 = -1; for (var i = 0; i <= T; i++) if (ratio[i] >= 0.5){ yr50 = i; break; }
  return { kR:r.kR, kCs:r.kCs, g110:grw(r.yC,0,10), g91:grw(r.yC,90,100), yr50:yr50, ratio100:ratio[T], Rmult:r.yR[T]/r.yR[0],
           ratioStar: p.aGap * Math.pow(r.kCs/r.kR, AL), lam:r.lam, y0ratio: ratio[0] };
}
function show(label, p){
  var k = kpi(p);
  console.log(label, JSON.stringify(p));
  console.log('   k*R=%s k*C=%s  C g(1-10)=%s%% g(91-100)=%s%%  yr50=%s  ratio0=%s ratio100=%s  ratio*=%s  Rx100=%s  lambda=%s%%',
    k.kR.toFixed(2), k.kCs.toFixed(2), (100*k.g110).toFixed(2), (100*k.g91).toFixed(2), k.yr50, (100*k.y0ratio).toFixed(1), (100*k.ratio100).toFixed(1), (100*k.ratioStar).toFixed(1), k.Rmult.toFixed(2), (100*k.lam).toFixed(2));
  return k;
}

var base = {g:0.02, n:0.01, sR:0.25, sC:0.20, aGap:1};
console.log('--- 1. steady-state formula & convergence of both economies');
(function(){
  var p = base, x = p.g + p.n + DEL;
  // iterate rich economy from a different start; check fixed point equals the closed form
  var k = 3, kstar = Math.pow(p.sR/x, 1/(1-AL));
  for (var i = 0; i < 5000; i++) k = k + p.sR*Math.pow(k,AL) - x*k;
  console.log('k* closed form', kstar.toFixed(6), ' iterated', k.toFixed(6), ' |diff|', Math.abs(k-kstar).toExponential(2));
  // steady state: s k^a = x k
  console.log('check s k*^a - x k* =', (p.sR*Math.pow(kstar,AL) - x*kstar).toExponential(2));
})();

console.log('--- 2. convergence speed: measured vs (1-a)(d+n+g)');
[[AL, base], [1/3, base]].forEach(function(c){
  var a = c[0], p = c[1], x = p.g + p.n + DEL, kstar = Math.pow(p.sR/x, 1/(1-a)), k = 0.2*kstar;
  var gap0 = Math.log(kstar/k), prev = gap0, rates = [];
  for (var t = 0; t < 80; t++){ k = k + p.sR*Math.pow(k,a) - x*k; var gap = Math.log(kstar/k); rates.push(prev - gap); prev = gap; }
  // asymptotic gap decay per year (log of ratio of successive log-gaps)
  var late = rates.slice(60, 70).reduce(function(s,v){return s+v;},0)/10 / (Math.log(kstar/k)+0);   // d(gap)/gap per year at the tail (approx)
  var lam = (1-a)*x;
  // direct: gap_{t+1}/gap_t at tail
  var k2 = 0.2*kstar, g2 = []; for (var t2 = 0; t2 < 200; t2++){ g2.push(Math.log(kstar/k2)); k2 = k2 + p.sR*Math.pow(k2,a) - x*k2; }
  var ratio = g2[150]/g2[149];
  console.log('alpha=%s  lambda(theory)=%s%%  tail contraction 1-gap_t+1/gap_t = %s%%  half-life(theory ln2/lambda)=%s yr  measured half-gap yr=%s',
    a.toFixed(3), (100*lam).toFixed(2), (100*(1-ratio)).toFixed(2), (Math.log(2)/lam).toFixed(1),
    (function(){ var k3 = 0.2*kstar, g0 = Math.log(kstar/k3), t3 = 0; while (Math.log(kstar/k3) > g0/2 && t3 < 999){ k3 = k3 + p.sR*Math.pow(k3,a) - x*k3; t3++; } return t3; })());
});
console.log('range of lambda over sliders n 0-2%, g 0-4%: ', [0,0.02].map(function(n){ return [0,0.04].map(function(g){ return (100*(1-AL)*(DEL+n+g)).toFixed(2); }).join('..'); }).join(' | '));
console.log('Barro 2%/yr => half-gap', (Math.log(2)/0.02).toFixed(1), 'yr; 90%', (Math.log(10)/0.02).toFixed(1), 'yr (FACTS G: 35 / 115)');

console.log('--- 3. scenarios');
show('default', base);
show('s_C 20->25 (raise saving)', {g:0.02,n:0.01,sR:0.25,sC:0.25,aGap:1});
show('g 2->3%', {g:0.03,n:0.01,sR:0.25,sC:0.20,aGap:1});
show('g=1%', {g:0.01,n:0.01,sR:0.25,sC:0.20,aGap:1});
show('g=3% (vs 1%)', {g:0.03,n:0.01,sR:0.25,sC:0.20,aGap:1});
show('A gap 50%', {g:0.02,n:0.01,sR:0.25,sC:0.20,aGap:0.5});
show('s_C=5% (start above own steady state?)', {g:0.02,n:0.01,sR:0.25,sC:0.05,aGap:1});
show('s_R=50% sC=5% n=0 g=0', {g:0,n:0,sR:0.5,sC:0.05,aGap:1});
show('g=4 n=2 sC=50 sR=5', {g:0.04,n:0.02,sR:0.05,sC:0.5,aGap:0.1});

console.log('--- 4. the proof: saving moves the LEVEL, not the long-run growth rate; g moves the growth rate (T=400, tail growth)');
function tail(p){ var r = sim(p, 400); return { lvl: r.yC[400]/r.yR[400], g: grw(r.yC, 390, 400), gR: grw(r.yR, 390, 400) }; }
[['sC=20%', base], ['sC=25%', {g:0.02,n:0.01,sR:0.25,sC:0.25,aGap:1}], ['sC=40%', {g:0.02,n:0.01,sR:0.25,sC:0.40,aGap:1}],
 ['g=1%', {g:0.01,n:0.01,sR:0.25,sC:0.20,aGap:1}], ['g=3%', {g:0.03,n:0.01,sR:0.25,sC:0.20,aGap:1}]].forEach(function(c){
  var t = tail(c[1]); console.log(c[0].padEnd(8), 'year-400 C/R level=', (100*t.lvl).toFixed(1)+'%', ' C growth(391-400)=', (100*t.g).toFixed(3)+'%', ' R growth=', (100*t.gR).toFixed(3)+'%'); });

console.log('--- 5. level gain from saving is s^(a/(1-a)): ratio of steady-state incomes (s_C 25 vs 20)');
console.log('  closed form (25/20)^(0.6/0.4) =', Math.pow(25/20, AL/(1-AL)).toFixed(4), ' from sim:',
  (function(){ var a=sim({g:0.02,n:0.01,sR:0.25,sC:0.25,aGap:1},600), b=sim(base,600); return (a.yC[600]/b.yC[600]).toFixed(4); })());

console.log('--- 6. grid sanity: no NaN / non-positive / negative k anywhere on the slider box');
var bad = 0, cnt = 0;
[0,0.01,0.02].forEach(function(n){ [0,0.02,0.04].forEach(function(g){ [0.05,0.25,0.5].forEach(function(sR){ [0.05,0.2,0.5].forEach(function(sC){ [0.1,0.5,1].forEach(function(a){
  var r = sim({g:g,n:n,sR:sR,sC:sC,aGap:a}, T); cnt++;
  r.yC.concat(r.yR).forEach(function(v){ if (!(isFinite(v) && v > 0)) bad++; });
  var k = kpi({g:g,n:n,sR:sR,sC:sC,aGap:a}); [k.g110,k.g91,k.ratio100,k.Rmult].forEach(function(v){ if (!isFinite(v)) bad++; });
}); }); }); }); });
console.log('combos', cnt, 'bad', bad);

console.log('--- 7. 70 rule and compounding (for the prose)');
[1,2,3].forEach(function(gp){ console.log('g=%s%%: 70/g=%s  exact ln2/ln(1+g)=%s  100y multiple=%s', gp, (70/gp).toFixed(1), (Math.log(2)/Math.log(1+gp/100)).toFixed(2), Math.pow(1+gp/100,100).toFixed(2)); });
console.log('4% one-off level gain = how many years at 2%/yr:', (Math.log(1.04)/Math.log(1.02)).toFixed(2), ' 2%:', (Math.log(1.02)/Math.log(1.02)).toFixed(2), ' 8%:', (Math.log(1.08)/Math.log(1.02)).toFixed(2));
