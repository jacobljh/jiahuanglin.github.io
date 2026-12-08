// review/07_recheck.js — independent recomputation of every number lesson 07 quotes (reviewer, not the writer's checks/07.js).
// Run: node tools/sec_qa/review/07_recheck.js
'use strict';
const path = require('path');
const crypto = require('crypto');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.resolve(__dirname, '../../../all_lessons/security/07_signatures.html');

let bad = 0;
function eq(label, got, want) {
  const ok = String(got) === String(want);
  if (!ok) bad++;
  console.log((ok ? 'agree    ' : 'DISAGREE ') + label + ': ' + got + (ok ? '' : '  (page: ' + want + ')'));
}
// own arithmetic, BigInt
function pw(b, e, m) { b = BigInt(b) % BigInt(m); e = BigInt(e); m = BigInt(m); let r = 1n; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function egcd(a, b) { let [r0, r1, s0, s1] = [a, b, 1n, 0n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return [r0, s0]; }
function inv(a, m) { const [g, s] = egcd(BigInt(a), BigInt(m)); return g === 1n ? ((s % BigInt(m)) + BigInt(m)) % BigInt(m) : null; }
function th(msg, bits) { const h = crypto.createHash('sha256').update(msg, 'utf8').digest(); const v = h.readUInt32BE(0); return bits >= 32 ? v : v >>> (32 - bits); }
function trial(n) { n = BigInt(n); let s = 0; for (let i = 3n; i * i <= n; i += 2n) { s++; if (n % i === 0n) return s; } return -1; }
function isPrime(x) { x = BigInt(x); if (x < 2n) return false; for (let i = 2n; i * i <= x; i++) if (x % i === 0n) return false; return true; }

// §2
const p = 61n, q = 53n, n = p * q, phi = (p - 1n) * (q - 1n), e = 17n, d = inv(e, phi);
eq('n', n, 3233); eq('phi', phi, 3120); eq('d', d, 2753);
eq('3120 = 183*17 + 9', 3120n - 183n * 17n, 9); eq('17 = 1*9+8', 17n - 9n, 8); eq('9 = 1*8+1', 1, 1);
eq('2*3120 - 367*17', 2n * 3120n - 367n * 17n, 1); eq('-367+3120', -367n + 3120n, 2753);
eq('17*2753', 17n * 2753n, 46801); eq('15*3120+1', 15n * 3120n + 1n, 46801);
eq('65^17 mod 3233', pw(65, 17, 3233), 2790); eq('2790^2753 mod 3233', pw(2790, 2753, 3233), 65);
eq('gcd(17,(1019-1)(1021-1)) != 1', inv(17n, 1018n * 1020n) === null, true);
eq('65537 = 2^16+1', 2 ** 16 + 1, 65537); eq('65537 prime', isPrime(65537), true);
eq('k in ed = 1 + k phi', (e * d - 1n) / phi, 15);
// §4
const h1 = th('I owe Bob 10 coins', 11); eq('toy hash 10 coins', h1, 1517);
eq('sig 10 coins', pw(h1, d, n), 2403); eq('verify', pw(2403, e, n), 1517);
eq('toy hash 99 coins', th('I owe Bob 99 coins', 11), 12);
eq('2^11 fingerprints', 2 ** 11, 2048);
// §5
eq('sig(2)', pw(2, d, n), 1027); eq('sig(3)', pw(3, d, n), 1857);
eq('sig2*sig3 mod n', 1027n * 1857n % n, 2902); eq('sig(6)', pw(6, d, n), 2902);
eq('c(2)c(3) mod n', pw(2, e, n) * pw(3, e, n) % n, 824); eq('c(6)', pw(6, e, n), 824);
// §6 table
const T = [[61, 53, 3233, 26, 32], [1009, 1013, 1022117, 504, 512], [65521, 65519, 4292870399, 32759, 32768],
  [999983, 1000003, 999985999949, 499991, 524288], [15485863, 15485867, 239812014798221, 7742931, 8388608]];
const bitsList = [12, 20, 32, 40, 48];
T.forEach(([a, b, N, st, bound], i) => {
  const NN = BigInt(a) * BigInt(b);
  eq('primes ' + a + ',' + b, isPrime(a) && isPrime(b), true);
  eq('n ' + i, NN, N); eq('bits ' + i, NN.toString(2).length, bitsList[i]);
  eq('trial ' + i, trial(NN), st); eq('2^(b/2-1) ' + i, 2 ** (bitsList[i] / 2 - 1), bound);
  if (i > 0) eq('e=65537 invertible ' + i, inv(65537n, BigInt(a - 1) * BigInt(b - 1)) !== null, true);
});
eq('7.7 million', (7742931 / 1e6).toFixed(1), '7.7');
eq('2^1535 ~ 10^x', Math.floor(1535 * Math.log10(2)), 462);
eq('every 8 bits x', 2 ** 4, 16);
eq('hash bits range', [12, 20, 32, 40, 48].map(b => Math.min(32, b - 1)).join(','), '11,19,31,32,32');
// §7
const hA = th("Alice's key share A = 46352", 11); eq('hash A share', hA, 1187); eq('sig A share', pw(hA, d, n), 2631);
const hM = th("Alice's key share A = 51807", 11); eq('hash M share', hM, 713);
eq('old sig fails on M', pw(2631, e, n) === BigInt(hM), false);
const mn = 59n * 67n, md = inv(17n, 58n * 66n); eq('Mallory n', mn, 3953); eq('Mallory sig', pw(hM, md, mn), 3109);
eq('Mallory sig verifies', pw(pw(hM, md, mn), 17, mn), hM);
// lesson 6 numbers A and M are re-derived in review/06 by its own reviewer; here just echo them from the page
// widget
const pg = loadPage(PAGE);
const want = [
  [0, 0, false, false, { n: '3,233 = 61 · 53', d: '2,753', h: '1517', s: '2403', ok: 'valid, signed by Alice', f: '26 divisions' }],
  [0, 0, true, false, { h: '12', s: '2403', ok: 'rejected' }],
  [0, 1, false, false, { h: '1187', s: '2631', ok: 'valid, signed by Alice' }],
  [0, 1, true, false, { h: '713', s: '2631', ok: 'rejected' }],
  [0, 1, true, true, { h: '713', s: '3109', ok: 'accepted, but Mallory signed it' }],
  [4, 0, false, false, { f: '7,742,931 divisions', d: null }]];
const ids = { n: 'w07-n', d: 'w07-d', h: 'w07-h', s: 'w07-s', ok: 'w07-ok', f: 'w07-f' };
want.forEach(([sz, mi, t, sw, exp]) => {
  pg.set('w07-msg', mi); pg.check('w07-tamper', t); pg.check('w07-swap', sw); pg.set('w07-size', sz);
  for (const k in exp) if (exp[k] !== null) eq(`widget size${sz} msg${mi} t${+t} s${+sw} ${k}`, pg.text(ids[k]), exp[k]);
});
for (let i = 0; i < 5; i++) { pg.set('w07-size', i); eq('widget bits ' + i, pg.text('w07-size-v'), bitsList[i] + ' bits'); eq('widget trial ' + i, pg.num('w07-f'), T[i][3]); }
const t0 = process.hrtime.bigint(); pg.set('w07-size', 3); pg.set('w07-size', 4); console.log('two interactions ms', Number(process.hrtime.bigint() - t0) / 1e6);
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'all agree');
