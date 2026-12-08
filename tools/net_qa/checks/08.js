// checks/08.js — every number lesson 08 (TCP) quotes. Run: node tools/net_qa/checks/08.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const RATE = 20, DELAY = 20, N = 5000;
const ser = NET.serMs(RATE), RTT0 = 2 * DELAY + ser;
const LOSSES = [0, 0.25, 0.5, 1, 1.5, 2, 2.5, 3];

// widget scenario — identical to the page's run()
function run(lossPct, sack, extra) {
  const fl = Object.assign({ algo: 'tcp', cc: 'reno', sack: sack, count: N }, extra || {});
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 67, loss: lossPct / 100 }, flows: [fl], duration: 200000, seed: 11, logPackets: 9000 });
  const f = R.flows[0];
  // RFC 6298 estimator replayed over the toy's RTT samples (same formulas as netsim.js)
  let srtt = 0, rttvar = 0; const est = [];
  for (let i = 0; i < f.rttT.length; i += 2) {
    const t = f.rttT[i], r = f.rttT[i + 1];
    if (srtt === 0) { srtt = r; rttvar = r / 2; } else { rttvar = 0.75 * rttvar + 0.25 * Math.abs(srtt - r); srtt = 0.875 * srtt + 0.125 * r; }
    est.push([t, r, srtt, srtt + Math.max(1, 4 * rttvar)]);
  }
  // timeouts, found from the log: a retransmission sent >= 180 ms after the last ack that moved the window,
  // and >= 180 ms after the previous such event (an RTO is never below 200 ms)
  const A = f.inorder.map(x => x + DELAY); let j = 0, lastAck = -Infinity, lastEv = -Infinity; const ev = [], rtxT = [];
  R.log.forEach(p => {
    if (!p.rtx) return;
    rtxT.push(p.send);
    while (j < A.length && A[j] <= p.send) { lastAck = A[j]; j++; }
    if (p.send - lastAck >= 180 && p.send - lastEv >= 180) { ev.push(p.send); lastEv = p.send; }
  });
  return { R, f, est, ev, rtxT, done: f.doneAt, gp: N * 12000 / (f.doneAt * 1000) };
}
const s = r => `done ${(r.done / 1000).toFixed(1)} s (${r.gp.toFixed(2)} Mbit/s), retransmitted ${r.f.retransmits}, fast recoveries ${r.f.fastRetransmits}, timeouts ${r.f.timeouts}, queue drops ${r.R.dropsQueue}, wire drops ${r.R.dropsWire}, final SRTT ${r.f.srtt.toFixed(1)} ms, RTO ${r.f.rto.toFixed(0)} ms`;

console.log(`lab path: RTT ${RTT0.toFixed(1)} ms; ${N} packets = ${(N * 1500 / 1e6).toFixed(1)} MB; at full rate ${(N * ser / 1000).toFixed(1)} s`);
// §1 handshake costs
console.log(`§1 one-packet request + reply: over UDP 1 RTT = ${RTT0.toFixed(1)} ms; over TCP 2 RTT = ${(2 * RTT0).toFixed(1)} ms (Fast Open saves up to 1 RTT)`);
console.log(`§1 TIME-WAIT = 2 MSL = 2 x 120 s = ${2 * 120} s = ${2 * 120 / 60} min`);
// §2 32-bit byte sequence numbers
const space = 2 ** 32;
console.log(`§2 sequence space 2^32 = ${space} bytes = ${(space / 1e9).toFixed(2)} GB (4 GiB)`);
[[20e6, '20 Mbit/s'], [1e9, '1 Gbit/s'], [10e9, '10 Gbit/s'], [100e9, '100 Gbit/s']].forEach(([bps, n]) => {
  const t = space * 8 / bps; console.log(`  wraps at ${n} in ${t >= 60 ? (t / 60).toFixed(1) + ' min' : t.toFixed(2) + ' s'} (MSL 120 s)`);
});
// §3 the estimator on the widget's 0% run
['sack', 'newreno'].forEach(m => {
  const r = run(0, m === 'sack');
  const rs = r.f.rtts, raw = r.est.map(e => e[3]), floorShare = raw.filter(x => x < 200).length / raw.length;
  console.log(`§3 loss 0, ${m}: ${rs.length} RTT samples, min ${Math.min(...rs).toFixed(1)} max ${Math.max(...rs).toFixed(1)} ms; replayed final SRTT ${r.est[r.est.length - 1][2].toFixed(1)} (toy ${r.f.srtt.toFixed(1)}); SRTT+4·RTTVAR ranges ${Math.min(...raw).toFixed(0)}–${Math.max(...raw).toFixed(0)} ms, below the 200 ms floor for ${(100 * floorShare).toFixed(0)}% of samples`);
  console.log(`   ${s(r)}`);
});
// first samples of the estimator (initial RTO 1 s until the first sample)
{ const r = run(0, true); console.log(`§3 first sample ${r.est[0][1].toFixed(1)} ms -> SRTT ${r.est[0][2].toFixed(1)}, RTTVAR ${(r.est[0][1] / 2).toFixed(1)}, SRTT+4·RTTVAR ${r.est[0][3].toFixed(1)} ms`); }
// §4 fast retransmit vs timer only
[1, 2].forEach(l => {
  console.log(`§4 loss ${l}%, NewReno with fast retransmit: ${s(run(l, false))}`);
  console.log(`   timer only (dupThresh 99): ${s(run(l, false, { dupThresh: 99 }))}`);
});
// §5 several losses per window: NewReno vs SACK, the widget's slider values
console.log('§5/widget: NewReno (cumulative acks) vs SACK, 5,000 packets, seed 11');
LOSSES.forEach(l => {
  const a = run(l, false), b = run(l, true);
  console.log(`  loss ${l}%: NewReno ${s(a)} | SACK ${s(b)}`);
  console.log(`     inferred timeouts NewReno ${a.ev.length} (toy ${a.f.timeouts}) SACK ${b.ev.length} (toy ${b.f.timeouts}) ${a.ev.length === a.f.timeouts && b.ev.length === b.f.timeouts ? 'OK' : 'MISMATCH'}`);
});
[false, true].forEach(sk => { const a = run(0, sk); const d = a.R.log.filter(p => p.drop); const early = d.filter(p => p.q < 500).length;
  console.log(`§5 ${sk ? 'SACK' : 'NewReno'} at 0%: ${d.length} queue drops, ${early} in the first 500 ms, ${d.length - early} later; ${early} repaired one per RTT = ${(early * RTT0 / 1000).toFixed(1)} s`); });
// §3 RFC minimum 1 s vs Linux 200 ms
[2, 3].forEach(l => console.log(`§3 loss ${l}% NewReno: minRto 200 -> ${s(run(l, false))} | minRto 1000 -> ${s(run(l, false, { minRto: 1000 }))}`));

console.log(`§4 200 ms floor = ${(200 / RTT0).toFixed(1)} lab RTTs`);
[false, true].forEach(sk => { const r = run(0, sk); const d = r.R.log.filter(p => p.drop); console.log(`widget hint: 0% ${sk ? 'SACK' : 'NewReno'}: queue drops between ${d[0].q.toFixed(0)} and ${d[d.length - 1].q.toFixed(0)} ms`); });
const t0 = process.hrtime.bigint(); run(3, false); run(3, true);
console.log(`widget: one interaction (worst case, two runs at 3%) ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms in node`);
