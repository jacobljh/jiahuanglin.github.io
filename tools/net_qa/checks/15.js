// checks/15.js — every number lesson 15 (QUIC and HTTP/3) quotes. Run from the repo root: node tools/net_qa/checks/15.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');

// ---- the widget's model: identical to the page's inline script ----
// A 600-packet page (900 KB) on the lab path, one TCP-like sender (Reno, selective acks). The same packet arrival
// times are handed to the application two ways: in one global order (TCP) or in each stream's own order (QUIC).
// Seeds: a list fixed in advance, 'quic-1' ... 'quic-20' (hashed by NET.rng); the drawn run is always 'quic-1'.
var NPK = 600, NSEEDS = 20;
function arrivals(loss, s) {
  var R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: loss }, flows: [{ algo: 'tcp', cc: 'reno', count: NPK }],
                    duration: 60000, seed: 'quic-' + s, sampleMs: 1000 });
  return R.flows[0].arrive;
}
function streamOf(i, K, layout) { return layout === 'seq' ? Math.floor(i * K / NPK) : i % K; }
function deliver(arr, K, layout) {          // per-packet delivery times to the application
  var tcp = [], quic = [], mx = -Infinity, smx = [], k, i;
  for (k = 0; k < K; k++) smx.push(-Infinity);
  for (i = 0; i < NPK; i++) {
    var a = arr[i];
    mx = Math.max(mx, a); tcp.push(mx);                     // TCP: nothing passes a hole
    k = streamOf(i, K, layout); smx[k] = Math.max(smx[k], a); quic.push(smx[k]);   // QUIC: only the hole's own stream waits
  }
  return { tcp: tcp, quic: quic };
}
function measure(arr, K, layout) {
  var D = deliver(arr, K, layout), wt = 0, wq = 0, ht = 0, hq = 0, doneT = [], doneQ = [], i, k;
  for (k = 0; k < K; k++) { doneT.push(0); doneQ.push(0); }
  for (i = 0; i < NPK; i++) {
    var a = arr[i], dt = D.tcp[i] - a, dq = D.quic[i] - a;
    wt += dt; wq += dq; if (dt > 1) ht++; if (dq > 1) hq++;
    k = streamOf(i, K, layout); doneT[k] = Math.max(doneT[k], D.tcp[i]); doneQ[k] = Math.max(doneQ[k], D.quic[i]);
  }
  var last = 0; for (i = 0; i < NPK; i++) last = Math.max(last, arr[i]);
  return { waitT: wt / NPK, waitQ: wq / NPK, heldT: ht / NPK, heldQ: hq / NPK,
           firstT: Math.min.apply(null, doneT), firstQ: Math.min.apply(null, doneQ),
           meanDoneT: NET.mean(doneT), meanDoneQ: NET.mean(doneQ), last: last, D: D };
}
module.exports = { arrivals: arrivals, measure: measure };
if (require.main !== module) return;

const f0 = v => v.toFixed(0), f1 = v => v.toFixed(1), pc = v => (100 * v).toFixed(0) + '%';
const LOSSES = [0, 0.005, 0.01, 0.02, 0.03, 0.04, 0.05];

// timing: one setting = 20 runs
let t0 = process.hrtime.bigint(), cache = {};
LOSSES.forEach(l => { cache[l] = []; for (let s = 1; s <= NSEEDS; s++) cache[l].push(arrivals(l, s)); });
const per = Number(process.hrtime.bigint() - t0) / 1e6 / LOSSES.length;
console.log(`widget: one loss setting (20 seeded runs) takes ${f0(per)} ms in node`);
const lostCount = arr => { let n = 0; for (let i = 0; i < NPK; i++) if (arr[i] === undefined) n++; return n; };
console.log('all runs deliver every packet:', LOSSES.every(l => cache[l].every(a => lostCount(a) === 0)));

function avg(l, K, layout) {
  const ms = cache[l].map(a => measure(a, K, layout)), m = key => NET.mean(ms.map(x => x[key]));
  const rng = key => { const v = ms.map(x => x[key]).sort((a, b) => a - b); return `${f1(v[0])}–${f1(v[v.length - 1])}`; };
  return { waitT: m('waitT'), waitQ: m('waitQ'), heldT: m('heldT'), heldQ: m('heldQ'), firstT: m('firstT'), firstQ: m('firstQ'),
    meanDoneT: m('meanDoneT'), meanDoneQ: m('meanDoneQ'), last: m('last'), rWaitT: rng('waitT'), rWaitQ: rng('waitQ'), one: ms[0] };
}
['rr', 'seq'].forEach(layout => {
  console.log(`== layout ${layout === 'rr' ? 'interleaved (round-robin)' : 'sequential'}; means over ${NSEEDS} seeds, and the drawn run quic-1`);
  LOSSES.forEach(l => [1, 4, 8, 16].forEach(K => {
    const a = avg(l, K, layout), o = a.one;
    console.log(`  loss ${(100 * l).toFixed(1)}% K=${K}: wait TCP ${f1(a.waitT)} (${a.rWaitT}) QUIC ${f1(a.waitQ)} (${a.rWaitQ}) ms; held>1ms ${pc(a.heldT)} vs ${pc(a.heldQ)}; first object TCP ${f0(a.firstT)} QUIC ${f0(a.firstQ)}; mean object done TCP ${f0(a.meanDoneT)} QUIC ${f0(a.meanDoneQ)}; last ${f0(a.last)} | quic-1: wait ${f1(o.waitT)}/${f1(o.waitQ)}, held ${pc(o.heldT)}/${pc(o.heldQ)}, first ${f0(o.firstT)}/${f0(o.firstQ)}, last ${f0(o.last)}`);
  }));
});

// loss-free run: why packets are still held (slow-start overshoot drops at the 67-packet queue)
{
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: 0 }, flows: [{ algo: 'tcp', cc: 'reno', count: NPK }], duration: 60000, seed: 'quic-1', sampleMs: 1000 });
  const f = R.flows[0];
  console.log(`§2 0% wire loss: queue drops ${R.dropsQueue}, retransmits ${f.retransmits}, fast retransmits ${f.fastRetransmits}, timeouts ${f.timeouts}, done ${f0(f.doneAt)} ms`);
  [0.02].forEach(l => { const R2 = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: l }, flows: [{ algo: 'tcp', cc: 'reno', count: NPK }], duration: 60000, seed: 'quic-1', sampleMs: 1000 }); const g = R2.flows[0]; console.log(`§2 ${l * 100}% loss (quic-1): wire drops ${R2.dropsWire}, queue drops ${R2.dropsQueue}, retransmits ${g.retransmits}, timeouts ${g.timeouts}`); });
}
console.log(`§2 page: ${NPK} packets x 1,500 B = ${NPK * 1500 / 1000} KB; at 20 Mbit/s alone ${f0(NPK * 0.6)} ms`);

// §3 loss detection thresholds (RFC 9002): 3 packets, 9/8 of an RTT
[40.6, 100].forEach(r => console.log(`§3 time threshold 9/8 x ${r} ms = ${f1(9 / 8 * r)} ms (wait ${f1(r / 8)} ms beyond one RTT)`));

// §4 handshake round trips before the first response byte
[40.6, 100, 200].forEach(r => console.log(`§4 r=${r}: TCP + TLS 1.3 3r = ${f1(3 * r)} ms; QUIC 2r = ${f1(2 * r)}; QUIC 0-RTT r = ${f1(r)}; TLS 1.2 over TCP 4r = ${f1(4 * r)}; each with a retry +r`));
console.log(`§4 saving per new connection at 100 ms: QUIC ${f0(100)} ms, 0-RTT ${f0(200)} ms`);

// §6 Google 2017 numbers (quoted, not computed) and the CPU ratio
console.log('§6 quoted: 8.0% / 3.6% search latency, 18.0% / 15.3% rebuffers, 7% of Internet traffic, 30% of Google egress; CPU 3.5x -> about 2x TLS/TCP; 95.3% / 4.4% / 0.3% of video clients');
// Where this points next: the propagation floor (lesson 1)
console.log(`next: RTT floor per 1,000 km of fibre = ${(2 * 1000 / (299792.458 / 1.4682) * 1000).toFixed(1)} ms`);
// reviewer: §2 "the ordering never flips" (per seed, 2% loss, 8 interleaved streams) and §2's object-completion means
{ const ms = cache[0.02].map(a => measure(a, 8, 'rr'));
  console.log(`§2 2%, K=8 interleaved: seeds where per-stream wait >= TCP wait: ${ms.filter(x => x.waitQ >= x.waitT).length} of ${ms.length}; mean first object complete TCP ${f0(NET.mean(ms.map(x => x.firstT)))} ms, QUIC ${f0(NET.mean(ms.map(x => x.firstQ)))} ms`); }
