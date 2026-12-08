// Independent re-derivation of every number quoted in lesson 11 (reviewer, not the writer's checks/11.js).
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const log2 = Math.log2, YEAR = 365.25 * 86400, DAY = 86400;
let bad = 0;
function chk(label, got, want, tol) {
  const ok = typeof want === 'string' ? String(got) === want : Math.abs(got - want) <= (tol ?? 1e-9);
  if (!ok) bad++;
  console.log((ok ? 'agree   ' : 'DISAGREE') + '  ' + label + ' : computed ' + got + ' | page ' + want);
}
const r1 = x => Math.round(x * 10) / 10;
// §1 entropy and average time at 1e10/s
chk('log2 26', +log2(26).toFixed(2), 4.70);
chk('log2 7776', +log2(7776).toFixed(2), 12.92);
chk('6^5', 6 ** 5, 7776);
const rows = [['8 letters', 8 * log2(26), 37.6], ['4 words', 4 * log2(7776), 51.7], ['15 letters', 15 * log2(26), 70.5], ['6 words', 6 * log2(7776), 77.5]];
rows.forEach(([n, b, w]) => chk('bits ' + n, r1(b), w));
const t = b => 2 ** (b - 1) / 1e10;
chk('8 letters secs', r1(t(8 * log2(26))), 10.4);
chk('4 words days', r1(t(4 * log2(7776)) / DAY), 2.1);
chk('15 letters years', +(t(15 * log2(26)) / YEAR / 1e3).toFixed(2), 2.66);
chk('6 words years e5', +(t(6 * log2(7776)) / YEAR / 1e5).toFixed(2), 3.50);
chk('letters for 128 bits', Math.ceil(128 / log2(26)), 28);
chk('words for 128 bits', Math.ceil(128 / log2(7776)), 10);
chk('2^32 salts e9', +(2 ** 32 / 1e9).toFixed(2), 4.29);
// toy population, my own build (same rng protocol: chooser draw then u, seed 11)
const U = 10000, D = 1e6, BL = 1e4, RAND = 26 ** 12;
const C = new Float64Array(D + 1); for (let k = 1; k <= D; k++) C[k] = C[k - 1] + 1 / k;
const H = C[D];
function rankOf(t) { let lo = 1, hi = D; while (lo < hi) { const m = (lo + hi) >> 1; if (C[m] < t) lo = m + 1; else hi = m; } return lo; }
const r = SEC.rng(11); const g0 = [], g1 = [], chooserRanks = [];
for (let i = 0; i < U; i++) {
  const ch = r() < 0.7, u = r();
  if (ch) {
    const k = rankOf(u * H); chooserRanks.push(k); g0.push(k);
    // blocklist: refused chooser redraws from ranks > BL with the same 1/k habits (conditional draw)
    let kb = k; if (k <= BL) { const u2 = u / (C[BL] / H); kb = rankOf(C[BL] + u2 * (H - C[BL])); }
    g1.push(kb - BL);
  } else { const idx = Math.floor(u * RAND); g0.push(D + idx + 1); g1.push(D - BL + idx + 1); }
}
const nC = chooserRanks.length;
chk('choosers', nC, 6985, 0);
const share = m => r1(100 * chooserRanks.filter(k => k <= m).length / nC);
chk('top10 %', share(10), 20.0); chk('top100 %', share(100), 36.3); chk('top1000 %', share(1000), 53.0);
const sr = chooserRanks.slice().sort((a, b) => a - b);
const med = nC % 2 ? sr[(nC - 1) / 2] : (sr[nC / 2 - 1] + sr[nC / 2]) / 2;
chk('median chooser rank', med, 650, 0); chk('median bits', r1(log2(med)), 9.3);
function crackedFrac(arr, g) { if (!isFinite(g)) return 1; let c = 0; for (const x of arr) { if (x <= Math.floor(g)) c++; else if (x === Math.floor(g) + 1) c += g - Math.floor(g); } return c / arr.length; }
const R = 1e10, T = DAY;
const G = (s, R, W, N) => s === 'fast' ? R * T : s === 'salted' ? R * T / N : s === 'slow' ? R * T / (N * W) : s === 'online' ? 100 : Infinity;
const pct = (arr, g) => (100 * crackedFrac(arr, g)).toFixed(1);
chk('g fast e14', +(G('fast', R) / 1e14).toFixed(2), 8.64);
chk('g salted e8', +(G('salted', R, 1, 1e6) / 1e8).toFixed(2), 8.64);
chk('g slow', G('slow', R, 1e5, 1e6), 8640);
chk('% plain', pct(g0, Infinity), '100.0');
chk('% fast', pct(g0, G('fast', R)), '70.2');
chk('% salted', pct(g0, G('salted', R, 1, 1e6)), '69.8');
chk('% slow', pct(g0, G('slow', R, 1e5, 1e6)), '46.9');
chk('% online', pct(g0, 100), '25.4');
chk('list x accounts secs', 1e6 * 1e6 / R, 100);
const randFallFast = g0.filter(x => x > D && x <= G('fast', R)).length, randFallSalted = g0.filter(x => x > D && x <= G('salted', R, 1, 1e6)).length;
chk('random users saved by salt', randFallFast - randFallSalted, 31, 0);
chk('% of 26^12 covered unsalted', +(100 * (G('fast', R) - D) / RAND).toFixed(2), 0.91);
chk('list x accounts at W=1e5 days', r1(1e12 * 1e5 / R / DAY), 115.7);
// grid
[[1e4, 1, '69.8'], [1e4, 1e5, '69.1'], [1e4, 1e8, '36.4'], [1e6, 1, '69.8'], [1e6, 1e5, '46.9'], [1e6, 1e8, '13.3'], [1e8, 1, '69.8'], [1e8, 1e5, '24.7'], [1e8, 1e8, '0.4']]
  .forEach(([N, W, w]) => chk('grid N=' + N + ' W=' + W, pct(g0, G(W === 1 ? 'salted' : 'slow', R, W, N)), w));
const oneAcct = R * T / 1e5;
chk('one-account guesses/day e9', +(oneAcct / 1e9).toFixed(2), 8.64);
chk('8 letters vs one account, hours', Math.round(26 ** 8 / 2 / oneAcct * DAY / 3600), 290);
chk('4 words vs one account, years e2', +(7776 ** 4 / 2 / oneAcct * DAY / YEAR / 100).toFixed(2), 5.79);
chk('8 GiB / 64 MiB', 8 * 1024 / 64, 128); chk('8 GiB / 2 GiB', 4, 4);
chk('Zipf head share 0.7*H100/H1e6 %', r1(70 * C[100] / H), 25.2);
chk('% online blocklist', pct(g1, 100), '0.2');
chk('% slow blocklist', pct(g1, G('slow', R, 1e5, 1e6)), '9.1');
chk('% salted blocklist', pct(g1, G('salted', R, 1, 1e6)), '69.8');
const bits = g => log2(100 * g);
[['fast', G('fast', R), 56.3, 12, 5], ['salted', G('salted', R, 1, 1e6), 36.3, 8, 3], ['slow', 8640, 19.7], ['online', 100, 13.3]].forEach(([n, g, b, L, Wd]) => {
  chk('99% bits ' + n, r1(bits(g)), b);
  if (L) { chk('letters ' + n, Math.ceil(bits(g) / log2(26)), L, 0); chk('words ' + n, Math.ceil(bits(g) / log2(7776)), Wd, 0); }
});
chk('PIN 100/10^4', 100 / 1e4, 0.01);
// widget
const t0 = Date.now();
const page = loadPage(path.join(ROOT, 'all_lessons/security/11_passwords.html'));
const W = (store, block) => { page.set('w11-store', store); page.check('w11-block', block); return [page.text('w11-g'), page.text('w11-pct'), page.text('w11-need')]; };
page.set('w11-rate', 10); page.set('w11-cost', 5); page.set('w11-acct', 6);
console.log('widget defaults:');
for (const s of ['plain', 'fast', 'salted', 'slow', 'online']) console.log('  ', s, W(s, false).join(' | '), '|| blocklist:', W(s, true).join(' | '));
chk('widget % slow', W('slow', false)[1], '46.9%');
chk('widget % salted', W('salted', false)[1], '69.8%');
chk('widget % fast', W('fast', false)[1], '70.2%');
chk('widget % online', W('online', false)[1], '25.4%');
chk('widget % online block', W('online', true)[1], '0.2%');
chk('widget % slow block', W('slow', true)[1], '9.1%');
chk('widget % salted block', W('salted', true)[1], '69.8%');
page.check('w11-block', false);
for (const [a, c, want] of [[4, 0, '69.8%'], [4, 5, '69.1%'], [4, 8, '36.4%'], [6, 8, '13.3%'], [8, 5, '24.7%'], [8, 8, '0.4%']]) {
  page.set('w11-store', c === 0 ? 'salted' : 'slow'); page.set('w11-acct', a); page.set('w11-cost', c || 5);
  chk('widget grid N=1e' + a + ' W=1e' + c, page.text('w11-pct'), want);
}
page.set('w11-acct', 6); page.set('w11-cost', 5); page.set('w11-store', 'slow');
console.log('  list readout slow:', page.text('w11-list'));
let t1 = Date.now(); page.set('w11-rate', 12); console.log('  one interaction ms:', Date.now() - t1, ' load ms:', t1 - t0);
console.log(bad ? bad + ' DISAGREE' : 'ALL AGREE');
