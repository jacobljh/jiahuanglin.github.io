// review_20.js — reviewer's independent re-derivation of lesson 20's widget (tariff accounts, retaliation, real exchange rate).
// Written from first principles by integrating the linear curves (NOT by using the closed forms used in the lesson), then compared with the closed forms.
// Run: node tools/econ_qa/proto/review_20.js
var fails = 0;
function ok(c, m) { if (!c) { fails++; console.log('FAIL', m); } }
function near(a, b, tol, m) { ok(Math.abs(a - b) <= tol, m + ' got ' + a + ' want ' + b); }
function Qd(p) { return 120 - p; } function Qs(p) { return p - 20; }
// numeric integration of areas under the linear curves between prices pa<pb (trapezoid is exact for linear)
function csArea(p) { return 0.5 * (120 - p) * (120 - p); }       // area under inverse demand above price p
function psArea(p) { return 0.5 * (p - 20) * (p - 20); }         // area above inverse supply below price p
// small-country tariff account: domestic price pd = Pw + t (capped at autarky 70)
function small(Pw, t) {
  var pd = Math.min(Pw + t, 70), M = Qd(pd) - Qs(pd);
  var dCS = csArea(pd) - csArea(Pw), dPS = psArea(pd) - psArea(Pw), rev = (pd - Pw) * M;
  return { pd: pd, M: M, dCS: dCS, dPS: dPS, rev: rev, net: dCS + dPS + rev };
}
var a = small(40, 10);
console.log('small t=10', a);
near(a.dCS, -750, 1e-9, 'dCS'); near(a.dPS, 250, 1e-9, 'dPS'); near(a.rev, 400, 1e-9, 'rev'); near(a.net, -100, 1e-9, 'net');
var b = small(40, 30);
console.log('small t=30 (prohibitive)', b);
near(b.net, -900, 1e-9, 'prohibitive net -900'); near(b.M, 0, 1e-9, 'M=0');
// gains from trade: open (Pw=40) vs autarky (p=70)
var gainOpen = (csArea(40) + psArea(40)) - (csArea(70) + psArea(70));
near(gainOpen, 900, 1e-9, 'open-trade gain 900'); near(b.net, -gainOpen, 1e-9, 'prohibitive wipes out exactly all gains');
// large country: exporter absorbs phi*t; domestic price Pw + (1-phi)t; revenue t*M (tariff per unit on all imports)
function large(Pw, t, phi, retaliate) {
  var d = (1 - phi) * t, pd = Math.min(Pw + d, 70), M = Qd(pd) - Qs(pd);
  var dCS = csArea(pd) - csArea(Pw), dPS = psArea(pd) - psArea(Pw), rev = t * M;
  var net = dCS + dPS + rev;
  var out = { pd: pd, M: M, net: net };
  if (retaliate) {
    // mirror: partner taxes our exports at t; we absorb phi*t on the export volume X=M (mirror), plus export-side triangle 1/2*phi*t*(M0-M)
    var M0 = Qd(Pw) - Qs(Pw), X = M, tom = phi * t * X, tri = 0.5 * phi * t * (M0 - X);
    out.loss = tom + tri; out.net = net - out.loss;
  }
  return out;
}
var phi = 0.4, M0 = 60;
var tstar = M0 * phi / (2 * (1 - phi * phi)); console.log('t* =', tstar);
near(tstar, 14.2857142857, 1e-6, 't*');
var l = large(40, tstar, phi, false); console.log('large at t*', l); near(l.net, 171.4285714, 1e-4, 'net at t* = M0^2 phi^2/(4(1-phi^2))');
near(l.net, M0 * M0 * phi * phi / (4 * (1 - phi * phi)), 1e-6, 'closed-form peak');
// brute-force argmax over t
var best = -1e9, bt = 0; for (var t = 0; t <= 30; t += 0.01) { var v = large(40, t, phi, false).net; if (v > best) { best = v; bt = t; } }
console.log('brute-force argmax t=', bt.toFixed(2), 'net=', best.toFixed(2)); near(bt, tstar, 0.02, 'argmax');
var r = large(40, 14.3, phi, true); console.log('retaliation at t=14.3', r);
near(r.net, -(1 - phi) * 14.3 * 14.3, 1e-6, 'retaliation net = -(1-phi) t^2'); near(large(40, tstar, phi, true).net, -(1 - phi) * tstar * tstar, 1e-6, 'retaliation at t*');
console.log('net(t*,retaliation) =', large(40, tstar, phi, true).net.toFixed(2), ' net(14.3,ret) =', r.net.toFixed(2), ' net(14.3,no ret) =', large(40, 14.3, phi, false).net.toFixed(2));
// retaliation negative for all t>0, all phi in slider range, several Pw
var allneg = true;
[10, 20, 30, 40, 50, 60, 70].forEach(function (ph) { [20, 30, 40, 50, 60].forEach(function (Pw) { for (var tt = 0.1; tt <= 30; tt += 0.5) {
  var v = large(Pw, tt, ph / 100, true).net, pd = Pw + (1 - ph / 100) * tt;
  if (pd <= 70 && v > 1e-9) { allneg = false; console.log('POSITIVE retaliation net', ph, Pw, tt, v); }
} }); });
ok(allneg, 'retaliation net <= 0 wherever the cap does not bind');
// world loss from one tariff = (1-phi) t^2 (importer DWL + exporter triangle)
(function () { var t2 = 10, d = (1 - phi) * t2; var imp = d * d, exp = 0.5 * phi * t2 * (2 * d); near(imp + exp, (1 - phi) * t2 * t2, 1e-9, 'world DWL (1-phi)t^2'); })();
// prohibitive cap: with Pw=40, phi small-country, the cap binds at t>=30; general threshold (70-Pw)/(1-phi)
console.log('threshold phi=.4:', (70 - 40) / (1 - .4));
// Mode B
function modeB(x, ih, ifr, N) { var e = 100 * (1 + x / 100), q = e * Math.pow((1 + ifr / 100) / (1 + ih / 100), N); var ns = ih > ifr ? Math.log(1 + x / 100) / Math.log((1 + ih / 100) / (1 + ifr / 100)) : Infinity; return { e: e, q: q, ns: ns }; }
var mb = modeB(20, 8, 2, 10); console.log('mode B', mb); near(mb.q, 67.8, 0.06, 'q10'); near(mb.ns, 3.19, 0.02, 'years to erase');
near(modeB(20, 2, 2, 10).q, 120, 1e-9, 'equal inflation q stays 120');
// time at which q crosses 100 equals ns
(function () { var tt = mb.ns, q = 120 * Math.pow(1.02 / 1.08, tt); near(q, 100, 1e-9, 'q at ns = 100'); })();
// example in text: e 100->120 with P 100->120 => q=100
near(120 * 100 / 120, 100, 1e-12, 'prose example');
// Big Mac
near(26.5 / 6.22, 4.2605, 5e-4, 'implied PPP'); near(26.5 / 6.7708, 3.914, 5e-3, 'Big Mac in USD'); near((26.5 / 6.22) / 6.7708 - 1, -0.3707, 5e-4, 'undervaluation -37%');
// 1.02^.. : misc arithmetic in prose
near(8.3 / 1.8, 4.61, 0.01, 'x4.6 spread'); near(120 * 0 + 0.4 * 14.3 * 14.3, 81.8, 0.1, 'sanity');
console.log(fails ? 'FAILS ' + fails : 'all ok');
process.exit(fails ? 1 : 0);
