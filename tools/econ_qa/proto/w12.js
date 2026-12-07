// w12 prototype: multitask moral hazard (Holmström–Milgrom flavour), lesson 12 「奖励你量得到的」
// Agent: max_{e1,e2>=0}  b*e1 + m*e2 - 1/2 (e1^2 + 2 s e1 e2 + e2^2)      (cost convex iff |s|<1)
// Principal: V = e1 + lam*e2 ; net = V - b*e1 (pay b per unit of MEASURED output only).
// This file (1) re-derives the closed form, (2) checks it against an independent brute-force agent search,
// (3) finds b* both ways, (4) prints the numbers quoted in the lesson. Run: node tools/econ_qa/proto/w12.js

// ---- closed form with KKT corner handling (what the widget uses) ----
function resp(b, s, m) {
  var d = 1 - s * s, e1 = (b - s * m) / d, e2 = (m - s * b) / d;
  if (e1 < 0) { e1 = 0; e2 = m; }          // b <= s*m : measured task not worth starting
  else if (e2 < 0) { e2 = 0; e1 = b; }     // b >= m/s : unmeasured task crowded out completely
  return { e1: e1, e2: e2 };
}
function outcome(b, s, m, lam) {
  var r = resp(b, s, m), V = r.e1 + lam * r.e2, pay = b * r.e1;
  return { e1: r.e1, e2: r.e2, V: V, pay: pay, net: V - pay };
}
function bestB(s, m, lam, step) {
  step = step || 0.005;
  var N = Math.round(2 / step), best = null, vals = [];
  for (var i = 0; i <= N; i++) { var b = i * step, o = outcome(b, s, m, lam); vals.push(o.net); if (!best || o.net > best.net + 1e-9) best = { b: b, net: o.net, o: o }; }
  // flat set: all b whose net equals max (within 1e-9), reported as [lo, hi]
  var lo = null, hi = null;
  for (i = 0; i <= N; i++) if (vals[i] >= best.net - 1e-9) { if (lo === null) lo = i * step; hi = i * step; }
  best.lo = lo; best.hi = hi; return best;
}

// ---- independent brute force for the agent ----
function U(e1, e2, b, s, m) { return b * e1 + m * e2 - 0.5 * (e1 * e1 + 2 * s * e1 * e2 + e2 * e2); }
function bruteResp(b, s, m) {
  var best = { u: -1e18, e1: 0, e2: 0 }, st = 0.01, E = 12;
  for (var x = 0; x <= E; x += st) for (var y = 0; y <= E; y += st) { var u = U(x, y, b, s, m); if (u > best.u) best = { u: u, e1: x, e2: y }; }
  var c = best; st = 0.0005;
  for (x = Math.max(0, c.e1 - 0.02); x <= c.e1 + 0.02; x += st) for (y = Math.max(0, c.e2 - 0.02); y <= c.e2 + 0.02; y += st) { var u2 = U(x, y, b, s, m); if (u2 > best.u) best = { u: u2, e1: x, e2: y }; }
  return best;
}

// 1. agent response: closed form vs brute force over a random-ish (LCG) parameter set + the corners
var seed = 12345; function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
var maxErr = 0, n = 0, worst = null;
var cases = [[0.3, 0, 0.3], [0.5, 0.5, 0.3], [0.1, 0.8, 0.3], [0.24, 0.8, 0.3], [0.3, 0.8, 0.3], [0.5, 0.8, 0.3], [1.0, 0.8, 0.3], [2, 0.9, 1], [0.95, 0.9, 1], [0.0, 0.5, 0.0], [0.4, 0.3, 0]];
for (var k = 0; k < 40; k++) cases.push([+(rnd() * 2).toFixed(2), +(rnd() * 0.9).toFixed(2), +rnd().toFixed(2)]);
cases.forEach(function (c) {
  var cf = resp(c[0], c[1], c[2]), bf = bruteResp(c[0], c[1], c[2]);
  var err = Math.max(Math.abs(cf.e1 - bf.e1), Math.abs(cf.e2 - bf.e2)); n++;
  if (err > maxErr) { maxErr = err; worst = { c: c, cf: cf, bf: bf }; }
  // closed form must also not be beaten by brute force in utility
  var uCF = U(cf.e1, cf.e2, c[0], c[1], c[2]); if (bf.u > uCF + 1e-6) console.log('  closed form beaten!', c, uCF, bf.u);
});
console.log('agent best response: closed form vs brute force over', n, 'cases; max |Δe| =', maxErr.toFixed(4), JSON.stringify(worst && worst.c));

// 2. principal b*: closed-form agent vs brute-force agent on a coarse b grid
function bestBBrute(s, m, lam, step) {
  var best = null; for (var b = 0; b <= 2.0001; b += step) { var r = bruteResp(b, s, m), V = r.e1 + lam * r.e2, net = V - b * r.e1; if (!best || net > best.net + 1e-4) best = { b: b, net: net }; } return best;
}
console.log('\nprincipal b*: closed-form (grid 0.005, smallest argmax)  vs  brute-force agent (grid 0.05)');
var presets = [
  ['s=0   λ=1', 0, 0.3, 1], ['s=0.5 λ=1', 0.5, 0.3, 1], ['s=0.8 λ=1', 0.8, 0.3, 1], ['s=0.5 λ=3', 0.5, 0.3, 3], ['s=0.8 λ=3', 0.8, 0.3, 3], ['s=0   λ=3', 0, 0.3, 3]
];
presets.forEach(function (p) {
  var cf = bestB(p[1], p[2], p[3]), bf = bestBBrute(p[1], p[2], p[3], 0.05);
  console.log(p[0].padEnd(12), 'CF b*=', cf.b.toFixed(3), 'net', cf.net.toFixed(4), 'flat b∈[', cf.lo.toFixed(3), ',', cf.hi.toFixed(3), ']   BF b*=', bf.b.toFixed(2), 'net', bf.net.toFixed(4), '  net(b=0)=', outcome(0, p[1], p[2], p[3]).net.toFixed(4), ' start-test s(λ+m)=', (p[1] * (p[3] + p[2])).toFixed(3));
});

// 3. the numbers quoted in the lesson (presets with b = 0.5 as the 'intuitive' reward)
console.log('\nper-preset detail at b=0.5 and at b* (m=0.3):');
presets.slice(0, 4).forEach(function (p) {
  var o = outcome(0.5, p[1], p[2], p[3]), o0 = outcome(0, p[1], p[2], p[3]), cf = bestB(p[1], p[2], p[3]);
  console.log(p[0], '| b=0: e1', o0.e1.toFixed(3), 'e2', o0.e2.toFixed(3), 'V', o0.V.toFixed(3), 'net', o0.net.toFixed(3),
    '| b=.5: e1', o.e1.toFixed(3), 'e2', o.e2.toFixed(3), 'V', o.V.toFixed(3), 'pay', o.pay.toFixed(3), 'net', o.net.toFixed(3),
    '| b*', cf.b.toFixed(3), 'e1', cf.o.e1.toFixed(3), 'e2', cf.o.e2.toFixed(3), 'V', cf.o.V.toFixed(3), 'net', cf.net.toFixed(3));
});

// 4. interior vs corner: closed-form net for s=0.5, λ=1 (m=0.3): net(b) = (-b^2 + 0.65 b + 0.15)/0.75 on [0.15, 0.6]
var b50 = 0.325; console.log('\nanalytic s=.5 λ=1 interior optimum b=', b50, 'net=', ((-b50 * b50 + 0.65 * b50 + 0.15) / 0.75).toFixed(4), '(grid says', bestB(0.5, 0.3, 1).net.toFixed(4) + ')');

// 5. starting-condition check: local derivative of net just above b=s*m  ==  (1 - s*m - λ*s)/(1-s^2)
console.log('\nstart-of-reward slope check (s,m,λ): numeric vs formula');
[[0.5, 0.3, 1], [0.8, 0.3, 1], [0.5, 0.3, 3], [0.3, 0.5, 2], [0.2, 0.6, 0.5]].forEach(function (c) {
  var s = c[0], m = c[1], lam = c[2], b0 = s * m, h = 1e-6;
  var num = (outcome(b0 + h, s, m, lam).net - outcome(b0, s, m, lam).net) / h, f = (1 - s * m - lam * s) / (1 - s * s);
  console.log(c.join(','), 'numeric', num.toFixed(4), 'formula', f.toFixed(4));
});

// 6. does the 'start test' s(λ+m) >= 1 predict b*=0 across the slider ranges? list exceptions (other local max at corner region b=0.5)
var excep = 0, tot = 0;
for (var s = 0.05; s <= 0.9001; s += 0.05) for (var m = 0.05; m <= 1.0001; m += 0.05) for (var lam = 0.5; lam <= 3.0001; lam += 0.25) {
  var bb = bestB(s, m, lam, 0.01), test = s * (lam + m) >= 1; tot++;
  if (test && bb.b > 1e-9) { excep++; if (excep <= 6) console.log('  exception: s', s.toFixed(2), 'm', m.toFixed(2), 'λ', lam, '-> b*', bb.b.toFixed(2), 'e2', bb.o.e2.toFixed(3), 'net', bb.net.toFixed(3)); }
}
console.log('start-test says b*=0 but the global argmax is >0 in', excep, 'of', tot, 'grid points (those are the corner-region competitors, e2→0, net = b−b²)');

// 7. finite / sanity sweeps for KPI text: no NaN across slider ranges
var bad = 0; for (var bb2 = 0; bb2 <= 2.0001; bb2 += 0.1) for (var s2 = 0; s2 <= 0.9001; s2 += 0.1) for (var m2 = 0; m2 <= 1.0001; m2 += 0.25) for (var l2 = 0.5; l2 <= 3.0001; l2 += 0.5) { var o2 = outcome(bb2, s2, m2, l2); if (![o2.e1, o2.e2, o2.V, o2.net].every(isFinite)) bad++; }
console.log('non-finite outcomes in slider sweep:', bad);
