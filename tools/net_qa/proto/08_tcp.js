// proto 08: (a) RTT estimator tracks the queueing RTT; (b) several losses in one window: NewReno vs SACK recovery.
const NET = require('../../../all_lessons/networking/netsim.js');
// (a) one Reno flow; srtt/rto over time
let R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo: 'tcp', cc: 'reno' }], duration: 10000, seed: 3 });
let f = R.flows[0], rs = f.rttT;
console.log('rtt samples', f.rtts.length, 'min', Math.min(...f.rtts).toFixed(1), 'max', Math.max(...f.rtts).toFixed(1), 'final srtt', f.srtt.toFixed(1), 'rto', f.rto.toFixed(0));
// (b) burst loss: wire loss 2%, compare
for (const sack of [false, true]) for (const loss of [0.005, 0.02]) {
  R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss }, flows: [{ algo: 'tcp', cc: 'reno', sack, count: 5000 }], duration: 120000, seed: 11 });
  f = R.flows[0];
  console.log(`sack ${sack} loss ${loss}: done ${f.doneAt.toFixed(0)} ms goodput ${(5000 * 12000 / (f.doneAt * 1000)).toFixed(2)} Mbps rtx ${f.retransmits} fastRtx ${f.fastRetransmits} timeouts ${f.timeouts}`);
}
// handshake cost: 1 RTT before data; a 10-packet response with IW10 = 2 RTT total
console.log('handshake + 10-packet reply on lab path:', (2 * 40.6 + 10 * 0.6).toFixed(1), 'ms approx');
