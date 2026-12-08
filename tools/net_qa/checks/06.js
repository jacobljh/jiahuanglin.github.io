// checks/06.js — every number lesson 06 (ports, UDP, end-to-end) quotes. Run: node tools/net_qa/checks/06.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const RATE = 20, DELAY = 20, N = 2000;
const ser = NET.serMs(RATE), RTT0 = 2 * DELAY + ser;

// §1 ports and the UDP header
console.log(`§1 16-bit port: ${2 ** 16} values (0–${2 ** 16 - 1}); UDP header 8 B, IPv4 header 20 B -> ${8 + 20} B per datagram`);
console.log(`§1 a 1,500 B IP packet carries ${1500 - 28} B of UDP payload: overhead ${(100 * 28 / 1500).toFixed(1)}%`);

// widget scenario — identical to the page's run()
function run(rate, buf) {
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: buf }, flows: [{ algo: 'blast', count: N, sendRateMbps: rate }],
    duration: 8000, seed: 1, sampleMs: 5, logPackets: N });
  let got = 0, qsum = 0, qmax = 0, end = 0;
  R.log.forEach(p => { if (!p.drop) { got++; const w = p.svc - p.q; qsum += w; if (w > qmax) qmax = w; if (p.rx > end) end = p.rx; } });
  return { got, lost: N - got, maxQ: R.maxQueue, qmean: got ? qsum / got : 0, qmax, end, est: Math.max(0, N * (1 - RATE / rate) - buf) };
}
const pct = x => (100 * x / N).toFixed(1) + '%';
console.log(`§2/widget: ${N} packets blasted into the ${RATE} Mbit/s lab link (no bit errors, no other traffic)`);
[5, 10, 19, 20, 21, 25, 30, 40].forEach(rate => [17, 67].forEach(buf => {
  const r = run(rate, buf);
  console.log(`  send ${rate} Mbit/s, queue ${buf}: delivered ${pct(r.got)}, lost ${pct(r.lost)} (${r.lost} packets; estimate N(1-R/r)-B = ${r.est.toFixed(0)}), max queue ${r.maxQ}, queueing delay mean ${r.qmean.toFixed(1)} ms max ${r.qmax.toFixed(1)} ms, last arrival ${r.end.toFixed(0)} ms`);
}));
[25, 21].forEach(rate => {
  const gap = NET.serMs(rate), grow = 1 / gap - 1 / ser;   // packets per ms of queue growth
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 67 }, flows: [{ algo: 'blast', count: N, sendRateMbps: rate }], duration: 8000, seed: 1, logPackets: N });
  const first = R.log.filter(p => p.drop)[0];
  console.log(`§2 at ${rate} Mbit/s: a packet every ${gap.toFixed(3)} ms, one leaves every ${ser.toFixed(1)} ms; queue grows one packet per ${(1 / grow).toFixed(2)} ms; 67 packets in ${(67 / grow).toFixed(0)} ms; toy's first drop at ${first.q.toFixed(0)} ms; then ${(100 * (1 - RATE / rate)).toFixed(0)}% of arrivals dropped`);
});
console.log(`§2 queue 17 vs 67 at 21 Mbit/s: ${run(21, 17).lost - run(21, 67).lost} more packets lost (= 67 - 17)`);
console.log(`§2 full queue = buffer x ${ser.toFixed(1)} ms: 17 -> ${(17 * ser).toFixed(1)} ms, 67 -> ${(67 * ser).toFixed(1)} ms; one-way floor ${(DELAY + ser).toFixed(1)} ms`);
console.log(`§2 long-run loss fraction 1 - R/r: 25 -> ${(100 * (1 - 20 / 25)).toFixed(0)}%, 40 -> ${(100 * (1 - 20 / 40)).toFixed(0)}%`);

// §3 where reliability lives: n packets, h hops, per-hop loss p
const n = 1000, h = 10;
console.log(`§3 file of ${n} packets over ${h} hops, per-hop loss 1e-4: P(every packet arrives first time) = (1-p)^(n·h) = ${Math.pow(1 - 1e-4, n * h).toFixed(4)}`);
console.log('§3 end-to-end retry vs hop-by-hop retry, per delivered packet, 10 hops:');
[1e-4, 1e-2, 0.1].forEach(p => {
  const ok = Math.pow(1 - p, h), tries = 1 / ok;
  const linksPerTry = (1 - ok) / p;                 // expected links crossed before a loss or arrival
  const e2eLinks = linksPerTry * tries, hopLinks = h / (1 - p);
  console.log(`  p = ${p}: path delivers ${(100 * ok).toFixed(1)}% first time; end-to-end ${tries.toFixed(3)} tries, ${e2eLinks.toFixed(2)} link transmissions; hop-by-hop ${hopLinks.toFixed(2)} link transmissions; resent per ${n}-packet file end-to-end ${(n * (tries - 1)).toFixed(1)}`);
});

// §4 a retransmission costs at least a round trip
console.log(`§4 lab round trip ${RTT0.toFixed(1)} ms: the earliest a resent packet can arrive is one RTT after the original would have`);

// widget timing
const t0 = process.hrtime.bigint();
[5, 25, 40].forEach(r => run(r, 67));
console.log(`widget: three runs take ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms in node`);
