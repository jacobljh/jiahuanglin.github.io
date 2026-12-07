// review_23.js — reviewer's independent re-derivation of lesson 23's widget 「新闻体检仪」 (agent-level brute force, not copied from the lesson or proto/w23.js).
// Run: node tools/econ_qa/proto/review_23.js
// Method: every buyer q has value vD(q)=100+(100-q)/ed, every seller q has cost cS(q)=100+(q-100)/es.
//   A policy fixes (who trades, at what buyer-price pc / seller-price pp); surplus is summed over agents with a fine midpoint grid.
//   Then the widget's own script is run inside a DOM stub, its solve() is compared with the brute force, and every UI string is scanned for NaN/undefined/Infinity.
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var FILE = path.join(__dirname, '../../../all_lessons/economics/lessons/23_finale.html');
var html = fs.readFileSync(FILE, 'utf8');
var script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
var fails = 0;
function ok(c, m) { if (!c) { fails++; console.log('FAIL', m); } }
function near(a, b, tol, m) { var e = Math.abs(a - b) / Math.max(1, Math.abs(a), Math.abs(b)); ok(e <= tol, m + ' got ' + a + ' want ' + b + ' relerr ' + e); return e; }

// ---------- DOM stub ----------
var els = {}, handlers = {};
function mkEl(id) {
  var o = { id: id, value: '', textContent: '', className: '', style: {}, clientWidth: 700, width: 0, height: 0, listeners: {},
    addEventListener: function (t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); },
    getContext: function () { return ctxStub; } };
  return o;
}
var ctxStub = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return function () { return { width: 10 }; }; }, set: function (t, k, v) { t[k] = v; return true; } });
var doc = { getElementById: function (id) { if (!els[id]) { els[id] = mkEl(id); if (/^w23-(ed|es)$/.test(id)) { els[id].min = 0.1; els[id].max = 3; } } return els[id]; } };
var win = { devicePixelRatio: 2, addEventListener: function () { } };
['w23-ed', 'w23-es', 'w23-s'].forEach(function (id) { doc.getElementById(id); });
els['w23-ed'].value = '0.5'; els['w23-es'].value = '0.5'; els['w23-s'].value = '20';
var hook = script.replace(/resize\(\); compute\(\);\s*\}\)\(\);\s*$/, 'resize(); compute(); window.__t = {solve:solve, six:six, compute:compute, setPol:function(p){pol=p;}, setLong:function(l){isLong=l;}, get cur(){return cur;}};})();');
ok(hook !== script, 'hook injected');
var sandbox = { document: doc, window: win, Math: Math, console: console, isFinite: isFinite, String: String, Object: Object };
sandbox.window.window = win;
vm.createContext(sandbox);
vm.runInContext(hook, sandbox);
var T = win.__t;

// ---------- brute-force agent-level model ----------
var N = 40000;
function vD(q, ed) { return 100 + (100 - q) / ed; }
function cS(q, es) { return 100 + (q - 100) / es; }
function sumOver(f, a, b) { if (b <= a) return 0; var h = (b - a) / N, s = 0, i; for (i = 0; i < N; i++) s += f(a + (i + 0.5) * h); return s * h; }
function Dq(p, ed) { return Math.max(0, 100 - ed * (p - 100)); }
function Sq(p, es) { return Math.max(0, 100 + es * (p - 100)); }
function bisect(f, lo, hi) { for (var i = 0; i < 200; i++) { var m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }
var CS0 = function (ed) { return sumOver(function (q) { return vD(q, ed) - 100; }, 0, 100); };
var PS0 = function (es) { return sumOver(function (q) { return 100 - cS(q, es); }, 0, 100); };
function brute(pol, ed, es, S) {
  var t = 100 * S, o = {}, Q, pc, pp, rand = 0;
  if (S < 0.0005) { return { Q: 100, dCS: 0, dPS: 0, dG: 0, dwl: 0, mis: 0 }; }
  if (pol === 'ceiling') { pc = pp = 100 - t; var qd = Dq(pc, ed), qs = Sq(pc, es); Q = Math.min(qd, qs); if (Q > 0) rand = Q * (sumOver(function (q) { return vD(q, ed); }, 0, qd) / qd - pc) - sumOver(function (q) { return vD(q, ed) - pc; }, 0, Q); o.gap = qd - qs; }
  else if (pol === 'floor') { pc = pp = 100 + t; var qd2 = Dq(pc, ed), qs2 = Sq(pc, es); Q = Math.min(qd2, qs2); if (Q > 0) rand = Q * (pp - sumOver(function (q) { return cS(q, es); }, 0, qs2) / qs2) - sumOver(function (q) { return pp - cS(q, es); }, 0, Q); o.gap = qs2 - qd2; }
  else if (pol === 'tax' || pol === 'subsidy') {
    var sg = pol === 'tax' ? 1 : -1;
    // Q is where vD(Q) - cS(Q) = sg*t, Q>=0
    var f = function (q) { return (vD(q, ed) - cS(q, es)) - sg * t; };
    if (sg > 0 && f(0) <= 0) Q = 0; else Q = bisect(function (q) { return f(q); }, 0, 1000);
    pc = vD(Q, ed); pp = pc - sg * t;
  }
  o.Q = Q; o.pc = pc; o.pp = pp;
  var cs = Q > 0 ? sumOver(function (q) { return vD(q, ed) - pc; }, 0, Q) : 0, ps = Q > 0 ? sumOver(function (q) { return pp - cS(q, es); }, 0, Q) : 0;
  if (pol === 'tax' && Q === 0) { cs = ps = 0; }
  o.dCS = cs - CS0(ed); o.dPS = ps - PS0(es); o.dG = Q > 0 ? (pc - pp) * Q : 0; o.dwl = -(o.dCS + o.dPS + o.dG); o.mis = rand;
  return o;
}
function bruteTariff(ed, es, S) {
  var m = 0.4, t = 100 * S;
  var D = function (p) { return 100 - ed * (p - 100); }, Sd = function (p) { return (1 - m) * (100 + es * (p - 100)); };
  var imp = function (p) { return D(p) - Sd(p); };
  if (S < 0.0005) return { dCS: 0, dPS: 0, dG: 0, dwl: 0, pdom: 100 };
  var p = 100 + t, prohib = false;
  if (imp(p) < 0) { p = bisect(function (x) { return imp(x); }, 100, 100 + t); prohib = true; }
  var dCS = -sumOver(D, 100, p) , dPS = sumOver(Sd, 100, p);
  var dG = prohib ? 0 : t * imp(p);
  return { dCS: dCS, dPS: dPS, dG: dG, dwl: -(dCS + dPS + dG), pdom: p, prohib: prohib, imports: imp(p) };
}

// ---------- 1. compare widget solve() vs brute ----------
var EDS = [0.1, 0.4, 1, 3], ESS = [0.1, 0.5, 1.5, 3], SS = [0, 0.1, 0.2, 0.35, 0.5], MUL = [1, 2.5];
var n = 0, maxe = 0;
['ceiling', 'floor', 'tax', 'subsidy'].forEach(function (pol) {
  EDS.forEach(function (e0) { ESS.forEach(function (s0) { SS.forEach(function (S) { MUL.forEach(function (k) {
    var ed = e0 * k, es = s0 * k, r = T.solve(pol, ed, es, S), b = brute(pol, ed, es, S); n++;
    var tag = pol + ' ed=' + ed + ' es=' + es + ' S=' + S;
    maxe = Math.max(maxe, near(r.Q, b.Q, 1e-6, 'Q ' + tag), near(r.dCS, b.dCS, 1e-5, 'dCS ' + tag), near(r.dPS, b.dPS, 1e-5, 'dPS ' + tag), near(r.dG, b.dG, 1e-6, 'dG ' + tag));
    near(r.dwl, Math.max(0, b.dwl), 1e-5, 'dwl ' + tag);
    ok(r.dwl >= 0, 'dwl>=0 ' + tag);
    near(r.dCS + r.dPS + r.dG, -r.dwl, 1e-9, 'conservation ' + tag);
    if (b.mis !== undefined && (pol === 'ceiling' || pol === 'floor') && !r.collapsed) near(r.mis, -b.mis, 1e-5, 'random-rationing loss ' + tag);
    if ((pol === 'ceiling' || pol === 'floor') && S >= 0.0005) { near(r.gap, b.gap, 1e-9, 'gap ' + tag); }
    if (pol === 'ceiling' && S >= 0.0005) ok(Math.abs(r.pc - (100 - 100 * S)) < 1e-9, 'ceiling price');
  }); }); }); });
});
EDS.forEach(function (e0) { ESS.forEach(function (s0) { SS.forEach(function (S) { MUL.forEach(function (k) {
  var ed = e0 * k, es = s0 * k, r = T.solve('tariff', ed, es, S), b = bruteTariff(ed, es, S); n++;
  var tag = 'tariff ed=' + ed + ' es=' + es + ' S=' + S;
  near(r.dCS, b.dCS, 1e-5, 'dCS ' + tag); near(r.dPS, b.dPS, 1e-5, 'dPS ' + tag); near(r.dG, b.dG, 1e-6, 'dG ' + tag); near(r.dwl, Math.max(0, b.dwl), 1e-5, 'dwl ' + tag); near(r.pc, b.pdom, 1e-7, 'pdom ' + tag);
  ok(r.dwl >= 0, 'dwl>=0 ' + tag); ok(r.imports >= -1e-9, 'imports>=0 ' + tag);
  if (S >= 0.0005) { var ua = 40 / (ed + 0.6 * es); ok(r.prohib === (100 * S >= ua), 'prohib flag ' + tag + ' ua=' + ua); if (r.prohib) { ok(r.dG === 0, 'prohib gov=0'); near(r.pc, 100 + ua, 1e-9, 'price capped at autarky ' + tag); ok(Math.abs(r.imports) < 1e-9, 'imports 0'); } }
  near(r.dCS + r.dPS + r.dG, -r.dwl, 1e-9, 'conservation ' + tag);
}); }); }); });
console.log('widget solve() vs agent-level brute force:', n, 'combos, max rel err (Q,dCS,dPS,dG) =', maxe.toExponential(2));

// ---------- 2. scaling claims: force doubling -> DWL x4; short->long -> x2.5 ----------
['ceiling', 'floor', 'tax', 'subsidy', 'tariff'].forEach(function (pol) {
  var a = T.solve(pol, 0.5, 0.5, 0.1), b = T.solve(pol, 0.5, 0.5, 0.2), c = T.solve(pol, 1.25, 1.25, 0.2);
  console.log(pol.padEnd(8), 'S10%->20% dwl', a.dwl.toFixed(2), '->', b.dwl.toFixed(2), 'x' + (b.dwl / a.dwl).toFixed(3), '| short->long (S=20%) dwl', b.dwl.toFixed(2), '->', c.dwl.toFixed(2), 'x' + (c.dwl / b.dwl).toFixed(3));
  near(b.dwl / a.dwl, 4, 1e-9, pol + ' x4'); near(c.dwl / b.dwl, 2.5, 1e-9, pol + ' x2.5');
});

// ---------- 3. prose numbers ----------
function R(pol, ed, es, S, lg) { var k = lg ? 2.5 : 1; return T.solve(pol, ed * k, es * k, S); }
function show(tag, r) { console.log(tag.padEnd(34), 'pc', r.pc.toFixed(2), 'pp', r.pp.toFixed(2), 'Q', r.Q.toFixed(2), 'gap', r.gap.toFixed(2), 'dCS', r.dCS.toFixed(1), 'dPS', r.dPS.toFixed(1), 'dG', r.dG.toFixed(1), 'dwl', r.dwl.toFixed(2), 'mis', r.mis.toFixed(1), 'randCS', (r.dCS - r.mis).toFixed(1)); }
show('default ceiling ed=es=.5 S20', R('ceiling', .5, .5, .2, 0));
show('ceiling S10', R('ceiling', .5, .5, .1, 0)); show('ceiling S40', R('ceiling', .5, .5, .4, 0)); show('ceiling long S20', R('ceiling', .5, .5, .2, 1));
show('HeadA short (.4,.3,20)', R('ceiling', .4, .3, .2, 0)); show('HeadA long', R('ceiling', .4, .3, .2, 1));
show('HeadB (.2,.5,15)', R('floor', .2, .5, .15, 0)); show('HeadB ed=2', R('floor', 2, .5, .15, 0));
show('HeadC short tax (.1,.5,20)', R('tax', .1, .5, .2, 0)); show('HeadC long', R('tax', .1, .5, .2, 1));
console.log('HeadC buyer share short', ((R('tax', .1, .5, .2, 0).pc - 100) / 20).toFixed(4), 'long', ((R('tax', .1, .5, .2, 1).pc - 100) / 20).toFixed(4));
// the floor in HeadB, workers under random hiring
(function () { var r = R('floor', .2, .5, .15, 0); console.log('HeadB random hiring: workers', (r.dPS - r.mis).toFixed(1)); })();

// ---------- 4. UI string sweep: every control state, no NaN/undefined/Infinity ----------
var POLS = ['ceiling', 'floor', 'tax', 'subsidy', 'tariff'], BTN = { ceiling: 'w23-pcel', floor: 'w23-pflo', tax: 'w23-ptax', subsidy: 'w23-psub', tariff: 'w23-ptar' };
var IDS = ['w23-edval', 'w23-esval', 'w23-sval', 'w23-k1', 'w23-k2k', 'w23-k2', 'w23-k3k', 'w23-k3', 'w23-k4', 'w23-k5', 'w23-q1', 'w23-q2', 'w23-q3', 'w23-q4', 'w23-q5', 'w23-q6', 'w23-note'];
var BAD = /NaN|undefined|Infinity|null|\[object/;
var nstates = 0, badStates = 0, sampleTexts = {};
function click(id) { (els[id].listeners.click || []).forEach(function (f) { f(); }); }
function inp(id) { (els[id].listeners.input || []).forEach(function (f) { f(); }); }
function scan(tag) {
  nstates++;
  IDS.forEach(function (id) { var s = String(els[id].textContent); if (BAD.test(s) || s === '' || s === '—') { badStates++; if (badStates < 12) console.log('BAD', tag, id, JSON.stringify(s)); } });
}
var EDV = [0.1, 0.5, 1, 2, 3], ESV = [0.1, 0.5, 1, 2, 3], SV = [0, 1, 10, 20, 35, 50];
POLS.forEach(function (p) { [0, 1].forEach(function (lg) { click(BTN[p]); click(lg ? 'w23-hl' : 'w23-hs');
  EDV.forEach(function (e) { ESV.forEach(function (s) { SV.forEach(function (S) {
    els['w23-ed'].value = String(e); els['w23-es'].value = String(s); els['w23-s'].value = String(S); inp('w23-s'); scan(p + ' L' + lg + ' ' + [e, s, S].join('/'));
  }); }); });
}); });
['w23-r1', 'w23-r2', 'w23-r3'].forEach(function (id) { click(id); scan('preset ' + id); click('w23-hl'); scan('preset ' + id + ' +long'); });
console.log('UI string sweep:', nstates, 'states,', badStates, 'with NaN/undefined/Infinity/empty');
ok(badStates === 0, 'no bad strings');

// ---------- 5. print texts for the three presets and a few extremes for wording review ----------
function dump(tag) { console.log('\n== ' + tag + ' =='); IDS.forEach(function (id) { console.log(id.replace('w23-', '').padEnd(6), els[id].textContent); }); }
click('w23-r1'); dump('preset 租金上限·长期');
click('w23-r2'); dump('preset 最低工资·弹性小');
click('w23-r3'); dump('preset 汽油税·短期');
click('w23-hl'); dump('preset 汽油税·长期');
click('w23-psub'); click('w23-hs'); els['w23-ed'].value = '0.5'; els['w23-es'].value = '0.5'; els['w23-s'].value = '20'; inp('w23-s'); dump('subsidy default');
click('w23-ptar'); dump('tariff default');
els['w23-ed'].value = '3'; els['w23-es'].value = '3'; inp('w23-s'); dump('tariff prohibitive (ed=es=3,S=20)');
click('w23-pcel'); click('w23-hl'); els['w23-ed'].value = '3'; els['w23-es'].value = '3'; els['w23-s'].value = '30'; inp('w23-s'); dump('ceiling collapse (ed=es=3 long, S30)');
click('w23-ptax'); dump('tax collapse (ed=es=3 long, S30)');
click('w23-pflo'); dump('floor collapse (ed=es=3 long, S30)');
console.log(fails ? '\nFAILS ' + fails : '\nall ok');
process.exit(fails ? 1 : 0);
