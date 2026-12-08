// proto 07: stop-and-wait vs go-back-N vs selective repeat on the lab path, with wire loss.
const NET = require('../../../all_lessons/networking/netsim.js');
const L = { rateMbps: 20, delayMs: 20, buffer: 67 };
function run(algo, W, loss, rto) {
  const R = NET.run({ link: Object.assign({ loss }, L), flows: [{ algo, window: W, count: 2000, rto: rto || 'auto', accessMbps: 100 }], duration: 120000, seed: 7 });
  const f = R.flows[0];
  return { done: f.doneAt, gp: 2000 * 12000 / (f.doneAt * 1000), sent: f.sent, rtx: f.retransmits, to: f.timeouts, dup: f.dupReceived };
}
console.log('BDP packets', NET.bdpPackets(20, 40.6).toFixed(1));
for (const loss of [0, 0.01, 0.05]) for (const [a, W] of [['gbn', 1], ['gbn', 8], ['gbn', 32], ['gbn', 68], ['sr', 8], ['sr', 32], ['sr', 68], ['sr', 136]]) {
  const r = run(a, W, loss, 120);
  console.log(`loss ${loss} ${a === 'gbn' && W === 1 ? 'saw' : a} W=${W}: done ${r.done ? r.done.toFixed(0) : '-'} ms goodput ${r.done ? r.gp.toFixed(2) : '-'} Mbps sent ${r.sent} (x${(r.sent / 2000).toFixed(2)}) timeouts ${r.to}`);
}
