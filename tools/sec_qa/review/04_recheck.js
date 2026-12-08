// Independent recheck of lesson 04 (reviewer). SHA-256/HMAC from node's crypto, not sec_lab; CTR from sec_lab (the toy).
'use strict';
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function chk(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
const sha = s => crypto.createHash('sha256').update(Buffer.from(s, 'latin1')).digest();
const fmt = n => Math.round(n).toLocaleString('en-US');
const MSG = 'PAY 100 TO BOB', EDIT = 'PAY 900 TO BOB';
chk('msg bytes', MSG.length, 14); chk('amount at byte 4', MSG[4], '1');
chk('"1" xor "9"', 0x31 ^ 0x39, 8);
const c = SEC.ctr(MSG, 0x1234, 9); const c2 = c.slice(); c2[4] ^= 8;
chk('ct byte 4 before/after', c[4].toString(16) + ' -> ' + c2[4].toString(16), '71 -> 79');
chk('Bob decrypts', SEC.str(SEC.ctr(c2, 0x1234, 9)), EDIT);
const sum = s => [...Buffer.from(s, 'latin1')].reduce((a, b) => a + b, 0) % 256;
console.log('    raw byte sums: ' + [...Buffer.from(MSG)].reduce((a, b) => a + b, 0) + ', ' + [...Buffer.from(EDIT)].reduce((a, b) => a + b, 0));
chk('checksum mod 256', sum(MSG) + ' / ' + sum(EDIT), '81 / 89');
chk('SHA-256("abc")', sha('abc').toString('hex'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
chk('lab SHA-256 = node', SEC.hex(SEC.sha256(SEC.bytes('abc'))) === sha('abc').toString('hex'), true);
const a = sha(MSG), b = sha(EDIT); let bits = 0; for (let i = 0; i < 32; i++) { let v = a[i] ^ b[i]; while (v) { bits += v & 1; v >>= 1; } }
chk('digest bits differing', bits, 139);
chk('q50 factor sqrt(2 ln2)', Math.sqrt(2 * Math.LN2).toFixed(2), '1.18');
chk('23 people pairs', 23 * 22 / 2, 253);
// birthday table: 100 searches per n with node crypto as the hash
function toy(m, n) { const h = sha(m); return (h.readUInt32BE(0)) >>> (32 - n); }
const rows = { 12: ['80', '84', '4 and 197'], 16: ['321', '319', '38 and 771'], 20: ['1,283', '1,234', '156 and 2,781'], 24: ['5,134', '5,379', '780 and 15,997'] };
const res = {};
for (const n of [12, 16, 20, 24]) {
  let tot = 0, lo = Infinity, hi = 0;
  for (let s = 0; s < 100; s++) { const seen = new Set(); let i = 0; for (;; i++) { const h = toy('msg-' + s + '-' + i, n); if (seen.has(h)) break; seen.add(h); } const t = i + 1; tot += t; lo = Math.min(lo, t); hi = Math.max(hi, t); }
  res[n] = tot / 100;
  chk(n + '-bit predicted', fmt(Math.sqrt(Math.PI / 2 * 2 ** n)), rows[n][0]);
  chk(n + '-bit mean', fmt(tot / 100), rows[n][1]);
  chk(n + '-bit min/max', fmt(lo) + ' and ' + fmt(hi), rows[n][2]);
  console.log('    ' + n + ' bits: mean/pred - 1 = ' + (100 * (tot / 100 / Math.sqrt(Math.PI / 2 * 2 ** n) - 1)).toFixed(1) + '%');
}
chk('sd/mean of first collision (Rayleigh)', Math.sqrt((4 - Math.PI) / Math.PI).toFixed(2), '0.52');
chk('SHA-1 savings exponent', (80 - 63.1).toFixed(1), '16.9');
chk('2^16.9', fmt(2 ** 16.9), '122,295');
chk('2^-20', (2 ** -20).toExponential(2), '9.54e-7'); chk('2^-64', (2 ** -64).toExponential(2), '5.42e-20'); chk('2^-128', (2 ** -128).toExponential(2), '2.94e-39');
// HMAC: the lab's HMAC equals RFC 2104 HMAC-SHA-256 (node), and the tags over c and c2 differ
const mk = Buffer.from('mac key'); const t1 = crypto.createHmac('sha256', mk).update(Buffer.from(c)).digest(), t2 = crypto.createHmac('sha256', mk).update(Buffer.from(c2)).digest();
chk('lab HMAC = node HMAC', SEC.hex(SEC.hmac(SEC.bytes('mac key'), c)) === t1.toString('hex'), true);
// widget
const page = loadPage(path.join(ROOT, 'all_lessons/security/04_hashes_and_macs.html'));
chk('widget Bob decrypts', page.text('w04-pt'), EDIT); chk('widget tag nomac', page.text('w04-tag'), 'none sent: accepted');
for (const n of [12, 16, 20, 24]) { page.set('w04-bits', n); chk('widget mean ' + n, page.text('w04-tries'), 'mean ' + rows[n][1] + ' over 100 searches'); chk('widget pred ' + n, page.text('w04-pred'), rows[n][0]); }
page.set('w04-bits', 20); chk('widget forge 20', page.text('w04-forge'), '2^-20 = 9.54e-7');
page.set('w04-mode', 'hmac'); const tg = page.text('w04-tag'); const tr = (t, n) => (t.readUInt32BE(0) >>> (32 - n)).toString(16).padStart(5, '0');
chk('widget hmac verdict', tg, 'rejected: ' + tr(t2, 20) + ' ≠ ' + tr(t1, 20));
console.log(bad ? bad + ' DISAGREE' : 'all agree');
