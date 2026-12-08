// Independent recheck of lesson 05 (reviewer). Birthday probabilities re-derived (exact product where feasible);
// seeded runs re-implemented with SEC.rng; HMAC from node's crypto.
'use strict';
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function chk(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
const fmt = n => Math.round(n).toLocaleString('en-US');
const P = (N, b) => -Math.expm1(-N * (N - 1) / 2 ** (b + 1));
function exactP(N, b) { let lq = 0; const D = 2 ** b; for (let i = 1; i < N; i++) lq += Math.log1p(-i / D); return -Math.expm1(lq); }
chk('2^64/2^97', (2 ** -33).toExponential(2), '1.16e-10');
chk('P96 at 2^32', P(2 ** 32, 96).toExponential(2), '1.16e-10');
chk('P96 at 2^40', P(2 ** 40, 96).toExponential(2), '7.63e-6');
chk('P96 at 2^48', P(2 ** 48, 96).toFixed(3), '0.393');
chk('96-bit even chance', Math.sqrt(2 * Math.LN2 * 2 ** 96).toExponential(2), '3.31e+14');
chk('32-bit even chance', fmt(Math.sqrt(2 * Math.LN2 * 2 ** 32)), '77,163');
chk('32-bit exact P at 77,163', exactP(77163, 32).toFixed(4), '0.5000');
chk('P32 at 65,536', P(65536, 32).toFixed(3), '0.393'); chk('P32 exact at 65,536', exactP(65536, 32).toFixed(3), '0.393');
chk('minutes at 100/s', (77163 / 100 / 60).toFixed(2) + ' (<13)', '12.86 (<13)');
chk('16-bit even chance', fmt(Math.sqrt(2 * Math.LN2 * 65536)), '301');
let n16 = 1; while (exactP(n16, 16) < 0.5) n16++; console.log('    exact: first N with P>=0.5 at 16 bits = ' + n16 + ' (32 bits: approximation used)');
chk('sqrt(pi/2 2^16)', fmt(Math.sqrt(Math.PI / 2 * 65536)), '321');
// seeded runs: index (from 1) of the first message whose nonce was already used
function firstRep(seed, b) { const r = SEC.rng(seed), seen = new Map(); for (let i = 1; ; i++) { const v = Math.floor(r() * 2 ** b); if (seen.has(v)) return [i, seen.get(v)]; seen.set(v, i); } }
let tot = 0; for (let s = 1; s <= 200; s++) tot += firstRep(s, 16)[0];
chk('200-seed mean (seeds 1..200)', fmt(tot / 200), '305');
let tot2 = 0; for (let s = 500; s <= 699; s++) tot2 += firstRep(s, 16)[0]; console.log('    (seeds 500..699 mean ' + fmt(tot2 / 200) + ', the old proto figure)');
const se = Math.sqrt((4 - Math.PI) / 2) * Math.sqrt(65536) / Math.sqrt(200); console.log('    SE of a 200-run mean ~ ' + se.toFixed(1) + '; 305 is ' + ((tot / 200 - 321.5) / se).toFixed(2) + ' SE from 321.5');
chk('seed-5 run 16-bit', firstRep(5, 16).join(' reuses '), '371 reuses 326');
const r32 = firstRep(5, 32); console.log('    seed-5 run 32-bit: message ' + r32[0] + ' reuses ' + r32[1]);
// seed 5 typical? rank among seeds 1..20
const runs = []; for (let s = 1; s <= 20; s++) runs.push(firstRep(s, 16)[0]); console.log('    seeds 1..20 at 16 bits: ' + runs.join(' '));
// toy AEAD
const K = 0xC0FFEE; chk('key bits', K.toString(2).length, 24);
const A = 'transfer 0500 to carol', B = 'meeting moved to 15:00'; chk('lengths', A.length + '/' + B.length, '22/22');
const ca = SEC.ctr(A, K, 3), cb = SEC.ctr(B, K, 3); const x = SEC.xor(ca, cb), ab = SEC.xor(SEC.bytes(A), SEC.bytes(B));
chk('ca^cb = a^b', Buffer.from(x).equals(Buffer.from(ab)), true);
chk('crib "transfer " reveals', SEC.str(SEC.xor(x.subarray(0, 9), SEC.bytes('transfer '))), 'meeting m');
chk('byte 9 of A', A[9], '0');
const MK = Buffer.from('toy mac key');
const mac = (ad, n, c) => crypto.createHmac('sha256', MK).update(Buffer.concat([Buffer.from([ad.length]), Buffer.from(ad), Buffer.from([n >> 8, n & 255]), Buffer.from(c)])).digest();
const tag = mac('to:bob seq:7', 3, ca);
const c9 = Buffer.from(ca); c9[9] ^= 0x30 ^ 0x39;
chk('flip byte 9 would decrypt', SEC.str(SEC.ctr(c9, K, 3)).slice(9, 13), '9500');
chk('tampered ct rejected', mac('to:bob seq:7', 3, c9).equals(tag), false);
chk('tampered header rejected', mac('to:eve seq:7', 3, ca).equals(tag), false);
chk('tampered nonce rejected', mac('to:bob seq:7', 4, ca).equals(tag), false);
chk('untouched opens', mac('to:bob seq:7', 3, ca).equals(tag), true);
// widget
const page = loadPage(path.join(ROOT, 'all_lessons/security/05_authenticated_encryption.html'));
page.set('w05-strat', 'r96'); page.set('w05-n', 32); chk('widget P 2^32', page.text('w05-p'), '1.16e-10');
page.set('w05-n', 40); chk('widget P 2^40', page.text('w05-p'), '7.63e-6');
page.set('w05-n', 48); chk('widget P 2^48', page.text('w05-p'), '0.393');
chk('widget n50 r96', page.text('w05-n50'), '3.31e+14 messages (2^48.2)');
page.set('w05-strat', 'r32'); chk('widget n50 r32', page.text('w05-n50'), '77,163 messages (2^16.2)');
page.set('w05-n', 16); chk('widget P32 at 2^16', page.text('w05-p'), '0.393');
page.set('w05-strat', 'r16'); chk('widget n50 r16', page.text('w05-n50'), '301 messages (2^8.2)');
page.set('w05-n', 9); chk('widget run r16', page.text('w05-run'), 'message 371 reuses the nonce of message 326: within these 2^9');
const verdicts = {}; for (const t of ['none', 'ct', 'ad', 'nonce']) { page.set('w05-tamper', t); verdicts[t] = page.text('w05-acc'); }
chk('widget tamper none', verdicts.none, 'accepted: untouched, opens to “transfer 0500 to carol”');
chk('widget tamper others', [verdicts.ct, verdicts.ad, verdicts.nonce].every(v => v.startsWith('rejected')), true);
page.set('w05-strat', 'counter'); chk('widget counter', page.text('w05-p'), '0 while the counter state is kept');
console.log(bad ? bad + ' DISAGREE' : 'all agree');
