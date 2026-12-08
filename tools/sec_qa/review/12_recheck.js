// Independent re-derivation of every number quoted in lesson 12 (reviewer; does not use checks/12.js).
'use strict';
const path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function chk(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + '  ' + label + ' : computed ' + got + ' | page ' + want); }
// HOTP/TOTP with node's crypto (independent of SEC.hmac)
function hotp(key, counter, digits) {
  const c = Buffer.alloc(8); c.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac('sha256', Buffer.from(key)).update(c).digest(), o = h[h.length - 1] & 15;
  const bin = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(bin % 10 ** digits).padStart(digits, '0');
}
chk('RFC 6238 App. B SHA-256 vector t=59 (8 digits)', hotp(Buffer.from('12345678901234567890123456789012'), Math.floor(59 / 30), 8), '46119246');
const r = SEC.rng(12), secret = []; for (let i = 0; i < 20; i++) secret.push(Math.floor(r() * 256));
chk('toy code at t=1000', hotp(Buffer.from(secret), Math.floor(1000 / 30), 6), '737062');
chk('time step of t=1000', Math.floor(1000 / 30), 33);
chk('step 33 seconds', 33 * 30 + '–' + (34 * 30 - 1), '990–1019');
chk('seconds left in step', 34 * 30 - 1000, 20);
let maxD = -1; for (let d = 0; d <= 90; d++) { const s = Math.floor((1000 + d) / 30); if (s === 33 || s === 34) maxD = d; }
chk('max relay delay accepted', maxD, 49);
// usable window for a code typed at uniform time in its step: (rest of step) + one step, so 30..60, mean 45
let sum = 0, N = 30000, mn = 1e9, mx = 0; for (let i = 0; i < N; i++) { const left = 30 - (i + 0.5) / N * 30, w = left + 30; sum += w; mn = Math.min(mn, w); mx = Math.max(mx, w); }
chk('window range', Math.round(mn) + '–' + Math.round(mx), '30–60'); chk('window mean', Math.round(sum / N), 45);
chk('guess per try', 1 / 1e6, 1e-6);
chk('100 tries, two accepted codes', +(1 - (1 - 2e-6) ** 100).toExponential(1), 2e-4);
console.log('NOTE: verifier accepts current + previous step => two valid codes per try: 1-(1-2e-6)^100 =', (1 - (1 - 2e-6) ** 100).toExponential(3));
const push = k => 1 - 0.9 ** k;
chk('push 1', (100 * push(1)).toFixed(1), '10.0'); chk('push 5', (100 * push(5)).toFixed(1), '41.0'); chk('push 20', (100 * push(20)).toFixed(1), '87.8');
let k50 = 1; while (push(k50) <= 0.5) k50++; chk('first k past 50%', k50, 7);
// RSA, my own BigInt arithmetic
const p = 1019n, q = 1021n, n = p * q, e = 65537n, phi = (p - 1n) * (q - 1n);
function inv(a, m) { let [o, r0] = [a % m, m], [s, s0] = [1n, 0n]; while (r0) { const t = o / r0; [o, r0] = [r0, o - t * r0]; [s, s0] = [s0, s - t * s0]; } if (o !== 1n) throw 'no inv'; return ((s % m) + m) % m; }
function pw(b, x, m) { let res = 1n; b %= m; while (x) { if (x & 1n) res = res * b % m; b = b * b % m; x >>= 1n; } return res; }
const d = inv(e, phi);
chk('n', n.toLocaleString('en-US'), '1,040,399'); chk('n bits', n.toString(2).length, 20);
const chal = 100000 + Math.floor(SEC.rng(1212)() * 900000);
chk('challenge', chal, 779546);
const h19 = s => { const h = crypto.createHash('sha256').update(s).digest(); return (h.readUInt32BE(0) >>> 13); };
const hf = h19('https://bank.example.test|' + chal), hr = h19('https://bank.example|' + chal);
chk('hash fake', hf, 285662); chk('hash real', hr, 479659);
const sf = pw(BigInt(hf), d, n), sr = pw(BigInt(hr), d, n);
chk('sig fake', sf, 114551); chk('sig real', sr, 829539);
chk('sig fake verifies as real', pw(sf, e, n) === BigInt(hr), false);
chk('genuine sig verifies', pw(sr, e, n) === BigInt(hr), true);
chk('2^19', (2 ** 19).toLocaleString('en-US'), '524,288');
// widget
const page = loadPage(path.join(ROOT, 'all_lessons/security/12_phishing_and_passkeys.html'));
const get = () => ['w12-succ', 'w12-push', 'w12-code', 'w12-sig'].map(id => page.text(id)).join(' | ');
console.log('defaults:', get());
page.set('w12-k', 20); page.set('w12-d', 3);
const tbl = {};
for (const m of ['password', 'code', 'push', 'passkey']) for (const f of [true, false]) { page.set('w12-m', m); page.check('w12-fool', f); tbl[m + (f ? ':fooled' : ':reuse')] = page.text('w12-succ'); }
console.log(tbl);
const want = { 'password:fooled': '100%', 'password:reuse': '100%', 'code:fooled': '100%', 'code:reuse': '0.02%', 'push:fooled': '100%', 'push:reuse': '87.8%', 'passkey:fooled': '0%', 'passkey:reuse': '0%' };
for (const k in want) chk('table ' + k, tbl[k], want[k]);
page.set('w12-m', 'code'); page.check('w12-fool', true);
page.set('w12-d', 49); chk('delay 49', page.text('w12-succ'), '100%'); page.set('w12-d', 50); chk('delay 50', page.text('w12-succ'), '0%');
page.set('w12-k', 7); chk('push readout 7', page.text('w12-push'), '52.2% after 7');
page.set('w12-k', 5); chk('push readout 5', page.text('w12-push'), '41.0% after 5');
page.set('w12-k', 1); chk('push readout 1', page.text('w12-push'), '10.0% after 1');
chk('sig readout', page.text('w12-sig'), '114551: rejected at bank.example');
console.log(bad ? bad + ' DISAGREE' : 'ALL AGREE');
