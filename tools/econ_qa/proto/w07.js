// w07 prototype: classic cobweb with a licence cap.  node tools/econ_qa/proto/w07.js
// Inverse demand  P_t = max(0, A1 - B*Q_t);  planned output  Q_t = clamp((P_{t-tau} - c)/sigma, 0, cap)
// History (t <= 0): steady state of the OLD demand A0 under the same cap.  Demand shock at t = 1: A1 = A0*(1+shock).
var A0 = 100, B = 1, c = 20, N = 40;

function sim(sigma, tau, shock, cap) {
  cap = (cap === undefined || cap === null) ? Infinity : cap;
  var A1 = A0 * (1 + shock);
  var Qold = Math.min((A0 - c) / (sigma + B), cap), Pold = Math.max(0, A0 - B * Qold);
  var P = [Pold], Q = [Qold];
  function Pat(t) { return t <= 0 ? Pold : P[t]; }
  for (var t = 1; t <= N; t++) {
    var q = (Pat(t - tau) - c) / sigma;
    q = Math.max(0, Math.min(cap, q));
    Q.push(q); P.push(Math.max(0, A1 - B * q));
  }
  var Qs = (A1 - c) / (sigma + B), Ps = A1 - B * Qs;           // new unconstrained equilibrium
  var Qs0 = (A0 - c) / (sigma + B), Ps0 = A0 - B * Qs0;
  var binds = cap <= Qs + 1e-9;
  var priceCap = A1 - B * cap, mcCap = c + sigma * cap;
  return { A1: A1, P: P, Q: Q, Ps: Ps, Qs: Qs, Ps0: Ps0, Qs0: Qs0, Pold: Pold, Qold: Qold,
           r: B / sigma, binds: binds, rent: binds ? priceCap - mcCap : 0, priceCap: priceCap, mcCap: mcCap };
}
// measured cycle length from sign changes of P - P* (t >= 1)
function period(s, tEnd) {
  var idx = [], prev = 0;
  for (var t = 1; t <= tEnd; t++) {
    var x = s.P[t] - s.Ps; var sg = Math.abs(x) < 1e-4 ? 0 : (x > 0 ? 1 : -1);
    if (sg !== 0) { if (prev !== 0 && sg !== prev) idx.push(t); prev = sg; }
  }
  if (idx.length < 2) return null;
  var tot = 0; for (var i = 1; i < idx.length; i++) tot += idx[i] - idx[i - 1];
  return 2 * tot / (idx.length - 1);
}
function f(x) { return x.toFixed(1); }
if (require.main === module) {
  [['sigma=2 stable', 2, 2, 0.2], ['sigma=1.2 default', 1.2, 2, 0.2], ['sigma=1 sustained', 1, 2, 0.2], ['sigma=0.7 diverges', 0.7, 2, 0.2]].forEach(function (c0) {
    var s = sim(c0[1], c0[2], c0[3]);
    console.log('\n' + c0[0], 'r=B/sigma=' + s.r.toFixed(3), 'P*old=' + f(s.Ps0), 'P*=' + f(s.Ps), 'Q*=' + f(s.Qs), 'Qold=' + f(s.Qold));
    console.log(' P:', s.P.slice(0, 21).map(f).join(' '));
    console.log(' Q:', s.Q.slice(0, 21).map(f).join(' '));
    var pk = Math.max.apply(null, s.P.slice(1)), tr = Math.min.apply(null, s.P.slice(1));
    console.log(' peak', f(pk), 'trough', f(tr), 'amp', f(pk - tr), 'period', period(s, N));
    // ratio of successive block deviations from P*
    var dev = [], k; for (k = 1; k <= N; k += c0[2]) dev.push(s.P[k] - s.Ps);
    console.log(' block deviations:', dev.slice(0, 8).map(f).join(' '), ' ratios:', dev.slice(0, 7).map(function (d, i) { return i + 1 < dev.length ? (dev[i + 1] / d).toFixed(3) : ''; }).join(' '));
  });
  // linearisation check (small shock, no clamps hit in the first blocks): ratio should be -B/sigma
  var s = sim(0.7, 1, 0.05); console.log('\nsmall shock sigma=0.7 tau=1 ratios (want -1.4286 until clamps):');
  var devs = s.P.slice(1, 12).map(function (p) { return p - s.Ps; }); console.log(devs.map(function (d, i) { return i ? (d / devs[i - 1]).toFixed(4) : f(d); }).join(' '));
  // tau only stretches time
  [1, 2, 3].forEach(function (tau) { var q = sim(1.2, tau, 0.2); console.log('tau', tau, 'period', period(q, N), 'P blocks', q.P.slice(1, 13).map(f).join(' ')); });
  // cap
  [[1.2, 40], [1.2, 35], [1.2, 50], [0.7, 40], [0.7, 100]].forEach(function (c1) {
    var q = sim(c1[0], 2, 0.2, c1[1]);
    console.log('\ncap', c1[1], 'sigma', c1[0], 'Q*=' + f(q.Qs), 'binds', q.binds, 'rent', f(q.rent), 'priceCap', f(q.priceCap), 'mcCap', f(q.mcCap), 'Pold', f(q.Pold), 'Qold', f(q.Qold));
    console.log(' P:', q.P.slice(0, 15).map(f).join(' '), ' period', period(q, N));
    if (q.binds) console.log(' DWL (1/2 (Q*-cap) * rent) =', f(0.5 * (q.Qs - c1[1]) * q.rent));
  });
}
module.exports = { sim: sim, period: period, A0: A0, B: B, c: c, N: N };
