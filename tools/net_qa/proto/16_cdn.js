// proto 16: (a) RTT floor from distance: fiber at c/1.4682, path stretch factor; (b) CDN hit ratio -> mean fetch time;
// (c) tail at scale: P(at least one of N parallel calls is slow) = 1 - (1-p)^N; seeded check with lognormal latencies.
const NET = require('../../../all_lessons/networking/netsim.js');
const v = 299792.458 / 1.4682; // km/s
for (const km of [100, 1000, 4000, 10000]) for (const stretch of [1, 1.5]) console.log(`${km} km, stretch ${stretch}: RTT floor ${(2 * km * stretch / v * 1000).toFixed(1)} ms`);
for (const hit of [0, 0.5, 0.9, 0.98]) { const edge = 10, origin = 120; console.log(`hit ${hit}: mean first-byte RTTs ${(hit * edge + (1 - hit) * (edge + origin)).toFixed(1)} ms (edge 10, origin +120)`); }
for (const N of [1, 10, 100, 1000]) console.log(`fan-out ${N}: P(slow) with p=0.01 = ${(1 - Math.pow(0.99, N)).toFixed(3)}`);
const r = NET.rng('tail'); let slow = 0; const T = 20000;
for (let t = 0; t < T; t++) { let mx = 0; for (let i = 0; i < 100; i++) { const x = r() < 0.01 ? 1000 : 10; mx = Math.max(mx, x); } if (mx >= 1000) slow++; }
console.log('Monte Carlo fan-out 100, p 0.01:', (slow / T).toFixed(3));
// hedged requests: send a second copy after the 95th percentile; P(both slow) = p^2
console.log('hedged (two independent copies) P(slow) per leaf =', (0.01 ** 2), ' fan-out 100 ->', (1 - Math.pow(1 - 1e-4, 100)).toFixed(4));
