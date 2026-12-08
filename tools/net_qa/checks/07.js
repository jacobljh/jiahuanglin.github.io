// checks/07.js — every number lesson 07 (reliable delivery) quotes. Run: node tools/net_qa/checks/07.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const RATE = 20, DELAY = 20, N = 2000, NIC = 100;
const ser = NET.serMs(RATE), RTT0 = 2 * DELAY + ser, BDP = NET.bdpPackets(RATE, RTT0), nic = NET.serMs(NIC);
console.log(`lab path: RTT ${RTT0.toFixed(1)} ms, BDP ${BDP.toFixed(1)} packets; pipe + queue = ${(BDP + 67).toFixed(1)}; sender NIC ${NIC} Mbit/s = ${nic.toFixed(2)} ms per packet`);

// widget scenario — identical to the page's run(): protocol 'saw' is go-back-N with W = 1
function run(proto, W, loss, rto) {
  const algo = proto === 'sr' ? 'sr' : 'gbn', w = proto === 'saw' ? 1 : W;
  const R = NET.run({ link: { rateMbps: RATE, delayMs: DELAY, buffer: 67, loss: loss }, flows: [{ algo: algo, window: w, count: N, rto: rto, accessMbps: NIC }],
    duration: 300000, seed: 7, logPackets: 3000 });
  const f = R.flows[0];
  return { R, done: f.doneAt, gp: N * 12000 / (f.doneAt * 1000), x: f.sent / N, sent: f.sent, to: f.timeouts, dq: R.dropsQueue, dw: R.dropsWire, dup: f.dupReceived, rttMax: Math.max.apply(null, f.rtts) };
}
const s = r => `done ${(r.done / 1000).toFixed(2)} s, goodput ${r.gp.toFixed(2)} Mbit/s, sent x${r.x.toFixed(2)} (${r.sent}), timeouts ${r.to}, queue drops ${r.dq}, wire drops ${r.dw}, duplicates at receiver ${r.dup}`;

// §2 stop-and-wait
const sw = run('saw', 1, 0, 120);
console.log(`§2 stop-and-wait, analytic: busy ${ser.toFixed(1)} of ${RTT0.toFixed(1)} ms = ${(100 * ser / RTT0).toFixed(2)}% -> ${(12000 / RTT0 / 1000).toFixed(3)} Mbit/s`);
console.log(`§2 stop-and-wait, toy (+${nic.toFixed(2)} ms NIC per packet, cycle ${(RTT0 + nic).toFixed(2)} ms): ${s(sw)}; ${N} x ${(RTT0 + nic).toFixed(2)} = ${(N * (RTT0 + nic)).toFixed(0)} ms`);

// §3 pipelining: throughput ≈ min(W / RTT, R)
console.log('§3 window W, no loss: bound min(W x 12,000 bits / RTT, 20 Mbit/s) vs toy');
[1, 8, 32, 68].forEach(W => {
  const r = run(W === 1 ? 'saw' : 'gbn', W, 0, 120);
  console.log(`  W=${W}: bound ${Math.min(W * 12000 / RTT0 / 1000, RATE).toFixed(2)} Mbit/s; toy ${s(r)}`);
});
console.log(`§3 2,000 packets at full rate: ${N} x ${ser.toFixed(1)} = ${(N * ser).toFixed(0)} ms + one-way ${(DELAY + ser).toFixed(1)} + ack ${DELAY} ≈ ${(N * ser + 2 * DELAY).toFixed(0)} ms`);
console.log('§3 sequence numbers of k bits: go-back-N needs W <= 2^k - 1, selective repeat W <= 2^(k-1):');
[1, 2, 3, 8].forEach(k => console.log(`  k=${k}: GBN ${2 ** k - 1}, SR ${2 ** (k - 1)}`));

// §4 go-back-N vs selective repeat under loss, W = 68, timer 120 ms
console.log('§4 W=68, fixed 120 ms timer:');
[0, 0.01, 0.05].forEach(p => {
  ['gbn', 'sr'].forEach(a => console.log(`  loss ${p} ${a}: ${s(run(a, 68, p, 120))}`));
  console.log(`  loss ${p}: estimates, SR sends 1/(1-p) = x${(1 / (1 - p)).toFixed(2)}; GBN about (1 + pW)/(1-p) = x${((1 + p * 68) / (1 - p)).toFixed(2)}`);
});
console.log(`§4 stop-and-wait at 1% / 5%: ${s(run('saw', 1, 0.01, 120))} | ${s(run('saw', 1, 0.05, 120))}`);

// §5 timers: too short, too long; windows above the pipe
console.log('§5 SR W=68, fixed timer sweep:');
[30, 45, 60, 80, 120, 250, 500, 1000].forEach(t => {
  const a = run('sr', 68, 0, t), b = run('sr', 68, 0.01, t);
  console.log(`  timer ${t} ms: loss 0 -> ${s(a)}, max RTT ${a.rttMax.toFixed(1)} | loss 1% -> ${s(b)}`);
});
console.log(`§5 GBN W=68 loss 1%: timer 60 -> ${s(run('gbn', 68, 0.01, 60))}; timer 1000 -> ${s(run('gbn', 68, 0.01, 1000))}`);
console.log(`§5 initial burst of 68 at ${NIC} Mbit/s into ${RATE}: queue grows ${(1 - RATE / NIC).toFixed(1)} per packet -> about ${(68 * (1 - RATE / NIC)).toFixed(0)} packets = ${(68 * (1 - RATE / NIC) * ser).toFixed(1)} ms extra; RTT up to ${(RTT0 + 68 * (1 - RATE / NIC) * ser).toFixed(1)} ms`);
console.log('§5 windows above the pipe, no loss, 120 ms timer:');
[100, 136].forEach(W => ['sr', 'gbn'].forEach(a => console.log(`  ${a} W=${W}: ${s(run(a, W, 0, 120))}`)));

// reviewer: the burst threshold and a window just inside pipe + queue
{ let thr = 0; for (let W = 68; W <= 136 && !thr; W++) if (run('sr', W, 0, 120).dq > 0) thr = W;
  console.log(`§5 smallest SR window with queue drops (no loss, 120 ms): ${thr} (68 / (1 - ${RATE}/${NIC}) = ${(68 / (1 - RATE / NIC)).toFixed(0)}); SR W=134 (inside pipe + queue): ${s(run('sr', 134, 0, 120))}`); }
console.log(`prose: stop-and-wait vs W=68: ${(sw.done / run('gbn', 68, 0, 120).done).toFixed(1)}x; ${N} x 1,500 B = ${(N * 1500 / 1e6).toFixed(0)} MB; 120 ms timer = ${(120 / RTT0).toFixed(2)} RTTs; SR at 5% keeps ${(100 * run('sr', 68, 0.05, 120).gp / run('sr', 68, 0, 120).gp).toFixed(0)}% of its no-loss goodput`);
// widget defaults and timing
console.log('widget default (go-back-N, W=68, loss 1%, timer 120): bars');
['saw', 'gbn', 'sr'].forEach(p => console.log(`  ${p}: ${s(run(p, 68, 0.01, 120))}`));
const t0 = process.hrtime.bigint();
['saw', 'gbn', 'sr'].forEach(p => run(p, 136, 0.05, 60));
console.log(`widget: worst interaction (three runs, W=136, 5%, 60 ms) ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms in node`);
