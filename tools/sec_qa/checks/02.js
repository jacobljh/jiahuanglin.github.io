// checks/02.js — every number lesson 02 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/02.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// exactly the widget's model: two 33-byte messages, one key drawn from SEC.rng(2)
const M1 = 'meet me at the north gate at nine', M2 = 'the password is under the red mat';
const CANDS = [M1, 'retreat now, the plan has leaked!', 'all quiet here; nothing to report', M2];
const CRIBS = [' the ', 'password', ' at '];
function model() {
  const r = SEC.rng(2), m1 = SEC.bytes(M1), m2 = SEC.bytes(M2);
  const key = Uint8Array.from(m1, () => SEC.randInt(r, 256));
  const c1 = SEC.xor(m1, key), c2 = SEC.xor(m2, key);
  return { m1, m2, key, c1, c2, d: SEC.xor(c1, c2) };
}
const readable = s => /^[a-z ]+$/.test(s);
function drag(src, crib) { // slide the crib over src; return every position and whether the result reads as text
  const cb = SEC.bytes(crib), out = [];
  for (let i = 0; i + cb.length <= src.length; i++) {
    const s = SEC.str(SEC.xor(src.subarray(i, i + cb.length), cb));
    out.push({ i, s, ok: readable(s) });
  }
  return out;
}
const R = model();
console.log('§1 XOR truth table: 0^0', 0 ^ 0, ' 0^1', 0 ^ 1, ' 1^0', 1 ^ 0, ' 1^1', 1 ^ 1);
console.log('§1 (m xor k) xor k == m for the message:', SEC.str(SEC.xor(R.c1, R.key)) === M1);
console.log('lengths:', CANDS.map(c => c.length).join(', '), ' messages', M1.length, M2.length, ' key bits', 8 * M1.length);
console.log('key (hex):', SEC.hex(R.key));
console.log('c1 (hex): ', SEC.hex(R.c1));
// §2 perfect secrecy: every candidate has exactly one key, and that key is a valid key (any byte string is)
CANDS.forEach(c => {
  const k = SEC.xor(R.c1, SEC.bytes(c));
  if (SEC.str(SEC.xor(R.c1, k)) !== c) throw new Error('candidate key broken');
  console.log(`§2 candidate ${JSON.stringify(c)} -> key starts ${SEC.hex(k).slice(0, 16)}`);
});
// §2 exhaustive one-byte version: for every ciphertext byte, each of the 256 plaintexts has exactly one key
let okAll = true;
for (let c = 0; c < 256; c++) { const seen = new Set(); for (let m = 0; m < 256; m++) seen.add(c ^ m); if (seen.size !== 256) okAll = false; }
console.log('§2 one byte: every (ciphertext, plaintext) pair has exactly one key:', okAll, ' pairs', 256 * 256);
// §3 the price
console.log('§3 key bits for 1 MiB:', 8 * 1024 * 1024, ' for 1 GiB:', 8 * 1024 * 1024 * 1024);
// §3 short key loses perfect secrecy: repeat a one-byte key across the message
const kb = 0x5d, cShort = SEC.xor(R.m1, new Uint8Array(R.m1.length).fill(kb));
let fit1 = 0; for (let k = 0; k < 256; k++) if (readable(SEC.str(SEC.xor(cShort, new Uint8Array(cShort.length).fill(k))))) fit1++;
console.log(`§3 repeating one-byte key 0x${kb.toString(16)}: of 256 keys, ${fit1} turn the ciphertext into lowercase-and-space text`);
console.log('§3 lowercase-and-space strings of 33 bytes: 27^33 =', Math.pow(27, 33).toExponential(2), ' all 33-byte strings 256^33 =', Math.pow(256, 33).toExponential(2));
// §4 the two-time pad
console.log('§4 c1 xor c2 == m1 xor m2:', SEC.hex(R.d) === SEC.hex(SEC.xor(R.m1, R.m2)));
console.log('§4 m1 xor m2 (hex):', SEC.hex(R.d));
CRIBS.forEach(cr => {
  const two = drag(R.d, cr), one = drag(R.c1, cr), hits = two.filter(x => x.ok);
  console.log(`§4 crib ${JSON.stringify(cr)}: ${two.length} positions; two-time pad readable at ${hits.map(h => h.i + ' ' + JSON.stringify(h.s)).join(', ') || 'none'}; one ciphertext alone readable at ${one.filter(x => x.ok).length} positions`);
});
// genuineness: a hit is genuine if the crib really sits in one message at that position
[[' the ', 10], [' the ', 21], ['password', 4]].forEach(([cr, i]) => {
  const in1 = M1.substr(i, cr.length) === cr, in2 = M2.substr(i, cr.length) === cr;
  console.log(`§4 ${JSON.stringify(cr)} at ${i}: in m1 ${in1}, in m2 ${in2}; other message there ${JSON.stringify(in1 ? M2.substr(i, cr.length) : M1.substr(i, cr.length))}`);
});
console.log('§4 chance that 5 random bytes all read as lowercase/space: (27/256)^5 =', Math.pow(27 / 256, 5).toExponential(2));

module.exports = { model, drag, CANDS, CRIBS, M1, M2 };
if (require.main !== module) return;
// widget oracle: the page prints the same numbers
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/02_the_one_time_pad.html'));
const rows = [];
const snap = label => rows.push([label, page.text('w02-klen'), page.text('w02-ck'), page.text('w02-under'), page.text('w02-hits'), page.text('w02-rec')]);
snap('default (one message, crib " the ", pos 0)');
page.set('w02-cand', '1'); snap('candidate 1');
page.set('w02-mode', 'two'); page.set('w02-pos', 10); snap('two, pos 10');
page.set('w02-pos', 21); snap('two, pos 21');
page.set('w02-crib', '1'); page.set('w02-pos', 4); snap('two, crib password, pos 4');
page.set('w02-crib', '2'); snap('two, crib " at "');
rows.forEach(r => console.log('widget:', r.join(' | ')));
const k1 = SEC.hex(SEC.xor(R.c1, SEC.bytes(CANDS[1]))).slice(0, 16);
const ok = rows[0][1].indexOf('33 bytes') === 0 && rows[0][4] === 'none' && rows[0][5].indexOf('0 ') === 0
  && rows[1][2].replace(/ /g, '').indexOf(k1) === 0
  && rows[2][3] === '"rd is"' && rows[2][4] === '10, 21' && rows[2][5].indexOf('10 ') === 0
  && rows[3][3] === '"gate "' && rows[4][3] === '" me at t"' && rows[4][4] === '4' && rows[5][4] === '4, 7, 21, 25';
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
