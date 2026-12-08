// checks/05.js — every number lesson 05 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/05.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// exactly the widget's model
const STRAT = { counter: 96, r96: 96, r32: 32, r16: 16 };
const K = 0xC0FFEE, MK = SEC.bytes('toy mac key'), NONCE = 3, AD = 'to:bob seq:7';
const A = 'transfer 0500 to carol', B = 'meeting moved to 15:00';
function pRepeat(strat, N) { if (strat === 'counter') return 0; return -Math.expm1(-N * (N - 1) / Math.pow(2, STRAT[strat] + 1)); }
function n50(bits) { return Math.sqrt(2 * Math.LN2 * Math.pow(2, bits)); }
function firstRepeat(bits, seed) { // seeded stream of random nonces; index (1-based) of the first message whose nonce was seen before
  const r = SEC.rng(seed), seen = new Map();
  for (let i = 1; ; i++) { const v = SEC.randInt(r, Math.pow(2, bits)); if (seen.has(v)) return { at: i, first: seen.get(v), v }; seen.set(v, i); }
}
function seal(ad, nonce, pt) { // toy encrypt-then-MAC: CTR, then HMAC over len(ad) | ad | nonce | ciphertext
  const c = SEC.ctr(pt, K, nonce), adb = SEC.bytes(ad);
  return { c, tag: SEC.hmac(MK, SEC.concat(Uint8Array.of(adb.length), adb, Uint8Array.of(nonce >> 8, nonce & 255), c)) };
}
function open(ad, nonce, c, tag) {
  const adb = SEC.bytes(ad), t = SEC.hmac(MK, SEC.concat(Uint8Array.of(adb.length), adb, Uint8Array.of(nonce >> 8, nonce & 255), c));
  let d = 0; for (let i = 0; i < 32; i++) d |= t[i] ^ tag[i];
  return d === 0 ? SEC.str(SEC.ctr(c, K, nonce)) : null;
}
function tamper(kind) {
  const S = seal(AD, NONCE, A); let ad = AD, n = NONCE, c = S.c.slice();
  if (kind === 'ct') c[9] ^= SEC.bytes('0')[0] ^ SEC.bytes('9')[0];
  if (kind === 'ad') ad = 'to:eve seq:7';
  if (kind === 'nonce') n = NONCE + 1;
  return open(ad, n, c, S.tag);
}
const sci = x => x.toExponential(2);
const fmtP = p => (p === 0 ? '0' : p < 0.001 ? p.toExponential(2) : p.toFixed(3)); // the widget's formatter
// §3 a repeat is the two-time pad
const ca = SEC.ctr(A, K, NONCE), cb = SEC.ctr(B, K, NONCE), x = SEC.xor(ca, cb);
console.log('§3 lengths', A.length, B.length, '; ca xor cb == a xor b:', SEC.hex(x) === SEC.hex(SEC.xor(SEC.bytes(A), SEC.bytes(B))));
const crib = SEC.bytes('transfer ');
console.log('§3 guess "transfer " at 0 -> other message starts', JSON.stringify(SEC.str(SEC.xor(x.subarray(0, crib.length), crib))));
// §4 probabilities
[[Math.pow(2, 32), 'r96'], [Math.pow(2, 40), 'r96'], [Math.pow(2, 48), 'r96'], [Math.pow(2, 16), 'r32'], [77163, 'r32'], [Math.pow(2, 20), 'r32'], [Math.pow(2, 8), 'r16'], [301, 'r16'], [Math.pow(2, 10), 'r16']].forEach(([N, s]) =>
  console.log(`§4 ${s} N=${N >= 1e5 ? sci(N) : N}: P(any repeat) = ${sci(pRepeat(s, N))}`));
[[Math.pow(2, 48), 'r96'], [65536, 'r32'], [Math.pow(2, 20), 'r32'], [256, 'r16']].forEach(([N, st]) => console.log(`§4 widget format ${st} N=2^${Math.log2(N)}: ${fmtP(pRepeat(st, N))}`));
console.log('§4 77,163 messages at an assumed 100/s:', (77163 / 100 / 60).toFixed(1), 'minutes');
console.log('§4 N^2/2^97 at N=2^32:', sci(Math.pow(2, 64) / Math.pow(2, 97)));
[16, 32, 96].forEach(b => console.log(`§4 messages to 50% at ${b} bits: sqrt(2 ln2 2^b) = ${n50(b) < 1e6 ? Math.round(n50(b)).toLocaleString('en-US') : sci(n50(b))} = 2^${Math.log2(n50(b)).toFixed(1)}`));
console.log('§4 expected first repeat sqrt(pi/2 * 2^16) =', Math.sqrt(Math.PI / 2 * 65536).toFixed(0), '; 2^32:', Math.round(Math.sqrt(Math.PI / 2 * Math.pow(2, 32))).toLocaleString('en-US'));
let tot = 0; for (let s = 1; s <= 200; s++) tot += firstRepeat(16, s).at;
console.log('§4 toy 16-bit nonces: mean first repeat over seeds 1..200 =', (tot / 200).toFixed(0));
const R16 = firstRepeat(16, 5), R32 = firstRepeat(32, 5);
console.log(`§4 seeded run (seed 5): 16-bit first repeat at message ${R16.at} (same nonce as message ${R16.first}); 32-bit at message ${R32.at.toLocaleString('en-US')} (same as ${R32.first.toLocaleString('en-US')})`);
// §5 associated data + tampering
console.log('§5 untouched opens to', JSON.stringify(tamper('none')));
['ct', 'ad', 'nonce'].forEach(k => console.log(`§5 tamper ${k}: ${tamper(k) === null ? 'rejected' : 'ACCEPTED ' + tamper(k)}`));
console.log('§5 the ct flip without the tag would decrypt to', JSON.stringify((() => { const c = SEC.ctr(A, K, NONCE); c[9] ^= 9; return SEC.str(SEC.ctr(c, K, NONCE)); })()));

module.exports = { pRepeat, n50, firstRepeat, tamper };
if (require.main !== module) return;
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/05_authenticated_encryption.html'));
const rows = [];
const snap = label => rows.push([label, page.text('w05-p'), page.text('w05-n50'), page.text('w05-run'), page.text('w05-acc')]);
snap('default (random 96-bit, 2^32)');
page.set('w05-strat', 'r32'); page.set('w05-n', 16); snap('r32, 2^16');
page.set('w05-n', 20); snap('r32, 2^20');
page.set('w05-strat', 'r16'); page.set('w05-n', 8); snap('r16, 2^8');
page.set('w05-strat', 'counter'); page.set('w05-n', 40); snap('counter, 2^40');
page.set('w05-tamper', 'none'); snap('untouched');
page.set('w05-tamper', 'ad'); snap('header changed');
rows.forEach(r => console.log('widget:', r.join(' | ')));
const ok = rows[0][1].indexOf(sci(pRepeat('r96', Math.pow(2, 32)))) >= 0 && rows[0][4].indexOf('rejected') === 0
  && rows[1][1] === fmtP(pRepeat('r32', Math.pow(2, 16))) && rows[1][2].indexOf('77,163') >= 0
  && rows[2][3].indexOf(R32.at.toLocaleString('en-US')) >= 0 && rows[3][3].indexOf(String(R16.at)) >= 0
  && rows[3][1] === fmtP(pRepeat('r16', 256)) && /^0\b/.test(rows[4][1]) && rows[5][4].indexOf('accepted') === 0 && rows[6][4].indexOf('rejected') === 0;
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
