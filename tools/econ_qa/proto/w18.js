// w18 prototype: 把通胀压下来要付多少代价 — expectations-augmented Phillips curve + adaptive/anchored expectations.
// Run: node tools/econ_qa/proto/w18.js   (prints checks; exits non-zero on a failed assertion)
//
// Model (示意 numbers, not data), year t = 1..N, year 0 = the starting point (π_0 given, π^e_0 shown = π_0):
//   π^e_t = c·π* + (1−c)·π_{t−1}                       (expectations: a share c anchored on the target, the rest backward-looking)
//   g_t   = g  if π_{t−1} > π* + 0.5 else 0            (policy holds the unemployment gap g while LAST year's inflation was still > π*+0.5)
//           [optional 「提前松手」 : g_t = min(g, max(0, (π^e_t − π*)/κ)) — never push inflation below the target]
//   π_t   = max(0, π^e_t − κ·g_t)                      (Phillips curve with expectations; floor at 0 because the toy has no deflation)
// Sacrifice ratio = Σ g_t ÷ (π_0 − π_N)  (achieved reduction at the END of the simulation, not π_0 − π*).
// SPEC CHANGES vs BIBLE: horizon N = 20 years (spec said 15) so that the gentle preset g = 1 (reaches π*+0.5 exactly in year 15)
//   has room to settle; an optional switch 「提前松手」 is added to show the c>0 undershoot is a policy-rule artefact.
// Closed forms used in the prose: x_t = π_t − π*;  x_t = (1−c)·x_{t−1} − κ·g_t  ⇒ if g held forever, x → −κg/c (undershoot).
//   c = 0 : π falls by κ·g each year while policy is on ⇒ ratio = Σg / (κ·Σg) = 1/κ exactly.

var STAR = 2, BAND = 0.5, N = 20;
function sim(p) {
  var pi = [p.pi0], pe = [p.pi0], gp = [0], clamped = false, cum = 0, years = null, minPi = p.pi0, on = 0;
  for (var t = 1; t <= N; t++) {
    var e = p.c * STAR + (1 - p.c) * pi[t - 1];
    var trig = pi[t - 1] > STAR + BAND + 1e-9;
    var g = trig ? p.g : 0;
    if (trig && p.early) g = Math.min(p.g, Math.max(0, (e - STAR) / p.kappa));
    var raw = e - p.kappa * g, x = raw;
    if (x < 0) { x = 0; clamped = true; }
    pe.push(e); gp.push(g); pi.push(x); cum += g; if (g > 0) on++;
    if (years === null && x <= STAR + BAND + 1e-9) years = t;
    if (x < minPi) minPi = x;
  }
  var red = p.pi0 - pi[N];
  return { pi: pi, pe: pe, gap: gp, cum: cum, years: years, red: red, ratio: red > 0.05 ? cum / red : null, peak: Math.max.apply(null, gp), minPi: minPi, clamped: clamped, on: on };
}
function show(label, p) {
  var r = sim(p);
  console.log(label, 'years=' + r.years, 'cum=' + r.cum.toFixed(3), 'red=' + r.red.toFixed(3), 'ratio=' + (r.ratio === null ? '—' : r.ratio.toFixed(3)),
    'peak=' + r.peak.toFixed(2), 'min=' + r.minPi.toFixed(3), 'piN=' + r.pi[N].toFixed(3), 'clamp=' + r.clamped, 'path=' + r.pi.slice(0, 8).map(function (v) { return v.toFixed(2); }).join(' '));
  return r;
}
var fails = 0;
function ok(cond, msg) { if (!cond) { fails++; console.log('FAIL', msg); } }
function near(x, y, tol, msg) { ok(Math.abs(x - y) <= (tol || 1e-6), msg + ' got ' + x + ' want ' + y); }
function P(o) { var d = { pi0: 10, g: 3, kappa: 0.5, c: 0, early: false }; for (var k in o) d[k] = o[k]; return d; }

// ---- cross-check from the BIBLE: c=0, g=3, κ=0.5, π0=10 ----
var a = show('c=0 g=3     ', P({}));
near(a.pi[1], 8.5, 1e-9, 'π1'); near(a.pi[2], 7, 1e-9, 'π2'); near(a.pi[5], 2.5, 1e-9, 'π5');
ok(a.years === 5, 'years 5'); near(a.cum, 15, 1e-9, 'cum 15'); near(a.ratio, 2, 1e-9, 'ratio = 1/κ');
near(a.pi[N], 2.5, 1e-9, 'stays at 2.5 (no anchor)');
// ---- ratio = 1/κ for ANY g when c = 0, any κ ----
[0.5, 1, 2, 3, 4.5, 6].forEach(function (g) { var r = sim(P({ g: g })); near(r.ratio, 2, 1e-9, 'c=0 ratio indep of g (g=' + g + ')'); });
[0.25, 0.4, 0.5, 0.8, 1].forEach(function (k) { var r = sim(P({ kappa: k, g: 2 })); near(r.ratio, 1 / k, 1e-9, 'c=0 ratio = 1/κ (κ=' + k + ')'); });
// ---- gentle preset ----
var b = show('c=0 g=1     ', P({ g: 1 }));
ok(b.years === 15, 'gentle: reaches band in year 15'); near(b.cum, 15, 1e-9, 'gentle cum 15'); near(b.ratio, 2, 1e-9, 'gentle ratio 2'); near(b.peak, 1, 1e-9, 'gentle peak');
// ---- credibility ----
var c6 = show('c=.6 g=3    ', P({ c: 0.6 }));
near(c6.pi[1], 3.7, 1e-9, 'c.6 π1'); near(c6.pi[2], 1.18, 1e-9, 'c.6 π2 (undershoot)'); ok(c6.minPi < STAR, 'undershoot below target');
near(c6.cum, 6, 1e-9, 'c.6 cum'); ok(c6.years === 2, 'c.6 years 2');
var c6e = show('c=.6 early  ', P({ c: 0.6, early: true }));
near(c6e.pi[2], 2, 1e-9, 'c.6 early π2 = target'); near(c6e.cum, 3 + 1.36, 1e-9, 'c.6 early cum');
var c6g1 = show('c=.6 g=1    ', P({ c: 0.6, g: 1 }));
// ---- ratio weakly decreasing in c (a STAIRCASE without 「提前松手」: policy runs in whole years, so c = 0.4…0.7 all need 2 years → 0.75;
//      the residue below 1e-5 is just how far the undershoot has re-converged at year 20) ----
[false, true].forEach(function (early) {
  var prev = Infinity;
  [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].forEach(function (c) {
    var r = sim(P({ c: c, early: early })); console.log('  early=' + early, 'c=' + c, 'years=' + r.years, 'cum=' + r.cum.toFixed(3), 'ratio=' + r.ratio.toFixed(3), 'min=' + r.minPi.toFixed(2));
    ok(r.ratio <= prev + 1e-5, 'ratio non-increasing in c, up to float-level convergence residue (early=' + early + ' c=' + c + ')'); prev = r.ratio;
  });
});
// ---- sweep for NaN / clamps / nulls across the slider grid ----
var worst = 0, nulls = 0, clampN = 0, tot = 0;
[3, 6, 10, 15, 20].forEach(function (pi0) { [0.5, 1, 3, 6].forEach(function (g) { [0.2, 0.5, 1].forEach(function (k) { [0, 0.3, 0.6, 0.9].forEach(function (c) { [false, true].forEach(function (early) {
  var r = sim({ pi0: pi0, g: g, kappa: k, c: c, early: early }); tot++;
  r.pi.concat(r.pe, r.gap).forEach(function (v) { ok(isFinite(v) && v >= 0, 'finite & >=0'); });
  if (r.ratio === null) nulls++; else ok(isFinite(r.ratio) && r.ratio >= -1e-9, 'ratio finite ' + r.ratio);
  if (r.clamped) clampN++;
  ok(r.cum >= 0, 'cum>=0');
}); }); }); }); });
console.log('sweep', tot, 'cases; ratio null in', nulls, '; clamped in', clampN);
// ---- independent re-derivation of the c=0.6 path from the closed form x_t = (1−c)x_{t−1} − κg ----
var x = 8; x = 0.4 * x - 0.5 * 3; near(x + 2, 3.7, 1e-9, 'closed form t1'); x = 0.4 * x - 0.5 * 3; near(x + 2, 1.18, 1e-9, 'closed form t2');
// if g were held forever, x → −κg/c
var xs = 8; for (var i = 0; i < 200; i++) xs = 0.4 * xs - 1.5; near(xs, -1.5 / 0.6, 1e-9, 'fixed point −κg/c');
// ---- extreme: g big + κ big + c high ⇒ clamp ----
var ex = show('clamp case  ', { pi0: 3, g: 6, kappa: 1, c: 0.9, early: false }); ok(ex.clamped, 'clamp case clamps');
console.log(fails ? ('FAILED ' + fails) : 'ALL OK'); process.exit(fails ? 1 : 0);
