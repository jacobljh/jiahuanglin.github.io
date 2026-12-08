// checks/12.js — every number lesson 12 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/12.js
// Toy settings (fixed in advance): TOTP secret = 20 bytes from SEC.rng(12); HMAC-SHA-256, 30 s step, 6 digits,
// RFC 4226 dynamic truncation; the verifier accepts the current and the previous step (one step of network delay,
// RFC 6238 §5.2). The user types the code at toy clock t = 1000 s. Push approval chance per unexpected prompt a = 10%.
// Passkey: textbook RSA keygen(1019, 1021, 65537) over SEC.toyHash(origin|challenge, 19); challenge = 100000 +
// randInt(SEC.rng(1212), 900000). Look-alike host bank.example.test, real host bank.example.
'use strict';
const path = require('path');
const crypto = require('crypto');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const STEP = 30, T0 = 1000, A = 0.1, LOCK = 100;
function hotp(key, counter, digits) { // RFC 4226 dynamic truncation over HMAC-SHA-256
  const c = new Uint8Array(8); let x = counter;
  for (let i = 7; i >= 0; i--) { c[i] = x & 255; x = Math.floor(x / 256); }
  const h = SEC.hmac(key, c), o = h[h.length - 1] & 15;
  const bin = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(bin % Math.pow(10, digits)).padStart(digits, '0');
}
// 1. the toy TOTP matches RFC 6238's SHA-256 test vector (T = 59 s, 8 digits)
const rfcKey = SEC.bytes('12345678901234567890123456789012');
console.log('TOTP self-test vs RFC 6238 Appendix B (SHA256, T=59):', hotp(rfcKey, Math.floor(59 / 30), 8), '(RFC: 46119246)');
if (hotp(rfcKey, 1, 8) !== '46119246') throw new Error('toy TOTP does not match RFC 6238');
// node's own HMAC agrees with SEC.hmac on that input
const nodeH = crypto.createHmac('sha256', Buffer.from(rfcKey)).update(Buffer.from([0, 0, 0, 0, 0, 0, 0, 1])).digest('hex');
console.log('SEC.hmac == node crypto:', SEC.hex(SEC.hmac(rfcKey, Uint8Array.from([0, 0, 0, 0, 0, 0, 0, 1]))) === nodeH);
const r = SEC.rng(12), secret = Uint8Array.from({ length: 20 }, () => SEC.randInt(r, 256));
const step0 = Math.floor(T0 / STEP), code = hotp(secret, step0, 6);
const accepted = d => { const s = Math.floor((T0 + d) / STEP); return s === step0 || s === step0 + 1; };
let maxD = 0; while (accepted(maxD + 1)) maxD++;
console.log(`§2 toy code typed at t=${T0}: step ${step0} (covers ${step0 * STEP}-${step0 * STEP + STEP - 1} s), code ${code}; seconds left in its step ${step0 * STEP + STEP - T0}`);
console.log(`§2 accepted on arrival with relay delay d <= ${maxD} s (current or previous step); d=3 -> ${accepted(3)}, d=60 -> ${accepted(60)}`);
console.log('§2 code guessing: 2 valid codes (current + previous step) -> 2e-6 per try; 100 tries before lockout ->', (2 * LOCK / 1e6).toExponential(0), '=', (100 * 2 * LOCK / 1e6).toFixed(2) + '%');
console.log('§2 window when a code is typed at a uniformly random moment and one previous step is accepted: between', STEP, 'and', 2 * STEP, 's; average', 1.5 * STEP, 's');
const push = k => 1 - Math.pow(1 - A, k);
[1, 5, 10, 20, 30].forEach(k => console.log(`§3 push fatigue a=10%, ${k} prompts: ${(100 * push(k)).toFixed(1)}%`));
console.log('§3 prompts for 50% at a=10%:', Math.ceil(Math.log(0.5) / Math.log(1 - A)));
const K = SEC.rsa.keygen(1019, 1021, 65537), chal = 100000 + SEC.randInt(SEC.rng(1212), 900000);
const sign = origin => SEC.rsa.sign(SEC.toyHash(origin + '|' + chal, 19), K);
const verifyAs = (origin, s) => SEC.rsa.verify(SEC.toyHash(origin + '|' + chal, 19), s, K);
const sFake = sign('https://bank.example.test'), sReal = sign('https://bank.example');
console.log(`§4 toy key n=${K.n} (1019*1021), e=${K.e}, d=${K.d}; challenge ${chal}`);
console.log(`§4 browser at bank.example.test signs h=${SEC.toyHash('https://bank.example.test|' + chal, 19)} -> sig ${sFake}`);
console.log(`§4 real site, client data passed unchanged: origin check "https://bank.example.test" == "https://bank.example"? false`);
console.log(`§4 real site, relay rewrites origin to bank.example: h=${SEC.toyHash('https://bank.example|' + chal, 19)}, signature verifies? ${verifyAs('https://bank.example', sFake)}`);
console.log(`§4 honest login at bank.example: sig ${sReal} verifies? ${verifyAs('https://bank.example', sReal)}`);
console.log('§4 toy hash 19 bits: chance a rewritten client data still verifies by luck: 1 in', Math.pow(2, 19).toLocaleString('en-US'));
const methods = ['password', 'code', 'push', 'passkey'];
function success(m, fooled, k, d) { // exactly the widget's model
  if (m === 'password') return 1;
  if (m === 'code') return fooled ? (accepted(d) ? 1 : 0) : 2 * LOCK / 1e6;
  if (m === 'push') return fooled ? 1 : push(k);
  return 0;
}
console.log('§5 matrix (k=20 prompts, relay delay 3 s): fooled / not fooled (password reused from another breach)');
methods.forEach(m => console.log(`  ${m.padEnd(9)} ${(100 * success(m, true, 20, 3)).toFixed(1)}% / ${(100 * success(m, false, 20, 3)).toFixed(2)}%`));
console.log('§5 a campaign that fools 10% of targets (toy share): password and code lose', (10 * success('code', true, 20, 3)).toFixed(0) + '%', '; passkey', (10 * success('passkey', true, 20, 3)).toFixed(0) + '%');
// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/12_phishing_and_passkeys.html'));
const out = {};
out.def = [page.text('w12-succ'), page.text('w12-push'), page.text('w12-code'), page.text('w12-sig')];
page.set('w12-m', 'code'); page.set('w12-d', 60); out.code60 = page.text('w12-succ');
page.set('w12-d', 3); out.code3 = page.text('w12-succ');
page.check('w12-fool', false); out.codeGuess = page.text('w12-succ');
page.set('w12-m', 'push'); page.set('w12-k', 5); out.push5 = page.text('w12-succ');
page.set('w12-m', 'passkey'); page.check('w12-fool', true); out.passkey = page.text('w12-succ');
console.log('widget:', JSON.stringify(out));
const ok = out.def[1].indexOf((100 * push(20)).toFixed(1) + '%') === 0 && out.def[2].indexOf(code) >= 0 && out.def[3].indexOf(String(sFake)) >= 0
  && out.code60 === '0%' && out.code3 === '100%' && out.codeGuess === '0.02%' && out.push5 === (100 * push(5)).toFixed(1) + '%' && out.passkey === '0%';
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
