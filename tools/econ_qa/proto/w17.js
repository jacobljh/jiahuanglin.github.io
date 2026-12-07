// w17 prototype: Diamond–Dybvig-style bank run, lesson 17 「挤兑的两个均衡」
// Run: node tools/econ_qa/proto/w17.js
//
// Model (deposits normalised to 1; every depositor holds a claim of face value 1, payable on demand):
//   l  = cash share (earns 0), 1-l = project share: R per unit at t=2, but only ell per unit if liquidated at t=1.
//   x  = share of depositors who demand their money at t=1 (the "queue").
//   Bank pays queue from cash first, then liquidates project units: needs (x-l)+/ell units, has 1-l.
//   x_crit = l + ell*(1-l): the most the bank can pay out at t=1 (all cash + whole project liquidated).
//   queue payoff   run(x)  = min(1, x_crit / x)           (average over the queue; first-come-first-served, money runs out)
//   waiter payoff  wait(x) = ( (l-x)+  +  P'(x) * R ) / (1-x),   P'(x) = max(0, (1-l) - (x-l)+/ell)
//       NOTE the (l-x)+ term: when x<l, cash that nobody asked for is still in the bank at t=2 and goes to the waiters.
//       (The BIBLE spec wrote (1-l)R/(1-x) for x<l, which silently drops that idle cash; fixed here.)
//   for x > x_crit the bank is gone: wait = 0.   At x -> 1 with ell<1: wait = 0 (bank failed before x reaches 1).
//   with ell == 1: x_crit == 1, P'(x) = 1-x, wait == R for x >= l  (limit at x=1 is R) -> no run equilibrium.
//   Closed form of the tipping point (wait = 1 on the decreasing branch x >= l):
//       x_run = ( R(1-l) + R*l/ell - 1 ) / ( R/ell - 1 )
//   Equilibria (patient depositors choose; impatient share f always queue):
//       "calm":  x = f        exists iff wait(f) >= 1  (f <= x_run)  or full insurance
//       "run" :  x = x_bad    exists iff uninsured patient mass > 0 and x_bad > x_run,   x_bad = f + (1-f)(1-c)
//   c = share of deposits covered by insurance (insured depositors get max(1, .) whether they queue or wait -> never run).
//   Insurance cost at state x (insured spread evenly over impatient and patient): c*f*(1-run(x)) + c*(1-f)*max(0, 1-wait(x)).

function xcrit(l, ell) { return l + ell * (1 - l); }
function run(x, l, ell) { var xc = xcrit(l, ell); return x <= xc + 1e-12 ? 1 : xc / x; }
function wait(x, l, ell, R) {
  if (x >= 1 - 1e-12) return ell >= 1 - 1e-12 ? R : 0;
  if (x > xcrit(l, ell) + 1e-12) return 0;
  var cashLeft = Math.max(0, l - x), s = Math.max(0, x - l);
  var P = Math.max(0, (1 - l) - s / ell);
  return (cashLeft + P * R) / (1 - x);
}
function xrun(l, ell, R) { if (ell >= 1 - 1e-12) return Infinity; return (R * (1 - l) + R * l / ell - 1) / (R / ell - 1); }
function xbad(f, c) { return f + (1 - f) * (1 - c); }
function status(p) {
  var l = p.l, ell = p.ell, R = p.R, f = p.f, c = p.c, x = p.x;
  var xb = xbad(f, c), xr = xrun(l, ell, R), xc = xcrit(l, ell);
  var xe = Math.min(Math.max(x, f), xb);
  var verdict;
  if (c >= 1 - 1e-9) verdict = 'no run: insured';
  else if (ell >= 1 - 1e-9) verdict = 'no run: ell=1';
  else if (xe <= xr + 1e-12) verdict = 'no run: calm';
  else verdict = 'run -> ' + xb.toFixed(3) + (xb > xc + 1e-12 ? ' (bank fails)' : ' (bank survives)');
  var cost = c * f * (1 - run(xe, l, ell)) + c * (1 - f) * Math.max(0, 1 - wait(xe, l, ell, R));
  return { xe: xe, xb: xb, xr: xr, xc: xc, run: run(xe, l, ell), wait: wait(xe, l, ell, R), verdict: verdict, cost: cost };
}

// ---- independent brute-force check of wait(x): simulate the bank's t=1 / t=2 books unit by unit ----
function waitBrute(x, l, ell, R) {
  var N = 200000, cash = l, units = 1 - l, owed = x;
  if (x >= 1) return NaN;
  // pay x from cash
  var fromCash = Math.min(cash, owed); cash -= fromCash; owed -= fromCash;
  // sell project units in tiny pieces until owed is covered or units run out
  var dq = (1 - l) / N;
  while (owed > 1e-12 && units > 1e-12) { var q = Math.min(dq, units); var proceeds = q * ell; if (proceeds > owed) { q = owed / ell; proceeds = owed; } units -= q; owed -= proceeds; }
  if (owed > 1e-9) return 0;                       // could not pay the queue: bank failed, waiters get nothing
  return (cash + units * R) / (1 - x);              // leftover idle cash + remaining project, shared by waiters
}

var assert = function (c, m) { if (!c) { console.log('FAIL: ' + m); process.exitCode = 1; } };

// 1. the user's verified default numbers (l=.2, ell=.7, R=1.3)
var d = { l: 0.2, ell: 0.7, R: 1.3 };
console.log('x_crit', xcrit(d.l, d.ell).toFixed(4), ' x_run', xrun(d.l, d.ell, d.R).toFixed(4), ' x_crit(1) bank asset value at maturity', (d.l + (1 - d.l) * d.R).toFixed(3));
[0.1, 0.3, 0.48, 0.5, 0.7, 0.76, 0.9, 1].forEach(function (x) {
  console.log('x=' + x, 'wait=' + wait(x, d.l, d.ell, d.R).toFixed(4), '(brute ' + (x < 1 ? waitBrute(x, d.l, d.ell, d.R).toFixed(4) : '—') + ')', 'run=' + run(x, d.l, d.ell).toFixed(4),
    ' [spec formula without idle cash:', (x < d.l ? ((1 - d.l) * d.R / (1 - x)).toFixed(4) : 'same'), ']');
});

// 2. random-ish grid: closed form == brute force, wait is continuous, monotone, crosses 1 exactly at x_run
var bad = 0, n = 0;
for (var l = 0; l <= 0.6001; l += 0.1) for (var ell = 0.4; ell <= 1.0001; ell += 0.1) for (var R = 1.1; R <= 1.6001; R += 0.1) {
  var xr = xrun(l, ell, R), xc = xcrit(l, ell);
  var prev = null;
  for (var x = 0; x < 0.9995; x += 0.005) {
    var w = wait(x, l, ell, R), wb = waitBrute(x, l, ell, R);
    n++; if (Math.abs(w - wb) > 2e-4) { bad++; if (bad < 5) console.log('MISMATCH', l, ell, R, x, w, wb); }
    assert(isFinite(w) && w >= 0, 'finite wait');
    if (prev !== null && x > l + 0.005) assert(w <= prev + 1e-9, 'wait non-increasing for x>=l  l=' + l + ' ell=' + ell + ' R=' + R + ' x=' + x);
    if (prev !== null && x < l - 0.005) assert(w >= prev - 1e-9, 'wait non-decreasing for x<l');
    prev = w;
  }
  if (ell < 1 - 1e-9) {
    assert(Math.abs(wait(xr, l, ell, R) - 1) < 1e-9, 'wait(x_run)=1  l=' + l + ' ell=' + ell + ' R=' + R + ' got ' + wait(xr, l, ell, R));
    assert(xr > l - 1e-12 && xr < xc + 1e-12, 'x_run in (l, x_crit)');
    assert(wait(xc, l, ell, R) < 1e-9, 'wait(x_crit)=0');
  } else {
    assert(Math.abs(wait(0.99, l, ell, R) - R) < 1e-6 || 0.99 < l, 'ell=1 wait=R beyond l: ' + wait(0.99, l, ell, R));
  }
}
console.log('grid points', n, 'mismatches vs brute force', bad);

// 3. continuity at x=l and at x=x_crit
console.log('wait(l-)=', wait(0.2 - 1e-9, .2, .7, 1.3).toFixed(6), 'wait(l)=', wait(0.2, .2, .7, 1.3).toFixed(6), 'wait(l+)=', wait(0.2 + 1e-9, .2, .7, 1.3).toFixed(6));
console.log('wait(xc-)=', wait(0.76 - 1e-9, .2, .7, 1.3).toExponential(2), 'wait(xc+)=', wait(0.76 + 1e-9, .2, .7, 1.3));

// 4. equilibrium check by brute-force best-response over the uninsured patient run share z in [0,1]
//    x(z) = f + (1-f)(1-c) z ; a z is an equilibrium iff (z=0 and wait>=run) or (z=1 and run>=wait) or (0<z<1 and wait==run)
function equilibria(p) {
  var out = [];
  var u = (1 - p.f) * (1 - p.c);
  var Z = 2000;
  for (var i = 0; i <= Z; i++) {
    var z = i / Z, x = p.f + u * z;
    var gap = wait(x, p.l, p.ell, p.R) - run(x, p.l, p.ell);   // >0 : waiting better
    var ok = false;
    if (u < 1e-12) ok = (i === 0);
    else if (i === 0) ok = gap >= -1e-12;
    else if (i === Z) ok = gap <= 1e-12;
    else { var g2 = wait(p.f + u * (i + 1) / Z, p.l, p.ell, p.R) - run(p.f + u * (i + 1) / Z, p.l, p.ell); ok = (gap >= 0 && g2 < 0); }  // interior crossing (unstable)
    if (ok) out.push(+x.toFixed(3));
  }
  return out;
}
var PRE = {
  base:   { l: 0.20, ell: 0.70, R: 1.30, f: 0.10, c: 0, x: 0.10 },
  liquid: { l: 0.50, ell: 0.90, R: 1.20, f: 0.10, c: 0, x: 0.30 },
  mism:   { l: 0.10, ell: 0.50, R: 1.30, f: 0.15, c: 0, x: 0.40 },
  svb:    { l: 0.05, ell: 0.65, R: 1.10, f: 0.05, c: 0, x: 0.25 },
  ins:    { l: 0.10, ell: 0.50, R: 1.30, f: 0.15, c: 1, x: 0.40 },
  svb6:   { l: 0.05, ell: 0.65, R: 1.10, f: 0.05, c: 0.06, x: 0.25 },
  ell1:   { l: 0.20, ell: 1.00, R: 1.30, f: 0.10, c: 0, x: 0.50 },
  fund:   { l: 0.05, ell: 0.50, R: 1.10, f: 0.30, c: 0, x: 0.30 }
};
Object.keys(PRE).forEach(function (k) {
  var p = PRE[k], s = status(p);
  console.log(k.padEnd(7), JSON.stringify(p));
  console.log('        x_crit=' + s.xc.toFixed(3) + ' x_run=' + (isFinite(s.xr) ? s.xr.toFixed(3) : 'inf') + ' x_bad=' + s.xb.toFixed(3) + ' x_eff=' + s.xe.toFixed(3) +
    ' run=' + s.run.toFixed(3) + ' wait=' + s.wait.toFixed(3) + ' | ' + s.verdict + ' | insurer pays ' + (100 * s.cost).toFixed(1) + ' per 100 | brute-force equilibria x*: ' + JSON.stringify(equilibria(p)));
});

// 5. sweep: the whole x_run / x_crit map for the 4 presets as the lesson text will quote them
console.log('--- x_run for a few (l, ell, R)');
[[.2, .7, 1.3], [.5, .9, 1.2], [.1, .5, 1.3], [.05, .65, 1.1], [.05, .7, 1.1], [.05, .6, 1.1]].forEach(function (a) {
  console.log(a.join(','), 'x_run=' + xrun(a[0], a[1], a[2]).toFixed(4), 'x_crit=' + xcrit(a[0], a[1]).toFixed(4), 'wait(.25)=' + wait(0.25, a[0], a[1], a[2]).toFixed(4), 'maturity value=' + (a[0] + (1 - a[0]) * a[2]).toFixed(3));
});
