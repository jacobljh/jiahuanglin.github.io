// proto 13: a NAPT box with one public address. Every flow holds a public port for its life plus the mapping
// timeout. All holds are equal, so mappings expire in arrival order (a FIFO), which keeps this O(n).
const NET = require('../../../all_lessons/networking/netsim.js');
function sim(hosts, flowsPerHostPerMin, holdS, timeoutS, seed) {
  const r = NET.rng(seed), T = 600, rate = hosts * flowsPerHostPerMin / 60, PORTS = 64512;
  let t = 0, peak = 0, refused = 0, n = 0; const exp = []; let head = 0;
  while (t < T) { t += -Math.log(1 - r()) / rate; n++;
    while (head < exp.length && exp[head] <= t) head++;
    if (exp.length - head >= PORTS) { refused++; continue; }
    exp.push(t + holdS + timeoutS); peak = Math.max(peak, exp.length - head); }
  return { n, peak, refused };
}
for (const [h, f] of [[50, 10], [1000, 10], [2000, 10], [5000, 10]]) for (const to of [120, 300]) { const x = sim(h, f, 20, to, 'nat'); console.log(`${h} hosts x ${f} flows/min, 20 s flows, timeout ${to}s: peak mappings ${x.peak} refused ${(100 * x.refused / x.n).toFixed(1)}% of ${x.n}`); }
console.log('Little: mappings = rate x hold; 1000 hosts x 10/min x (20+120) s =', 1000 * 10 / 60 * 140, '; (20+300) s =', 1000 * 10 / 60 * 320);
console.log('IPv4 space 2^32 =', 2 ** 32, ' IPv6 2^128 =', (2 ** 128).toExponential(3), ' per /64 subnet', (2 ** 64).toExponential(3));
