// checks/07.js — every number lesson 07 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/07.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// the widget's model, copied exactly
const SIZES = [
  { p: 61, q: 53, e: 17, mp: 59, mq: 67 },
  { p: 1009, q: 1013, e: 65537, mp: 997, mq: 991 },
  { p: 65521, q: 65519, e: 65537, mp: 65497, mq: 65479 },
  { p: 999983, q: 1000003, e: 65537, mp: 999979, mq: 999961 },
  { p: 15485863, q: 15485867, e: 65537, mp: 15485857, mq: 15485849 }];
const MSGS = [['I owe Bob 10 coins', 'I owe Bob 99 coins'], ["Alice's key share A = 46352", "Alice's key share A = 51807"]];
const keyCache = {}, factCache = {};
function keys(i) {
  if (keyCache[i]) return keyCache[i];
  const S = SIZES[i], K = SEC.rsa.keygen(S.p, S.q, S.e), M = SEC.rsa.keygen(S.mp, S.mq, S.e);
  return (keyCache[i] = { K, M, bits: K.n.toString(2).length, hb: Math.min(32, K.n.toString(2).length - 1) });
}
function factorSteps(i) { if (factCache[i] === undefined) factCache[i] = SEC.rsa.factor(keys(i).K.n).steps; return factCache[i]; }
function model(i, mi, tamper, swap) {
  const k = keys(i), sent = MSGS[mi][0], got = tamper ? MSGS[mi][1] : sent;
  const hSent = SEC.toyHash(sent, k.hb), hGot = SEC.toyHash(got, k.hb);
  const signer = swap ? k.M : k.K;                 // Mallory signs what she delivers with her own key
  const s = swap ? SEC.rsa.sign(hGot, k.M) : SEC.rsa.sign(hSent, k.K);
  const pub = swap ? k.M : k.K;                    // the public key Bob was handed
  const v = SEC.rsa.pow(s, pub.e, pub.n), ok = SEC.rsa.verify(hGot, s, pub);
  const verdict = !ok ? 'rejected' : swap ? 'accepted, but Mallory signed it' : 'valid, signed by Alice';
  return { k, sent, got, hSent, hGot, s, v, ok, verdict, signer };
}

// §2 textbook RSA by hand
const K = SEC.rsa.keygen(61, 53, 17);
console.log(`§2 p=61 q=53: n=${K.n} phi=${K.phi} e=17 d=${K.d}; e*d=${17n * K.d} = ${(17n * K.d - 1n) / K.phi}*${K.phi} + 1`);
// extended Euclid steps for 17 mod 3120
let a = 3120, b = 17; const rows = [];
while (b) { rows.push(`${a} = ${Math.floor(a / b)}*${b} + ${a % b}`); [a, b] = [b, a % b]; }
console.log('§2 Euclid:', rows.join(' ; '), ' -> 1 = 2*3120 - 367*17 check', 2 * 3120 - 367 * 17, '; -367 mod 3120 =', ((-367 % 3120) + 3120) % 3120);
const c65 = SEC.rsa.pow(65, 17, 3233);
console.log(`§2 encrypt 65 -> ${c65} -> decrypt ${SEC.rsa.pow(c65, K.d, K.n)}`);
console.log('§3 bit lengths: e=17 has', (17).toString(2).length, 'bits; d=2753 has', (2753).toString(2).length, 'bits; 65537 =', 2 ** 16 + 1);
// §4 sign and verify, default widget setting (size 0, message 0)
const D = model(0, 0, false, false), T = model(0, 0, true, false);
console.log(`§4 hash bits ${D.k.hb}: H("${D.sent}") = ${D.hSent}; s = ${D.s}; s^e mod n = ${D.v}; verifies ${D.ok}`);
console.log(`§4 tampered: H("${T.got}") = ${T.hGot}; s^e = ${T.v}; verifies ${T.ok}`);
// §5 malleability
const s2 = SEC.rsa.sign(2, K), s3 = SEC.rsa.sign(3, K), s6 = SEC.rsa.sign(6, K);
console.log(`§5 sig(2)=${s2} sig(3)=${s3} product mod n=${(s2 * s3) % K.n} sig(6)=${s6}; verify(6, product) ${SEC.rsa.verify(6, (s2 * s3) % K.n, K)}`);
console.log(`§5 the same trick on encryption: c(2)*c(3) mod n = ${(SEC.rsa.pow(2, 17, 3233) * SEC.rsa.pow(3, 17, 3233)) % 3233n} = c(6) ${SEC.rsa.pow(6, 17, 3233)}`);
// §6 trial division
console.log('§6 trial division (odd divisors from 3):');
SIZES.forEach((S, i) => { const k = keys(i); console.log(`  ${k.bits} bits: n=${k.K.n} = ${S.p}*${S.q}, steps ${factorSteps(i).toLocaleString('en-US')}, ~2^(bits/2-1) = ${2 ** (k.bits / 2 - 1)}`); });
console.log('§6 3,072-bit n: trial division ~2^' + (3072 / 2 - 1), '= 10^' + ((3072 / 2 - 1) * Math.log10(2)).toFixed(0));
// §7 signed key share (message 1), size 0
[[false, false], [true, false], [true, true], [false, true]].forEach(([t, w]) => {
  const R = model(0, 1, t, w);
  console.log(`§7 tamper=${t} swap=${w}: Bob got "${R.got}" h=${R.hGot} s=${R.s} -> ${R.verdict}` + (w ? ` (Mallory n=${R.k.M.n})` : ''));
});
// 06's numbers that appear in the messages (16-bit group, seed 1): A and Mallory's M
const G = SEC.safePrimeBelow(16), r = SEC.rng(1000 * 1 + 16);
const a6 = 1 + SEC.randInt(r, G.q - 1), b6 = 1 + SEC.randInt(r, G.q - 1), m6 = 1 + SEC.randInt(r, G.q - 1);
console.log(`§7 from lesson 06: A = ${SEC.powmod(G.g, a6, G.p)}, Mallory's M = ${SEC.powmod(G.g, m6, G.p)}`); void b6;
for (const k in factCache) delete factCache[k];
const t0 = process.hrtime.bigint(); SIZES.forEach((S, i) => factorSteps(i));
console.log('timing: all five factorisations', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms (once, cached)');

// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/07_signatures.html'));
const rd = () => ({ n: page.text('w07-n'), d: page.text('w07-d'), h: page.text('w07-h'), s: page.text('w07-s'), ok: page.text('w07-ok'), f: page.text('w07-f') });
const g0 = rd(); console.log('widget default:', JSON.stringify(g0));
page.check('w07-tamper', true); const g1 = rd(); console.log('widget tamper:', JSON.stringify(g1));
page.set('w07-msg', '1'); page.check('w07-swap', true); const g2 = rd(); console.log('widget key share, tamper + swap:', JSON.stringify(g2));
page.check('w07-tamper', false); page.check('w07-swap', false); page.set('w07-msg', '0'); page.set('w07-size', 4); const g3 = rd();
console.log('widget 48-bit:', JSON.stringify(g3));
const R2 = model(0, 1, true, true), R3 = model(4, 0, false, false);
const ok = g0.n.indexOf('3,233') === 0 && g0.d === '2,753' && g0.h === String(D.hSent) && g0.s === String(D.s) && /valid/.test(g0.ok) && g0.f.indexOf('26') === 0
  && g1.h === String(T.hGot) && /rejected/.test(g1.ok)
  && g2.s === String(R2.s) && /Mallory/.test(g2.ok)
  && g3.f.indexOf(factorSteps(4).toLocaleString('en-US')) === 0 && g3.s === String(R3.s);
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
