// Independent recheck of lesson 07 numbers (reviewer). Run from repo root.
const NET = require('../../../all_lessons/networking/netsim.js');
const f = (x, d = 2) => x.toFixed(d);
const ser = 0.6, rtt = 40.6;
console.log('busy fraction', f(ser / rtt * 100, 2) + '%', 'SAW analytic', f(12000 / rtt / 1000, 3), 'Mbit/s');
console.log('SAW with NIC: per packet', rtt + 0.12, 'total s', f(2000 * (rtt + 0.12) / 1000, 2), 'Mbit/s', f(2000 * 12000 / (2000 * (rtt + 0.12)) / 1000, 3));
console.log('BDP pkts', f(20e6 * rtt / 1000 / 12000, 2), 'pipe+queue', f(20e6 * rtt / 1000 / 12000 + 67, 1));
function run(algo, W, loss, rto, extra) {
  const R = NET.run(Object.assign({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss }, flows: [{ algo, window: W, count: 2000, rto, accessMbps: 100 }], seed: 7, duration: 200000 }, extra || {}));
  const fl = R.flows[0];
  const rtts = fl.rtts;
  return { t: fl.doneAt, gp: fl.goodputMbps, x: fl.sent / 2000, to: fl.timeouts, dq: R.dropsQueue, maxrtt: rtts.length ? Math.max(...rtts) : 0, del: fl.delivered };
}
const show = (lab, r) => console.log(lab, `t=${f(r.t / 1000, 2)}s gp=${f(r.gp, 2)} x${f(r.x, 3)} to=${r.to} dropsQ=${r.dq} maxRTT=${f(r.maxrtt, 1)} del=${r.del}`);
for (const W of [1, 8, 32, 68]) { console.log('W', W, 'bound', f(Math.min(W * 12000 / rtt / 1000, 20), 3)); show(' gbn', run('gbn', W, 0, 120)); }
console.log('factor', f(81.44 / 1.24, 1));
for (const p of [0, 0.01, 0.05]) {
  show(`gbn p=${p}`, run('gbn', 68, p, 120)); show(`sr  p=${p}`, run('sr', 68, p, 120));
  console.log('  est gbn', f((1 + p * 68) / (1 - p), 3), 'sr', f(1 / (1 - p), 3));
}
for (const T of [30, 45, 60, 80, 120, 250, 1000]) { show(`sr T=${T} p=0`, run('sr', 68, 0, T)); show(`sr T=${T} p=.01`, run('sr', 68, 0.01, T)); }
show('sr W=136', run('sr', 136, 0, 120)); show('gbn W=136', run('gbn', 136, 0, 120));
for (const W of [80, 90, 100, 120, 130, 134, 135]) show(`sr W=${W}`, run('sr', W, 0, 120));
console.log('timer/RTT', f(120 / rtt, 2));
// where do the W=136 drops happen? first burst vs steady state
for (const algo of ['sr', 'gbn']) for (const W of [136, 134]) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67 }, flows: [{ algo, window: W, count: 2000, rto: 120, accessMbps: 100 }], seed: 7, duration: 200000, logPackets: 100000 });
  const d = R.log.filter(p => p.drop).map(p => p.q);
  const first = d.filter(t => t < 40).length;
  console.log(algo, 'W', W, 'drops', d.length, 'in first 40 ms', first, 'first/last drop', f(d[0], 1), f(d[d.length - 1], 1));
}
let thr = 0; for (let W = 68; W <= 136; W++) { const r = run('sr', W, 0, 120); if (r.dq > 0) { thr = W; break; } }
console.log('smallest SR window with queue drops', thr, 'analytic first-burst limit: W - W*(100/20 served ratio)', f(68 / (1 - 20 / 100), 1));
