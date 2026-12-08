// checks/10.js — every number lesson 10 (congestion control) quotes. Run: node tools/net_qa/checks/10.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const MSS = 1500, RATE = 20, DELAY = 20;
const RTT0 = 2 * DELAY + NET.serMs(RATE), BDP = NET.bdpPackets(RATE, RTT0);
console.log(`lab path: ${RATE} Mbit/s, RTT ${RTT0.toFixed(1)} ms, BDP ${BDP.toFixed(1)} packets`);

// §1 the 1986 collapse (Jacobson 1988): 32 kbit/s -> 40 bit/s
console.log('§1 1986: 32000 / 40 =', 32000 / 40, 'x drop');

// widget scenario — identical to the page's run()
function scenario(N, mode, bufFrac) {
  const flows = [];
  for (let i = 0; i < N; i++) flows.push(mode === 'none'
    ? { algo: 'tcp', cc: 'fixed', window: 64, iw: 64, sack: false, dupThresh: 99, rto: 100, start: i * 2000 }
    : { algo: 'tcp', cc: 'reno', start: i * 2000 });
  return NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: Math.round(67 * bufFrac) }, flows, duration: 30000, seed: 7, sampleMs: 50 });
}
function summary(R) {
  const del = R.flows.reduce((s, f) => s + f.delivered, 0), dup = R.flows.reduce((s, f) => s + f.dupReceived, 0);
  const sent = R.flows.reduce((s, f) => s + f.sent, 0), k = R.flows[0].series.length / 2;
  const last = R.flows.map(f => (f.series[2 * (k - 1) + 1] - f.series[2 * (k - 201) + 1]) * 12000 / 10e6);
  return { goodput: del * 12000 / 30e6, busy: R.utilization, dup: dup / R.departed, drop: R.dropsQueue / sent,
    jain: NET.jain(last), qms: R.meanQueue * R.serMs, last: last };
}
function show(tag, s) {
  console.log(`  ${tag}: goodput ${s.goodput.toFixed(1)} Mbit/s, link busy ${(100 * s.busy).toFixed(0)}%, duplicates ${(100 * s.dup).toFixed(0)}% of link, dropped ${(100 * s.drop).toFixed(0)}% of sent, Jain ${s.jain.toFixed(2)}, queue ${s.qms.toFixed(0)} ms, last 10 s per flow ${s.last.map(x => x.toFixed(1)).join('/')}`);
}
console.log('§1/widget: no congestion control (window 64 each, timer-only go-back-N, fixed 100 ms timeout), buffer 1 BDP');
[1, 2, 3, 4, 6].forEach(N => show('N=' + N, summary(scenario(N, 'none', 1))));
console.log('  N=4 with buffer 0.25 BDP:'); show('N=4 b0.25', summary(scenario(4, 'none', 0.25)));
console.log('  total window vs pipe + buffer: 64 x N vs', (BDP + 67).toFixed(0));
console.log('§6/widget: AIMD (Reno), buffer 1 BDP');
[1, 2, 4, 6].forEach(N => show('N=' + N, summary(scenario(N, 'aimd', 1))));
show('N=4 b0.25', summary(scenario(4, 'aimd', 0.25)));

// §3 Chiu–Jain: two users, capacity 1, synchronous binary feedback
function cj(inc, dec, x1, x2, steps) {
  for (let t = 0; t < steps; t++) { if (x1 + x2 > 1) { x1 = dec(x1); x2 = dec(x2); } else { x1 = inc(x1); x2 = inc(x2); } }
  return [x1, x2];
}
const start = [0.1, 0.6];
const rules = {
  'AIMD (+0.01, x0.5)': [x => x + 0.01, x => x * 0.5],
  'AIAD (+0.01, -0.05)': [x => x + 0.01, x => Math.max(0, x - 0.05)],
  'MIMD (x1.05, x0.5)': [x => x * 1.05, x => x * 0.5],
  'MIAD (x1.05, -0.05)': [x => x * 1.05, x => Math.max(0, x - 0.05)]
};
console.log('§3 Chiu–Jain model from (0.1, 0.6), 2000 steps:');
Object.keys(rules).forEach(k => { const r = cj(rules[k][0], rules[k][1], start[0], start[1], 2000); console.log(`  ${k}: (${r[0].toFixed(3)}, ${r[1].toFixed(3)}) gap ${Math.abs(r[0] - r[1]).toFixed(3)} ratio ${(r[1] / r[0]).toFixed(2)}`); });
// AIMD gap halves at every decrease: after k decreases gap = 0.5^k * 0.5
let a = start[0], b = start[1], decs = 0;
for (let t = 0; t < 2000 && Math.abs(a - b) > 0.01; t++) { if (a + b > 1) { a *= 0.5; b *= 0.5; decs++; } else { a += 0.01; b += 0.01; } }
console.log('  AIMD: decreases until gap < 0.01:', decs);

// §4 slow start vs additive increase from 1 packet
function rttsToReach(target, w0, doubling) { let w = w0, n = 0; while (w < target) { w = doubling ? 2 * w : w + 1; n++; } return n; }
const p100 = NET.bdpPackets(100, 100);
console.log(`§4 lab path BDP ${BDP.toFixed(1)}: AI from 1 needs ${rttsToReach(BDP, 1, false)} RTTs = ${(rttsToReach(BDP, 1, false) * RTT0 / 1000).toFixed(2)} s; doubling from 1: ${rttsToReach(BDP, 1, true)} RTTs; from 10: ${rttsToReach(BDP, 10, true)} RTTs`);
console.log(`§4 100 Mbit/s, 100 ms path: BDP ${p100.toFixed(0)} packets; AI from 1: ${rttsToReach(p100, 1, false)} RTTs = ${(rttsToReach(p100, 1, false) * 0.1).toFixed(0)} s; doubling from 10: ${rttsToReach(p100, 10, true)} RTTs = ${(rttsToReach(p100, 10, true) * 0.1).toFixed(1)} s`);
console.log('§4 IW10 =', 10 * 1460, 'bytes (RFC 6928 cap 14600)');

// §5 sawtooth, buffer sizing, Mathis
console.log('§5 sawtooth mean = 3/4 of peak; peak window = BDP + B; full link iff (BDP+B)/2 >= BDP iff B >= BDP');
[0.1, 0.25, 0.5, 1].forEach(bf => {
  const B = Math.round(67 * bf);
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: B }, flows: [{ algo: 'tcp', cc: 'reno' }], duration: 30000, seed: 7, sampleMs: 50 });
  const s = R.flows[0].series, k = s.length / 2, u = (s[2 * (k - 1) + 1] - s[2 * (k - 401) + 1]) * 12000 / 20e6 / RATE;
  let num = 0, den = 0; for (let W = (BDP + B) / 2; W <= BDP + B; W += 0.01) { const rr = Math.max(1, W / BDP); num += Math.min(W, BDP) / BDP * rr; den += rr; }
  console.log(`  buffer ${bf} BDP (${B} packets): toy utilisation (10–30 s) ${(100 * u).toFixed(0)}%, fluid sawtooth ${(100 * num / den).toFixed(0)}%`);
});
// exemplar review: the toy column is the mean over seeds 1–8 (fixed in advance), not one seed (was seed 3 alone:
// 14.0 / 7.4 / 4.2, i.e. +21% / +10% / +15%); the model uses the 40 ms propagation round trip the table states.
[0.001, 0.003, 0.01].forEach(p => {
  const g = [1, 2, 3, 4, 5, 6, 7, 8].map(seed => NET.run({ link: { rateMbps: 1000, delayMs: 20, buffer: 5000, loss: p }, flows: [{ algo: 'tcp', cc: 'reno', rbuf: 100000 }], duration: 60000, seed: seed }).flows[0].goodputMbps);
  const toy = NET.mean(g), model = MSS * 8 / 0.040 * Math.sqrt(1.5 / p) / 1e6;
  console.log(`  Mathis, loss ${p}: model (MSS/RTT)·sqrt(3/(2p)) = ${model.toFixed(1)} Mbit/s, toy mean of 8 seeds ${toy.toFixed(1)} Mbit/s (+${(100 * (toy / model - 1)).toFixed(0)}%; seeds ${g.map(x => x.toFixed(1)).join(' ')})`);
});
console.log('  to fill 10 Gbit/s at 100 ms with 1500 B packets, Mathis needs p =', (1.5 * Math.pow(MSS * 8 / 0.1 / 10e9, 2)).toExponential(1));

// §6 RTT unfairness
function rttPair(extra, loss, seed) {
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 67, loss: loss }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'reno', extraDelayMs: extra }], duration: 60000, seed: seed, sampleMs: 100 });
  const g = R.flows.map(f => { const s = f.series, k = s.length / 2; return (s[2 * (k - 1) + 1] - s[2 * (k - 301) + 1]) * 12000 / 30e6; });
  return g[0] / g[1];
}
console.log(`§6 RTT ${RTT0.toFixed(0)} vs ${(RTT0 + 40).toFixed(0)} ms, lockstep drop-tail: ratio ${rttPair(20, 0, 7).toFixed(1)}`);
const rs = [1, 2, 3, 4, 5, 6, 7, 8].map(s => rttPair(20, 0.001, s)).sort((x, y) => x - y);
console.log(`§6 same with 0.1% random loss, 8 seeds: ${rs.map(x => x.toFixed(1)).join(' ')} median ${((rs[3] + rs[4]) / 2).toFixed(1)}`);
// exemplar review: the lockstep split depends on the window it is counted over (the page now says so)
function share(dur, from, loss, seed) {
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 67, loss: loss }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'reno', extraDelayMs: 20 }], duration: dur, seed: seed, sampleMs: 100 });
  const at = (f, t) => f.inorder.filter(x => x !== undefined && x <= t).length;
  return { R: R, at: at, ratio: (at(R.flows[0], dur) - at(R.flows[0], from)) / (at(R.flows[1], dur) - at(R.flows[1], from)) };
}
console.log(`§6 lockstep, 30 s run counted from 5 s: ratio ${share(30000, 5000, 0, 7).ratio.toFixed(1)}`);
{
  const S = share(300000, 0, 0, 7), sl = [];
  for (let t = 0; t < 300000; t += 15000) sl.push((S.at(S.R.flows[0], t + 15000) - S.at(S.R.flows[0], t)) / (S.at(S.R.flows[1], t + 15000) - S.at(S.R.flows[1], t)));
  console.log(`§6 lockstep, 300 s run: whole ${S.ratio.toFixed(1)}; 15 s slices from ${Math.min(...sl).toFixed(1)} to ${Math.max(...sl).toFixed(1)}`);
  const w = [], mins = [];
  for (let seed = 1; seed <= 8; seed++) {
    const L = share(300000, 0, 0.001, seed); w.push(L.ratio);
    let m = Infinity; for (let t = 0; t < 300000; t += 15000) m = Math.min(m, (L.at(L.R.flows[0], t + 15000) - L.at(L.R.flows[0], t)) / (L.at(L.R.flows[1], t + 15000) - L.at(L.R.flows[1], t)));
    mins.push(m);
  }
  console.log(`§6 0.1% loss, 300 s, seeds 1–8: whole ${Math.min(...w).toFixed(1)}–${Math.max(...w).toFixed(1)}; smallest 15 s slice ${Math.min(...mins).toFixed(2)} (> 1: the near flow always ahead)`);
}
const big = NET.bdpPackets(10000, 100);
console.log(`§5 10 Gbit/s x 100 ms: BDP ${big.toFixed(0)} packets; climbing W/2 -> W at +1 per RTT takes ${(big / 2).toFixed(0)} RTTs = ${(big / 2 * 0.1 / 60).toFixed(0)} min`);
