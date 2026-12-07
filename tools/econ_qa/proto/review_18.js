// review_18.js — reviewer's independent re-derivation of lesson 18's widget (written from the prose spec, not copied from the lesson script).
// Run: node tools/econ_qa/proto/review_18.js
// Model: year t=1..20. e_t = c*2 + (1-c)*pi_{t-1}.  g_t = g if pi_{t-1} > 2.5 else 0 (early switch: min(g, max(0,(e_t-2)/k))).
//        pi_t = max(0, e_t - k*g_t).  ratio = sum g / (pi0 - pi_20).
var N = 20;
function sim(pi0, g, k, c, early) {
  var pi = pi0, cum = 0, years = null, peak = 0, path = [pi0], pes = [pi0], gs = [0], clamp = false, mn = pi0;
  for (var t = 1; t <= N; t++) {
    var e = c * 2 + (1 - c) * pi;
    var gt = pi > 2.5 + 1e-9 ? g : 0;
    if (early && gt > 0) gt = Math.min(g, Math.max(0, (e - 2) / k));
    var x = e - k * gt;
    if (x < 0) { x = 0; clamp = true; }
    if (years === null && x <= 2.5 + 1e-9) years = t;
    cum += gt; peak = Math.max(peak, gt); pi = x; path.push(x); pes.push(e); gs.push(gt); mn = Math.min(mn, x);
  }
  var red = pi0 - pi;
  return { path: path, pe: pes, gap: gs, cum: cum, years: years, peak: peak, red: red, ratio: red > 0.05 ? cum / red : null, clamp: clamp, min: mn };
}
var fails = 0;
function ok(cond, msg) { if (!cond) { fails++; console.log('FAIL', msg); } }
function near(a, b, tol, msg) { ok(Math.abs(a - b) <= tol, msg + ' got ' + a + ' want ' + b); }
function f(r) { return 'yrs=' + r.years + ' cum=' + r.cum.toFixed(2) + ' red=' + r.red.toFixed(2) + ' ratio=' + (r.ratio === null ? 'null' : r.ratio.toFixed(3)) + ' peak=' + r.peak + ' min=' + r.min.toFixed(3) + ' clamp=' + r.clamp; }

var a = sim(10, 3, .5, 0, false); console.log('c=0 g=3     ', f(a));
near(a.cum, 15, 1e-9, 'cum 15'); ok(a.years === 5, 'yrs 5'); near(a.ratio, 2, 1e-9, 'ratio 2'); near(a.red, 7.5, 1e-9, 'red 7.5');
var b = sim(10, 1, .5, 0, false); console.log('c=0 g=1     ', f(b));
ok(b.years === 15, 'g=1 yrs 15'); near(b.ratio, 2, 1e-9, 'g=1 ratio 2'); near(b.cum, 15, 1e-9, 'g=1 cum 15');
var c = sim(10, 3, .5, .6, false); console.log('c=.6        ', f(c), 'pe1=' + c.pe[1].toFixed(2), 'pi1=' + c.path[1].toFixed(2), 'pi2=' + c.path[2].toFixed(2));
near(c.pe[1], 5.2, 1e-9, 'pe1 5.20'); near(c.cum, 6, 1e-9, 'cum 6'); near(c.ratio, 0.75, 5e-4, 'ratio .75'); near(c.path[2], 1.18, 1e-9, 'pi2 1.18');
var d = sim(10, 3, .5, .6, true); console.log('c=.6 early  ', f(d), 'pi2=' + d.path[2].toFixed(3));
near(d.cum, 4.36, 1e-9, 'early cum 4.36'); near(d.ratio, 0.545, 1e-9, 'early ratio = 4.36/8 = 0.545 (prose says ~0.55)'); near(d.path[2], 2, 1e-9, 'early pi2=2');
// monotonic in c: weakly non-increasing (staircase)
[false, true].forEach(function (early) {
  var prev = 1e9, row = [];
  for (var ci = 0; ci <= 9; ci++) { var r = sim(10, 3, .5, ci / 10, early); row.push(r.ratio.toFixed(3)); ok(r.ratio <= prev + 1e-4, 'monotone in c early=' + early + ' c=' + ci / 10); prev = r.ratio; }
  console.log('ratio vs c (early=' + early + '):', row.join(' '));
});
// ratio indep of g when c=0 and no clamp
[0.5, 1, 1.5, 2, 3, 4, 5, 6].forEach(function (g) { var r = sim(10, g, .5, 0, false); near(r.ratio, 2, 1e-9, 'indep of g=' + g); });
// where does c=0 ratio differ from 1/k? (clamp cases)
var odd = [];
[3, 4, 5, 6, 8, 10, 12, 15, 20].forEach(function (pi0) { [0.5, 1, 2, 3, 4, 5, 6].forEach(function (g) { [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(function (k) {
  var r = sim(pi0, g, k, 0, false);
  if (r.ratio !== null && Math.abs(r.ratio - 1 / k) > 1e-6) odd.push([pi0, g, k, r.ratio.toFixed(3), 'clamp=' + r.clamp, 'min=' + r.min.toFixed(2)].join(' '));
}); }); });
console.log('c=0 cases with ratio != 1/k:', odd.length, odd.slice(0, 8));
var nul = 0, tot = 0;
[3, 10, 20].forEach(function (pi0) { [0.5, 3, 6].forEach(function (g) { [0.2, 0.5, 1].forEach(function (k) { [0, 0.5, 0.9].forEach(function (c2) { [false, true].forEach(function (e) {
  var r = sim(pi0, g, k, c2, e); tot++; if (r.ratio === null) nul++; r.path.forEach(function (v) { ok(isFinite(v) && v >= 0, 'finite'); });
}); }); }); }); });
console.log('sweep', tot, 'null ratio', nul);
console.log(fails ? 'FAILS ' + fails : 'all ok');
process.exit(fails ? 1 : 0);
