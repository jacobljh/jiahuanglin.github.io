// checks/11.js — every number lesson 11 (queues and bufferbloat) quotes. Run: node tools/net_qa/checks/11.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const RATE = 20, DELAY = 20, SER = NET.serMs(RATE), RTT0 = 2 * DELAY + SER, BDP = NET.bdpPackets(RATE, RTT0);
console.log(`lab path: ${RATE} Mbit/s, one packet ${SER.toFixed(2)} ms, RTT ${RTT0.toFixed(1)} ms, BDP ${BDP.toFixed(1)} packets`);

// §1 a queue in time units: delay = packets x transmission time
[1, 10, 67, 268, 1000].forEach(b => console.log(`§1 ${b} packets queued at 20 Mbit/s wait ${(b * SER).toFixed(1)} ms`));
[[10000, '10 Gbit/s'], [100, '100 Mbit/s'], [20, '20 Mbit/s'], [2, '2 Mbit/s']].forEach(([r, n]) =>
  console.log(`§1 the same 1,000-packet buffer at ${n}: ${(1000 * NET.serMs(r)).toFixed(1)} ms`));
console.log(`§2 Gettys: 1.2 s on a path under 10 ms = ${(1200 / 10).toFixed(0)}x; toy 600 ms vs ${RTT0.toFixed(1)} ms = ${(600 / RTT0).toFixed(1)}x`);

// the widget's scenario — identical to the page's run()
const BUFS = [17, 34, 67, 134, 268, 536, 1000];
const CTL = { reno: ['reno'], cubic: ['cubic'], vegas: ['vegas'], vr: ['vegas', 'reno'] };
function scenario(buf, aqm, ctl, loss, seed) {
  const flows = CTL[ctl].map((c, i) => ({ algo: 'tcp', cc: c, start: i * 1000 }));
  return NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: buf, aqm: aqm, loss: loss || 0 }, flows: flows,
    duration: 30000, seed: seed === undefined ? 5 : seed, sampleMs: 50 });
}
function summary(R) {
  const rt = [];
  R.flows.forEach(f => { for (let i = 0; i < f.rttT.length; i += 2) if (f.rttT[i] > 5000) rt.push(f.rttT[i + 1]); });
  const k = R.flows[0].series.length / 2, j5 = 5000 / R.sampleMs;
  const gp = R.flows.map(f => (f.series[2 * (k - 1) + 1] - f.series[2 * j5 + 1]) * 12000 / 25e6);
  let qmin = Infinity; for (let j = j5; j < R.qSeries.length; j++) qmin = Math.min(qmin, R.qSeries[j]);
  const tot = gp.reduce((a, b) => a + b, 0);
  return { p50: NET.quantile(rt, 0.5), p95: NET.quantile(rt, 0.95), gp: gp, tot: tot, use: tot / RATE,
    drops: R.dropsQueue + R.dropsAqm, qminMs: Math.max(0, qmin - 1) * SER };
}
function line(tag, s) {
  return `${tag}: median RTT ${s.p50.toFixed(0)} ms, p95 ${s.p95.toFixed(0)} ms, goodput ${s.gp.map(x => x.toFixed(1)).join(' / ')} Mbit/s, link use ${(100 * s.use).toFixed(0)}%, drops ${s.drops}, smallest queue ${s.qminMs.toFixed(0)} ms`;
}
let worst = 0;
function timed(buf, aqm, ctl) {
  const t0 = process.hrtime.bigint(); const s = summary(scenario(buf, aqm, ctl));
  worst = Math.max(worst, Number(process.hrtime.bigint() - t0) / 1e6); return s;
}
console.log('widget, every setting (RTT and goodput measured from 5 s to 30 s; drops over the whole run):');
['reno', 'cubic', 'vegas', 'vr'].forEach(ctl => ['droptail', 'codel'].forEach(aqm => BUFS.forEach(b =>
  console.log('  ' + line(`${ctl} ${aqm} buffer ${b} (${(b * SER).toFixed(0)} ms)`, timed(b, aqm, ctl))))));
console.log(`widget: slowest single setting took ${worst.toFixed(0)} ms in node`);

// §2 bufferbloat in the toy
const r268 = summary(scenario(268, 'droptail', 'reno')), c268 = summary(scenario(268, 'droptail', 'cubic'));
const r1000 = summary(scenario(1000, 'droptail', 'reno'));
console.log('§2 ' + line('Reno, drop-tail, 268', r268));
console.log('§2 ' + line('CUBIC, drop-tail, 268', c268));
console.log('§2 ' + line('Reno, drop-tail, 1000', r1000));
console.log(`§2 Reno at 1000: flight capped by the receive window of 1000 packets: queue = 1000 - BDP = ${(1000 - BDP).toFixed(0)} packets = ${((1000 - BDP) * SER).toFixed(0)} ms`);
console.log(`§2 Reno sawtooth at 268: trough flight (BDP+B)/2 = ${((BDP + 268) / 2).toFixed(0)} packets, so the queue never drops below ${((BDP + 268) / 2 - BDP).toFixed(0)} packets = ${(((BDP + 268) / 2 - BDP) * SER).toFixed(0)} ms`);

// §3 smaller buffers: one Reno flow, drop-tail
console.log('§3 one Reno flow, drop-tail, buffer vs link use and median RTT:');
BUFS.forEach(b => { const s = summary(scenario(b, 'droptail', 'reno')); console.log(`  ${b} packets (${(b / BDP).toFixed(2)} BDP): link use ${(100 * s.use).toFixed(0)}%, median RTT ${s.p50.toFixed(0)} ms`); });

// §4 CoDel
const iv = 100;
console.log('§4 CoDel drop spacing interval/sqrt(count), ms:', [1, 2, 3, 4, 9, 16].map(n => `${n}:${(iv / Math.sqrt(n)).toFixed(1)}`).join(' '));
console.log('§4 drops per second after n drops ~ sqrt(n)/interval:', [1, 4, 16].map(n => `${n}:${(Math.sqrt(n) / iv * 1000).toFixed(0)}/s`).join(' '));
['reno', 'cubic', 'vegas'].forEach(c => console.log('§4 ' + line(`CoDel 268 ${c}`, summary(scenario(268, 'codel', c)))));
const codelMed = BUFS.map(b => ['reno', 'cubic', 'vegas'].map(c => summary(scenario(b, 'codel', c)).p50)).flat();
console.log(`§4 CoDel median RTT range over every buffer and controller: ${Math.min(...codelMed).toFixed(0)}–${Math.max(...codelMed).toFixed(0)} ms`);
[1, 2, 4].forEach(n => {
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 268, aqm: 'codel' }, flows: Array.from({ length: n }, (_, i) => ({ algo: 'tcp', cc: 'reno', start: i * 1000 })), duration: 30000, seed: 5, sampleMs: 50 });
  const s = summary(R); console.log(`§4 CoDel 268, ${n} Reno flow(s): link use ${(100 * s.use).toFixed(0)}%, median RTT ${s.p50.toFixed(0)} ms`);
});
console.log(`§4 CoDel target 5 ms = ${(5 / SER).toFixed(1)} packets at 20 Mbit/s`);

// §5 delay-based senders
console.log(`§5 Vegas alpha 2, beta 4 packets queued = ${(2 * SER).toFixed(1)}–${(4 * SER).toFixed(1)} ms of queue at 20 Mbit/s`);
console.log(`§5 Vegas estimate: queued = cwnd x (1 - baseRTT/RTT); e.g. cwnd 70, RTT ${RTT0.toFixed(1)} -> 42.6: ${(70 * (1 - RTT0 / 42.6)).toFixed(1)} packets`);
console.log('§5 ' + line('Vegas alone, drop-tail 268', summary(scenario(268, 'droptail', 'vegas'))));
console.log('§5 ' + line('Vegas (flow 1) vs Reno (flow 2), drop-tail 268', summary(scenario(268, 'droptail', 'vr'))));
console.log('§5 ' + line('Vegas (flow 1) vs Reno (flow 2), CoDel 268', summary(scenario(268, 'codel', 'vr'))));
{ // reviewer: order of arrival — Reno first (t = 0), Vegas one second later
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 268 }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'vegas', start: 1000 }], duration: 30000, seed: 5, sampleMs: 50 });
  console.log('§5 ' + line('Reno (flow 1, first) vs Vegas (flow 2, 1 s later), drop-tail 268', summary(R)));
}
['droptail', 'codel'].forEach(aqm => {
  const rs = [], meds = [];
  for (let s = 1; s <= 8; s++) { const x = summary(scenario(268, aqm, 'vr', 0.001, s)); rs.push(x.gp[1] / x.gp[0]); meds.push(x.p50); }
  rs.sort((a, b) => a - b);
  console.log(`§5 Vegas vs Reno, ${aqm} 268, 0.1% random loss, seeds 1–8: Reno/Vegas ${rs.map(x => x.toFixed(1)).join(' ')} (median RTT ${Math.min(...meds).toFixed(0)}–${Math.max(...meds).toFixed(0)} ms)`);
});
console.log(`§5 BBR keeps about BtlBw x RTprop in flight: ${BDP.toFixed(1)} packets on the lab path`);

// §5 caveat carried from lesson 10: lockstep drop-tail exaggerates RTT unfairness (same run as checks/10.js §6)
{
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 67 }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'reno', extraDelayMs: 20 }], duration: 60000, seed: 7, sampleMs: 100 });
  const g = R.flows.map(f => { const s = f.series, k = s.length / 2; return (s[2 * (k - 1) + 1] - s[2 * (k - 301) + 1]) * 12000 / 30e6; });
  console.log(`§5 lesson 10's caveat: Reno ${RTT0.toFixed(0)} ms vs ${(RTT0 + 40).toFixed(0)} ms RTT, lockstep drop-tail, split ${(g[0] / g[1]).toFixed(1)} to 1`);
}
