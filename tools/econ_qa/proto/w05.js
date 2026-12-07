// w05 prototype: 供需十字 — linear S–D, price ceiling / floor, CS / PS / DWL, tâtonnement-style price search.
// Run: node tools/econ_qa/proto/w05.js   (prints checks; exits non-zero on a failed assertion)
//
// Model (示意 numbers, not data):  Q_d(p) = max(0, a − p),  Q_s(p) = max(0, c + p),  a = 120 + Δa, c = −20 + Δc.
// Inverse curves:  P_d(Q) = a − Q,  P_s(Q) = Q − c.   p* = (a − c)/2,  Q* = (a + c)/2.
// Price in force P (control if binding, else p*, or p_t while searching). Short-side rule: Q_t = min(Q_d(P), Q_s(P)).
// Efficient rationing (units go to the highest-value buyers / lowest-cost sellers):
//    CS = (a − P)·Q_t − Q_t²/2,   PS = (P + c)·Q_t − Q_t²/2,   DWL = ½(Q* − Q_t)(P_d(Q_t) − P_s(Q_t)) = (Q* − Q_t)².
// Random rationing: shortage side → CS = ½·Q_t·Q_d (PS unchanged); surplus side → PS = ½·Q_t·Q_s (CS unchanged).
// Search: p_{t+1} = clip(p_t + 0.25·(Q_d(p_t) − Q_s(p_t))/2), clip = the control (cap: min, floor: max).
// SPEC CHANGE: Δc ∈ [−40, +20] (spec said ±40): with Δc > +20, c > 0 and P_s(0) = −c < 0 (negative marginal cost for the first units).

function mk(da, dc, pol, pc) { return { a: 120 + da, c: -20 + dc, pol: pol, pc: pc }; }
function Qd(P, m) { return Math.max(0, m.a - P); }
function Qs(P, m) { return Math.max(0, m.c + P); }
function Pd(Q, m) { return m.a - Q; }
function Ps(Q, m) { return Q - m.c; }
function eq(m) { return { p: (m.a - m.c) / 2, q: (m.a + m.c) / 2 }; }
function binding(m) { var e = eq(m); return (m.pol === 'cap' && m.pc < e.p) || (m.pol === 'floor' && m.pc > e.p); }
function clip(P, m) { return m.pol === 'cap' ? Math.min(P, m.pc) : m.pol === 'floor' ? Math.max(P, m.pc) : P; }
function market(P, m) {
  var qd = Qd(P, m), qs = Qs(P, m), qt = Math.min(qd, qs), e = eq(m);
  var cs = (m.a - P) * qt - 0.5 * qt * qt, ps = (P + m.c) * qt - 0.5 * qt * qt;
  var csR = cs, psR = ps;
  if (qd > qs) csR = 0.5 * qt * qd; else if (qs > qd) psR = 0.5 * qt * qs;
  var wedge = Pd(qt, m) - Ps(qt, m);
  var dwl = 0.5 * (e.q - qt) * wedge;
  return { P: P, qd: qd, qs: qs, qt: qt, gap: qd - qs, cs: cs, ps: ps, csR: csR, psR: psR, dwl: dwl, tot: e.q * e.q };
}
function path(p0, m, n) {
  var out = [clip(p0, m)], p = out[0];
  for (var i = 0; i < n; i++) { var z = Qd(p, m) - Qs(p, m); p = clip(p + 0.25 * z / 2, m); out.push(p); }
  return out;
}

// ---------- checks ----------
var fails = 0;
function ok(cond, msg) { if (!cond) { fails++; console.log('FAIL', msg); } }
function near(x, y, tol, msg) { ok(Math.abs(x - y) <= (tol || 1e-6), msg + ' got ' + x + ' want ' + y); }

// numeric integration (midpoint rule) of areas from the inverse curves
function integ(f, lo, hi, n) { var s = 0, h = (hi - lo) / n; for (var i = 0; i < n; i++) s += f(lo + (i + 0.5) * h) * h; return s; }
function numeric(P, m, alloc) {
  var qd = Qd(P, m), qs = Qs(P, m), qt = Math.min(qd, qs), e = eq(m);
  var cs, ps;
  if (alloc === 'eff') {
    cs = integ(function (Q) { return Pd(Q, m) - P; }, 0, qt, 20000);
    ps = integ(function (Q) { return P - Ps(Q, m); }, 0, qt, 20000);
  } else {
    // random: each of the qd demanders (values P_d(Q), Q in [0,qd]) buys with prob qt/qd; each of qs suppliers sells with prob qt/qs
    cs = (qd > 0 ? qt / qd : 0) * integ(function (Q) { return Pd(Q, m); }, 0, qd, 20000) - P * qt;
    ps = P * qt - (qs > 0 ? qt / qs : 0) * integ(function (Q) { return Ps(Q, m); }, 0, qs, 20000);
  }
  var dwl = integ(function (Q) { return Pd(Q, m) - Ps(Q, m); }, qt, e.q, 20000);
  return { cs: cs, ps: ps, dwl: dwl };
}

var cases = [];
[[0, 0], [30, 0], [-40, 0], [0, -30], [0, 20], [0, -40], [-40, 20], [40, -40], [20, -10]].forEach(function (d) {
  [['none', 50], ['cap', 50], ['cap', 20], ['cap', 95], ['floor', 85], ['floor', 120], ['floor', 40], ['cap', 120]].forEach(function (pp) {
    cases.push(mk(d[0], d[1], pp[0], pp[1]));
  });
});
cases.forEach(function (m) {
  var e = eq(m);
  ok(e.p > 0 && e.q > 0, 'positive equilibrium ' + JSON.stringify(m));
  ok(m.c <= 0 || m.c <= 0, 'c<=0');
  var P = binding(m) ? m.pc : e.p;
  var r = market(P, m);
  var ne = numeric(P, m, 'eff'), nr = numeric(P, m, 'rand');
  near(r.cs, ne.cs, 1e-3, 'CS eff ' + JSON.stringify(m));
  near(r.ps, ne.ps, 1e-3, 'PS eff ' + JSON.stringify(m));
  near(r.dwl, ne.dwl, 1e-3, 'DWL tri ' + JSON.stringify(m));
  near(r.dwl, Math.pow(e.q - r.qt, 2), 1e-9, 'DWL = (Q*-Qt)^2');
  near(r.csR, nr.cs, 1e-3, 'CS rand ' + JSON.stringify(m));
  near(r.psR, nr.ps, 1e-3, 'PS rand ' + JSON.stringify(m));
  near(r.cs + r.ps + r.dwl, e.q * e.q, 1e-6, 'CS+PS+DWL = total surplus at eq (eff) ' + JSON.stringify(m));
  ok(r.csR + r.psR <= r.cs + r.ps + 1e-9, 'random allocation never beats efficient');
  ok(r.cs >= -1e-9 && r.ps >= -1e-9 && r.csR >= -1e-9 && r.psR >= -1e-9, 'surpluses non-negative ' + JSON.stringify(m));
  // not binding => equilibrium outcome
  if (!binding(m)) { near(r.dwl, 0, 1e-9, 'no DWL when not binding'); near(r.qt, e.q, 1e-9, 'Qt=Q*'); }
  if (binding(m)) ok(r.qt < e.q - 1e-9, 'binding control cuts quantity ' + JSON.stringify(m));
  // short-side rule
  if (m.pol === 'cap' && binding(m)) ok(r.gap > 0 && r.qt === r.qs, 'cap -> shortage');
  if (m.pol === 'floor' && binding(m)) ok(r.gap < 0 && r.qt === r.qd, 'floor -> surplus');
});

// search path: monotone convergence, factor 0.75 per step (no control, interior)
[[30, 0, 0], [110, 0, 0], [30, 30, -30], [110, -40, 20]].forEach(function (c) {
  var m = mk(c[1], c[2], 'none', 50), e = eq(m), p = path(c[0], m, 60);
  for (var i = 1; i < p.length; i++) {
    var before = Math.abs(p[i - 1] - e.p), after = Math.abs(p[i] - e.p);
    ok(after <= before + 1e-9, 'gap shrinks');
    ok((p[i - 1] - e.p) * (p[i] - e.p) >= -1e-9, 'no overshoot');
  }
  ok(Math.abs(p[60] - e.p) < 0.01, 'converges: p60=' + p[60] + ' p*=' + e.p);
});
(function () {
  var m = mk(0, 0, 'none', 50), p = path(30, m, 25), pp = path(110, m, 25);
  console.log('default eq', JSON.stringify(eq(m)), 'path(30):', [0, 1, 2, 3, 5, 10, 15, 20, 25].map(function (i) { return i + ':' + p[i].toFixed(2); }).join(' '));
  console.log('path(110):', [0, 1, 2, 3, 5, 10, 15, 20, 25].map(function (i) { return i + ':' + pp[i].toFixed(2); }).join(' '));
  near(p[1] - 30, 0.25 * (70 - 30), 1e-9, 'first step closes a quarter');
  near(Math.abs(p[10] - 70), 40 * Math.pow(0.75, 10), 1e-9, 'gap after 10 steps');
})();
// under a binding control the search is stuck at the control
(function () {
  var m = mk(0, 0, 'cap', 50), p = path(30, m, 40);
  ok(Math.abs(p[40] - 50) < 1e-9, 'cap: stuck at 50, got ' + p[40]);
  ok(path(110, m, 3)[0] === 50, 'start clipped to cap');
  var f = mk(0, 0, 'floor', 85), q = path(110, f, 40);
  ok(Math.abs(q[40] - 85) < 1e-9, 'floor: stuck at 85, got ' + q[40]);
  ok(path(30, f, 2)[0] === 85, 'start clipped to floor');
})();

// ---------- numbers quoted in the lesson ----------
function show(label, m, P) {
  var e = eq(m), pr = (P === undefined) ? (binding(m) ? m.pc : e.p) : P, r = market(pr, m);
  console.log(label, 'p*=' + e.p, 'Q*=' + e.q, 'P=' + pr, 'Qd=' + r.qd, 'Qs=' + r.qs, 'Qt=' + r.qt, 'gap=' + r.gap, 'CS=' + r.cs, 'PS=' + r.ps, 'DWL=' + r.dwl, 'CSrand=' + r.csR, 'PSrand=' + r.psR, 'lossRand=' + (r.tot - r.csR - r.psR - 0), 'tot=' + r.tot);
}
show('default       ', mk(0, 0, 'none', 50));
show('rent cap 50   ', mk(0, 0, 'cap', 50));
show('min wage 85   ', mk(0, 0, 'floor', 85));
show('bad harvest   ', mk(0, -30, 'none', 50));
show('cap 95 (inert)', mk(0, 0, 'cap', 95));
show('cap 20        ', mk(0, 0, 'cap', 20));
show('start p=30    ', mk(0, 0, 'none', 50), 30);
show('start p=110   ', mk(0, 0, 'none', 50), 110);
show('demand +40    ', mk(40, 0, 'none', 50));
show('supply +20    ', mk(0, 20, 'none', 50));

// ---------- the 5x5 table in the lesson ----------
(function () {
  var buy = [90, 80, 70, 62, 50], cost = [30, 40, 50, 58, 70];
  function nb(p) { return buy.filter(function (v) { return v >= p; }).length; }
  function ns(p) { return cost.filter(function (v) { return v <= p; }).length; }
  [40, 55, 60, 65, 75].forEach(function (p) { console.log('table p=' + p, 'buyers', nb(p), 'sellers', ns(p)); });
  var gains = buy.map(function (v, i) { return v - cost[i]; });
  console.log('pair gains', gains.join(','), 'sum of first 4 =', gains.slice(0, 4).reduce(function (x, y) { return x + y; }, 0));
  var cs60 = [90, 80, 70, 62].reduce(function (s, v) { return s + v - 60; }, 0), ps60 = [30, 40, 50, 58].reduce(function (s, v) { return s + 60 - v; }, 0);
  console.log('CS@60', cs60, 'PS@60', ps60, 'total', cs60 + ps60);
  // cap at 50: 3 sellers (30,40,50) sell
  var ps50 = [30, 40, 50].reduce(function (s, v) { return s + 50 - v; }, 0), csTop = [90, 80, 70].reduce(function (s, v) { return s + v - 50; }, 0);
  console.log('cap 50: PS', ps50, 'CS best-case (90,80,70)', csTop, 'total', ps50 + csTop, 'DWL', cs60 + ps60 - ps50 - csTop);
  // worst-case allocation among the five buyers who want at 50: buyers 50, 62, 70
  console.log('cap 50: CS if units go to 50,62,70 ->', [50, 62, 70].reduce(function (s, v) { return s + v - 50; }, 0));
})();

if (fails) { console.log('FAILED', fails); process.exit(1); } else console.log('all checks passed (' + cases.length + ' parameter cases)');
