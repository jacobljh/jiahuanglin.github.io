// w06.js — prototype of W06 「什么时候值得想」 (lesson 06), revised cost model from spec_check2.js, + every number in prose / 自测.
// run: node tools/cm_qa/proto/w06.js
// 5×5 open grid, start 0 (top-left), goals cycle [24,4,20,12,24,9,15], goal moves every K episodes; 300 episodes, ≤100 steps each.
// MF (habit): tabular Q-learning, ε 0.05, α 0.5, γ 0.9, reward 1 on reaching the goal, ties broken by the seeded LCG (seed 11).
// MB (planner): knows the map and where the goal is, walks the shortest path, pays cPlan step-units per planned decision.
// cost MF = steps; cost MB = steps × (1 + cPlan). Dyna: k replayed transitions per real step from a remembered (s,a)→(s',r) table,
// table cleared every K episodes; replay is offline and not charged.
// The widget keeps the remembered table as a sorted key list (same order as Object.keys on integer keys) — checked equal below.
'use strict';
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
var GOALS = [24, 4, 20, 12, 24, 9, 15], N = 5;
function step(s, a) { var A = [[1, 0], [-1, 0], [0, 1], [0, -1]], x = s % N, y = (s / N) | 0, nx = Math.min(N - 1, Math.max(0, x + A[a][0])), ny = Math.min(N - 1, Math.max(0, y + A[a][1])); return ny * N + nx; }
// reference: spec_check2 verbatim
function specW06(K, nEp, cPlan, eps, seed, replay) {
  var S = 25, r = lcg(seed), goals = GOALS;
  var Q = []; for (var s = 0; s < S; s++) Q.push([0, 0, 0, 0]);
  var mf = 0, mb = 0, model = {};
  for (var ep = 0; ep < nEp; ep++) {
    var g = goals[Math.floor(ep / K) % goals.length], st = 0, t = 0;
    while (st !== g && t < 100) {
      var a; if (r() < eps) a = Math.floor(r() * 4); else { var best = Math.max.apply(null, Q[st]), c = []; for (var b = 0; b < 4; b++) if (Q[st][b] >= best - 1e-12) c.push(b); a = c[Math.floor(r() * c.length)]; }
      var s2 = step(st, a), rew = s2 === g ? 1 : 0, mx = s2 === g ? 0 : Math.max.apply(null, Q[s2]);
      Q[st][a] += 0.5 * (rew + 0.9 * mx - Q[st][a]); model[st * 4 + a] = [s2, rew, s2 === g];
      for (var k = 0; k < replay; k++) { var keys = Object.keys(model), kk = keys[Math.floor(r() * keys.length)], m = model[kk], ps = Math.floor(kk / 4), pa = kk % 4; Q[ps][pa] += 0.5 * (m[1] + 0.9 * (m[2] ? 0 : Math.max.apply(null, Q[m[0]])) - Q[ps][pa]); }
      st = s2; t++; mf++;
    }
    if ((ep + 1) % K === 0) model = {};
    mb += (g % N) + ((g / N) | 0);
  }
  return { mf: mf, mb: mb, costMB: mb * (1 + cPlan) };
}
// widget version: sorted key list, per-episode cumulative curves
function sim(K, cPlan, replay, seed) {
  var r = lcg(seed), Q = [], s, ep;
  for (s = 0; s < 25; s++) Q.push([0, 0, 0, 0]);
  var keys = [], mdl = {}, mf = 0, mb = 0, cMF = [], cMB = [], epSteps = [];
  function mx4(q) { return Math.max(q[0], q[1], q[2], q[3]); }
  for (ep = 0; ep < 300; ep++) {
    var g = GOALS[Math.floor(ep / K) % GOALS.length], st = 0, t = 0;
    while (st !== g && t < 100) {
      var a;
      if (r() < 0.05) a = Math.floor(r() * 4);
      else { var best = mx4(Q[st]), c = []; for (var b = 0; b < 4; b++) if (Q[st][b] >= best - 1e-12) c.push(b); a = c[Math.floor(r() * c.length)]; }
      var s2 = step(st, a), rew = s2 === g ? 1 : 0, nx = s2 === g ? 0 : mx4(Q[s2]);
      Q[st][a] += 0.5 * (rew + 0.9 * nx - Q[st][a]);
      var key = st * 4 + a;
      if (!mdl[key]) { var i = 0; while (i < keys.length && keys[i] < key) i++; keys.splice(i, 0, key); }
      mdl[key] = [s2, rew, s2 === g];
      for (var k = 0; k < replay; k++) { var kk = keys[Math.floor(r() * keys.length)], m = mdl[kk], ps = (kk / 4) | 0, pa = kk % 4; Q[ps][pa] += 0.5 * (m[1] + 0.9 * (m[2] ? 0 : mx4(Q[m[0]])) - Q[ps][pa]); }
      st = s2; t++; mf++;
    }
    epSteps.push(t);
    if ((ep + 1) % K === 0) { keys = []; mdl = {}; }
    mb += (g % 5) + ((g / 5) | 0);
    cMF.push(mf); cMB.push(mb * (1 + cPlan));
  }
  return { mf: mf, mbSteps: mb, mb: mb * (1 + cPlan), be: mf / mb - 1, cMF: cMF, cMB: cMB, epSteps: epSteps };
}
var f2 = function (x) { return x.toFixed(2); };
console.log('equality with spec_check2 (seed 11):');
[[300, 3, 0], [10, 3, 0], [30, 3, 0], [30, 3, 10], [10, 3, 10], [300, 3, 10], [5, 0, 0], [150, 7.5, 10]].forEach(function (c) {
  var a = specW06(c[0], 300, c[1], 0.05, 11, c[2]), b = sim(c[0], c[1], c[2], 11);
  console.log(' K' + c[0] + ' c' + c[1] + ' dyna' + c[2], a.mf === b.mf && a.costMB === b.mb ? 'EQUAL' : 'DIFF ' + a.mf + '/' + b.mf, '→ MF ' + b.mf + ' MB ' + b.mb + ' (steps ' + b.mbSteps + ') break-even ' + f2(b.be), b.mf < b.mb ? 'habit wins' : 'planning wins');
});
console.log('\nseeds 1–5 (cPlan 3): winners');
[[300, 0], [10, 0], [30, 0], [30, 10]].forEach(function (c) {
  console.log(' K' + c[0] + ' dyna' + c[1], [1, 2, 3, 4, 5, 11].map(function (sd) { var o = sim(c[0], 3, c[1], sd); return 's' + sd + ':' + o.mf + (o.mf < o.mb ? 'H' : 'P') + '(be ' + f2(o.be) + ')'; }).join(' '), ' MB', sim(c[0], 3, c[1], 1).mb);
});
// K sweep: where does the winner flip at cPlan 3?
console.log('\nK sweep, cPlan 3, seed 11:', [5, 10, 20, 30, 50, 75, 100, 150, 200, 250, 300].map(function (K) { var o = sim(K, 3, 0, 11); return K + ':' + o.mf + '/' + o.mb + (o.mf < o.mb ? 'H' : 'P'); }).join(' '));
console.log('K sweep, Dyna 10:', [5, 10, 20, 30, 50, 75, 100, 150, 200, 250, 300].map(function (K) { var o = sim(K, 3, 10, 11); return K + ':' + o.mf + '/' + o.mb + (o.mf < o.mb ? 'H' : 'P'); }).join(' '));
// first-episode / steady-state step counts (K 300) — for prose
var o3 = sim(300, 3, 0, 11);
console.log('\nK300: episode steps first 10:', o3.epSteps.slice(0, 10).join(','), ' last 10:', o3.epSteps.slice(-10).join(','), ' MB per episode 8');
var o10 = sim(10, 3, 0, 11);
console.log('K10: steps per episode in block 2 (goal 4):', o10.epSteps.slice(10, 20).join(','), '| block 3 (goal 20):', o10.epSteps.slice(20, 30).join(','));
var o30 = sim(30, 3, 0, 11), o30d = sim(30, 3, 10, 11);
console.log('K30: block 2 first 10:', o30.epSteps.slice(30, 40).join(','), '| with Dyna:', o30d.epSteps.slice(30, 40).join(','));
// 自测 numbers
console.log('\n自测: K300 cPlan 0.5 → MB', sim(300, 0.5, 0, 11).mb, 'MF', sim(300, 0.5, 0, 11).mf);
console.log('自测: K10 cPlan 12 → MB', sim(10, 12, 0, 11).mb, 'MF', sim(10, 12, 0, 11).mf, '| cPlan 13 → MB', sim(10, 13, 0, 11).mb);
console.log('自测: K300 cPlan 0 → MB', sim(300, 0, 0, 11).mb, 'MF', sim(300, 0, 0, 11).mf);
// timing
var t0 = process.hrtime.bigint(); for (var i = 0; i < 5; i++) sim(10, 3, 10, 11); console.log('\n5× sim(K10,Dyna10):', Number(process.hrtime.bigint() - t0) / 1e6, 'ms');
