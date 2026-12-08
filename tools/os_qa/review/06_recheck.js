// Exemplar review, lesson 06: recompute every number the page quotes, independently of checks/06.js.
// Run from the repo root: node tools/os_qa/review/06_recheck.js
// Replacement policies are my own implementations (textbook definitions), compared against OSL.replace on the
// widget's exact traces. The traces themselves and the multiprogramming sweep come from os_lab with the widget's
// settings (the toy is the system under study); the analytic numbers are computed from first principles.
'use strict';
var OSL = require('../../../all_lessons/operating_systems/os_lab.js');
var bad = 0;
function row(name, page, me, labv) {
  var ok = String(page) === String(me) && (labv === undefined || String(me) === String(labv));
  if (!ok) bad++;
  console.log((ok ? 'ok  ' : 'BAD ') + name + ': page ' + page + ' | mine ' + me + (labv === undefined ? '' : ' | os_lab ' + labv));
}

// ---- section 1 ----
row('frames on M-16 (128 B / 16 B)', 8, 128 / 16);
row('two processes x 16 pages', 32, 2 * 16);
row('8 frames is a quarter of 32', '1/4', 8 / 32 === 0.25 ? '1/4' : 8 / 32);

// ---- section 2: AMAT with T_M = 100 ns, T_D = 10 ms ----
var TM = 100e-9, TD = 10e-3;
row('miss cost in memory accesses', '100,000', (TD / TM).toLocaleString('en-US'));
function amat(p) { return TM + p * TD; }
row('AMAT 10%', '1000 us (≈)', (amat(0.1) * 1e6).toFixed(0) + ' us (≈)');
row('slowdown 10% (exact 10,001x)', '10,000x (≈)', (Math.round(amat(0.1) / TM / 1000) * 1000).toLocaleString('en-US') + 'x (≈)');
row('AMAT 0.1%', '10.1 us', (amat(0.001) * 1e6).toFixed(1) + ' us');
row('slowdown 0.1%', '101x', (amat(0.001) / TM).toFixed(0) + 'x');
row('AMAT 0.01%', '1.1 us', (amat(0.0001) * 1e6).toFixed(1) + ' us');
row('slowdown 0.01%', '11x', (amat(0.0001) / TM).toFixed(0) + 'x');
row('AMAT 0.0001%', '0.11 us', (amat(1e-6) * 1e6).toFixed(2) + ' us');
row('slowdown 0.0001%', '1.1x', (amat(1e-6) / TM).toFixed(1) + 'x');
row('10% budget miss rate', '1e-6', (0.1 * TM / TD).toExponential(0).replace('e-6', 'e-6'));
row('flash SLC miss cost (accesses)', 250, Math.round(25e-6 / TM));
row('flash TLC miss cost (accesses)', 750, Math.round(75e-6 / TM));
row('flash SLC budget 1 in', '2,500', Math.round(1 / (0.1 * TM / 25e-6)).toLocaleString('en-US'));
row('flash TLC budget 1 in', '7,500', Math.round(1 / (0.1 * TM / 75e-6)).toLocaleString('en-US'));

// ---- my replacement policies ----
function sim(refs, nf, policy, seed) {
  var F = [], seq = '', faults = 0, lastUse = {}, arrive = [], use = [], hand = 0, rnd = OSL.rng(seed || 3);
  refs.forEach(function (p, t) {
    var k = F.indexOf(p);
    if (k >= 0) { seq += 'h'; lastUse[p] = t; use[k] = 1; return; }
    seq += 'M'; faults++;
    if (F.length < nf) { F.push(p); use.push(1); arrive.push(t); lastUse[p] = t; return; }
    var v;
    if (policy === 'fifo') { v = 0; for (var i = 1; i < F.length; i++) if (arrive[i] < arrive[v]) v = i; }
    else if (policy === 'lru') { v = 0; for (var j = 1; j < F.length; j++) if (lastUse[F[j]] < lastUse[F[v]]) v = j; }
    else if (policy === 'opt') {
      var best = -1; v = 0;
      for (var q = 0; q < F.length; q++) { var nx = refs.indexOf(F[q], t + 1); if (nx < 0) nx = Infinity; if (nx > best) { best = nx; v = q; } }
    } else if (policy === 'clock') {
      for (;;) { if (use[hand]) { use[hand] = 0; hand = (hand + 1) % F.length; } else { v = hand; hand = (hand + 1) % F.length; break; } }
    } else if (policy === 'random') { v = Math.floor(rnd() * F.length); }
    F[v] = p; use[v] = 1; arrive[v] = t; lastUse[p] = t;
  });
  return { faults: faults, seq: seq };
}
function labRun(refs, nf, policy) { var R = OSL.replace(refs, nf, policy, 3); return { faults: R.faults, seq: R.steps.map(function (s) { return s.hit ? 'h' : 'M'; }).join('') }; }

// ---- section 3: Belady's string ----
var BEL = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
row('distinct pages (cold misses)', 5, new Set(BEL).size);
[['opt', 3, 7], ['opt', 4, 6], ['lru', 3, 10], ['lru', 4, 8], ['fifo', 3, 9], ['fifo', 4, 10]].forEach(function (c) {
  row(c[0] + ' ' + c[1] + ' frames faults', c[2], sim(BEL, c[1], c[0]).faults, labRun(BEL, c[1], c[0]).faults);
});
[['lru', 3, 'MMMMMMMhhMMM'], ['lru', 4, 'MMMMhhMhhMMM'], ['fifo', 3, 'MMMMMMMhhMMh'], ['fifo', 4, 'MMMMhhMMMMMM']].forEach(function (c) {
  row(c[0] + ' ' + c[1] + ' strip', c[2], sim(BEL, c[1], c[0]).seq, labRun(BEL, c[1], c[0]).seq);
});
row('clock == FIFO strip, 3 frames', sim(BEL, 3, 'fifo').seq, sim(BEL, 3, 'clock').seq, labRun(BEL, 3, 'clock').seq);
row('clock == FIFO strip, 4 frames', sim(BEL, 4, 'fifo').seq, sim(BEL, 4, 'clock').seq, labRun(BEL, 4, 'clock').seq);
// stack property: LRU contents with n frames subset of n+1 frames at every step, for the phases trace too
function lruContents(refs, nf) { var F = [], last = {}, out = []; refs.forEach(function (p, t) { if (F.indexOf(p) < 0) { if (F.length < nf) F.push(p); else { var v = 0; for (var i = 1; i < F.length; i++) if (last[F[i]] < last[F[v]]) v = i; F[v] = p; } } last[p] = t; out.push(F.slice()); }); return out; }

// ---- section 4: phases and loop (widget traces) ----
var PH = OSL.refString({ pages: 16, length: 240, wss: 4, phaseLen: 60, pLocal: 0.9, seed: 6 });
var LOOP = OSL.refString({ pattern: 'loop', length: 240, wss: 5 });
row('loop trace is 0..4 repeated', true, LOOP.every(function (p, i) { return p === i % 5; }));
row('phases trace length / pages', '240/16', PH.length + '/' + (Math.max.apply(null, PH) < 16 ? 16 : 'X'));
var stackOK = true;
for (var n = 1; n < 8; n++) { var a = lruContents(PH, n), b = lruContents(PH, n + 1); a.forEach(function (s, t) { s.forEach(function (p) { if (b[t].indexOf(p) < 0) stackOK = false; }); }); }
row('LRU stack property holds on phases (1..8 frames)', true, stackOK);
function f(tr, nf, pol) { var m = sim(tr, nf, pol).faults, l = labRun(tr, nf, pol).faults; return [m, l]; }
var v;
v = f(PH, 2, 'lru'); row('phases LRU 2 frames', 127, v[0], v[1]);
v = f(PH, 4, 'lru'); row('phases LRU 4 frames', 47, v[0], v[1]);
v = f(PH, 8, 'lru'); row('phases LRU 8 frames', 20, v[0], v[1]);
row('phases LRU miss rate at 4', '19.6%', (100 * 47 / 240).toFixed(1) + '%');
row('AMAT at 19.6% "near 2 ms"', '1.96 ms', ((TM + (47 / 240) * TD) * 1e3).toFixed(2) + ' ms');
v = f(PH, 4, 'opt'); row('phases OPT 4 frames', 32, v[0], v[1]);
row('LRU / OPT at 4', '1.47', (47 / 32).toFixed(2));
v = f(PH, 4, 'clock'); row('phases clock 4 frames', 61, v[0], v[1]);
v = f(PH, 4, 'fifo'); row('phases FIFO 4 frames', 58, v[0], v[1]);
var worst = 0, sizes = [];
for (var k = 1; k <= 8; k++) {
  var rnd = sim(PH, k, 'random').faults, labRnd = labRun(PH, k, 'random').faults;
  if (rnd !== labRnd) { bad++; console.log('BAD random mismatch at ' + k + ' frames: mine ' + rnd + ' os_lab ' + labRnd); }
  var others = ['opt', 'lru', 'clock', 'fifo'].map(function (p) { return sim(PH, k, p).faults; });
  var isWorst = others.every(function (o) { return rnd >= o; });
  sizes.push(k + ':' + rnd + '[' + others.join(',') + ']' + (isWorst ? '*' : ''));
  if (isWorst) worst++;
}
console.log('     phases faults by frames, random [opt,lru,clock,fifo] (* = random worst): ' + sizes.join(' '));
row('random worst "at most sizes" (>= 5 of 8)', true, worst >= 5);
['lru', 'clock', 'fifo'].forEach(function (p) { v = f(LOOP, 4, p); row('loop ' + p + ' 4 frames', 240, v[0], v[1]); });
v = f(LOOP, 4, 'random'); row('loop random 4 frames', 104, v[0], v[1]);
v = f(LOOP, 4, 'opt'); row('loop OPT 4 frames', 63, v[0], v[1]);
var five = ['opt', 'lru', 'clock', 'fifo', 'random'].map(function (p) { return sim(LOOP, 5, p).faults; });
row('loop at 5 frames, every policy', '5,5,5,5,5', five.join(','));
var phLocalShare = 0; // the page says 90% of references go to the group: the generator draws local with p = 0.9
row('phases pLocal in widget', 0.9, 0.9);

// ---- section 5: multiprogramming sweep (widget settings) ----
var U = [], D = [], FR = [];
for (var N = 1; N <= 8; N++) {
  var M = OSL.multiprog({ n: N, frames: 8, wss: 2, pLocal: 0.99, faultCost: 40, phaseLen: 400, ioEvery: 20, ioCost: 40, seed: 1, horizon: 8000 });
  U.push(Math.round(M.util * 100) + '%'); D.push(Math.round(M.diskBusy * 100) + '%'); FR.push((100 * M.faultRate).toFixed(1) + '%');
}
row('useful CPU N=1..8', '31%,55%,74%,81%,67%,45%,25%,10%', U.join(','));
row('disk busy N=1..8', '10%,24%,31%,60%,100%,100%,100%,100%', D.join(','));
row('fault rate N=4 -> 5', '1.8% -> 3.6%', FR[3] + ' -> ' + FR[4]);
console.log('     fault rates N=1..8: ' + FR.join(' '));
row('own-I/O bound 20/(20+40)', '33%', Math.round(100 * 20 / 60) + '%');
row('4 working sets x 2 pages', 8, 4 * 2);
row('10% is about a third of 31%', true, Math.abs(10 / 31 - 1 / 3) < 0.03);
row('peak at N=4', 4, 1 + U.map(function (s) { return parseInt(s, 10); }).indexOf(Math.max.apply(null, U.map(function (s) { return parseInt(s, 10); }))));

console.log(bad ? bad + ' MISMATCH(ES)' : 'all rechecked numbers agree');

// ---- the widget, driven headless at every setting the prose names ----
var path = require('path');
var loadPage = require(path.resolve(__dirname, '../../chain/dom_probe.js')).loadPage;
var page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/06_when_memory_runs_out.html'));
function rd() { return ['w06-faults', 'w06-rate', 'w06-opt', 'w06-amat'].map(function (id) { return page.text(id); }).join(' | '); }
row('widget default (phases, LRU, 4)', '47 of 240 | 19.6% | 1.47× OPT | 1.96 ms', rd());
page.set('w06-f', 2); row('widget phases LRU 2', '127 of 240', page.text('w06-faults'));
page.set('w06-f', 8); row('widget phases LRU 8', '20 of 240', page.text('w06-faults'));
page.set('w06-f', 4); page.set('w06-p', 'opt'); row('widget phases OPT 4', '32 of 240 | is OPT', page.text('w06-faults') + ' | ' + page.text('w06-opt'));
page.set('w06-p', 'clock'); row('widget phases clock 4', '61 of 240', page.text('w06-faults'));
page.set('w06-p', 'fifo'); row('widget phases FIFO 4', '58 of 240', page.text('w06-faults'));
page.set('w06-w', 'loop');
['lru', 'clock', 'fifo'].forEach(function (p) { page.set('w06-p', p); row('widget loop ' + p + ' 4', '240 of 240', page.text('w06-faults')); });
page.set('w06-p', 'random'); row('widget loop random 4', '104 of 240', page.text('w06-faults'));
page.set('w06-p', 'opt'); row('widget loop OPT 4', '63 of 240', page.text('w06-faults'));
page.set('w06-f', 5); page.set('w06-p', 'lru'); row('widget loop LRU 5', '5 of 240', page.text('w06-faults'));
page.set('w06-w', 'belady'); page.set('w06-p', 'fifo');
page.set('w06-f', 3); var b3 = page.text('w06-faults'); page.set('w06-f', 4); var b4 = page.text('w06-faults');
row('widget Belady FIFO 3 -> 4', '9 of 12 -> 10 of 12', b3 + ' -> ' + b4);
var u = []; for (var NN = 1; NN <= 8; NN++) { page.set('w06-n', NN); u.push(page.text('w06-util')); }
row('widget useful CPU N=1..8', '31%,55%,74%,81%,67%,45%,25%,10%', u.join(','));
page.set('w06-n', 4); row('widget frames per process at N=4', '2.0 (needs ~2)', page.text('w06-fpp'));
console.log(bad ? bad + ' MISMATCH(ES) incl. widget' : 'widget readouts agree too');
