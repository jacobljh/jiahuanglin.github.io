// checks/04.js — every number lesson 04 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/04.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// exactly the widget's model
const MSG = 'PAY 100 TO BOB', KEY = 0x1234, NONCE = 9, MACKEY = 'mac key', POS = 4, SEARCHES = 100;
const DELTA = SEC.bytes('1')[0] ^ SEC.bytes('9')[0];
function trunc(tag, n) { const v = ((tag[0] << 24) | (tag[1] << 16) | (tag[2] << 8) | tag[3]) >>> 0; return v >>> (32 - n); }
function flip() {
  const c = SEC.ctr(MSG, KEY, NONCE), c2 = c.slice(); c2[POS] ^= DELTA;
  return { c, c2, p2: SEC.str(SEC.ctr(c2, KEY, NONCE)), tag: SEC.hmac(MACKEY, c), tag2: SEC.hmac(MACKEY, c2) };
}
function search(bits, s) { // tries until two messages share a bits-bit toy hash
  const seen = new Map();
  for (let i = 0; ; i++) { const m = 'msg-' + s + '-' + i, h = SEC.toyHash(m, bits); if (seen.has(h)) return { tries: i + 1, a: seen.get(h), b: m, h }; seen.set(h, m); }
}
function birthday(bits) { const runs = []; for (let s = 0; s < SEARCHES; s++) runs.push(search(bits, s)); const mean = runs.reduce((a, r) => a + r.tries, 0) / runs.length; return { runs, mean }; }
const pred = n => Math.sqrt(Math.PI / 2 * Math.pow(2, n));
const F = flip();
console.log('§1 delta = "1" xor "9" =', DELTA, '; ciphertext', SEC.hex(F.c), '-> flipped', SEC.hex(F.c2));
console.log('§1 decrypts to', JSON.stringify(F.p2));
const sum = s => SEC.bytes(s).reduce((a, b) => (a + b) & 255, 0);
console.log('§2 byte-sum checksum: "PAY 100 TO BOB"', sum('PAY 100 TO BOB'), ' "PAY 900 TO BOB"', sum('PAY 900 TO BOB'), ' (differ by', (sum('PAY 900 TO BOB') - sum('PAY 100 TO BOB') + 256) % 256, ')');
console.log('§2 SHA-256("abc") =', SEC.hex(SEC.sha256('abc')));
const h1 = SEC.sha256('PAY 100 TO BOB'), h2 = SEC.sha256('PAY 900 TO BOB');
let db = 0; for (let i = 0; i < 32; i++) { let x = h1[i] ^ h2[i]; while (x) { db += x & 1; x >>= 1; } }
console.log('§2 SHA-256 "PAY 100 TO BOB" =', SEC.hex(h1).slice(0, 16) + '…', ' "PAY 900 TO BOB" =', SEC.hex(h2).slice(0, 16) + '…', ' bits that differ:', db, 'of 256');
// §3 birthday
console.log('§3 50% point: sqrt(2 ln 2) =', Math.sqrt(2 * Math.LN2).toFixed(4), '* sqrt(N); expected first collision sqrt(pi/2 * N)');
let pb = 1; for (let i = 0; i < 23; i++) pb *= (365 - i) / 365;
console.log('§3 birthdays: 23 people make', 23 * 22 / 2, 'pairs; P(shared) =', (100 * (1 - pb)).toFixed(1) + '%');
const table = {};
for (let n = 12; n <= 24; n++) { const t0 = process.hrtime.bigint(); const B = birthday(n); table[n] = B; const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  console.log(`§3 ${n} bits: mean over ${SEARCHES} searches ${B.mean.toFixed(0)} vs sqrt(pi/2 * 2^n) = ${pred(n).toFixed(0)} (${(100 * (B.mean / pred(n) - 1)).toFixed(1)}%); min ${Math.min(...B.runs.map(r => r.tries))} max ${Math.max(...B.runs.map(r => r.tries))}; seed-0 pair ${B.runs[0].a} / ${B.runs[0].b} -> ${B.runs[0].h} (${ms.toFixed(0)} ms)`); }
console.log('§3 relative spread of one search: sqrt(2 - pi/2)/sqrt(pi/2) =', (Math.sqrt(2 - Math.PI / 2) / Math.sqrt(Math.PI / 2)).toFixed(2), '; standard error of a 100-search mean', (100 * Math.sqrt(2 - Math.PI / 2) / Math.sqrt(Math.PI / 2) / 10).toFixed(1) + '%');
console.log('§3 SHA-256 generic collision: sqrt(pi/2 * 2^256) = 2^' + Math.log2(pred(256)).toFixed(2), ' SHA-1 generic 2^' + Math.log2(pred(160)).toFixed(2) + ' (about 2^80)');
console.log('§3 SHA-1 published attack 2^63.1 vs generic 2^80: 2^16.9 =', Math.round(Math.pow(2, 16.9)).toLocaleString('en-US'), 'times cheaper');
// §4 MAC forgery odds
[12, 16, 20, 24, 32, 64, 128].forEach(t => console.log(`§4 guessing a ${t}-bit tag: 2^-${t} = ${Math.pow(2, -t).toExponential(2)} per try`));
// tags at every slider width: does the flipped message's truncated tag differ? (it must, for the page to say "rejected")
const acc = []; for (let n = 12; n <= 24; n++) if (trunc(F.tag, n) === trunc(F.tag2, n)) acc.push(n);
console.log('§4 HMAC tag', SEC.hex(F.tag).slice(0, 8) + '…', ' after the flip', SEC.hex(F.tag2).slice(0, 8) + '…', ' widths 12..24 where truncated tags accidentally agree:', acc.length ? acc.join(',') : 'none');
console.log('§5 HMAC pads: ipad 0x36, opad 0x5c, block 64 bytes for SHA-256');

module.exports = { flip, birthday, trunc, pred };
if (require.main !== module) return;
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/04_hashes_and_macs.html'));
const rows = [];
const snap = label => rows.push([label, page.text('w04-pt'), page.text('w04-tag'), page.text('w04-tries'), page.text('w04-pred'), page.text('w04-forge')]);
snap('default (no MAC, 20 bits)');
page.set('w04-mode', 'hmac'); snap('HMAC, 20 bits');
page.set('w04-mode', 'birthday'); page.set('w04-bits', 24); snap('birthday 24');
page.set('w04-bits', 16); snap('birthday 16');
rows.forEach(r => console.log('widget:', r.join(' | ')));
const f = x => Math.round(x).toLocaleString('en-US');
const ok = rows[0][1] === 'PAY 900 TO BOB' && /accepted/.test(rows[0][2]) && /rejected/.test(rows[1][2])
  && rows[0][3].indexOf(f(table[20].mean)) >= 0 && rows[0][4].indexOf(f(pred(20))) >= 0
  && rows[2][3].indexOf(f(table[24].mean)) >= 0 && rows[2][4].indexOf(f(pred(24))) >= 0
  && rows[3][3].indexOf(f(table[16].mean)) >= 0 && rows[3][5].indexOf(Math.pow(2, -16).toExponential(2)) >= 0;
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
