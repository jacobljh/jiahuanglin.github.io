// Independent recheck of lesson 02 (reviewer). Uses sec_lab only for the seeded key (SEC.rng/randInt).
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function chk(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
const b = s => Buffer.from(s, 'latin1');
const M1 = 'meet me at the north gate at nine', M2 = 'the password is under the red mat';
const CANDS = [M1, 'retreat now, the plan has leaked!', 'all quiet here; nothing to report', M2];
chk('len m1', M1.length, 33); chk('len m2', M2.length, 33);
CANDS.forEach((c, i) => chk('len cand ' + i, c.length, 33));
chk('key bits', 8 * 33, 264);
const r = SEC.rng(2); const key = Buffer.alloc(33); for (let i = 0; i < 33; i++) key[i] = Math.floor(r() * 256);
const x = (a, k) => { const o = Buffer.alloc(Math.min(a.length, k.length)); for (let i = 0; i < o.length; i++) o[i] = a[i] ^ k[i]; return o; };
const c1 = x(b(M1), key), c2 = x(b(M2), key), d = x(c1, c2);
const hex8 = buf => buf.subarray(0, 8).toString('hex').replace(/(..)/g, '$1 ').trim();
chk('explaining key for retreat', hex8(x(c1, b(CANDS[1]))), '52 19 17 ca 36 e9 72 c4');
chk('real key starts', hex8(key), '4d 19 06 cc 73 e5 63 c4');
// exhaustive one-byte check: for each c, map m -> k = c^m is a bijection
let pairs = new Set(); for (let c = 0; c < 256; c++) for (let m = 0; m < 256; m++) pairs.add(c * 256 + (c ^ m));
chk('pairs covered once', pairs.size, 65536);
chk('MiB bits', (8 * 2 ** 20).toLocaleString('en-US'), '8,388,608');
chk('GiB bits', (8 * 2 ** 30).toLocaleString('en-US'), '8,589,934,592');
// repeated one-byte key 0x5d
const rk = Buffer.alloc(33, 0x5d), rc = x(b(M1), rk);
let lowerKeys = []; for (let k = 0; k < 256; k++) { const p = x(rc, Buffer.alloc(33, k)).toString('latin1'); if (/^[a-z ]+$/.test(p)) lowerKeys.push(k); }
chk('one-byte keys giving lowercase', lowerKeys.length + (lowerKeys[0] === 0x5d ? ' (0x5d)' : ''), '1 (0x5d)');
chk('27^33', (27 ** 33).toExponential(2), '1.72e+47');
chk('(27/256)^5', ((27 / 256) ** 5).toExponential(2), '1.31e-5');
function dragAll(src, crib) { const out = []; const cb = b(crib); for (let p = 0; p + cb.length <= src.length; p++) { const pk = x(src.subarray(p, p + cb.length), cb).toString('latin1'); if (/^[a-z ]+$/.test(pk)) out.push(p + ':' + pk); } return out; }
const tpos = 33 - 5 + 1; chk('positions for " the "', tpos, 29);
chk('" the " hits', dragAll(d, ' the ').join('|'), '10:rd is|21:gate ');
chk('m1 has " the " at 10', M1.indexOf(' the '), 10); chk('m2 has " the " at 21', M2.indexOf(' the '), 21);
chk('"password" hits', dragAll(d, 'password').join('|'), '4: me at t');
chk('" at " hits', dragAll(d, ' at ').join('|'), '4:pmbs|7:swor|21:gth |25: red');
chk('" at " genuine 7', M2.substr(7, 4) + '/' + M1.substr(7, 4), 'swor/ at ');
chk('" at " genuine 25', M2.substr(25, 4) + '/' + M1.substr(25, 4), ' red/ at ');
chk('single-ciphertext hits (3 cribs)', [' the ', 'password', ' at '].map(c => dragAll(c1, c).length).join(','), '0,0,0');
// widget
const page = loadPage(path.join(ROOT, 'all_lessons/security/02_the_one_time_pad.html'));
page.set('w02-cand', 1); chk('widget ck retreat', page.text('w02-ck'), '52 19 17 ca 36 e9 72 c4 …');
page.set('w02-cand', 0); chk('widget ck real', page.text('w02-ck'), '4d 19 06 cc 73 e5 63 c4 …');
chk('widget klen', page.text('w02-klen'), '33 bytes = 264 bits, same as the message');
page.set('w02-mode', 'two'); page.set('w02-crib', 0);
chk('widget hits the', page.text('w02-hits'), '10, 21');
page.set('w02-pos', 10); chk('widget under@10', page.text('w02-under'), '"rd is"');
page.set('w02-pos', 21); chk('widget under@21', page.text('w02-under'), '"gate "');
page.set('w02-crib', 1); chk('widget hits password', page.text('w02-hits'), '4');
page.set('w02-crib', 2); chk('widget hits at', page.text('w02-hits'), '4, 7, 21, 25');
page.set('w02-mode', 'one'); [0, 1, 2].forEach(ci => { page.set('w02-crib', ci); chk('widget one-mode hits crib ' + ci, page.text('w02-hits'), 'none'); });
console.log(bad ? bad + ' DISAGREE' : 'all agree');
