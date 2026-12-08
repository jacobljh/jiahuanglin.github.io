// checks/13.js — every number lesson 13 (NAT and IPv6) quotes. Run: node tools/net_qa/checks/13.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const fmt = x => x.toLocaleString('en-US');

// §1 the IPv4 space
const V4 = 2 ** 32, SLASH8 = 2 ** 24;
console.log(`§1 2^32 = ${fmt(V4)}; one /8 = ${fmt(SLASH8)} = 1/${V4 / SLASH8} of the space; five final /8s = ${fmt(5 * SLASH8)}`);
console.log(`§1 a network needing 300 addresses gets a /23 = ${2 ** 9}: ${(100 * 300 / 512).toFixed(1)}% used`);

// §2 private space (RFC 1918)
const priv = 2 ** 24 + 2 ** 20 + 2 ** 16;
console.log(`§2 private: 10/8 ${fmt(2 ** 24)} + 172.16/12 ${fmt(2 ** 20)} + 192.168/16 ${fmt(2 ** 16)} = ${fmt(priv)} = ${(100 * priv / V4).toFixed(2)}% of IPv4`);

// §3 ports and Little's law
const PORTS = 65536 - 1024;
console.log(`§3 16-bit port: ${fmt(65536)} values; 1,024–65,535 leaves ${fmt(PORTS)}`);
const FLOW_S = 20;
function little(hosts, perMin, timeoutS) { return hosts * perMin / 60 * (FLOW_S + timeoutS); }
function hostsPerAddress(perMin, timeoutS) { return PORTS / (perMin / 60 * (FLOW_S + timeoutS)); }
[[1000, 10, 120], [1000, 10, 300], [2000, 10, 300]].forEach(([h, f, t]) =>
  console.log(`§3 Little: ${fmt(h)} hosts x ${f}/min x (${FLOW_S} + ${t}) s = ${fmt(Math.round(little(h, f, t)))} mappings (${(little(h, f, t) / PORTS).toFixed(2)} of the ports)`));
[120, 300].forEach(t => console.log(`§3 one address serves at most ${fmt(Math.floor(hostsPerAddress(10, t)))} hosts at 10 flows/min, timeout ${t} s`));
console.log(`§3 2,000 hosts, 300 s, steady state: ports free up at ${(PORTS / 320).toFixed(1)}/s against ${(2000 * 10 / 60).toFixed(1)} new flows/s: ${(100 * (1 - PORTS / little(2000, 10, 300))).toFixed(1)}% refused once full`);
console.log('§3 RFC 4787: UDP mapping >= 2 min, default >= 5 min recommended; RFC 5382: established TCP idle >= 2 h 4 min =', 2 * 3600 + 4 * 60, 's');

// the widget's NAT — identical to the page's simulate(): one public address, Poisson flow arrivals, FIFO expiry
const HOSTS = [50, 100, 200, 500, 1000, 1500, 2000, 3000, 5000], TIMEOUTS = [120, 300], PERMIN = [2, 10, 30], T = 600, BIN = 5;
function simulate(hosts, perMin, timeoutS) {
  const r = NET.rng('nat'), rate = hosts * perMin / 60, hold = FLOW_S + timeoutS;
  const exp = []; let head = 0, t = 0, n = 0, refused = 0, peak = 0;
  const active = new Float64Array(T / BIN + 1), refBin = new Float64Array(T / BIN);
  let nextSample = 0;
  for (;;) {
    t += -Math.log(1 - r()) / rate; if (t >= T) break; n++;
    while (head < exp.length && exp[head] <= t) head++;
    while (nextSample <= t) {        // sample the table (expire first, so the count is exact at the sample time)
      let h2 = head; while (h2 < exp.length && exp[h2] <= nextSample) h2++;
      active[Math.round(nextSample / BIN)] = exp.length - h2; nextSample += BIN;
    }
    if (exp.length - head >= PORTS) { refused++; refBin[Math.floor(t / BIN)]++; continue; }
    exp.push(t + hold); if (exp.length - head > peak) peak = exp.length - head;
  }
  while (nextSample <= T) { while (head < exp.length && exp[head] <= nextSample) head++; active[Math.round(nextSample / BIN)] = exp.length - head; nextSample += BIN; }
  return { n, refused, peak, active, refBin, little: rate * hold };
}
let worst = 0;
PERMIN.forEach(f => TIMEOUTS.forEach(to => HOSTS.forEach(h => {
  const t0 = process.hrtime.bigint(); const s = simulate(h, f, to); worst = Math.max(worst, Number(process.hrtime.bigint() - t0) / 1e6);
  console.log(`widget ${h} hosts, ${f} flows/min, timeout ${to} s: peak ${fmt(s.peak)} mappings, Little ${fmt(Math.round(s.little))}, refused ${(100 * s.refused / s.n).toFixed(1)}% of ${fmt(s.n)} flows, mappings at 10 min ${fmt(s.active[s.active.length - 1])}`);
})));
console.log(`widget: slowest setting took ${worst.toFixed(0)} ms in node`);

// §5 IPv6
console.log(`§5 2^128 = ${(2 ** 128).toExponential(2)}; a /64 = ${(2 ** 64).toExponential(2)} = ${fmt(2 ** 32)} x the IPv4 space; /64s in the space = 2^64`);
console.log(`§5 header 40 B (4+4+16+16... = 32+32+128+128 bits = ${(32 + 32 + 128 + 128) / 8} B) vs IPv4 20 B: +20 B = ${(100 * 20 / 1500).toFixed(1)}% of a 1,500-byte packet`);

// where this points next: round trips before the first byte of one new connection
const RTTms = 40.6, DNS = 95;
console.log(`next: lab RTT ${RTTms} ms: cold DNS ${DNS} (lesson 12 model) + TCP 1 RTT + TLS 1.3 1 RTT + request 1 RTT = ${(DNS + 3 * RTTms).toFixed(1)} ms before the first response byte; without DNS ${(3 * RTTms).toFixed(1)} ms`);
console.log(`§5 IPv4 header 20 B = 8 B of addresses + ${20 - 8} B other; IPv6 40 B = 32 B of addresses + ${40 - 32} B other; addresses grew ${32 - 8} B`);

// reviewer: why 2,000 hosts at 300 s refuse 35.6% in ten minutes rather than 39.5% (fixed holds make admission waves)
{
  const rate = 2000 * 10 / 60, hold = FLOW_S + 300;
  console.log(`§3 2,000 hosts, 300 s: table full after ${PORTS} / ${rate.toFixed(1)} per s = ${(PORTS / rate).toFixed(1)} s = ${(PORTS / rate / 60).toFixed(1)} min; first mappings expire at ${hold} s = ${(hold / 60).toFixed(1)} min`);
  const r = NET.rng('nat'), ex = [], binN = new Array(10).fill(0), binR = new Array(10).fill(0); let lo = 0, t = 0;
  for (;;) { t += -Math.log(1 - r()) / rate; if (t >= 600) break; while (lo < ex.length && ex[lo] <= t) lo++; const b = Math.floor(t / 60); binN[b]++; if (ex.length - lo >= PORTS) { binR[b]++; continue; } ex.push(t + hold); }
  console.log(`§3 same run, refused per minute: ${binR.map((x, i) => (100 * x / binN[i]).toFixed(0) + '%').join(' ')}`);
  const LONG = 32000, r2 = NET.rng('nat'), ex2 = []; let lo2 = 0, t2 = 0, n2 = 0, ref2 = 0;
  for (;;) { t2 += -Math.log(1 - r2()) / rate; if (t2 >= LONG) break; n2++; while (lo2 < ex2.length && ex2[lo2] <= t2) lo2++; if (ex2.length - lo2 >= PORTS) { ref2++; continue; } ex2.push(t2 + hold); }
  console.log(`§3 same table over ${fmt(LONG)} s: refused ${(100 * ref2 / n2).toFixed(1)}% (Little's-law steady state 39.5%)`);
}
{ // reviewer: the long-run share does not depend on flow lengths being equal (Erlang B is insensitive to the holding-time distribution)
  const A = 2000 * 10 / 60 * 320; let B = 1; for (let k = 1; k <= PORTS; k++) B = A * B / (k + A * B);
  console.log(`§3 Erlang B, offered ${fmt(Math.round(A))} mappings on ${fmt(PORTS)} ports: ${(100 * B).toFixed(1)}% refused, any flow-length distribution`);
}
