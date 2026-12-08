// proto 11: buffer size vs delay; drop-tail vs CoDel; loss-based vs delay-based senders.
const NET = require('../../../all_lessons/networking/netsim.js');
function run(buf, aqm, cc, n) {
  const flows = []; for (let i = 0; i < (n || 1); i++) flows.push({ algo: 'tcp', cc: cc[i] || cc[0], start: i * 1000 });
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: buf, aqm }, flows, duration: 30000, seed: 5 });
  const rtts = R.flows.flatMap(f => f.rttT.filter((v, i) => i % 2 === 1 && R.flows && f.rttT[i - 1] > 5000));
  return { util: R.utilization, qms: R.meanQueue * R.serMs, p50: NET.quantile(rtts, 0.5), p95: NET.quantile(rtts, 0.95), drops: R.dropsQueue + R.dropsAqm, gp: R.flows.map(f => f.goodputMbps.toFixed(1)).join('/') };
}
for (const b of [17, 67, 268, 1000]) for (const aqm of ['droptail', 'codel']) for (const cc of [['reno'], ['cubic'], ['vegas']]) {
  const r = run(b, aqm, cc);
  console.log(`buf ${b} (${(b * 0.6).toFixed(0)} ms) ${aqm} ${cc}: util ${r.util.toFixed(3)} meanQ ${r.qms.toFixed(1)} ms rtt p50 ${r.p50.toFixed(0)} p95 ${r.p95.toFixed(0)} drops ${r.drops}`);
}
for (const aqm of ['droptail', 'codel']) { const r = run(268, aqm, ['vegas', 'reno'], 2); console.log(`vegas vs reno buf 268 ${aqm}: goodput ${r.gp} rtt p50 ${r.p50.toFixed(0)}`); }
