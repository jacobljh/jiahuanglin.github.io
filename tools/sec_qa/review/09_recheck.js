// review/09_recheck.js — independent recomputation of every number lesson 09 quotes. Run: node tools/sec_qa/review/09_recheck.js
// Uses sec_lab only for the seeded PRNG (SEC.rng hashes the seed); all arithmetic, hashing and HMAC are re-done here.
'use strict';
const path = require('path');
const crypto = require('crypto');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.resolve(__dirname, '../../../all_lessons/security/09_tls13.html');
let bad = 0;
function eq(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree    ' : 'DISAGREE ') + label + ': ' + got + (ok ? '' : '  (page: ' + want + ')')); }
function pw(b, e, m) { b = BigInt(b) % BigInt(m); e = BigInt(e); m = BigInt(m); let r = 1n; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function inv(a, m) { let [r0, r1, s0, s1] = [BigInt(a), BigInt(m), 1n, 0n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return r0 === 1n ? ((s0 % BigInt(m)) + BigInt(m)) % BigInt(m) : null; }
function th(msg, bits) { const v = crypto.createHash('sha256').update(msg, 'utf8').digest().readUInt32BE(0); return bits >= 32 ? v : v >>> (32 - bits); }
function isPrime(x) { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; }
const hmac = (k, m) => crypto.createHmac('sha256', Buffer.from(k, 'utf8')).update(m, 'utf8').digest('hex');
// the group: largest safe prime below 2^20
let p = 2 ** 20 - 1; while (!(isPrime(p) && isPrime((p - 1) / 2))) p -= 2;
const q = (p - 1) / 2, g = 4;
eq('p', p, 1048343); eq('p bits', p.toString(2).length, 20);
const r = SEC.rng(909), ri = n => Math.floor(r() * n);
const x = 1 + ri(q - 1), y = 1 + ri(q - 1), m = 1 + ri(q - 1);
const X = pw(g, x, p), Y = pw(g, y, p), K = pw(Y, x, p);
eq('X', X, 604966); eq('Y', Y, 39589); eq('K', K, 374073); eq('K both sides', pw(X, y, p), K);
const srv = { n: 1019n * 1021n, e: 65537n, d: inv(65537n, 1018n * 1020n) };
eq('server RSA n bits', srv.n.toString(2).length, 20);
const tr = 'CH|' + X + '|SH|' + Y, h = th(tr, 19), sig = pw(h, srv.d, srv.n);
eq('transcript hash', h, 202097); eq('signature', sig, 321025); eq('verifies', pw(sig, srv.e, srv.n), BigInt(h));
const Ym = pw(g, m, p), Kc = pw(X, m, p), trM = 'CH|' + X + '|SH|' + Ym, hM = th(trM, 19);
eq('Mallory Ym', Ym, 627557); eq('Mallory-client key', Kc, 504007); eq('client view of key', pw(Ym, x, p), Kc);
eq('client transcript hash', hM, 344286); eq('old signature fails', pw(sig, srv.e, srv.n) === BigInt(hM), false);
eq('Mallory Finished accepted by client', hmac(String(Kc), trM) === hmac(String(pw(Ym, x, p)), trM), true);
const fin = hmac(String(K), tr).slice(0, 8);
// recorded sessions: RSA transport opens all, since every premaster < n
const r2 = SEC.rng(910); let open = 0;
for (let i = 0; i < 10; i++) { const pm = 1 + Math.floor(r2() * 1000000); if (pw(pw(pm, srv.e, srv.n), srv.d, srv.n) === BigInt(pm)) open++; r2(); r2(); }
eq('RSA transport sessions opened', open, 10); eq('1e6 < n so every premaster decrypts', 1000001 < Number(srv.n), true);
// latency
const lat = (hs, rt) => (1 + hs + 1) * rt;
eq('TLS1.2 100', lat(2, 100), 400); eq('TLS1.3 100', lat(1, 100), 300); eq('0-RTT 100', lat(0, 100), 200);
eq('TLS1.2 250', lat(2, 250), 1000); eq('TLS1.3 250', lat(1, 250), 750); eq('saving share', 100 / 400, 0.25);
// widget
const pg = loadPage(PAGE);
const modes = { tls12rsa: [400, '10 of 10', 'certificate (lesson 8)'], tls12dhe: [400, '0 of 10', 'server signature on its share'],
  tls13: [300, '0 of 10', 'CertificateVerify signature'], tls13z: [200, '0 of 10', 'none: early data replayed'] };
pg.set('w09-rtt', 100);
for (const md in modes) {
  pg.set('w09-mode', md); pg.check('w09-attack', false); pg.check('w09-leak', true);
  eq('widget ' + md + ' time', pg.text('w09-time'), modes[md][0] + ' ms'); eq('widget ' + md + ' past', pg.text('w09-past'), modes[md][1]);
  pg.check('w09-attack', true); eq('widget ' + md + ' fails', pg.text('w09-fail'), modes[md][2]);
}
pg.set('w09-mode', 'tls13'); pg.check('w09-leak', false); pg.check('w09-attack', false);
const kt = pg.text('w09-key'); console.log('readout (no attack): ' + kt);
eq('readout shows K', kt.includes('374,073') || kt.includes('374073'), true); eq('readout shows Finished prefix', kt.includes(fin), true);
eq('readout shows hash 202,097', kt.includes('202097'), true); eq('readout shows sig 321,025', kt.includes('321025'), true);
pg.check('w09-attack', true); const ka = pg.text('w09-key'); console.log('readout (attack): ' + ka);
for (const v of ['627557', '504007', '344286', '321025', 'fails', 'Finished accepted']) eq('attack readout shows ' + v, ka.includes(v), true);
pg.set('w09-rtt', 250); pg.check('w09-attack', false); eq('widget 1.3 at 250', pg.text('w09-time'), '750 ms');
pg.set('w09-mode', 'tls12dhe'); eq('widget 1.2 at 250', pg.text('w09-time'), '1,000 ms');
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'all agree');
