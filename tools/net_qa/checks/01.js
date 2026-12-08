// checks/01.js — every number lesson 01 (one wire) quotes. Run: node tools/net_qa/checks/01.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const C = 299792.458;            // km/s, exact by definition of the metre
const NG = 1.4682;               // group index, Corning SMF-28e+ at 1550 nm
const V = C / NG;                // km/s in fibre
const usPerKm = 1e6 / V;
console.log(`§2 light in fibre: ${V.toFixed(0)} km/s = ${(V / C * 100).toFixed(1)}% of c, ${usPerKm.toFixed(2)} µs per km`);
[100, 1000, 4000, 10000].forEach(km => console.log(`   ${km} km: one way ${(km * usPerKm / 1000).toFixed(2)} ms, round trip ${(2 * km * usPerKm / 1000).toFixed(1)} ms`));

// §1 one packet on the lab link
const ser = NET.serMs(20, 1500);
console.log(`§1 1,500 B = 12,000 bits at 20 Mbit/s: ${ser.toFixed(2)} ms; delivery after 20 ms propagation: ${(20 + ser).toFixed(2)} ms`);

// §3 which term wins: T = d + L/R
const sizes = [['100 B', 100], ['1,500 B', 1500], ['100 KB', 100e3], ['10 MB', 10e6], ['1 GB', 1e9]];
const links = [['20 Mbit/s', 20e6], ['10 Gbit/s', 10e9]];
sizes.forEach(([name, B]) => {
  const row = links.map(([ln, R]) => { const tx = B * 8 / R * 1000; return `${ln}: tx ${tx < 0.01 ? tx.toExponential(2) : tx.toFixed(3)} ms total ${(20 + tx).toFixed(tx < 1 ? 4 : 1)} ms (prop share ${(100 * 20 / (20 + tx)).toFixed(1)}%)`; });
  console.log(`§3 ${name}: ${row.join(' | ')}`);
});
links.forEach(([ln, R]) => console.log(`§3 crossover L* = R·d at 20 ms, ${ln}: ${(R * 0.02).toExponential(3)} bits = ${(R * 0.02 / 8 / 1000).toFixed(0)} KB`));
const t1 = 20 + 1e9 * 8 / 20e6 * 1000, t2 = 20 + 1e9 * 8 / 10e9 * 1000;
console.log(`§3 1 GB: ${t1.toFixed(0)} ms -> ${t2.toFixed(0)} ms, speed-up ${(t1 / t2).toFixed(0)}x for a ${10e9 / 20e6}x faster link; 1,500 B: ${(20 + 0.6).toFixed(4)} -> ${(20 + 12000 / 10e9 * 1000).toFixed(4)} ms`);

// §4 the pipe: bandwidth-delay product of the lab path
const rtt = 2 * 20 + ser, bdpBits = 20e6 * rtt / 1000;
console.log(`§4 lab RTT ${rtt.toFixed(1)} ms; R x RTT = ${bdpBits.toFixed(0)} bits = ${(bdpBits / 8 / 1000).toFixed(1)} KB = ${NET.bdpPackets(20, rtt).toFixed(1)} packets`);
console.log(`§4 one packet per round trip: utilisation ${(100 * ser / rtt).toFixed(1)}%, i.e. ${(1500 * 8 / (rtt / 1000) / 1e6).toFixed(2)} Mbit/s`);
const d4000 = 4000 * usPerKm / 1e6;
console.log(`§4 4,000 km at 10 Gbit/s: one-way delay ${(d4000 * 1000).toFixed(1)} ms, bits on the glass ${(10e9 * d4000 / 1e6).toFixed(0)} Mbit = ${(10e9 * d4000 / 8 / 1e6).toFixed(1)} MB`);

// §5 store-and-forward over h hops: one block vs packets
function blockVsPackets(Lbytes, h, Rbps, dms, P) {
  const L = Lbytes * 8, block = h * (L / Rbps) * 1000 + h * dms;
  const pk = (L / Rbps + (h - 1) * P * 8 / Rbps) * 1000 + h * dms;
  return [block, pk];
}
const [blk, pkt] = blockVsPackets(1e6, 4, 20e6, 1, 1500);
console.log(`§5 1 MB over 4 hops of 20 Mbit/s, 1 ms each: one block ${blk.toFixed(1)} ms, 1,500 B packets ${pkt.toFixed(1)} ms (${(blk / pkt).toFixed(2)}x)`);

// §6 bit errors: suppose BER 1e-9
const ber = 1e-9, bits = 12000, pBad = 1 - Math.pow(1 - ber, bits);
console.log(`§6 BER 1e-9: P(packet damaged) = ${pBad.toExponential(2)}; flipped bits per second at 20 Mbit/s ${(20e6 * ber).toFixed(2)} (one per ${(1 / (20e6 * ber)).toFixed(0)} s), at 10 Gbit/s ${(10e9 * ber).toFixed(0)} per s`);

// widget: the toy's blast reproduces T = d + N·ser exactly
[[1, 20, 4000], [100, 20, 4000], [1000, 1000, 10]].forEach(([N, R, km]) => {
  const d = km * usPerKm / 1000;
  const r = NET.run({ link: { rateMbps: R, delayMs: d, buffer: 100000 }, flows: [{ algo: 'blast', count: N }], duration: 1e6 });
  console.log(`widget N=${N} R=${R} km=${km}: toy last arrival ${r.flows[0].arrive[N - 1].toFixed(3)} ms, formula ${(d + N * NET.serMs(R)).toFixed(3)} ms`);
});
