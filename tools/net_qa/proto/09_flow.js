// proto 09: flow control. (a) 64 KB window cap (no scaling) on long paths; (b) slow reader.
const NET = require('../../../all_lessons/networking/netsim.js');
const cap = Math.floor(65535 / 1500);
console.log('16-bit window = 65,535 B =', cap, 'packets of 1500 B');
for (const [rate, d] of [[20, 20], [100, 20], [100, 50], [1000, 50]]) {
  const R = NET.run({ link: { rateMbps: rate, delayMs: d, buffer: Math.round(NET.bdpPackets(rate, 2 * d)) }, flows: [{ algo: 'tcp', cc: 'reno', wndCap: cap }], duration: 10000, seed: 1 });
  const f = R.flows[0], th = 65535 * 8 / (2 * d * 1000);
  console.log(`rate ${rate} Mbps RTT ${2 * d} ms: goodput ${f.goodputMbps.toFixed(2)} Mbps, bound 65535 B / RTT = ${th.toFixed(2)} Mbps`);
}
// BBR paper example: 8 MB / 200 ms
console.log('8 MB / 200 ms =', (8 * 2 ** 20 * 8 / 0.2 / 1e6).toFixed(0), 'Mbit/s (binary MB);', (8e6 * 8 / 0.2 / 1e6).toFixed(0), '(decimal)');
// (b) slow reader: app reads 5 Mbit/s worth; receiver buffer 100 packets
for (const app of [Infinity, 1, 0.4167, 0.1]) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'tcp', cc: 'reno', rbuf: 100, appRate: app }], duration: 20000, seed: 1 });
  const f = R.flows[0];
  console.log(`appRate ${app} pkt/ms (${(app * 12).toFixed(1)} Mbps): goodput ${f.goodputMbps.toFixed(2)} drops ${R.dropsQueue} meanQ ${R.meanQueue.toFixed(1)} timeouts ${f.timeouts}`);
}
