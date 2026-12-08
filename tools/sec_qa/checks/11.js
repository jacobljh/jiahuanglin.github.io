// checks/11.js — every number lesson 11 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/11.js
// Toy population (seed 11, fixed in advance): 10,000 users. Each user draws r() < 0.7 -> a "chooser" whose password is
// rank k of a 1,000,000-entry list with P(k) proportional to 1/k (Zipf 1.0, exact harmonic sums); otherwise a random
// 12-letter lowercase password (uniform index in 26^12). The attacker knows the population (Kerckhoffs) and guesses in
// order of probability: the list from rank 1, then the 26^12 random strings. Blocklist: the B = 10,000 most common are
// refused; a refused chooser draws again from ranks B+1..D with the same 1/k habits, and the attacker skips the list's
// first B entries. Attack window: one day. All attacker speeds are assumptions.
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const NDEF = 1e6, U = 10000, D = 1000000, B = 10000, RAND = Math.pow(26, 12), DAY = 86400, LOCKOUT = 100, SEED = 11;
function model() { // exactly the widget's model
  const C = new Float64Array(D + 1);
  for (let k = 1; k <= D; k++) C[k] = C[k - 1] + 1 / k;
  const H = C[D];
  const inv = t => { let lo = 1, hi = D; while (lo < hi) { const m = (lo + hi) >> 1; if (C[m] < t) lo = m + 1; else hi = m; } return lo; };
  const r = SEC.rng(SEED), users = [];
  for (let i = 0; i < U; i++) {
    const chooser = r() < 0.7, u = r();
    if (chooser) {
      const rank = inv(u * H);
      const pB = C[B] / H;
      const rankB = rank > B ? rank : inv(C[B] + (u / pB) * (H - C[B]));
      users.push({ chooser, rank, rankB });
    } else users.push({ chooser, idx: Math.floor(u * RAND) });
  }
  const gn = bl => Float64Array.from(users.map(x => x.chooser ? (bl ? x.rankB - B : x.rank) : (bl ? D - B : D) + x.idx + 1)).sort();
  return { C, H, users, g0: gn(false), g1: gn(true) };
}
function cracked(sorted, g) { // users whose guess number <= g, with a fractional last guess spread evenly
  if (!isFinite(g)) return sorted.length;
  const f = Math.floor(g), frac = g - f;
  const ub = x => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] <= x) lo = m + 1; else hi = m; } return lo; };
  const a = ub(f), b = ub(f + 1);
  return a + frac * (b - a);
}
function guesses(store, R, W, N) { // N = accounts in the stolen database (the 10,000 sampled users stand for their habits)
  N = N || U;
  if (store === 'plain') return Infinity;
  if (store === 'fast') return R * DAY;
  if (store === 'salted') return R * DAY / N;
  if (store === 'slow') return R * DAY / (N * W);
  return LOCKOUT;
}
const M = model();
const pct = x => (100 * x / U).toFixed(1) + '%';
const sci = x => x.toExponential(2);
const lg = Math.log2(26);
console.log('§1 log2(26) =', lg.toFixed(3), '; 8 lowercase', (8 * lg).toFixed(1), 'bits; 12 lowercase', (12 * lg).toFixed(1), '; 15 lowercase', (15 * lg).toFixed(1));
console.log('§1 7,776 = 6^5:', Math.pow(6, 5) === 7776, '; log2(7776) =', Math.log2(7776).toFixed(2), '; 4 words', (4 * Math.log2(7776)).toFixed(1), '; 6 words', (6 * Math.log2(7776)).toFixed(1));
const avg = b => Math.pow(2, b - 1) / 1e10;
console.log('§1 average time to hit a random secret at an assumed 1e10/s: 8 lowercase', avg(8 * lg).toFixed(1), 's; 4 words',
  (avg(4 * Math.log2(7776)) / DAY).toFixed(1), 'days; 15 lowercase', sci(avg(15 * lg) / 31557600), 'years; 6 words', sci(avg(6 * Math.log2(7776)) / 31557600), 'years');
console.log('§1 26^12 =', sci(RAND), '; 128 bits needs', Math.ceil(128 / lg), 'random letters or', Math.ceil(128 / Math.log2(7776)), 'words');
const ch = M.users.filter(x => x.chooser), ranks = ch.map(x => x.rank).sort((a, b) => a - b);
console.log('§1 toy population: choosers', ch.length, ' random', U - ch.length);
console.log('§1 P(rank 1) analytic', (100 / M.H).toFixed(1) + '% of choosers; H(1e6) =', M.H.toFixed(2));
console.log('§1 median chooser rank in the sample:', ranks[Math.floor(ranks.length / 2)], ' = ', Math.log2(ranks[Math.floor(ranks.length / 2)]).toFixed(1), 'bits');
[10, 100, 1000].forEach(k => console.log(`§1 share of choosers inside the top ${k}: sample ${(100 * ranks.filter(x => x <= k).length / ranks.length).toFixed(1)}%  analytic ${(100 * M.C[k] / M.H).toFixed(1)}%`));
console.log('§2 dictionary x users =', sci(D * U), 'hashes; at 1e10/s that takes', (D * U / 1e10).toFixed(0), 's');
console.log('ladder at the defaults (R = 1e10/s assumed, W = 1e5, N = 1e6 accounts, one day):');
const rows = {};
['plain', 'fast', 'salted', 'slow', 'online'].forEach(s => [false, true].forEach(bl => {
  const g = guesses(s, 1e10, 1e5, NDEF), c = cracked(bl ? M.g1 : M.g0, g);
  rows[s + (bl ? '+B' : '')] = { g, c };
  console.log(`  ${(s + (bl ? ' + blocklist' : '')).padEnd(20)} guesses/user ${isFinite(g) ? sci(g) : 'read directly'}  cracked ${c.toFixed(1)} = ${pct(c)}`);
}));
const randFast = M.users.filter(x => !x.chooser && D + x.idx + 1 <= 1e10 * DAY).length;
console.log('§3 random users cracked by the unsalted fast-hash day (brute force past the list):', randFast, ' expected', (3000 * (1e10 * DAY - D) / RAND).toFixed(1), '(for ~3,000 random users)');
console.log('§3 brute-force share of 26^12 covered: unsalted', (100 * (1e10 * DAY - D) / RAND).toFixed(2) + '%');
console.log('§3 time to run the whole list against every account (N = 1e6): unsalted', (D / 1e10 * 1e6).toFixed(0), 'µs; salted', (D * NDEF / 1e10).toFixed(0), 's; slow W=1e5', (D * NDEF * 1e5 / 1e10 / DAY).toFixed(1), 'days');
[0, 3, 5, 6, 8, 9].forEach(k => { const g = guesses('slow', 1e10, Math.pow(10, k), NDEF); console.log(`§4 slow W=1e${k}: guesses/user ${sci(g)} cracked ${pct(cracked(M.g0, g))}  with blocklist ${pct(cracked(M.g1, g))}`); });
[6, 8, 12, 14].forEach(e => { const g = guesses('salted', Math.pow(10, e), 1, NDEF); console.log(`§3 salted fast at 1e${e}/s: guesses/user ${sci(g)} cracked ${pct(cracked(M.g0, g))}`); });
[4, 6, 8].forEach(n => console.log(`§4 accounts N=1e${n}: ` + [0, 5, 8].map(k => { const g = guesses('slow', 1e10, Math.pow(10, k), Math.pow(10, n)); return `W=1e${k}: ${sci(g)}/acct ${pct(cracked(M.g0, g))} (+blocklist ${pct(cracked(M.g1, g))})`; }).join('; ')));
console.log('§4 one targeted account, W=1e5, R=1e10: guesses in a day', sci(1e10 * DAY / 1e5));
console.log('§4 targeted account at W=1e5: random 4 words average', sci(Math.pow(2, 4 * Math.log2(7776) - 1) / (1e10 * DAY / 1e5) / 365.25), 'years; 8 lowercase', (Math.pow(2, 8 * lg - 1) / (1e10 * DAY / 1e5) * 24).toFixed(1), 'hours');
console.log('§2 tables needed against 32-bit salts:', sci(Math.pow(2, 32)));
console.log('§4 for scale: W = 1e5 and a hypothetical 1 µs fast hash -> a login costs', (1e5 * 1e-6).toFixed(1), 's');
const MiB = 1024 * 1024, GiB = 1024 * MiB;
console.log('§4 Argon2id memory per guess: 64 MiB -> guesses held at once in 8 GiB:', 8 * GiB / (64 * MiB), '; 2 GiB ->', 8 * GiB / (2 * GiB));
console.log('§4 salt >= 32 bits: distinct salts', sci(Math.pow(2, 32)), '; 128-bit salt', sci(Math.pow(2, 128)));
const need = g => Math.log2(100 * g);
['fast', 'salted', 'slow', 'online'].forEach(s => { const g = guesses(s, 1e10, 1e5, NDEF), b = need(g); console.log(`§5 random secret surviving a day with 99%: ${s.padEnd(7)} ${b.toFixed(1)} bits = ${Math.ceil(b / lg)} lowercase letters or ${Math.ceil(b / Math.log2(7776))} words`); });
console.log('§5 4-digit PIN vs 100 online guesses:', (100 * 100 / 1e4).toFixed(0) + '%', '; 6-digit:', (100 * 100 / 1e6).toFixed(2) + '%');
console.log('§5 online 100 guesses analytic 0.7*H(100)/H(1e6) =', (70 * M.C[100] / M.H).toFixed(1) + '%');
// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const t0 = process.hrtime.bigint();
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/11_passwords.html'));
const tLoad = Number(process.hrtime.bigint() - t0) / 1e6;
const out = {};
out.def = [page.text('w11-g'), page.text('w11-pct'), page.text('w11-n')];
page.set('w11-store', 'fast'); out.fast = page.text('w11-pct');
page.set('w11-store', 'slow'); out.slow = page.text('w11-pct');
page.set('w11-store', 'online'); out.online = page.text('w11-pct');
const t1 = process.hrtime.bigint();
page.check('w11-block', true); out.onlineB = page.text('w11-pct');
const tBlock = Number(process.hrtime.bigint() - t1) / 1e6;
page.set('w11-store', 'slow'); out.slowB = page.text('w11-pct');
page.check('w11-block', false); page.set('w11-store', 'salted'); page.set('w11-rate', 6); out.salted6 = page.text('w11-pct');
console.log('widget:', JSON.stringify(out), `(load ${tLoad.toFixed(0)} ms, blocklist toggle ${tBlock.toFixed(0)} ms)`);
const want = { def: pct(rows.slow.c), fast: pct(rows.fast.c), slow: pct(rows.slow.c), online: pct(rows.online.c), onlineB: pct(rows['online+B'].c), slowB: pct(rows['slow+B'].c), salted6: pct(cracked(M.g0, guesses('salted', 1e6, 1, NDEF))) };
const ok = out.def[1] === want.def && out.fast === want.fast && out.slow === want.slow && out.online === want.online && out.onlineB === want.onlineB && out.slowB === want.slowB && out.salted6 === want.salted6;
if (!ok) console.log('want:', JSON.stringify(want));
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
