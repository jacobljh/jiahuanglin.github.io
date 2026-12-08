// proto 15: head-of-line blocking. One connection carries K streams interleaved packet by packet.
// TCP hands bytes over in one global order; QUIC per stream. Measure how long received data waits.
const NET = require('../../../all_lessons/networking/netsim.js');
for (const loss of [0, 0.01, 0.02, 0.05]) for (const K of [1, 4, 8]) {
  const n = 600; // 600 packets = 900 KB page, K objects
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss }, flows: [{ algo: 'tcp', cc: 'reno', count: n }], duration: 60000, seed: 21 });
  const f = R.flows[0], H = NET.hol(f.arrive, n, K);
  let wt = 0, wq = 0, stalledT = 0, stalledQ = 0;
  for (let i = 0; i < n; i++) { const a = f.arrive[i]; wt += H.tcp[i] - a; wq += H.quic[i] - a; if (H.tcp[i] - a > 1) stalledT++; if (H.quic[i] - a > 1) stalledQ++; }
  // per-stream completion: last delivery time of each stream
  const doneT = [], doneQ = [];
  for (let k = 0; k < K; k++) { let mt = 0, mq = 0; for (let i = k; i < n; i += K) { mt = Math.max(mt, H.tcp[i]); mq = Math.max(mq, H.quic[i]); } doneT.push(mt); doneQ.push(mq); }
  console.log(`loss ${loss} K=${K}: mean wait tcp ${(wt / n).toFixed(1)} ms quic ${(wq / n).toFixed(1)} ms; packets held >1ms tcp ${(100 * stalledT / n).toFixed(0)}% quic ${(100 * stalledQ / n).toFixed(0)}%; first stream done tcp ${Math.min(...doneT).toFixed(0)} quic ${Math.min(...doneQ).toFixed(0)}; all done ${f.doneAt.toFixed(0)}`);
}
