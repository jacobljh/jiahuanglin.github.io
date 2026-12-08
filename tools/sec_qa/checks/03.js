// checks/03.js — every number lesson 03 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/03.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// exactly the widget's model
const KEY32 = 0x9E5ABEEF, IV = 77, NONCE = 1, RATE = 1e9, YEAR = 31557600;
const keyFor = k => (k >= 32 ? KEY32 : (KEY32 & ((1 << k) - 1))) >>> 0;
const img = SEC.toyImage();
const PT = ((img.px[0] << 24) | (img.px[1] << 16) | (img.px[2] << 8) | img.px[3]) >>> 0; // the top-left corner block
function enc(mode, k) {
  const key = keyFor(k);
  return mode === 'ecb' ? SEC.ecb(img.px, key) : mode === 'cbc' ? SEC.cbc(img.px, key, IV) : SEC.ctr(img.px, key, NONCE);
}
function brute(k) { // count up from 0; every key that maps the known block to the observed block
  const key = keyFor(k), ct = SEC.block.encrypt(PT, key);
  let first = -1, tries = 0, matches = 0;
  for (let c = 0; c < Math.pow(2, k); c++) { if (SEC.block.encrypt(PT, c) === ct) { matches++; if (first < 0) { first = c; tries = c + 1; } } }
  return { key, first, tries, matches };
}
const pct = x => (100 * x).toFixed(1) + '%';
const sci = x => x.toExponential(2);
console.log('§1 image', img.w + 'x' + img.h, '=', img.px.length, 'bytes =', img.px.length / 4, 'blocks; known corner block 0x' + PT.toString(16));
// §1 Feistel invertibility, whatever the round function: decrypt(encrypt(x)) = x on a sample
let inv = true; const r = SEC.rng(3);
for (let i = 0; i < 10000; i++) { const x = (SEC.randInt(r, 65536) * 65536 + SEC.randInt(r, 65536)) >>> 0, k = keyFor(20); if (SEC.block.decrypt(SEC.block.encrypt(x, k), k) !== x) inv = false; }
console.log('§1 decrypt(encrypt(x)) = x on 10,000 random blocks:', inv);
// §3/§4 repeated blocks for every key size the slider offers
const modes = ['ecb', 'cbc', 'ctr'];
const plainRep = SEC.repeatedBlocks(img.px);
console.log('§3 plaintext repeated blocks:', pct(plainRep), ' =', Math.round(plainRep * 384), 'of 384; distinct blocks', 384 - Math.round(plainRep * 384));
const range = {};
modes.forEach(m => { const v = []; for (let k = 8; k <= 32; k++) v.push(SEC.repeatedBlocks(enc(m, k))); range[m] = [Math.min(...v), Math.max(...v)]; });
modes.forEach(m => console.log(`§3/§4 ${m.toUpperCase()} repeated blocks over key sizes 8..32: min ${pct(range[m][0])} max ${pct(range[m][1])}`));
// §2 brute force, run for real in the toy
[8, 12, 16, 20].forEach(k => {
  const t0 = process.hrtime.bigint(), B = brute(k), ms = Number(process.hrtime.bigint() - t0) / 1e6;
  console.log(`§2 ${k}-bit key 0x${B.key.toString(16)}: ${Math.pow(2, k).toLocaleString('en-US')} keys tried, ${B.matches} match the corner block, first match 0x${B.first.toString(16)} after ${B.tries.toLocaleString('en-US')} tries, right key ${B.first === B.key} (${ms.toFixed(0)} ms in node)`);
});
// §2 time at the assumed rate
const t = b => Math.pow(2, b) / RATE;
function fmtTime(s) { // the widget's formatter
  if (s < 1e-6) return (s * 1e9).toPrecision(3) + ' ns'; if (s < 1e-3) return (s * 1e6).toPrecision(3) + ' µs';
  if (s < 1) return (s * 1e3).toPrecision(3) + ' ms'; if (s < 3600) return s.toPrecision(3) + ' s';
  if (s < 86400 * 2) return (s / 3600).toPrecision(3) + ' hours'; if (s < YEAR) return (s / 86400).toPrecision(3) + ' days';
  return (s / YEAR).toPrecision(3) + ' years'; }
[8, 12, 16, 20, 24, 28, 32].forEach(b => console.log(`§2 2^${b} = ${Math.pow(2, b).toLocaleString('en-US')} keys at 1e9/s: ${fmtTime(t(b))}`));
[20, 32].forEach(k => console.log(`§2 expected wrong keys that also fit one known 32-bit block, k=${k}: 2^(k-32) = ${Math.pow(2, k - 32).toPrecision(3)}`));
console.log('§2 three days at 1e9/s:', sci(3 * 86400 * RATE), 'keys =', (100 * 3 * 86400 * RATE / Math.pow(2, 56)).toFixed(2) + '% of 2^56');
[56, 64, 80, 128].forEach(b => console.log(`§2 2^${b} keys at 1e9/s: ${sci(t(b))} s = ${sci(t(b) / YEAR)} years (average half: ${sci(t(b) / YEAR / 2)})`));
[56, 64, 80, 128].forEach(b => console.log(`§2 2^${b} keys = ${sci(Math.pow(2, b))}`));
console.log('§2 2^128 at 1e12/s:', sci(Math.pow(2, 128) / 1e12 / YEAR), 'years');
console.log('§2 2^56 = ', Math.pow(2, 56).toExponential(3), ' 2^128 / 2^56 = 2^72 =', sci(Math.pow(2, 72)));
console.log('§2 toy 20-bit vs AES-128: 2^108 =', sci(Math.pow(2, 108)), 'times more keys');
// §5 the 32-bit block: CBC ciphertext blocks collide at the birthday bound; a collision leaks p_i xor p_j
(function () {
  const rr = SEC.rng(3), key = keyFor(32), seen = new Map(); let prev = IV >>> 0, i = 0, P = [], C = [IV >>> 0];
  for (;; i++) {
    const p = (SEC.randInt(rr, 65536) * 65536 + SEC.randInt(rr, 65536)) >>> 0, c = SEC.block.encrypt((p ^ prev) >>> 0, key);
    P.push(p); C.push(c);
    if (seen.has(c)) { const j = seen.get(c); const leak = (P[i] ^ P[j]) >>> 0, fromWire = (C[i] ^ C[j]) >>> 0; // C[i] is c_{i-1}
      console.log(`§5 toy CBC, random plaintext (seed 3), 32-bit key: first repeated ciphertext block at block ${i + 1} (equals block ${j + 1}); p_i xor p_j = 0x${leak.toString(16)} = c_(i-1) xor c_(j-1) 0x${fromWire.toString(16)}: ${leak === fromWire}`);
      break; }
    seen.set(c, i); prev = c;
  }
})();
console.log('§5 sqrt(pi/2 * 2^32) =', Math.round(Math.sqrt(Math.PI / 2 * Math.pow(2, 32))), 'blocks =', Math.round(4 * Math.sqrt(Math.PI / 2 * Math.pow(2, 32)) / 1024), 'KiB;  128-bit blocks: ~2^64 blocks');
// §6 CTR malleability: flip a ciphertext bit, the same plaintext bit flips
(function () {
  const c = SEC.ctr(img.px, keyFor(20), NONCE); c[100] ^= 0x80; const p = SEC.ctr(c, keyFor(20), NONCE);
  let diff = 0; for (let i = 0; i < p.length; i++) if (p[i] !== img.px[i]) diff++;
  console.log(`§6 CTR: flip bit 7 of ciphertext byte 100 -> plaintext byte 100 goes ${img.px[100]} -> ${p[100]}; bytes changed: ${diff}`);
})();

module.exports = { keyFor, enc, brute, fmtTime };
if (require.main !== module) return;
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/03_block_ciphers_and_modes.html'));
const rows = [];
const snap = label => rows.push([label, page.text('w03-rep'), page.text('w03-keys'), page.text('w03-time'), page.text('w03-bf')]);
snap('default (ECB, 20 bits)');
page.set('w03-mode', 'cbc'); snap('CBC 20');
page.set('w03-mode', 'ctr'); snap('CTR 20');
page.set('w03-bits', 32); snap('CTR 32');
page.set('w03-mode', 'ecb'); page.set('w03-bits', 16); snap('ECB 16');
rows.forEach(x => console.log('widget:', x.join(' | ')));
const B20 = brute(20), B16 = brute(16);
const ok = rows[0][1].indexOf('97.1%') === 0 && rows[1][1].indexOf('0.0%') === 0 && rows[2][1].indexOf('0.0%') === 0
  && rows[0][2].indexOf('1,048,576') >= 0 && rows[0][3].indexOf(fmtTime(t(20))) === 0 && rows[3][3].indexOf(fmtTime(t(32))) === 0 && fmtTime(t(20)) === '1.05 ms'
  && rows[0][4].indexOf(B20.tries.toLocaleString('en-US')) >= 0 && rows[3][4].indexOf('not run') >= 0
  && rows[4][4].indexOf(B16.tries.toLocaleString('en-US')) >= 0 && rows[4][1].indexOf('97.1%') === 0;
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
