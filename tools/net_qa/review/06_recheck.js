// Independent recheck of lesson 06 numbers (reviewer). Run from repo root.
const NET = require('../../../all_lessons/networking/netsim.js');
const f = (x, d = 2) => x.toFixed(d);
console.log('ports', 2 ** 16, 'overhead', 8 + 20, 1500 - 28, f(28 / 1500 * 100, 2) + '%');
const ser = 1500 * 8 / 20000; console.log('ser', ser);
const gap25 = 1500 * 8 / 25000; console.log('gap25', gap25, 'growth ms/pkt', f(1 / (1 / gap25 - 1 / ser), 3), 'fill', f(67 / (1 / gap25 - 1 / ser), 1));
const gap21 = 1500 * 8 / 21000; console.log('fill at 21', f(67 / (1 / gap21 - 1 / ser), 1), 'ms');
for (const B of [17, 67]) for (const r of [5, 10, 19, 20, 21, 25, 30, 40]) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: B }, flows: [{ algo: 'blast', count: 2000, sendRateMbps: r }], duration: 8000, sampleMs: 5, logPackets: 2000 });
  let lost = 0, wait = 0, maxd = 0, last = 0;
  R.log.forEach(p => { if (p.drop) lost++; else { wait = Math.max(wait, p.svc - p.q); maxd = Math.max(maxd, p.rx - p.send); last = Math.max(last, p.rx); } });
  console.log(`B=${B} r=${r} lost=${lost} (${f(lost / 20, 2)}%) dropsQ=${R.dropsQueue} maxQ=${R.maxQueue} wait=${f(wait, 2)} maxDelay=${f(maxd, 2)} last=${f(last, 1)} formula=${r > 20 ? f(2000 * (1 - 20 / r) - B, 1) : 0}`);
}
console.log('long-run', 1 - 20 / 25, 1 - 20 / 40, 'full-queue wait', 67 * ser, 17 * ser, 'empty', 20 + ser);
console.log('(1-1e-4)^10000', f(Math.pow(1 - 1e-4, 10000), 4), 'e^-1', f(Math.exp(-1), 4));
for (const p of [1e-4, 0.01, 0.1]) {
  const s = Math.pow(1 - p, 10);
  console.log(`p=${p} first-time ${f(s * 100, 1)}% e2e ${f((1 - s) / (p * s), 2)} hop ${f(10 / (1 - p), 2)}`);
}
console.log('RTT min', 2 * 20 + ser);
