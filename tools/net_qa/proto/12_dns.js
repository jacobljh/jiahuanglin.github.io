// proto 12: a caching resolver. Queries for names drawn Zipf(1) from 10,000 names, Poisson at 50/s.
// Cold lookup walks root -> TLD -> authoritative (3 round trips of the resolver) unless cached; TTL expiry.
const NET = require('../../../all_lessons/networking/netsim.js');
function zipfSampler(n, s, r) { const c = []; let t = 0; for (let i = 1; i <= n; i++) { t += 1 / Math.pow(i, s); c.push(t); } return () => { const u = r() * t; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < u) lo = m + 1; else hi = m; } return lo; }; }
function sim(ttl, rate, seed) {
  const r = NET.rng(seed), z = zipfSampler(10000, 1, r), T = 3600; // one hour
  const RTT_CLIENT = 5, RTT_ROOT = 20, RTT_TLD = 30, RTT_AUTH = 60; // ms, resolver to each server
  const exp = {}, tldExp = { t: -1 }; let t = 0, hits = 0, n = 0, lat = 0;
  while (t < T) { t += -Math.log(1 - r()) / rate; n++;
    const name = z(); let l = RTT_CLIENT;
    if (exp[name] !== undefined && exp[name] > t) { hits++; }
    else { if (!(tldExp.t > t)) { l += RTT_ROOT; tldExp.t = t + 172800; } l += RTT_TLD + RTT_AUTH; exp[name] = t + ttl; }
    lat += l; }
  return { n, hit: hits / n, mean: lat / n };
}
for (const ttl of [0, 30, 300, 3600, 86400]) { const x = sim(ttl, 50, 'dns'); console.log(`TTL ${ttl}s: queries ${x.n} hit ${(100 * x.hit).toFixed(1)}% mean latency ${x.mean.toFixed(1)} ms`); }
