// checks/16.js — every number lesson 16 (latency at scale: CDNs and the tail) quotes.
// Run from the repo root: node tools/net_qa/checks/16.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');

// ---- the widget's model: identical to the page's inline script ----
var V = 299792.458 / 1.4682;                 // km/s in single-mode fibre (group index 1.4682)
var EDGE = 10;                               // assumed client-to-edge round trip, ms
var HS = { warm: 1, tcp: 3, quic: 2, zero: 1 };   // round trips before the first response byte (lessons 14, 15)
function floorRtt(km) { return 2 * km / V * 1000; }          // ms, a straight fibre there and back
function direct(km, hs) { return HS[hs] * floorRtt(km); }    // no CDN: every round trip goes to the origin
function viaEdge(km, hs, hit) { return HS[hs] * EDGE + (1 - hit) * floorRtt(km); }   // handshakes end at the edge; a miss adds one origin round trip
var P = 0.01, FAST = 10, SLOW = 1000;        // a leaf answers in 10 ms, except 1 time in 100 when it takes 1 s
function pSlow(N, hedged) { var q = hedged ? P * P : P; return 1 - Math.pow(1 - q, N); }
function monteCarlo(N, hedged, trials) {     // seed fixed in advance: 'tail-' + N + (hedged ? '-h' : '')
  var r = NET.rng('tail-' + N + (hedged ? '-h' : '')), slow = 0, extra = 0;
  for (var t = 0; t < trials; t++) {
    var worst = 0;
    for (var i = 0; i < N; i++) {
      var lat = r() < P ? SLOW : FAST;
      if (hedged && lat > FAST) { extra++; lat = Math.min(lat, FAST + (r() < P ? SLOW : FAST)); }  // no answer by 10 ms: ask a second replica
      if (lat > worst) worst = lat;
    }
    if (worst >= SLOW) slow++;
  }
  return { p: slow / trials, extra: extra / (trials * N) };
}
module.exports = { floorRtt: floorRtt, direct: direct, viaEdge: viaEdge, pSlow: pSlow, monteCarlo: monteCarlo };
if (require.main !== module) return;

const f1 = v => v.toFixed(1), f0 = v => v.toFixed(0), pc = (v, d) => (100 * v).toFixed(d === undefined ? 1 : d) + '%';
console.log(`§1 light in fibre: ${f0(V)} km/s, ${(1e6 / V).toFixed(2)} µs per km`);
[100, 500, 1000, 4000, 10000, 20000].forEach(km => console.log(`§1 ${km} km: RTT floor ${f1(floorRtt(km))} ms`));
[10000].forEach(km => ['tcp', 'quic', 'zero'].forEach(hs => console.log(`§1 ${km} km, ${hs}: first byte >= ${f1(direct(km, hs))} ms`)));
console.log(`§1 edge 10 ms RTT corresponds to a straight fibre of ${f0(10 / 1000 * V / 2)} km each way`);

// §2 the cache
[10000, 1000].forEach(km => ['warm', 'tcp'].forEach(hs => {
  const d = direct(km, hs);
  console.log(`§2 ${km} km, ${hs}: direct ${f1(d)} ms; via edge hit 0 ${f1(viaEdge(km, hs, 0))}, 0.5 ${f1(viaEdge(km, hs, 0.5))}, 0.9 ${f1(viaEdge(km, hs, 0.9))}, 0.98 ${f1(viaEdge(km, hs, 0.98))}, 1 ${f1(viaEdge(km, hs, 1))}`);
}));
// break-even hit ratio where the edge's mean equals direct (warm connection): EDGE + (1-h) o = o -> h = EDGE / o
[1000, 10000].forEach(km => { const h = EDGE / floorRtt(km); console.log(`§2 ${km} km, warm connection: edge mean beats direct when h > e/o = ${h >= 1 ? 'never (e/o = ' + h.toFixed(2) + ')' : pc(h)}`); });
[1000, 10000].forEach(km => { const o = floorRtt(km), h = 1 - (HS.tcp * o - HS.tcp * EDGE) / o; console.log(`§2 ${km} km, new TCP+TLS: edge beats direct when h > ${h <= 0 ? 'always (even every request a miss)' : h >= 1 ? 'never' : pc(h)}`); });
console.log(`§2 miss costs: edge 10 + origin; at 10,000 km and TCP+TLS: miss ${f1(viaEdge(10000, 'tcp', 0))} vs direct ${f1(direct(10000, 'tcp'))}`);

// §4 the tail
[1, 10, 74, 100, 1000].forEach(N => console.log(`§4 fan-out ${N}, p = 1%: P(at least one slow) = ${pc(pSlow(N, false))}; hedged (p^2): ${pc(pSlow(N, true), 2)}`));
console.log(`§4 1 - 0.99^1000 = ${(1 - Math.pow(0.99, 1000)).toFixed(5)}`);
// how small p must be for a 100-leaf request to be slow only 1% of the time
console.log(`§4 for P(slow) = 1% at fan-out 100, each leaf needs p = ${(1 - Math.pow(0.99, 1 / 100)).toExponential(2)} (about 1 in ${f0(1 / (1 - Math.pow(0.99, 1 / 100)))})`);
// mean vs the tail: a leaf's mean latency
console.log(`§4 a leaf's mean latency: 0.99 x 10 + 0.01 x 1000 = ${f1(0.99 * FAST + 0.01 * SLOW)} ms; median 10 ms; 99th percentile boundary 10 ms -> slow tail 1 s`);

// Monte Carlo (widget dots)
const TR = 10000;
let t0 = process.hrtime.bigint();
[1, 10, 100, 1000].forEach(N => {
  const a = monteCarlo(N, false, TR), b = monteCarlo(N, true, TR);
  console.log(`§4/widget Monte Carlo ${TR} trials, fan-out ${N}: P(slow) ${pc(a.p)} (formula ${pc(pSlow(N, false))}); hedged ${pc(b.p, 2)} (formula ${pc(pSlow(N, true), 2)}); hedges sent per leaf ${pc(b.extra, 2)}`);
});
console.log(`widget: all eight Monte Carlo series took ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms in node (computed once, cached)`);
// §5 hedging
console.log(`§5 hedged leaf: slow only if both copies slow: 0.01^2 = ${P * P}; fan-out 100: ${pc(pSlow(100, true), 2)}; extra requests = fraction still waiting at 10 ms = ${pc(P, 0)}`);
console.log(`§5 a hedged fast answer costs 10 + 10 = ${FAST + FAST} ms instead of 1,000`);
console.log(`§5 correlated slowness: if both replicas share the cause (prob 1), hedging leaves p = 1%: fan-out 100 -> ${pc(pSlow(100, false))}`);
// quoted (Dean & Barroso): 63% at 100, p99 10 ms single / 140 ms all / 70 ms for 95%; BigTable 1,800 -> 74 ms with 2% more; ~5% extra load
console.log('§5 quoted, not computed: 63%, 10/140/70 ms, 1,800 -> 74 ms, 2% more requests, about 5% extra load');
