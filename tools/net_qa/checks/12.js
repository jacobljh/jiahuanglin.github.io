// checks/12.js — every number lesson 12 (names: DNS) quotes. Run: node tools/net_qa/checks/12.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');

// §1 the hosts file: every host fetches the whole file, so one update moves N copies of an N-line file
[1000, 100000, 1e6].forEach(N => console.log(`§1 ${N.toLocaleString('en-US')} hosts: one update = ${N.toExponential(0)} copies x ${N.toExponential(0)} lines = ${(N * N).toExponential(0)} line-copies`));
console.log(`§1 IPv4 address = 32 bits = ${2 ** 32} values; a DNS name may be up to 255 octets in labels of up to 63`);

// §2 root servers (root-servers.org, read 2026-12-08)
console.log('§2 root: 13 identities (A–M), 12 operators, 2058 instances');

// the widget's resolver — identical to the page's simulate()
const TTLS = [0, 10, 30, 60, 300, 900, 3600, 86400], RATES = [5, 50, 500], NNAMES = 10000, HOUR = 3600;
const RTT = { client: 5, root: 20, tld: 30, auth: 60 }, TLD_TTL = 172800;   // assumed round trips (ms) and referral lifetime (s)
function simulate(rate) {
  const r = NET.rng('dns'), cdf = new Float64Array(NNAMES); let tot = 0;
  for (let i = 0; i < NNAMES; i++) { tot += 1 / (i + 1); cdf[i] = tot; }
  const K = TTLS.length, exp = TTLS.map(() => new Float64Array(NNAMES).fill(-1)), tldExp = TTLS.map(() => -1);
  const hits = new Float64Array(K), lat = new Float64Array(K), root = new Float64Array(K);
  const binQ = new Float64Array(60), binH = TTLS.map(() => new Float64Array(60)), seen = new Uint8Array(NNAMES);
  let t = 0, n = 0, distinct = 0;
  for (;;) {
    t += -Math.log(1 - r()) / rate; if (t >= HOUR) break; n++;
    const u = r() * tot; let lo = 0, hi = NNAMES - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < u) lo = m + 1; else hi = m; }
    if (!seen[lo]) { seen[lo] = 1; distinct++; }
    const b = Math.floor(t / 60); binQ[b]++;
    for (let k = 0; k < K; k++) {
      let l = RTT.client;
      if (exp[k][lo] > t) { hits[k]++; binH[k][b]++; }
      else { if (!(tldExp[k] > t)) { l += RTT.root; root[k]++; tldExp[k] = t + TLD_TTL; } l += RTT.tld + RTT.auth; exp[k][lo] = t + TTLS[k]; }
      lat[k] += l;
    }
  }
  return { n, distinct, hit: Array.from(hits, h => h / n), mean: Array.from(lat, x => x / n),
    authPerS: Array.from(hits, h => (n - h) / HOUR), root: Array.from(root), binQ, binH, tot };
}
console.log(`§3 assumed round trips: stub-resolver ${RTT.client}, root ${RTT.root}, TLD ${RTT.tld}, authoritative ${RTT.auth} ms`);
console.log(`§3 cold walk with nothing cached: ${RTT.client + RTT.root + RTT.tld + RTT.auth} ms; TLD referral cached: ${RTT.client + RTT.tld + RTT.auth} ms; answer cached: ${RTT.client} ms`);
console.log(`§3 resolver round trips in a cold walk: 3 (${RTT.root + RTT.tld + RTT.auth} ms); with the TLD referral cached: 2 (${RTT.tld + RTT.auth} ms)`);
let cdf = 0, H = 0; for (let i = 1; i <= NNAMES; i++) H += 1 / i;
[1, 10, 100, 1000].forEach(k => { let s = 0; for (let i = 1; i <= k; i++) s += 1 / i; console.log(`§4 Zipf(1) over 10,000 names: top ${k} names get ${(100 * s / H).toFixed(1)}% of queries`); });
let worst = 0;
RATES.forEach(rate => {
  const t0 = process.hrtime.bigint(); const s = simulate(rate); worst = Math.max(worst, Number(process.hrtime.bigint() - t0) / 1e6);
  console.log(`widget rate ${rate}/s: ${s.n} queries in the hour, ${s.distinct} distinct names (best possible hit rate ${(100 * (1 - s.distinct / s.n)).toFixed(1)}%)`);
  TTLS.forEach((ttl, k) => console.log(`  TTL ${ttl} s: hit ${(100 * s.hit[k]).toFixed(1)}%, mean lookup ${s.mean[k].toFixed(1)} ms, queries to authoritative servers ${s.authPerS[k].toFixed(1)}/s, root queries ${s.root[k]}`));
  const k300 = TTLS.indexOf(300), b = s.binH[k300];
  console.log(`  TTL 300 s, hit rate in minute 1 ${(100 * b[0] / s.binQ[0]).toFixed(1)}%, minute 10 ${(100 * b[9] / s.binQ[9]).toFixed(1)}%, minute 60 ${(100 * b[59] / s.binQ[59]).toFixed(1)}%`);
});
console.log(`widget: slowest simulation (all 8 TTLs in one pass) took ${worst.toFixed(0)} ms in node`);
const a = simulate(50), b = simulate(500), k = TTLS.indexOf(300);
console.log(`§4 sharing, TTL 300: 10x the queries (50 -> 500/s) raise upstream load ${a.authPerS[k].toFixed(1)} -> ${b.authPerS[k].toFixed(1)}/s (x${(b.authPerS[k] / a.authPerS[k]).toFixed(1)})`);
console.log(`§4 staleness: worst case = TTL; 300 s = ${300 / 60} min; 86400 s = ${86400 / 3600} h`);

// §5 transport: UDP is one round trip per question; TCP adds a handshake round trip (lesson 8)
console.log(`§5 stub to resolver: UDP ${RTT.client} ms, TCP ${2 * RTT.client} ms; cold walk ${RTT.root + RTT.tld + RTT.auth} ms over UDP vs ${2 * (RTT.root + RTT.tld + RTT.auth)} ms if each query opened a TCP connection`);
console.log('§5 classic UDP limit 512 bytes (RFC 1035); retransmission interval 2-5 s recommended');
