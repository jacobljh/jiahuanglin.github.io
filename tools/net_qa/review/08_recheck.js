// Independent recheck of lesson 08 numbers (reviewer). Run from repo root.
const NET = require('../../../all_lessons/networking/netsim.js');
const f = (x, d = 1) => x.toFixed(d);
const rtt = 40.6;
console.log('one-packet exchange UDP vs TCP', rtt, 2 * rtt);
const space = 2 ** 32; console.log('2^32 B', space, f(space / 1e9, 2), 'GB');
for (const [lab, R] of [['20M', 20e6], ['1G', 1e9], ['10G', 1e10]]) console.log('wrap', lab, f(space * 8 / R, 2), 's', f(space * 8 / R / 60, 1), 'min');
console.log('200 ms floor / RTT', f(200 / rtt, 2), 'first RTO estimate', f(40.6 + 4 * 20.3, 1), 'TIME-WAIT', 2 * 2, 'min');
function run(p, sack, extra) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: p }, flows: [Object.assign({ algo: 'tcp', cc: 'reno', sack, count: 5000 }, extra || {})], seed: 11, duration: 200000, logPackets: 20000 });
  const fl = R.flows[0];
  // own RFC 6298 replay from the samples
  let s = 0, v = 0, lo = Infinity, hi = 0;
  for (let j = 1; j < fl.rttT.length; j += 2) { const r = fl.rttT[j]; if (!s) { s = r; v = r / 2; } else { v = 0.75 * v + 0.25 * Math.abs(s - r); s = 0.875 * s + 0.125 * r; } const e = s + Math.max(1, 4 * v); lo = Math.min(lo, e); hi = Math.max(hi, e); }
  const drops = R.log.filter(x => x.drop);
  return { t: fl.doneAt / 1000, rtx: fl.retransmits, fr: fl.fastRetransmits, to: fl.timeouts, srtt: fl.srtt, rto: fl.rto, mys: s, lo, hi, minR: Math.min(...fl.rtts), maxR: Math.max(...fl.rtts), dq: R.dropsQueue, dw: R.dropsWire, drops, log: R.log };
}
const sh = (l, r) => console.log(l, `t=${f(r.t, 2)} rtx=${r.rtx} fr=${r.fr} to=${r.to} srtt=${f(r.srtt)} (mine ${f(r.mys)}) rto=${f(r.rto)} est ${f(r.lo)}–${f(r.hi)} samples ${f(r.minR)}–${f(r.maxR)} dropsQ=${r.dq} wire=${r.dw}`);
const losses = [0, 0.0025, 0.005, 0.01, 0.015, 0.02, 0.025, 0.03];
for (const p of losses) { sh(`p=${p} SACK    `, run(p, true)); sh(`p=${p} NewReno `, run(p, false)); }
// 0%: where are the drops in time?
for (const sack of [false, true]) {
  const r = run(0, sack);
  const qd = r.drops.filter(x => x.drop === 'queue').map(x => x.q);
  const early = qd.filter(t => t < 500).length;
  console.log(`0% sack=${sack}: queue drops ${qd.length}, before 500 ms ${early}, after ${qd.length - early} (first later drop at ${f(qd.find(t => t >= 500) || 0)} ms); recovery 135 x RTT = ${f(135 * rtt / 1000, 2)} s`);
}
console.log('link floor 5000 x 0.6 ms =', 5000 * 0.6 / 1000, 's');
sh('p=0.01 NewReno timer only', run(0.01, false, { dupThresh: 99 }));
sh('p=0.02 NewReno timer only', run(0.02, false, { dupThresh: 99 }));
sh('p=0.03 NewReno minRto 1000', run(0.03, false, { minRto: 1000 }));
sh('p=0.03 NewReno minRto 200 ', run(0.03, false));
