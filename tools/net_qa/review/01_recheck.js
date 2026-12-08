// Independent recheck of lesson 1 (exemplar reviewer). Run from repo root: node tools/net_qa/review/01_recheck.js
// Written from the page text before reading checks/01.js.
const NET = require('../../../all_lessons/networking/netsim.js');
const c = 299792.458, n = 1.4682, v = c / n, usKm = 1e6 / v;
console.log('§1 packet', 12000 / 20e3, 'ms; delivered', 20 + 12000 / 20e3);
console.log('§2 v', v.toFixed(1), 'km/s', (100 / n).toFixed(1), '% of c', usKm.toFixed(4), 'µs/km');
for (const km of [100, 1000, 4000, 10000]) console.log('  ', km, 'km one way', (km * usKm / 1000).toFixed(3), 'RT', (2 * km * usKm / 1000).toFixed(3));
console.log('§3 table (d = 20 ms)');
for (const [lab, B] of [['100 B', 100], ['1500 B', 1500], ['100 KB', 1e5], ['10 MB', 1e7], ['1 GB', 1e9]]) {
  const L = 8 * B, t20 = L / 20e6 * 1000, t10 = L / 10e9 * 1000;
  console.log(`   ${lab}: ${t20} / ${t20 + 20} | ${t10} / ${t10 + 20}`);
}
console.log('   1 GB speedup', (400020 / 820).toFixed(1), 'packet', 20.6, '->', 20.0012);
console.log('   L* lab', 20e6 * 0.02, 'bits =', 20e6 * 0.02 / 8 / 1000, 'KB; 10G', 10e9 * 0.02 / 8 / 1e6, 'MB');
const rtt = 40 + 0.6, bdp = 20e6 * rtt / 1000;
console.log('§4 BDP', bdp, 'bits', bdp / 8 / 1000, 'KB', (bdp / 12000).toFixed(2), 'pkts; S&W', (100 * 0.6 / rtt).toFixed(2), '%', (12000 / rtt / 1000).toFixed(3), 'Mbit/s');
const d4k = 4000 * usKm / 1000; console.log('   4000 km at 10G: d', d4k.toFixed(2), 'ms, in glass', (10e9 * d4k / 1000 / 1e6).toFixed(1), 'Mbit =', (10e9 * d4k / 1000 / 8 / 1e6).toFixed(2), 'MB');
const L = 8e6, R = 20e6; console.log('§5 one block', 4 * L / R * 1000 + 4, 'ms; packets', L / R * 1000 + 3 * 0.6 + 4, 'ms; ratio', ((4 * L / R * 1000 + 4) / (L / R * 1000 + 3 * 0.6 + 4)).toFixed(2));
console.log('§6 P(damaged)', 12000 * 1e-9, 'flip every', 1 / (20e6 * 1e-9), 's at 20M;', 10e9 * 1e-9, '/s at 10G');
// toy: blast timing equals d + N·ser at the widget's prose settings
for (const [N, Rm, km] of [[100, 20, 4000], [1, 20, 4000], [1000, 20, 10], [100, 1, 4000], [100, 1000, 4000], [100, 10000, 4000]]) {
  const d = km * usKm / 1000;
  const r = NET.run({ link: { rateMbps: Rm, delayMs: d, buffer: 100000 }, flows: [{ algo: 'blast', count: N }], duration: 1e6, logPackets: 40 });
  const T = r.flows[0].arrive[N - 1], an = d + N * 12000 / (Rm * 1000);
  console.log(`   N=${N} R=${Rm} km=${km}: toy ${T.toFixed(4)} analytic ${an.toFixed(4)} share distance ${(100 * d / an).toFixed(1)}% pipe ${(Rm * 1e6 * d / 1000 / 12000).toFixed(2)} pkts`);
}
console.log('§2 1310 nm index 1.4676 vs 1.4682:', (100 * (1.4682 / 1.4676 - 1)).toFixed(3), '% apart; v at 1310', (c / 1.4676).toFixed(0), 'km/s');
