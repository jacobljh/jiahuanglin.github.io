// Independent recheck of lesson 11 numbers (reviewer). Run from repo root: node tools/net_qa/review/11_recheck.js
const NET = require('../../../all_lessons/networking/netsim.js');
const f = (x, d = 1) => x.toFixed(d);
const ser = 1500 * 8 / 20e6 * 1000;            // ms per packet
const rtt0 = 2 * 20 + ser;
const bdp = 20e6 * rtt0 / 1000 / 12000;
console.log('ser', ser, 'rtt0', rtt0, 'bdp', f(bdp, 3));
console.log('10-pkt burst', 10 * ser, 'ms; 67 full', f(67 * ser, 1), '1000 full', 1000 * ser);
for (const [r, n] of [[10e9, '10G'], [100e6, '100M'], [20e6, '20M'], [2e6, '2M']]) console.log('1000 pkts at', n, 1000 * 12000 / r * 1000, 'ms');
console.log('268 pkts', f(268 * ser, 1), 'ms', f(268 / bdp, 2), 'BDP');
console.log('Gettys 1.2s/10ms =', 1200 / 10);
const trough = (bdp + 268) / 2; console.log('Reno trough', f(trough, 1), 'queued', f(trough - bdp, 1), '=', f((trough - bdp) * ser, 1), 'ms');
console.log('1000 rwnd: pipe', f(bdp, 1), 'queued', 1000 - 68, f((1000 - 68) * ser, 1), 'ms', 'exact', f((1000 - bdp) * ser, 1));
console.log('600/rtt0', f(600 / rtt0, 2));
for (const b of [17, 34, 67, 134, 268, 536, 1000]) console.log('BDPs', b, f(b / bdp, 3));
console.log('5ms in pkts', f(5 / ser, 2));
console.log('codel spacing', [1, 2, 3, 4, 16].map(c => f(100 / Math.sqrt(c), 1)).join(' '), 'rates/s', [1, 4, 16].map(c => 1000 / (100 / Math.sqrt(c))).join(' '));
console.log('vegas 70 at 42.6', f(70 * (1 - rtt0 / 42.6), 2), 'alpha/beta ms', 2 * ser, 4 * ser);

function meas(R, from) {
  const rt = [];
  R.flows.forEach(fl => { for (let i = 0; i < fl.rttT.length; i += 2) if (fl.rttT[i] > from) rt.push(fl.rttT[i + 1]); });
  rt.sort((a, b) => a - b);
  const q = p => rt[Math.min(rt.length - 1, Math.floor(p * rt.length))];
  // goodput from the delivered counter in the series (samples every sampleMs)
  const idx = t => Math.round(t / R.sampleMs);
  const gp = R.flows.map(fl => (fl.series[2 * idx(30000) + 1] - fl.series[2 * idx(from) + 1]) * 12000 / ((30000 - from) * 1000));
  let qmin = Infinity; for (let j = idx(from); j < R.qSeries.length; j++) qmin = Math.min(qmin, R.qSeries[j]);
  return { p50: q(0.5), p95: q(0.95), qp50: NET.quantile(rt, 0.5), qp95: NET.quantile(rt, 0.95), gp, use: gp.reduce((a, b) => a + b, 0) / 20, qminMs: Math.max(0, qmin - 1) * ser, drops: R.dropsQueue + R.dropsAqm, wire: R.dropsWire };
}
const CTL = { reno: ['reno'], cubic: ['cubic'], vegas: ['vegas'], vr: ['vegas', 'reno'] };
const t0 = Date.now();
for (const aqm of ['droptail', 'codel']) for (const c of Object.keys(CTL)) for (const b of [17, 34, 67, 134, 268, 536, 1000]) {
  const s = Date.now();
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: b, aqm }, flows: CTL[c].map((cc, i) => ({ algo: 'tcp', cc, start: i * 1000 })), duration: 30000, seed: 5, sampleMs: 50 });
  const m = meas(R, 5000);
  console.log(`${aqm} ${c} B=${b}: p50 ${f(m.p50)} (${f(m.qp50)}) p95 ${f(m.p95)} (${f(m.qp95)}) use ${f(100 * m.use)}% gp ${m.gp.map(x => f(x, 2)).join('/')} qmin ${f(m.qminMs)} drops ${m.drops} util ${f(100 * R.utilization)} ${Date.now() - s}ms`);
}
console.log('grid time', Date.now() - t0, 'ms');
// same Vegas vs Reno, whole run, for comparison with older figures
{
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 268 }, flows: [{ algo: 'tcp', cc: 'vegas' }, { algo: 'tcp', cc: 'reno', start: 1000 }], duration: 30000, seed: 5, sampleMs: 50 });
  console.log('VvR whole-run goodputMbps', R.flows.map(x => f(x.goodputMbps, 2)).join('/'));
  const R2 = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 268 }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'vegas', start: 1000 }], duration: 30000, seed: 5, sampleMs: 50 });
  const m2 = meas(R2, 5000);
  console.log('order swapped (Reno first): gp', m2.gp.map(x => f(x, 2)).join('/'), 'p50', f(m2.p50));
}
// random loss 0.1%, seeds 1..8 (netsim hashes numeric seeds)
for (let s = 1; s <= 8; s++) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 268, loss: 0.001 }, flows: [{ algo: 'tcp', cc: 'vegas' }, { algo: 'tcp', cc: 'reno', start: 1000 }], duration: 30000, seed: s, sampleMs: 50 });
  const m = meas(R, 5000);
  console.log(`loss seed ${s}: vegas ${f(m.gp[0], 2)} reno ${f(m.gp[1], 2)} ratio ${f(m.gp[1] / m.gp[0], 2)} p50 ${f(m.p50)}`);
}
// more Reno flows under CoDel
for (const b of [67, 268, 1000]) for (const n of [2, 4]) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: b, aqm: 'codel' }, flows: Array.from({ length: n }, (_, i) => ({ algo: 'tcp', cc: 'reno', start: i * 1000 })), duration: 30000, seed: 5, sampleMs: 50 });
  const m = meas(R, 5000);
  console.log(`codel ${n} reno B=${b}: use ${f(100 * m.use)}% p50 ${f(m.p50)}`);
}
// lesson 10's RTT-unfairness figure quoted in 11's caveat (41 vs 81 ms)
{
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'reno', extraDelayMs: 20 }], duration: 30000, seed: 5, sampleMs: 50 });
  const m = meas(R, 5000);
  console.log('41 vs 81 (B=67, from 5s):', m.gp.map(x => f(x, 2)).join('/'), f(m.gp[0] / m.gp[1], 2), 'whole', f(R.flows[0].goodputMbps / R.flows[1].goodputMbps, 2));
}
