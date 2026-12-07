// w01 prototype: 10 plots, wheat yield w_i = 20 - 1.6 i, cloth yield c_i = 4 + 2.2 i  (示意, BIBLE §5 lesson 01).
// Plots go to wheat in order i = 0,1,2,... (best-for-wheat first). x in [0,10] (fractional plot allowed).
// Checks: (1) PPF monotone and bowed out (slopes c_i/w_i strictly increase); (2) the greedy allocation is the true
// frontier: no subset / random fractional allocation beats it; (3) marginal vs average opportunity cost; (4) tech x1.3.
var N = 10;
function yields(m){ var w = [], c = [], i; for(i = 0; i < N; i++){ w.push((20 - 1.6*i)*m); c.push(4 + 2.2*i); } return {w:w, c:c}; }
function verts(m){                       // vertices k = 0..10: [W_k, C_k], k plots on wheat
  var y = yields(m), V = [], k, i;
  for(k = 0; k <= N; k++){ var W = 0, C = 0; for(i = 0; i < k; i++) W += y.w[i]; for(i = k; i < N; i++) C += y.c[i]; V.push([W, C]); }
  return V;
}
function at(x, m){                       // point on frontier for x plots on wheat
  var y = yields(m), k = Math.min(N - 1, Math.floor(x + 1e-9)), f = x - k, V = verts(m);
  if(x >= N) return {W:V[N][0], C:V[N][1], i:null};
  return {W:V[k][0] + f*y.w[k], C:V[k][1] - f*y.c[k], i:k};
}
function Cf(W, m){                       // frontier cloth for a given wheat output (piecewise-linear interpolation)
  var V = verts(m), k;
  if(W <= 0) return V[0][1];
  if(W >= V[N][0]) return 0;
  for(k = 0; k < N; k++) if(W <= V[k+1][0] + 1e-12){ var f = (W - V[k][0])/(V[k+1][0] - V[k][0]); return V[k][1] + f*(V[k+1][1] - V[k][1]); }
  return 0;
}
function Wf(C, m){                       // frontier wheat for a given cloth output (inverse)
  var V = verts(m), k;
  if(C >= V[0][1]) return 0;
  if(C <= 0) return V[N][0];
  for(k = 0; k < N; k++) if(C >= V[k+1][1] - 1e-12){ var f = (V[k][1] - C)/(V[k][1] - V[k+1][1]); return V[k][0] + f*(V[k+1][0] - V[k][0]); }
  return V[N][0];
}
function kpi(x, m){
  var p = at(x, m), y = yields(m), Cmax = verts(m)[0][1];
  var marg = p.i === null ? null : y.c[p.i]/y.w[p.i];
  var avg = p.W > 1e-9 ? (Cmax - p.C)/p.W : null;
  return {W:p.W, C:p.C, marg:marg, avg:avg, ratio:(marg !== null && avg !== null) ? marg/avg : null, i:p.i};
}
module.exports = {yields:yields, verts:verts, at:at, Cf:Cf, Wf:Wf, kpi:kpi};

if(require.main === module){
  var m, y, i, ok = true;
  console.log('--- table (m=1) ---');
  y = yields(1);
  for(i = 0; i < N; i++) console.log(i, 'w', y.w[i].toFixed(1), 'c', y.c[i].toFixed(1), 'w/c', (y.w[i]/y.c[i]).toFixed(3), 'c/w', (y.c[i]/y.w[i]).toFixed(3));
  for(m of [1, 1.3]){
    y = yields(m); var V = verts(m);
    console.log('--- m =', m, 'vertices ---');
    console.log(V.map(function(v){ return '(' + v[0].toFixed(1) + ',' + v[1].toFixed(1) + ')'; }).join(' '));
    for(i = 1; i < N; i++){ if(!(y.c[i]/y.w[i] > y.c[i-1]/y.w[i-1])){ ok = false; console.log('slope not strictly increasing at', i); } }
    for(i = 0; i < N; i++){ if(!(V[i+1][0] > V[i][0] && V[i+1][1] < V[i][1])){ ok = false; console.log('not monotone at', i); } }
    // second differences of the polyline (concave => slope magnitude rising)
    var slopes = []; for(i = 0; i < N; i++) slopes.push((V[i][1] - V[i+1][1])/(V[i+1][0] - V[i][0]));
    console.log('slopes', slopes.map(function(s){ return s.toFixed(3); }).join(' '));
    // brute force: all 1024 subsets must lie on/below frontier; and only prefix subsets on it
    var worstGap = 1e9, prefixOnFrontier = true, s;
    for(s = 0; s < (1 << N); s++){
      var W = 0, C = 0, j;
      for(j = 0; j < N; j++){ if(s & (1 << j)) W += y.w[j]; else C += y.c[j]; }
      var gap = Cf(W, m) - C; if(gap < worstGap) worstGap = gap;
      var isPrefix = ((s + 1) & s) === 0;   // 0..0111..1
      if(isPrefix && Math.abs(gap) > 1e-9) prefixOnFrontier = false;
      if(gap < -1e-9){ ok = false; console.log('subset beats frontier', s); }
    }
    console.log('subsets: min (frontier - subset) =', worstGap.toFixed(4), '; prefix subsets on frontier =', prefixOnFrontier);
    // LCG random fractional allocations
    var seed = 12345; function rnd(){ seed = (seed*1664525 + 1013904223) % 4294967296; return seed/4294967296; }
    var worst = 1e9, t;
    for(t = 0; t < 20000; t++){
      var W2 = 0, C2 = 0; for(j = 0; j < N; j++){ var a = rnd(); W2 += a*y.w[j]; C2 += (1 - a)*y.c[j]; }
      var g = Cf(W2, m) - C2; if(g < worst) worst = g; if(g < -1e-9){ ok = false; console.log('random beats frontier'); break; }
    }
    console.log('random fractional: min gap =', worst.toFixed(4));
    // round trip Cf/Wf
    var rt = 0; for(t = 0; t <= 100; t++){ var Wt = V[N][0]*t/100; rt = Math.max(rt, Math.abs(Wf(Cf(Wt, m), m) - Wt)); }
    console.log('Wf(Cf(W)) round-trip max err =', rt.toExponential(2));
  }
  console.log('--- KPI table (m=1) ---');
  [0, 1, 2, 3, 4, 4.5, 5, 6, 7, 8, 9, 10].forEach(function(x){ var k = kpi(x, 1); console.log('x', x, 'W', k.W.toFixed(1), 'C', k.C.toFixed(1), 'marg', k.marg === null ? '—' : k.marg.toFixed(3), 'avg', k.avg === null ? '—' : k.avg.toFixed(3), 'ratio', k.ratio === null ? '—' : k.ratio.toFixed(2), 'plot', k.i); });
  console.log('--- KPI (m=1.3) ---');
  [0, 4, 5, 8, 10].forEach(function(x){ var k = kpi(x, 1.3); console.log('x', x, 'W', k.W.toFixed(1), 'C', k.C.toFixed(1), 'marg', k.marg === null ? '—' : k.marg.toFixed(3), 'avg', k.avg === null ? '—' : k.avg.toFixed(3), 'ratio', k.ratio === null ? '—' : k.ratio.toFixed(2)); });
  console.log('--- tech: same wheat as old x=5, new cloth ---');
  var W0 = at(5, 1).W, C0 = at(5, 1).C, C1 = Cf(W0, 1.3); console.log('W0', W0, 'C0', C0, 'C1', C1.toFixed(2), 'gain', (C1 - C0).toFixed(2));
  var xs = 0; while(at(xs, 1.3).W < W0 - 1e-9 && xs < N) xs += 0.001; console.log('plots needed on wheat under tech for W0:', xs.toFixed(2));
  console.log('--- waste point, idle 20% ---');
  [0, 4, 5, 10].forEach(function(x){ var p = at(x, 1), Wp = 0.8*p.W, Cp = 0.8*p.C; console.log('x', x, 'waste (', Wp.toFixed(1), ',', Cp.toFixed(1), ') extra cloth at same wheat', (Cf(Wp, 1) - Cp).toFixed(1), 'extra wheat at same cloth', (Wf(Cp, 1) - Wp).toFixed(1)); });
  console.log(ok ? 'ALL CHECKS OK' : 'CHECK FAILED');
}
