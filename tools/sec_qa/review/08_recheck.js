// review/08_recheck.js — independent recomputation of every number lesson 08 quotes. Run: node tools/sec_qa/review/08_recheck.js
'use strict';
const path = require('path');
const crypto = require('crypto');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.resolve(__dirname, '../../../all_lessons/security/08_certificates.html');
let bad = 0;
function eq(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree    ' : 'DISAGREE ') + label + ': ' + got + (ok ? '' : '  (page: ' + want + ')')); }
function pw(b, e, m) { b = BigInt(b) % BigInt(m); e = BigInt(e); m = BigInt(m); let r = 1n; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function inv(a, m) { let [r0, r1, s0, s1] = [BigInt(a), BigInt(m), 1n, 0n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return r0 === 1n ? ((s0 % BigInt(m)) + BigInt(m)) % BigInt(m) : null; }
function th(msg, bits) { const v = crypto.createHash('sha256').update(msg, 'utf8').digest().readUInt32BE(0); return bits >= 32 ? v : v >>> (32 - bits); }
function key(p, q) { p = BigInt(p); q = BigInt(q); const d = inv(65537n, (p - 1n) * (q - 1n)); return { n: p * q, e: 65537n, d }; }
const K = { root: key(1009, 1013), inter: key(1019, 1021), shop: key(1031, 1033), mallory: key(1039, 1049), rogue: key(1051, 1061), old: key(1063, 1069) };
for (const k in K) eq('keygen ok ' + k, K[k].d !== null, true);
eq('root n', K.root.n, 1022117); eq('inter n', K.inter.n, 1040399); eq('shop n', K.shop.n, 1065023);
eq('root n bits', K.root.n.toString(2).length, 20); eq('2^19 < n', 2 ** 19 < 1022117, true);
// the leaf for 398 days, issued by the intermediate
const enc = (serial, subj, k, nb, na, iss) => [serial, subj, k.n, k.e, nb, na, iss].join('|');
const hLeaf = th(enc(101, 'shop.example', K.shop, 0, 398, 'Toy Intermediate CA'), 19);
eq('leaf toy hash', hLeaf, 16680); eq('leaf signature', pw(hLeaf, K.inter.d, K.inter.n), 896507);
// lifetimes
eq('398/2', 398 / 2, 199); eq('47/2', 47 / 2, 23.5); eq('ratio', (199 / 23.5).toFixed(1), '8.5');
eq('398 - 100', 398 - 100, 298); eq('47 - 20', 47 - 20, 27);
eq('mean of L - t, t uniform on [0,L], L=398 (numeric)', (() => { let s = 0, N = 398000; for (let i = 0; i < N; i++) s += 398 - (i + 0.5) * 398 / N; return (s / N).toFixed(3); })(), '199.000');
// widget verdicts at day 100, both lifetimes
const pg = loadPage(PAGE);
const exp = {
  valid: ['accepted', 'none', 'logged; the owner expected it'],
  wrongname: ['rejected', 'name matches shop.example', 'logged, for another name'],
  expired: ['rejected', 'inside the validity dates', 'logged; the owner expected it'],
  revoked: ['rejected', 'not revoked', 'logged; the owner expected it'],
  unknownroot: ['rejected', 'chain ends at a root in the store', 'not in any public log'],
  swapped: ['rejected', "leaf's signature (by the intermediate)", 'not in any public log'],
  misissued: ['accepted', 'none', "logged; the owner's monitor flags it"] };
for (const L of [398, 47]) {
  pg.set('w08-life', L); pg.set('w08-today', L === 398 ? 100 : 20);
  for (const s in exp) {
    pg.set('w08-scen', s);
    eq(`widget L${L} ${s} verdict`, pg.text('w08-verdict'), exp[s][0]);
    eq(`widget L${L} ${s} first`, pg.text('w08-first'), exp[s][1]);
    eq(`widget L${L} ${s} log`, pg.text('w08-log'), exp[s][2]);
  }
  eq('widget usable L' + L, pg.text('w08-usable'), (L === 398 ? 298 : 27) + ' days');
  eq('widget avg L' + L, pg.text('w08-avg'), (L / 2) + ' days (L/2)');
}
// swapped passes root + intermediate checks (i.e. fails exactly at leaf sig) — check also that wrongname passes both signatures: covered by 'first'
pg.set('w08-life', 398); pg.set('w08-scen', 'valid'); pg.set('w08-today', 399); eq('valid at day 399', pg.text('w08-first'), 'inside the validity dates');
pg.set('w08-today', 398); eq('valid at day 398', pg.text('w08-verdict'), 'accepted'); eq('usable 0 at expiry', pg.text('w08-usable'), '0 days'); pg.set('w08-today', 420); eq('expired label', pg.text('w08-usable'), '0 days (expired)');
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'all agree');
