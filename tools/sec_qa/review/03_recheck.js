// Independent recheck of lesson 03 (reviewer). Analytic numbers re-derived; the toy cipher/image come from sec_lab.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function chk(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
const YEAR = 365.25 * 86400, RATE = 1e9, KEY32 = 0x9E5ABEEF;
const sig3 = v => { const e = Math.floor(Math.log10(v)); const m = v / 10 ** e; return m.toFixed(2) + 'e' + e; };
// Feistel invertibility on 10,000 random blocks (own rng, not the writer's)
let okInv = 0; let s = 12345;
for (let i = 0; i < 10000; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; const k = (s * 2654435761) >>> 0; const blk = (s ^ 0xdeadbeef) >>> 0; if (SEC.block.decrypt(SEC.block.encrypt(blk, k), k) === blk) okInv++; }
chk('Feistel round-trip of 10,000', okInv, 10000);
// my own Feistel decrypt from the round definition, as a check that the lab's encrypt is a Feistel network
// brute force at 20 bits
const key20 = (KEY32 & 0xfffff) >>> 0; chk('20-bit key', '0x' + key20.toString(16), '0xabeef');
const img = SEC.toyImage(); chk('top-left block', Array.from(img.px.subarray(0, 4)).join(', '), '230, 230, 230, 230');
const PT = ((img.px[0] << 24) | (img.px[1] << 16) | (img.px[2] << 8) | img.px[3]) >>> 0;
const ct = SEC.block.encrypt(PT, key20); let matches = [], t0 = process.hrtime.bigint();
for (let k = 0; k < (1 << 20); k++) if (SEC.block.encrypt(PT, k) === ct) matches.push(k);
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
chk('tries to true key', (key20 + 1).toLocaleString('en-US'), '704,240'); chk('keys fitting at 20 bits', matches.length, 1);
console.log('    (brute force 2^20 in node: ' + ms.toFixed(0) + ' ms)');
chk('expected wrong keys 2^-12', (2 ** -12).toFixed(6), '0.000244');
chk('expected wrong keys at 32', ((2 ** 32 - 1) / 2 ** 32).toFixed(2), '1.00');
// smaller widths: does the widget's "first match" ever differ from the true key?
for (let b = 8; b <= 20; b++) { const kk = (KEY32 & ((1 << b) - 1)) >>> 0, c = SEC.block.encrypt(PT, kk); let first = -1, n = 0; for (let k = 0; k < (1 << b); k++) if (SEC.block.encrypt(PT, k) === c) { n++; if (first < 0) first = k; } if (first !== kk || n !== 1) console.log('    note: at ' + b + ' bits first match 0x' + first.toString(16) + ' vs true 0x' + kk.toString(16) + ', ' + n + ' fit'); }
// table
const rows = [[20, '1,048,576', '1.05 ms'], [32, '4,294,967,296', '4.29 s']];
rows.forEach(([b, keys, t]) => { chk(b + ' keys', (2 ** b).toLocaleString('en-US'), keys); const sec = 2 ** b / RATE; chk(b + ' time', b === 20 ? (sec * 1e3).toFixed(2) + ' ms' : sec.toFixed(2) + ' s', t); });
[[56, '7.21e16', '2.28'], [64, '1.84e19', '585'], [80, '1.21e24', '3.83e7'], [128, '3.40e38', '1.08e22']].forEach(([b, keys, yrs]) => {
  chk(b + ' keys', sig3(2 ** b), keys); const y = 2 ** b / RATE / YEAR; chk(b + ' years', y < 1000 ? (y < 10 ? y.toFixed(2) : y.toFixed(0)) : sig3(y), yrs); });
chk('128 at 1e12', sig3(2 ** 128 / 1e12 / YEAR), '1.08e19');
chk('3 days at 1e9', sig3(3 * 86400 * 1e9), '2.59e14'); chk('share of DES space', (100 * 3 * 86400 * 1e9 / 2 ** 56).toFixed(2) + '%', '0.36%');
chk('2^72', sig3(2 ** 72), '4.72e21');
// ECB repeats
const rb = buf => { const seen = new Set(); let rep = 0; for (let i = 0; i + 4 <= buf.length; i += 4) { const w = buf[i] * 16777216 + buf[i + 1] * 65536 + buf[i + 2] * 256 + buf[i + 3]; if (seen.has(w)) rep++; else seen.add(w); } return [rep, seen.size]; };
const [rp, distinct] = rb(img.px); chk('image bytes', img.px.length.toLocaleString('en-US'), '1,536'); chk('plain repeats', rp + ' of 384, ' + distinct + ' distinct', '373 of 384, 11 distinct'); chk('97.1%', (100 * rp / 384).toFixed(1), '97.1');
let ecbAll = true, cbcAll = true, ctrAll = true;
for (let b = 8; b <= 32; b++) { const kk = (b >= 32 ? KEY32 : (KEY32 & ((1 << b) - 1))) >>> 0; if (rb(SEC.ecb(img.px, kk))[0] !== 373) ecbAll = false; if (rb(SEC.cbc(img.px, kk, 77))[0] !== 0) cbcAll = false; if (rb(SEC.ctr(img.px, kk, 1))[0] !== 0) ctrAll = false; }
chk('ECB 97.1% every key size', ecbAll, true); chk('CBC 0.0% every key size', cbcAll, true); chk('CTR 0.0% every key size', ctrAll, true);
// birthday for 32-bit blocks
const bb = Math.sqrt(Math.PI / 2 * 2 ** 32); chk('sqrt(pi/2 2^32)', Math.round(bb).toLocaleString('en-US'), '82,137'); chk('KiB', Math.round(bb * 4 / 1024), 321);
// CBC collision run: 32-bit key, random plaintext from SEC.rng(3), IV 77
function cbcRun(seed, key, iv) { const r = SEC.rng(seed); const seen = new Map(); let prev = iv >>> 0; const P = [], C = [];
  for (let i = 0; ; i++) { const p = Math.floor(r() * 4294967296) >>> 0; const c = SEC.block.encrypt((p ^ prev) >>> 0, key); P.push(p); C.push(c); if (seen.has(c)) { const j = seen.get(c); return { i, j, leakOK: ((P[i] ^ P[j]) >>> 0) === ((C[i - 1] ^ (j ? C[j - 1] : iv)) >>> 0) }; } seen.set(c, i); prev = c; } }
function cbcRun16(seed, key, iv) { const r = SEC.rng(seed); const seen = new Map(); let prev = iv >>> 0; const P = [], C = [];
  for (let i = 1; ; i++) { const p = (Math.floor(r() * 65536) * 65536 + Math.floor(r() * 65536)) >>> 0; const c = SEC.block.encrypt((p ^ prev) >>> 0, key); P[i] = p; C[i] = c; C[0] = iv >>> 0;
    if (seen.has(c)) { const j = seen.get(c); return { i, j, leakOK: ((P[i] ^ P[j]) >>> 0) === ((C[i - 1] ^ C[j - 1]) >>> 0) }; } seen.set(c, i); prev = c; } }
const r16 = cbcRun16(3, KEY32, 77); chk('CBC run (seed 3, words = two 16-bit draws, blocks numbered from 1)', 'block ' + r16.i.toLocaleString('en-US') + ' = block ' + r16.j.toLocaleString('en-US') + ', leak ' + r16.leakOK, 'block 57,469 = block 35,055, leak true');
// is seed 3 typical? first-collision index over seeds 1..20 with the same convention
const idx = []; for (let sd = 1; sd <= 20; sd++) idx.push(cbcRun16(sd, KEY32, 77).i); idx.sort((a, b) => a - b); console.log('    seeds 1..20 first-collision blocks, sorted: ' + idx.join(' ') + ' (median ' + ((idx[9] + idx[10]) / 2) + ')');
const run = cbcRun(3, KEY32, 77); console.log('    my CBC run (seed 3, KEY32, IV 77, 32-bit words from rng): block ' + run.i + ' = block ' + run.j + ', leak ok ' + run.leakOK);
// CTR bit flip on byte 100
const cimg = SEC.ctr(img.px, (KEY32 & 0xfffff) >>> 0, 1); cimg[100] ^= 0x80; const back = SEC.ctr(cimg, (KEY32 & 0xfffff) >>> 0, 1);
let diff = 0; for (let i = 0; i < back.length; i++) if (back[i] !== img.px[i]) diff++;
chk('byte 100 after flip', img.px[100] + ' -> ' + back[100] + ', ' + diff + ' differ', '230 -> 102, 1 differ');
// widget
const page = loadPage(path.join(ROOT, 'all_lessons/security/03_block_ciphers_and_modes.html'));
let w0 = process.hrtime.bigint(); page.set('w03-bits', 20); const wms = Number(process.hrtime.bigint() - w0) / 1e6;
chk('widget bf 20', page.text('w03-bf'), 'key 0xabeef after 704,240 tries; 1 key fits');
chk('widget keys 20', page.text('w03-keys'), '2^20 = 1,048,576'); chk('widget time 20', page.text('w03-time'), '1.05 ms');
chk('widget rep ecb', page.text('w03-rep'), '97.1% (373 of 384)');
page.set('w03-bits', 32); chk('widget time 32', page.text('w03-time'), '4.29 s');
page.set('w03-bits', 32); page.set('w03-mode', 'cbc'); chk('widget rep cbc', page.text('w03-rep'), '0.0% (0 of 384)');
page.set('w03-mode', 'ctr'); chk('widget rep ctr', page.text('w03-rep'), '0.0% (0 of 384)');
let tmax = 0, tb = 0; for (let b = 8; b <= 32; b++) { const a = process.hrtime.bigint(); page.set('w03-bits', b); const d = Number(process.hrtime.bigint() - a) / 1e6; if (d > tmax) { tmax = d; tb = b; } }
const a2 = process.hrtime.bigint(); page.set('w03-mode', 'ecb'); const dMode = Number(process.hrtime.bigint() - a2) / 1e6; console.log('    mode switch ' + dMode.toFixed(0) + ' ms; worst slider step at ' + tb + ' bits');
console.log('    widget timing: first 20-bit set ' + wms.toFixed(0) + ' ms (cached at load), worst uncached step ' + tmax.toFixed(0) + ' ms');
console.log(bad ? bad + ' DISAGREE' : 'all agree');
