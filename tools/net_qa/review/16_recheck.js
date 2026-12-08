// Independent recheck of lesson 16 (reviewer), from the page prose, before reading checks/16.js.
const NET = require('../../../all_lessons/networking/netsim.js');
const v = 299792.458 / 1.4682;                 // km/s in fibre (group index 1.4682)
const rtt = km => 2 * km / v * 1000;           // ms
const f1 = x => x.toFixed(1);
console.log('v km/s', v.toFixed(0), ' us/km', (1e6 / v).toFixed(2), ' ms per 1000 km', f1(rtt(1000)), ' 4000', f1(rtt(4000)), ' 10000', rtt(10000).toFixed(3));
const o = rtt(10000);
console.log('10,000 km: TCP+TLS 3o', (3 * o).toFixed(2), ' QUIC 2o', (2 * o).toFixed(2), ' 0-RTT', o.toFixed(2));
console.log('edge 10 ms RTT -> one-way km', (5 / 1000 * v).toFixed(0));
const e = 10;
for (const k of [1, 3, 2]) console.log(`k=${k}: direct ${f1(k * o)}; via edge h=0,0.5,0.9,0.98,1: ${[0, 0.5, 0.9, 0.98, 1].map(h => f1(k * e + (1 - h) * o)).join(' / ')}`);
console.log('break-even hit e/o at 10,000 km', (100 * e / o).toFixed(1) + '%', ' at 1000 km o =', f1(rtt(1000)));
// distance at which warm edge can never win (o <= e) and TCP edge loses at h=0 (3e+o >= 3o)
console.log('warm edge useless below km', (e / 2 / 1000 * v).toFixed(0), ' TCP miss via edge beats direct above km', (1.5 * e / 2 / 1000 * v).toFixed(0));
const P = 0.01;
for (const N of [1, 10, 74, 100, 1000]) console.log(`N=${N}: 1-(1-p)^N = ${(100 * (1 - Math.pow(1 - P, N))).toFixed(4)}%  hedged ${(100 * (1 - Math.pow(1 - P * P, N))).toFixed(3)}%`);
console.log('leaf mean', 0.99 * 10 + 0.01 * 1000, ' per-leaf p for 1% at N=100: 1 in', (1 / (1 - Math.pow(0.99, 1 / 100))).toFixed(0));
// my own Monte Carlo with the page's stated seeds and trial count (10,000), written independently
function mc(N, hedged) {
  const r = NET.rng('tail-' + N + (hedged ? '-h' : ''));
  let slow = 0, extra = 0;
  for (let t = 0; t < 10000; t++) {
    let anySlow = false;
    for (let i = 0; i < N; i++) {
      let s = r() < P;                       // first copy slow?
      if (hedged && s) { extra++; s = r() < P; }   // second copy after 10 ms: slow only if it is slow too
      if (s) anySlow = true;
    }
    if (anySlow) slow++;
  }
  return [slow / 10000, extra / (10000 * N)];
}
for (const N of [1, 10, 100, 1000]) { const a = mc(N, false), b = mc(N, true); console.log(`MC N=${N}: ${(100 * a[0]).toFixed(2)}%  hedged ${(100 * b[0]).toFixed(3)}%  extra ${(100 * b[1]).toFixed(2)}%`); }
