// review_19.js — reviewer's independent re-derivation of lesson 19 (Minsky three-type model). Written from the prose spec.
// Run: node tools/econ_qa/proto/review_19.js
// 101 borrowers, s_i = 0.20 + 0.40*i/100.  L_t = 2.5*(1+a)^t, shock from year ts: r = 3% + dr, L -> L/(1-d).
// hedge: s >= (r+1/T)L ; speculative: r*L <= s < (r+1/T)L ; ponzi: s < r*L.  (1e-9 tolerance as in the lesson.)
var fails = 0;
function ok(c, m) { if (!c) { fails++; console.log('FAIL', m); } }
function near(a, b, tol, m) { ok(Math.abs(a - b) <= tol, m + ' got ' + a + ' want ' + b); }
function classify(L, r, T) {
  var h = 0, sp = 0, po = 0, th = r * L, tf = (r + 1 / T) * L;
  for (var i = 0; i <= 100; i++) {
    var s = 0.20 + 0.40 * i / 100;
    if (s >= tf - 1e-9) h++; else if (s >= th - 1e-9) sp++; else po++;
  }
  return { h: h, sp: sp, po: po };
}
function pc(n) { return (n / 101 * 100).toFixed(1); }
function st(t, a, T, dr, d, shock) { var L = 2.5 * Math.pow(1 + a, t) / (shock ? 1 - d : 1), r = 0.03 + (shock ? dr : 0); var c = classify(L, r, T); c.L = L; c.r = r; return c; }
function fm(c) { return pc(c.h) + '/' + pc(c.sp) + '/' + pc(c.po); }

// --- BIBLE reference values (default T=20) ---
console.log('t=0 :', fm(classify(2.5, .03, 20)));
console.log('t=15 r=3% L=2.5*1.05^15:', fm(classify(2.5 * Math.pow(1.05, 15), .03, 20)));
console.log('t=15 r=7%:', fm(classify(2.5 * Math.pow(1.05, 15), .07, 20)));
console.log('t=20 r=7%:', fm(classify(2.5 * Math.pow(1.05, 20), .07, 20)));
ok(fm(classify(2.5, .03, 20)) === '100.0/0.0/0.0', 't0');
ok(fm(classify(2.5 * Math.pow(1.05, 15), .03, 20)) === '46.5/53.5/0.0', 't15 r3');
ok(fm(classify(2.5 * Math.pow(1.05, 15), .07, 20)) === '0.0/59.4/40.6', 't15 r7');
ok(fm(classify(2.5 * Math.pow(1.05, 20), .07, 20)) === '0.0/33.7/66.3', 't20 r7');

// --- lesson prose numbers ---
var row = [];
[0, 5, 10, 15, 20].forEach(function (t) { var c = st(t, .05, 20, .04, 0, false); row.push('t=' + t + ' hedge ' + pc(c.h) + ' spec ' + pc(c.sp) + ' ponzi ' + pc(c.po)); });
console.log('a=5% no shock:', row.join(' | '));
var sp = []; for (var t = 0; t <= 30; t++) sp.push(st(t, .05, 20, .04, 0, false).sp);
var mx = Math.max.apply(null, sp), mt = sp.indexOf(mx); console.log('spec peak', pc(mx), 'at t=' + mt, ' spec@15', pc(sp[15]), '@20', pc(sp[20]), '@23', pc(sp[23]), '@24', pc(sp[24]));
var pot = []; [0, 5, 10, 15, 20].forEach(function (t) { pot.push('t=' + t + ' ' + pc(st(t, .05, 20, .04, 0, true).po)); }); console.log('counterfactual ponzi (dr=4):', pot.join(' | '));
console.log('default 15 w/ shock:', fm(st(15, .05, 20, .04, 0, true)), ' L=', st(15, .05, 20, .04, 0, true).L.toFixed(3));
console.log('a=0 shock t=15 :', fm(st(15, 0, 20, .04, 0, true)));
console.log('T=30 default   :', fm(st(15, .05, 30, .04, 0, true)));
console.log('debt-deflation (a=5,T=20,ts=15,dr=2,d=10) t=15:', fm(st(15, .05, 20, .02, .10, true)));
ok(pc(st(15, .05, 20, .02, .10, true).po) === '22.8', 'deflation ponzi 22.8');
ok(fm(st(15, .05, 20, .02, .10, true)) === '5.9/71.3/22.8', 'deflation triple');
ok(fm(st(15, 0, 20, .04, 0, true)) === '75.2/24.8/0.0', 'a=0 triple');
ok(fm(st(15, .05, 30, .04, 0, true)) === '15.8/43.6/40.6', 'T=30 triple (hedge 15.8, ponzi 40.6)');
ok(pot.join('|') === 't=0 0.0|t=5 5.9|t=10 21.8|t=15 40.6|t=20 66.3', 'counterfactual chain');
ok(pc(sp[15]) === '53.5' && pc(sp[20]) === '82.2' && pc(mx) === '92.1' && mt === 23, 'spec path numbers');

// --- monotonicity ---
var tolm = 0;
for (var T = 5; T <= 30; T += 5) {
  var prev = null;
  for (var L = 0.5; L <= 12; L += 0.25) for (var r = 0; r <= 0.12; r += 0.01) {
    var c = classify(L, r, T);
    ok(c.h + c.sp + c.po === 101, 'sum 101');
    if (L > 0.5) { var p = classify(L - 0.25, r, T); ok(c.h <= p.h && c.po >= p.po, 'L monotone (hedge down, ponzi up) T=' + T + ' L=' + L + ' r=' + r); }
    if (r > 0) { var q = classify(L, r - 0.01, T); ok(c.h <= q.h && c.po >= q.po, 'r monotone'); }
  }
}
// T monotone: longer T => hedge up (weakly); ponzi independent of T
for (var L2 = 1; L2 <= 10; L2 += 0.5) for (var r2 = 0.01; r2 <= 0.1; r2 += 0.01) {
  var base = classify(L2, r2, 5);
  for (var T2 = 6; T2 <= 30; T2++) { var cc = classify(L2, r2, T2); ok(cc.h >= base.h - 0 && cc.po === base.po, 'T monotone / ponzi indep of T'); base = cc; }
}
// speculation hump in L (fixed r=3%, T=20)
var hs = []; for (var L3 = 0.5; L3 <= 14; L3 += 0.5) hs.push(classify(L3, .03, 20).sp);
var mxs = Math.max.apply(null, hs), ix = hs.indexOf(mxs), up = true, down = true;
for (var k = 1; k <= ix; k++) if (hs[k] < hs[k - 1]) up = false;
for (var k2 = ix + 1; k2 < hs.length; k2++) if (hs[k2] > hs[k2 - 1]) down = false;
console.log('spec hump in L: peak at L=' + (0.5 + 0.5 * ix) + ' up=' + up + ' down=' + down);
ok(up && down, 'speculative is single-peaked in L');
console.log(fails ? 'FAILS ' + fails : 'all ok');
process.exit(fails ? 1 : 0);
