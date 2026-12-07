// w19 prototype: Minsky's three borrower types on a grid of 101 borrowers (lesson 19).
//
// Model (BIBLE 19, scales already corrected by the lead; re-derived here):
//   borrower i (i = 0..100) can devote at most a share s_i = 0.20 + 0.40*i/100 of income to debt service (示意 grid, 0.20..0.60)
//   common debt/income multiple L (years of income), interest rate r, straight-line amortisation over T years
//     interest burden  = r*L                     (share of income)
//     full burden      = (r + 1/T)*L             (interest + 1/T of principal per year)
//   hedge      : s_i >= (r+1/T)*L     can pay everything out of income
//   speculative: r*L <= s_i < (r+1/T)*L   can pay interest, must roll over the principal
//   Ponzi      : s_i < r*L            cannot even pay interest from income
//   (Minsky 1992 WP74 definitions; compare is done on integer-scaled values with an epsilon to avoid 0.2 >= 0.2000000001 float noise.)
// Time path:  L_t = L0*(1+a)^t  (optimism a, L0 = 2.5),  r_t = r0 until the shock year ts, then r0 + dr.
// Extra (my addition, default 0 so the reference values do not move): at t >= ts nominal income falls by d (Fisher debt-deflation),
//   debt is nominal => L_eff = L_t/(1-d).
// KPI "potential": the Ponzi share one WOULD get this year if the shock (dr, d) hit now = the hidden fragility.

var N = 101, EPS = 1e-9;
function sOf(i) { return 0.20 + 0.40 * i / (N - 1); }
function shares(L, r, T) {
  var th = r * L, tf = (r + 1 / T) * L, h = 0, sp = 0, po = 0;
  for (var i = 0; i < N; i++) {
    var s = sOf(i);
    if (s >= tf - EPS) h++;
    else if (s >= th - EPS) sp++;
    else po++;
  }
  return { h: h, sp: sp, po: po, th: th, tf: tf };
}
function state(t, P) {   // actual state in year t
  var L = P.L0 * Math.pow(1 + P.a, t), shock = t >= P.ts;
  var Le = shock ? L / (1 - P.d) : L, r = P.r0 + (shock ? P.dr : 0);
  return { t: t, L: Le, r: r, shock: shock, sh: shares(Le, r, P.T) };
}
function potential(t, P) { // Ponzi share if the shock hit in year t
  var L = P.L0 * Math.pow(1 + P.a, t) / (1 - P.d), r = P.r0 + P.dr;
  return shares(L, r, P.T);
}
function noShock(t, P) {
  var L = P.L0 * Math.pow(1 + P.a, t);
  return shares(L, P.r0, P.T);
}
var DEF = { L0: 2.5, a: 0.05, r0: 0.03, T: 20, ts: 15, dr: 0.04, d: 0 };
function pc(n) { return (100 * n / N).toFixed(1) + '%'; }
function show(label, o) { console.log(label.padEnd(34), o.h + '/' + o.sp + '/' + o.po, ' ', pc(o.h), pc(o.sp), pc(o.po)); }

if (require.main === module) {
  console.log('--- reference values from the task (default L0=2.5, a=5%, T=20, r0=3%) ---');
  var P = DEF;
  show('t=0  r=3%        (want 100/0/0)', shares(2.5, 0.03, 20));
  var L15 = 2.5 * Math.pow(1.05, 15), L20 = 2.5 * Math.pow(1.05, 20);
  console.log('L15=' + L15.toFixed(3), 'L20=' + L20.toFixed(3));
  show('t=15 r=3%        (want ~47/54/0)', shares(L15, 0.03, 20));
  show('t=15 r=7%        (want 0/60/41)', shares(L15, 0.07, 20));
  show('t=20 r=7%        (want 0/34/67)', shares(L20, 0.07, 20));

  console.log('\n--- time path, default (shock at 15, +4 pts) ---');
  for (var t = 0; t <= 30; t += 1) {
    var s = state(t, P), pot = potential(t, P), ns = noShock(t, P);
    if (t % 5 === 0 || t === 14 || t === 15 || t === 16) console.log('t=' + String(t).padStart(2), 'L=' + s.L.toFixed(2), 'r=' + (100 * s.r).toFixed(0) + '%', 'actual', s.sh.h + '/' + s.sh.sp + '/' + s.sh.po, ' thr(int,full)=' + (100 * s.sh.th).toFixed(1) + '%,' + (100 * s.sh.tf).toFixed(1) + '%', ' potentialPonzi=' + pc(pot.po), ' noShockPonzi=' + pc(ns.po));
  }

  console.log('\n--- a=0 (stable leverage) with the same +4 pts rate shock ---');
  var P0 = Object.assign({}, DEF, { a: 0 });
  [0, 15, 30].forEach(function (t) { var s = state(t, P0); console.log('t=' + t, 'L=' + s.L.toFixed(2), s.sh.h + '/' + s.sh.sp + '/' + s.sh.po, pc(s.sh.h), pc(s.sh.sp), pc(s.sh.po)); });

  console.log('\n--- a=5%, no shock at all (dr=0), keep climbing ---');
  var PN = Object.assign({}, DEF, { dr: 0 });
  [0, 5, 10, 15, 20, 25, 30].forEach(function (t) { var s = state(t, PN); console.log('t=' + t, 'L=' + s.L.toFixed(2), s.sh.h + '/' + s.sh.sp + '/' + s.sh.po, pc(s.sh.h), pc(s.sh.sp), pc(s.sh.po)); });

  console.log('\n--- potential Ponzi (if shock hit this year), default ---');
  [0, 5, 10, 15, 20].forEach(function (t) { console.log('t=' + t, pc(potential(t, DEF).po)); });

  console.log('\n--- debt-deflation: income -d at shock year, no rate hike ---');
  [0.1, 0.15, 0.2].forEach(function (d) { var Pd = Object.assign({}, DEF, { dr: 0, d: d }); var s = state(15, Pd); console.log('d=' + d, 'L=' + s.L.toFixed(2), s.sh.h + '/' + s.sh.sp + '/' + s.sh.po, pc(s.sh.h), pc(s.sh.sp), pc(s.sh.po)); });
  console.log('d=10% + dr=2 pts:'); var Pc = Object.assign({}, DEF, { dr: 0.02, d: 0.10 }); var sc = state(15, Pc); console.log(sc.L.toFixed(2), sc.sh.h + '/' + sc.sh.sp + '/' + sc.sh.po, pc(sc.sh.h), pc(sc.sh.sp), pc(sc.sh.po));

  console.log('\n--- monotonicity sweeps ---');
  var bad = 0, cnt = 0;
  for (var Tt = 5; Tt <= 30; Tt += 5) {
    for (var rr = 0; rr <= 0.15001; rr += 0.005) {
      var prev = null;
      for (var LL = 0; LL <= 14; LL += 0.05) {
        var x = shares(LL, rr, Tt); cnt++;
        if (x.h + x.sp + x.po !== N) { bad++; console.log('SUM BAD', LL, rr, Tt); }
        if (prev) {
          if (x.h > prev.h) { bad++; console.log('hedge not monotone in L', LL, rr, Tt); }
          if (x.po < prev.po) { bad++; console.log('ponzi not monotone in L', LL, rr, Tt); }
        }
        prev = x;
      }
    }
    for (var LL2 = 0; LL2 <= 14; LL2 += 0.25) {
      var prev2 = null;
      for (var r2 = 0; r2 <= 0.15001; r2 += 0.001) {
        var y = shares(LL2, r2, Tt); cnt++;
        if (prev2) {
          if (y.h > prev2.h) { bad++; console.log('hedge not monotone in r', LL2, r2, Tt); }
          if (y.po < prev2.po) { bad++; console.log('ponzi not monotone in r', LL2, r2, Tt); }
        }
        prev2 = y;
      }
    }
  }
  // T: more years to repay => smaller 1/T => (weakly) more hedge, Ponzi unchanged
  for (var L3 = 0; L3 <= 14; L3 += 0.25) for (var r3 = 0; r3 <= 0.15001; r3 += 0.005) {
    var p5 = null;
    for (var T3 = 5; T3 <= 30; T3++) {
      var z = shares(L3, r3, T3); cnt++;
      if (p5) { if (z.h < p5.h) { bad++; console.log('hedge not monotone in T', L3, r3, T3); } if (z.po !== p5.po) { bad++; console.log('ponzi depends on T'); } }
      p5 = z;
    }
  }
  console.log('checked', cnt, 'states; violations =', bad);
  // speculative share is hump-shaped in L at r = 3%, T = 20
  var hump = []; for (var L4 = 2; L4 <= 11; L4 += 1) hump.push(L4 + ':' + shares(L4, 0.03, 20).sp);
  console.log('speculative count vs L (r=3%, T=20):', hump.join('  '));
}
module.exports = { shares: shares, state: state, potential: potential, noShock: noShock, DEF: DEF };
