#!/usr/bin/env node
// test_netsim.js — invariants of the shared toy. Run: node tools/net_qa/test_netsim.js
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '../../all_lessons/networking/netsim.js');
const NET = require(SRC);
let fails = 0;
function ok(cond, msg) { console.log((cond ? '  ok   ' : '  FAIL ') + msg); if (!cond) fails++; }
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// 1. determinism and seeding
const src = fs.readFileSync(SRC, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
ok(!/Math\.random|new Date|Date\.now/.test(src), 'no Math.random / Date in netsim.js');
const firsts = [1, 2, 3, 4, 5].map(s => NET.rng(s)());
ok(Math.max(...firsts) - Math.min(...firsts) > 0.3, 'consecutive seeds give spread-out first draws: ' + firsts.map(x => x.toFixed(3)).join(' '));
ok(NET.rng('abc')() === NET.rng('abc')(), 'string seeds are deterministic');
const cfg = { link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: 0.01 }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'cubic', start: 500 }], duration: 5000, seed: 9 };
const A = NET.run(cfg), B = NET.run(cfg);
ok(JSON.stringify(A.flows.map(f => [f.delivered, f.retransmits, f.cwnd])) === JSON.stringify(B.flows.map(f => [f.delivered, f.retransmits, f.cwnd])), 'same config, same result');

// 2. one wire: a blast of n packets at line rate arrives at delay + n * ser
let R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'blast', count: 100 }], duration: 2000 });
ok(near(R.flows[0].arrive[99], 20 + 100 * 0.6, 1e-9), 'last of 100 packets arrives at 20 + 100 x 0.6 ms = 80 ms');
ok(near(R.flows[0].arrive[0], 20.6, 1e-9), 'first packet arrives at ser + delay = 20.6 ms');

// 3. stop-and-wait sends one packet per RTT; a window of one BDP fills the link
R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'gbn', window: 1, count: 200 }], duration: 60000 });
ok(near(R.flows[0].doneAt, 200 * 40.6, 1), 'stop-and-wait: 200 packets take 200 x 40.6 ms (' + R.flows[0].doneAt.toFixed(1) + ')');
R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'sr', window: 68, count: 2000, accessMbps: 100 }], duration: 60000 });
ok(R.flows[0].goodputMbps > 19, 'selective repeat, window = BDP: goodput ' + R.flows[0].goodputMbps.toFixed(2) + ' Mbps > 19');

// 4. selective repeat sends each lost packet again exactly once more (on average); go-back-N resends windows
R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: 0.02 }, flows: [{ algo: 'sr', window: 32, count: 3000, rto: 120, accessMbps: 100 }], duration: 120000, seed: 4 });
const srx = R.flows[0].sent / 3000;
const G = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: 0.02 }, flows: [{ algo: 'gbn', window: 32, count: 3000, rto: 120, accessMbps: 100 }], duration: 120000, seed: 4 });
ok(srx < 1.04 && G.flows[0].sent / 3000 > 1.3, 'SR sends x' + srx.toFixed(3) + ', GBN sends x' + (G.flows[0].sent / 3000).toFixed(2));

// 5. Reno: two flows converge to equal shares; utilisation near 1 with a one-BDP buffer
R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'reno', start: 3000 }], duration: 30000, seed: 7, sampleMs: 100 });
const last = R.flows.map(f => { const s = f.series, k = s.length / 2; return s[2 * (k - 1) + 1] - s[2 * (k - 101) + 1]; });
ok(NET.jain(last) > 0.98, 'Reno x2, last 10 s Jain index ' + NET.jain(last).toFixed(3));
ok(R.utilization > 0.99, 'Reno x2 utilisation ' + R.utilization.toFixed(3));

// 6. flow control: a 64 KB window caps throughput at 65535 B / RTT
R = NET.run({ link: { rateMbps: 100, delayMs: 50, buffer: 834 }, flows: [{ algo: 'tcp', cc: 'reno', wndCap: 43 }], duration: 10000 });
ok(R.flows[0].goodputMbps < 65535 * 8 / 100e3 && R.flows[0].goodputMbps > 4.5, '64 KB window on a 100 ms path: ' + R.flows[0].goodputMbps.toFixed(2) + ' Mbps < 5.24');
R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'tcp', cc: 'reno', rbuf: 100, appRate: 0.4167 }], duration: 20000 });
ok(near(R.flows[0].goodputMbps, 5, 0.2), 'slow reader at 5 Mbit/s sets the pace: ' + R.flows[0].goodputMbps.toFixed(2));

// 7. bufferbloat: drop-tail with a deep buffer inflates the RTT, CoDel holds it near the floor
const deep = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 268 }, flows: [{ algo: 'tcp', cc: 'reno' }], duration: 20000, seed: 5 });
const cod = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 268, aqm: 'codel' }, flows: [{ algo: 'tcp', cc: 'reno' }], duration: 20000, seed: 5 });
const med = f => NET.quantile(f.rtts, 0.5);
ok(med(deep.flows[0]) > 120 && med(cod.flows[0]) < 50, 'median RTT drop-tail ' + med(deep.flows[0]).toFixed(0) + ' ms vs CoDel ' + med(cod.flows[0]).toFixed(0) + ' ms');

// 8. head-of-line helper
const H = NET.hol([10, 50, 12, 13], 4, 2);
ok(JSON.stringify(H.tcp) === '[10,50,50,50]' && JSON.stringify(H.quic) === '[10,50,12,50]', 'NET.hol orders globally (tcp) vs per stream (quic)');

// 9. speed: a 30 s, 6-flow run stays well under a second
let t0 = process.hrtime.bigint();
NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [0, 1, 2, 3, 4, 5].map(i => ({ algo: 'tcp', cc: 'reno', start: i * 2000 })), duration: 30000, seed: 1 });
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
ok(ms < 1000, '30 s x 6 flows in ' + ms.toFixed(0) + ' ms');
console.log(fails ? 'FAIL — ' + fails : 'PASS');
process.exit(fails ? 1 : 0);
