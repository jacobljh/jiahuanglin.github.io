// proto for lesson 08 widget: private vs social optimum, Pigou tax, Coase bargaining with transaction cost T.
// MB: P = 100 - Q ; MPC = 20 + 0.5 Q ; MSC = MPC + e ; V(Q) = ∫(MB-MPC) = 80Q - 0.75Q^2 (buyers+factory joint surplus)
// W(Q) = V(Q) - e Q  (social surplus).  Qm = 80/1.5, Qs = (80-e)/1.5, DWL = ½ e (Qm-Qs) = e^2/3, S* = W(Qs) = (80-e)^2/3.
// Bargaining: factory holds right -> no-deal Q = Qm, joint gain of a deal = DWL = W(Qs)-W(Qm);
//             residents hold right -> no-deal Q = 0 , joint gain of a deal = W(Qs)-W(0) = S*.
// Deal iff gain > T; surplus (gain - T) split 50/50 on top of no-deal payoffs; T is burnt when the deal is made.
var A = 100, C = 20, B = 1, D = 0.5;
var K = B + D;
function Qm() { return (A - C) / K; }
function Qs(e) { return Math.max(0, (A - C - e) / K); }
function V(Q) { return (A - C) * Q - 0.5 * K * Q * Q; }
function W(Q, e) { return V(Q) - e * Q; }
function dwlOpt(e) { return 0.5 * e * (Qm() - Qs(e)); }
function sStar(e) { return W(Qs(e), e); }
function solve(policy, e, T, t) {
  var q, fac, res, gov = 0, tpaid = 0, deal = null, qm = Qm(), qs = Qs(e);
  if (policy === 'none') { q = qm; fac = V(q); res = -e * q; }
  else if (policy === 'tax') { q = Math.max(0, (A - C - t) / K); fac = V(q) - t * q; gov = t * q; res = -e * q; }
  else if (policy === 'fac') {
    if (e > 0 && dwlOpt(e) > T) { deal = true; q = qs; var s = (dwlOpt(e) - T) / 2; fac = V(qm) + s; res = -e * qm + s; tpaid = T; }
    else { deal = false; q = qm; fac = V(q); res = -e * q; }
  } else { // res
    if (e <= 0) { deal = null; q = qm; fac = V(q); res = 0; }
    else if (sStar(e) > T) { deal = true; q = qs; var s2 = (sStar(e) - T) / 2; fac = s2; res = s2; tpaid = T; }
    else { deal = false; q = 0; fac = 0; res = 0; }
  }
  var total = fac + res + gov;
  var dwl = 0.5 * K * (q - qs) * (q - qs); // shortfall vs the social optimum = 0.75*(q-qs)^2, T excluded
  return { q: q, fac: fac, res: res, gov: gov, tpaid: tpaid, deal: deal, total: total, dwl: dwl };
}
module.exports = { Qm: Qm, Qs: Qs, V: V, W: W, dwlOpt: dwlOpt, sStar: sStar, solve: solve };

if (require.main === module) {
  function f(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  // 1. spec numbers
  [20, 40].forEach(function (e) {
    console.log('e=' + e, 'Qm', f(Qm()), 'Qs', f(Qs(e)), 'DWL ½e(Qm-Qs)', f(dwlOpt(e)), 'e^2/3', f(e * e / 3), 'S*', f(sStar(e)), 'W(Qm)', f(W(Qm(), e)), 'W(Qs)', f(W(Qs(e), e)), 'diff', f(W(Qs(e), e) - W(Qm(), e)));
  });
  // 2. numerical integration of W vs closed form, brute-force argmax
  function integ(fn, a, b, n) { var s = 0, h = (b - a) / n; for (var i = 0; i < n; i++) { var x = a + (i + 0.5) * h; s += fn(x) * h; } return s; }
  var maxErr = 0, argErr = 0;
  for (var e = 0; e <= 40; e += 1) {
    [0, 10, 30, 53.3333, 70].forEach(function (Q) {
      var num = integ(function (q) { return (A - q) - (C + D * q) - e; }, 0, Q, 4000);
      maxErr = Math.max(maxErr, Math.abs(num - W(Q, e)));
    });
    var best = -1e9, bq = 0;
    for (var q = 0; q <= 100; q += 0.001) { var w = W(q, e); if (w > best) { best = w; bq = q; } }
    argErr = Math.max(argErr, Math.abs(bq - Qs(e)));
    // market equilibrium by brute force: MB = MPC
    var bm = 0, bd = 1e9; for (q = 0; q <= 100; q += 0.001) { var d = Math.abs((A - q) - (C + D * q)); if (d < bd) { bd = d; bm = q; } }
    argErr = Math.max(argErr, Math.abs(bm - Qm()));
    // DWL = W(Qs)-W(Qm) = ½ e (Qm-Qs)
    if (Math.abs(W(Qs(e), e) - W(Qm(), e) - dwlOpt(e)) > 1e-9) console.log('DWL mismatch at e', e);
  }
  console.log('max |numeric W - closed|', maxErr.toExponential(2), ' max argmax err', argErr.toExponential(2));
  // 3. regimes + invariants over a grid
  var bad = 0, n = 0;
  for (e = 0.5; e <= 40; e += 0.5) {
    for (var T = 0; T <= 1500; T += 5) {
      var F = solve('fac', e, T, 0), R = solve('res', e, T, 0);
      n++;
      // identity: total = W(Qs) - dwl - tpaid   (for bargaining branches)
      [F, R].forEach(function (o, i) {
        var id = W(Qs(e), e) - o.dwl - o.tpaid;
        if (o.q > 0 || true) { if (Math.abs(o.total - id) > 1e-6) { bad++; console.log('identity fail', e, T, i, o.total, id); } }
      });
      // Coase: T < DWL => same Q, different wealth (unless e tiny)
      if (T < dwlOpt(e)) { if (Math.abs(F.q - R.q) > 1e-9 || F.q !== Qs(e)) { bad++; console.log('Coase fail', e, T); } if (Math.abs(F.fac - R.fac) < 1e-6 && e > 1) { bad++; console.log('no wealth diff', e, T); } }
      // monotone: bigger T never increases the number of deals
      if (T > 0) { var Fp = solve('fac', e, T - 5, 0); if (F.deal && !Fp.deal) { bad++; console.log('non-monotone', e, T); } }
      // regimes
      if (T >= dwlOpt(e) && F.q !== Qm()) { bad++; console.log('fac regime', e, T); }
      if (T >= sStar(e) && R.q !== 0) { bad++; console.log('res regime', e, T); }
      if (T < sStar(e) && R.q !== Qs(e)) { bad++; console.log('res regime2', e, T); }
    }
  }
  console.log('grid points', n, 'violations', bad);
  // 4. S* >= DWL iff e <= 40
  for (e = 0; e <= 40; e += 1) if (sStar(e) < dwlOpt(e) - 1e-9) console.log('S*<DWL at', e);
  console.log('S*(40)=', f(sStar(40)), 'DWL(40)=', f(dwlOpt(40)));
  // 5. preset cases
  function show(label, e, T, t) {
    ['none', 'tax', 'fac', 'res'].forEach(function (p) {
      var o = solve(p, e, T, t);
      console.log(label, p.padEnd(4), 'Q', f(o.q), 'fac', f(o.fac), 'res', f(o.res), 'gov', f(o.gov), 'Tpaid', f(o.tpaid), 'total', f(o.total), 'dwl', f(o.dwl), 'deal', o.deal);
    });
  }
  show('e20 T40  ', 20, 40, 20);
  show('e20 T300 ', 20, 300, 20);
  show('e20 T1300', 20, 1300, 20);
  show('e40 T40  ', 40, 40, 40);
  show('e40 T600 ', 40, 600, 40);
  show('e20 t=30 ', 20, 40, 30);
  show('e20 t=10 ', 20, 40, 10);
  show('e0  T40  ', 0, 40, 0);
}
