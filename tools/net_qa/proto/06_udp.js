// proto 06: UDP blast through the bottleneck (loss with zero bit errors) + end-to-end vs hop-by-hop arithmetic.
const NET = require('../../../all_lessons/networking/netsim.js');
for (const rate of [10, 19, 20, 25, 40]) for (const buf of [17, 67]) {
  const n = 2000, R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: buf }, flows: [{ algo: 'blast', count: n, sendRateMbps: rate }], duration: 20000, seed: 1 });
  const got = R.flows[0].arrive.filter(x => x !== undefined).length;
  console.log(`send ${rate} Mbps into 20, buffer ${buf}: delivered ${(100 * got / n).toFixed(1)}% lost ${(100 * (n - got) / n).toFixed(1)}% maxQ ${R.maxQueue}`);
}
// file of n packets over h hops, per-hop loss p: P(all arrive) without any retransmission = (1-p)^(n h)
for (const [n, h, p] of [[1000, 10, 1e-4], [1000, 10, 1e-3]]) console.log(`n ${n} h ${h} p ${p}: P(file intact, no retries) = ${Math.pow(1 - p, n * h).toFixed(4)}`);
