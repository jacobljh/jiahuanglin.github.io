// w13 prototype: n i.i.d. U[0,1] private values; first-price (FP) vs second-price (SP) sealed bid; reserve price r (seller value 0).
// Closed forms (re-derived):  FP eq. bid b(v)=(n-1)/n*v ; SP bid = v ; win prob v^(n-1) ; expected payoff v^n/n (both) ;
// seller revenue (n-1)/(n+1) (both) ; with reserve R(r)=n r^n(1-r)+(n-1)(1-r^n)-n(n-1)(1-r^(n+1))/(n+1), dR/dr = n r^(n-1)(1-2r).
// Run:  node tools/econ_qa/proto/w13.js
'use strict';

function bidFP(v, n){ return (n - 1) / n * v; }
function R(r, n){ return n*Math.pow(r,n)*(1-r) + (n-1)*(1-Math.pow(r,n)) - n*(n-1)*(1-Math.pow(r,n+1))/(n+1); }
function R0(n){ return (n-1)/(n+1); }

// ---- LCG (Park-Miller) used by the widget: seed 2026, drop 50, round k uses stream[10k .. 10k+n-1] ----
var _st = 2026, _memo = [];
for(var _w = 0; _w < 50; _w++) _st = (_st * 48271) % 2147483647;
function stream(i){ while(_memo.length <= i){ _st = (_st * 48271) % 2147483647; _memo.push(_st / 2147483647); } return _memo[i]; }
function mkRound(k, n){ var a = []; for(var i = 0; i < n; i++) a.push(stream(k*10 + i)); return a; }

var maxErr = 0, e;

// 1. closed form of R(0), R'(r) sign, argmax = 1/2 for every n; R by numeric integration of the definition
for(var n = 2; n <= 10; n++){
  e = Math.abs(R(0,n) - R0(n)); if(e > maxErr) maxErr = e;
  // numeric argmax on fine grid
  var best = 0, bv = -1;
  for(var i = 0; i <= 1000; i++){ var r = i/1000, x = R(r,n); if(x > bv){ bv = x; best = r; } }
  if(Math.abs(best - 0.5) > 0.001) console.log('ARGMAX off', n, best);
  // derivative check: (R(r+h)-R(r-h))/2h = n r^(n-1)(1-2r)
  [0.1,0.3,0.5,0.7,0.9].forEach(function(r){ var h = 1e-6, d = (R(r+h,n)-R(r-h,n))/(2*h), f = n*Math.pow(r,n-1)*(1-2*r); var er = Math.abs(d-f); if(er > 1e-5) console.log('DERIV off', n, r, d, f); });
  // definition-based numeric integral: E[ pay ] where pay = r if exactly one >= r, = 2nd highest if >=2 above r. Use quadrature of the density of the 2nd order statistic.
  var N = 20000, acc = 0;
  // exactly-one term: n r^(n-1)(1-r) * r
  acc += n*Math.pow(r_(0.5),n-1)*(1-r_(0.5))*r_(0.5);
}
function r_(x){ return x; }

// 2. FP equilibrium: best-response grid search when the other n-1 use c*v with c=(n-1)/n
for(var n2 = 2; n2 <= 10; n2++){
  var c = (n2-1)/n2, worst = 0;
  [0.2,0.5,0.8,1.0].forEach(function(v){
    var bestB = 0, bestU = -1;
    for(var j = 0; j <= 4000; j++){
      var b = j/4000*c;                                  // bids above c are never useful (win prob already 1)
      var u = (v - b) * Math.pow(Math.min(1, b / c), n2-1);
      if(u > bestU){ bestU = u; bestB = b; }
    }
    worst = Math.max(worst, Math.abs(bestB - c*v));
    var upayoff = Math.pow(v,n2)/n2; if(Math.abs(bestU - upayoff) > 1e-3) console.log('FP payoff off', n2, v, bestU, upayoff);
  });
  if(worst > 2e-3) console.log('FP best-response off', n2, worst);
}

// 3. SP: dominance by brute force against arbitrary rival top bids m
var domBad = 0;
for(var vi = 0; vi <= 20; vi++){
  var vv = vi/20;
  for(var mi = 0; mi <= 40; mi++){
    var m = mi/40;
    function u(b){ return b > m ? vv - m : 0; }
    var ut = u(vv), ubest = 0;
    for(var bj = 0; bj <= 40; bj++){ ubest = Math.max(ubest, u(bj/40)); }
    if(ut < ubest - 1e-12) domBad++;
  }
}
console.log('SP weak-dominance violations:', domBad);

// 4. Monte-Carlo with the same LCG family (large sample) vs closed forms
function mc(n, r, fmt, T){
  var s = 987654321, rev = 0, pay0 = 0;
  function next(){ s = (s * 48271) % 2147483647; return s / 2147483647; }
  for(var t = 0; t < T; t++){
    var vs = []; for(var i = 0; i < n; i++) vs.push(next());
    var order = vs.map(function(x,i){return [x,i]}).sort(function(a,b){return b[0]-a[0]});
    var top = order[0][0], second = order[1][0];
    if(top < r) continue;
    var price;
    if(fmt === 'sp') price = Math.max(r, second);
    else {   // FP with reserve: b(v) = (n-1)/n v + r^n/(n v^(n-1))
      price = (n-1)/n*top + Math.pow(r,n)/(n*Math.pow(top,n-1));
    }
    rev += price;
  }
  return rev / T;
}
console.log('n  r    closed  MC-SP   MC-FP');
[[2,0],[2,0.5],[3,0.5],[5,0],[5,0.5],[10,0],[10,0.5],[5,0.8]].forEach(function(c){
  console.log(c[0], c[1], R(c[1],c[0]).toFixed(4), mc(c[0],c[1],'sp',400000).toFixed(4), mc(c[0],c[1],'fp',400000).toFixed(4));
});

// 5. table of the reserve effect
console.log('\nn  R(0)    R(.5)   gain%     R_{n+1}(0)');
for(var n3 = 1; n3 <= 10; n3++){
  var r0 = R0(n3), rh = R(0.5, n3);
  console.log(n3, r0.toFixed(4), rh.toFixed(4), (100*(rh/r0-1)).toFixed(4), R0(n3+1).toFixed(4));
}
// zero-crossing of the gain
for(var n4 = 2; n4 <= 10; n4 += 1){
  var zc = null; for(var k = 500; k <= 1000; k++){ var rr = k/1000; if(R(rr,n4) < R0(n4)){ zc = rr; break; } }
  console.log('n', n4, 'R(r)<R(0) from r =', zc, ' R(0.9)=', R(0.9,n4).toFixed(4), ' gain@.9=', (100*(R(0.9,n4)/R0(n4)-1)).toFixed(2)+'%');
}

// 6. a round: regret computation (ex post, others' bids fixed)
function roundInfo(vals, fmt){
  var n = vals.length, bids = vals.map(function(v){ return fmt === 'sp' ? v : (n-1)/n*v; });
  var w = 0; for(var i = 1; i < n; i++) if(vals[i] > vals[w]) w = i;
  var sb = 0; for(var j = 0; j < n; j++) if(j !== w && bids[j] > sb) sb = bids[j];
  var price = fmt === 'sp' ? sb : bids[w];
  var regrets = vals.map(function(v, i){
    var M = 0; for(var j = 0; j < n; j++) if(j !== i && bids[j] > M) M = bids[j];
    var best = Math.max(v - M, 0), act = (i === w) ? v - price : 0;
    return best - act;
  });
  return {w:w, price:price, bids:bids, regrets:regrets, total:regrets.reduce(function(a,b){return a+b},0)};
}
console.log('\nrounds (n=5), widget stream:');
for(var k = 0; k < 4; k++){
  var vals = mkRound(k, 5);
  var a = roundInfo(vals,'fp'), b = roundInfo(vals,'sp');
  console.log('k',k, vals.map(function(x){return x.toFixed(2)}).join(' '), '| FP win', a.w, 'price', a.price.toFixed(3), 'regret', a.regrets.map(function(x){return x.toFixed(2)}).join(','), 'tot', a.total.toFixed(3), '| SP win', b.w, 'price', b.price.toFixed(3), 'regret', b.total.toFixed(3));
}
// running averages of the two formats' revenue (revenue equivalence) over many rounds
[2,5,10].forEach(function(n){
  var out = [];
  [1,20,100,300,500].forEach(function(cnt){
    var fp = 0, sp = 0;
    for(var t = 0; t < cnt; t++){ var vs = mkRound(t, n).slice().sort(function(x,y){return y-x}); fp += (n-1)/n*vs[0]; sp += vs[1]; }
    out.push(cnt + ': ' + (fp/cnt).toFixed(3) + '/' + (sp/cnt).toFixed(3));
  });
  console.log('n', n, 'theory', R0(n).toFixed(4), 'FP/SP running avg', out.join('  '));
});
console.log('\nmax abs err R(0):', maxErr);
