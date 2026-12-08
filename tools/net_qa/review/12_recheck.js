// Independent recheck of lesson 12 numbers (reviewer). Run from repo root: node tools/net_qa/review/12_recheck.js
const NET = require('../../../all_lessons/networking/netsim.js');
const f = (x, d = 1) => x.toFixed(d);
const N = 10000;
const H = n => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / k; return s; };
console.log('Zipf top10', f(100 * H(10) / H(N)), '% top100', f(100 * H(100) / H(N)), '%');
console.log('cold', 5 + 20 + 30 + 60, 'new name', 5 + 30 + 60, 'cached', 5, 'TCP: resolver', 10, 'walk', 2 * (20 + 30 + 60), 'vs', 20 + 30 + 60);
console.log('HOSTS N^2', 1000 ** 2, (1e6) ** 2);
// expected distinct names in an hour, analytic (Poisson thinning)
for (const rate of [5, 50, 500]) {
  let e = 0; for (let k = 1; k <= N; k++) e += 1 - Math.exp(-rate * 3600 * (1 / k) / H(N));
  console.log('rate', rate, 'expected distinct', f(e, 0), 'expected compulsory ceiling', f(100 * (1 - e / (rate * 3600)), 2) + '%');
}
// analytic per-name hit rate for a TTL (renewal: after a miss, the name is cached for TTL; hits = queries during TTL)
function analytic(rate, ttl) {
  let hits = 0, q = 0;
  for (let k = 1; k <= N; k++) {
    const lam = rate / k / H(N); // queries per second for name k
    // renewal cycle: miss, then Poisson(lam*ttl) hits, then wait Exp; misses per sec = lam/(1+lam*ttl)
    const missRate = lam / (1 + lam * ttl);
    q += lam; hits += lam - missRate;
  }
  return hits / q;
}
// my own simulation: same seed name, Poisson arrivals then one draw for the name by inverse CDF
function sim(rate, ttls) {
  const r = NET.rng('dns');
  const cum = []; let s = 0; for (let k = 0; k < N; k++) { s += 1 / (k + 1); cum.push(s); }
  const st = ttls.map(() => ({ exp: new Map(), hit: 0, lat: 0, ref: -1, root: 0, lastMinQ: 0, lastMinH: 0 }));
  const seen = new Set(); let n = 0, t = 0;
  while (true) {
    t += -Math.log(1 - r()) / rate; if (t >= 3600) break; n++;
    const u = r() * s; let lo = 0, hi = N - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; }
    seen.add(lo);
    ttls.forEach((ttl, i) => {
      const S = st[i]; let ms = 5; const last = t >= 3540;
      if (last) S.lastMinQ++;
      if ((S.exp.get(lo) ?? -1) > t) { S.hit++; if (last) S.lastMinH++; }
      else { if (!(S.ref > t)) { ms += 20; S.root++; S.ref = t + 2 * 86400; } ms += 90; S.exp.set(lo, t + ttl); }
      S.lat += ms;
    });
  }
  return { n, distinct: seen.size, st };
}
const TT = [0, 10, 30, 60, 300, 900, 3600, 86400];
for (const rate of [5, 50, 500]) {
  const s = Date.now(), R = sim(rate, TT);
  console.log(`rate ${rate}: n=${R.n} distinct=${R.distinct} ceiling ${f(100 * (1 - R.distinct / R.n), 2)}% (${Date.now() - s} ms)`);
  R.st.forEach((S, i) => console.log(`  TTL ${TT[i]}: hit ${f(100 * S.hit / R.n, 2)}% (analytic ${f(100 * analytic(rate, TT[i]), 1)}%) mean ${f(S.lat / R.n, 2)} ms auth ${f((R.n - S.hit) / 3600, 2)}/s root ${S.root} lastMinHit ${f(100 * S.lastMinH / S.lastMinQ, 1)}%`));
}
