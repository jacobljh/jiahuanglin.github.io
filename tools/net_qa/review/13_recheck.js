// Independent recheck of lesson 13 numbers (reviewer). Run from repo root: node tools/net_qa/review/13_recheck.js
const NET = require('../../../all_lessons/networking/netsim.js');
const f = (x, d = 1) => x.toFixed(d);
const L = n => n.toLocaleString('en-US');
console.log('2^32', L(2 ** 32), '/23 use', f(100 * 300 / 512, 1) + '%', '/8', L(2 ** 24), '1/256 =', 2 ** 24 / 2 ** 32);
const priv = 2 ** 24 + 2 ** 20 + 2 ** 16; console.log('RFC1918', L(priv), f(100 * priv / 2 ** 32, 2) + '%');
const P = 65536 - 1024; console.log('ports', P);
for (const to of [120, 300]) {
  const hold = 20 + to, m = 1000 * 10 / 60 * hold;
  console.log(`timeout ${to}: hold ${hold}, 1000 hosts -> ${f(m, 0)} mappings = ${f(100 * m / P, 1)}% of ports; max hosts ${Math.floor(P / (10 / 60 * hold))} (exact ${f(P / (10 / 60 * hold), 2)})`);
}
{ const m = 2000 * 10 / 60 * 320, free = P / 320, arr = 2000 * 10 / 60; console.log('2000@300:', f(m, 0), f(m / P, 3), 'free/s', f(free, 2), 'arr/s', f(arr, 2), 'refused steady', f(100 * (1 - free / arr), 2) + '%'); }
console.log('v6', (2 ** 128).toExponential(3), (2 ** 64).toExponential(3), 2 ** 64 / 2 ** 32);
console.log('hdr', 40 - 20, f(100 * 20 / 1500, 2) + '%', 'addr growth', 32 - 8, 'other', 20 - 8, '->', 40 - 32);
console.log('ending', 95 + 3 * 40.6);
// own sim: Poisson arrivals at rate, fixed hold; count active as number of expiries > t (sorted, FIFO)
function sim(hosts, perMin, to) {
  const r = NET.rng('nat'), rate = hosts * perMin / 60, hold = 20 + to;
  const ex = []; let lo = 0, t = 0, n = 0, ref = 0, peak = 0, refAfter5 = 0, nAfter5 = 0;
  while (true) {
    t += -Math.log(1 - r()) / rate; if (t >= 600) break; n++;
    while (lo < ex.length && ex[lo] <= t) lo++;
    const act = ex.length - lo;
    if (t >= 320) nAfter5++;
    if (act >= P) { ref++; if (t >= 320) refAfter5++; continue; }
    ex.push(t + hold); peak = Math.max(peak, act + 1);
  }
  return { n, ref, peak, little: rate * hold, refSteady: refAfter5 / nAfter5 };
}
const t0 = Date.now();
for (const pm of [2, 10, 30]) for (const to of [120, 300]) for (const h of [50, 100, 200, 500, 1000, 1500, 2000, 3000, 5000]) {
  const s = sim(h, pm, to);
  if (h === 1000 || h === 2000 || s.ref > 0 && h <= 1500 || h === 5000) console.log(`${pm}/min ${to}s ${h} hosts: peak ${L(s.peak)} little ${L(Math.round(s.little))} refused ${f(100 * s.ref / s.n)}% of ${L(s.n)} (after 320 s: ${f(100 * s.refSteady)}%)`);
}
console.log('grid', Date.now() - t0, 'ms');
// where the refusals fall at 2,000 hosts / 300 s, and the long-run refusal rate
{
  const r = NET.rng('nat'), rate = 2000 * 10 / 60, hold = 320, ex = []; let lo = 0, t = 0;
  const binN = new Array(10).fill(0), binR = new Array(10).fill(0); let firstFull = null, firstAccAfter = null;
  while (true) {
    t += -Math.log(1 - r()) / rate; if (t >= 600) break;
    while (lo < ex.length && ex[lo] <= t) lo++;
    const b = Math.floor(t / 60); binN[b]++;
    if (ex.length - lo >= P) { binR[b]++; if (firstFull === null) firstFull = t; continue; }
    if (firstFull !== null && firstAccAfter === null) firstAccAfter = t;
    ex.push(t + hold);
  }
  console.log('2000/300 first refusal at', f(firstFull), 's; first admission after that at', f(firstAccAfter), 's; fill time 64512/333.3 =', f(P / rate), 's');
  console.log('refused per minute %:', binR.map((x, i) => f(100 * x / binN[i], 0)).join(' '));
}
function longRun(hosts, perMin, to, T) {
  const r = NET.rng('nat'), rate = hosts * perMin / 60, hold = 20 + to, ex = []; let lo = 0, t = 0, n = 0, ref = 0;
  while (true) { t += -Math.log(1 - r()) / rate; if (t >= T) break; n++; while (lo < ex.length && ex[lo] <= t) lo++; if (ex.length - lo >= P) { ref++; continue; } ex.push(t + hold); if (lo > 1e6) { ex.splice(0, lo); lo = 0; } }
  return ref / n;
}
console.log('long run 2000/300 over 32,000 s:', f(100 * longRun(2000, 10, 300, 32000), 2) + '%');
// Erlang B (insensitive to the holding-time distribution)
function erlangB(A, c) { let B = 1; for (let k = 1; k <= c; k++) B = A * B / (k + A * B); return B; }
console.log('Erlang B A=106,667 c=64,512:', f(100 * erlangB(2000 * 10 / 60 * 320, P), 2) + '%');
