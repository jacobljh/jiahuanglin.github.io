// Independent recheck of lesson 13 (reviewer). Own frame model; sec_lab used only to cross-check the toy and drive the page.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const PAGE = path.join(ROOT, 'all_lessons/security/13_memory_unsafe_code.html');
let bad = 0;
function eq(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
const hx = n => '0x' + n.toString(16).toUpperCase().padStart(4, '0');
// my frame: buf 0..7, canary 8..9 (0), saved FP 0x7F20 at 10..11, ret 0x1010 at 12..13, arg 0x7F40 at 14..15, little endian
function frame() { return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x20, 0x7f, 0x10, 0x10, 0x40, 0x7f]; }
function greet(src) { const m = frame(); for (let i = 0; i < src.length && i < 16; i++) m[i] = src[i]; return m; }
const A = 0x41;
const inputs = {
  name: [...Buffer.from('ALICE')],
  long: Array(14).fill(A),
  reuse: [A, A, A, A, A, A, A, A, 0, 0, A, A, 0x80, 0x10],
  inject: SEC.machine.input('inject') ? [...SEC.machine.input('inject')] : [] };
function outcome(m) { const r = m[12] | (m[13] << 8); return r === 0x1010 ? 'normal' : r === 0x1080 ? 'hijack' : (r >= 0x7f00 && r < 0x7f10) ? 'stack' : 'crash'; }
eq('distance buf[0] -> ret', 12 - 0, 12);
eq('min bytes to replace ret', 12 + 2, 14);
eq('ret stored as bytes', [0x1010 & 255, 0x1010 >> 8].map(b => b.toString(16)).join(' '), '10 10');
const expRows = { name: [5, '0x1010', 'normal'], long: [14, '0x4141', 'crash'], reuse: [14, '0x1080', 'hijack'], inject: [14, '0x7F00', 'stack'] };
for (const k in expRows) {
  const m = greet(inputs[k]); eq(k + ' bytes', inputs[k].length, expRows[k][0]); eq(k + ' ret', hx(m[12] | (m[13] << 8)), expRows[k][1]); eq(k + ' outcome', outcome(m), expRows[k][2]);
  // cross-check the shared toy
  const o = SEC.machine.run(SEC.machine.input(k), {}, 1); eq(k + ' sec_lab ret agrees', hx(o.ret), expRows[k][1]);
}
eq('reuse layout: 8 filler, 2 zero, 2 filler -> offset', 8 + 2 + 2, 12);
eq('default frame', greet(inputs.reuse).map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' '), '41 41 41 41 41 41 41 41 00 00 41 41 80 10 40 7F');
eq('reuse rejected by n<=8', inputs.reuse.length <= 8, false);
// echo
const HB = 'HIkey=TOY-SECRET';
eq('echo region bytes', HB.length, 16); eq('private bytes', 'key=TOY-SECRET'.length, 14);
eq('claim 2 reply', HB.slice(0, 2), 'HI'); eq('claim 16 reply', HB.slice(0, 16), 'HIkey=TOY-SECRET'); eq('leaked', 16 - 2, 14);
// heap: 4 slots, LIFO, my own model
{ const free = [3, 2, 1, 0], slots = [0, 1, 2, 3].map(() => Array(8).fill(0));
  const s = free.pop(); slots[s][0] = 7; slots[s][1] = 0; const ptr = s; free.push(s);
  const msg = free.pop(); [7, 1, A, A, A, A, A, A].forEach((b, i) => slots[msg][i] = b);
  eq('session slot', s, 0); eq('msg slot = old slot', msg, ptr); eq('role via stale ptr', slots[ptr][1], 1);
  const H = SEC.heap.scenario({}); eq('sec_lab heap role', H.role, 1); }
// scale
eq('Chromium UAF share', Math.round(70 * 0.5) + '%', '35%');
// widget
const pg = loadPage(PAGE);
eq('default scenario outcome', pg.text('w13-out'), 'hijack: grant_admin()');
eq('default ret', pg.text('w13-ctl'), 'return 0x1080 (toy)');
eq('default moved', pg.text('w13-moved'), '14 written');
const W = { name: ['returns to main', 'return 0x1010 (toy)', '5 written'], long: ['crash', 'return 0x4141 (toy)', '14 written'], reuse: ['hijack: grant_admin()', 'return 0x1080 (toy)', '14 written'], inject: ["runs the input's bytes", 'return 0x7F00 (toy)', '14 written'] };
pg.set('w13-step', 16);
for (const k in W) { pg.set('w13-sc', k); eq('w ' + k + ' out', pg.text('w13-out'), W[k][0]); eq('w ' + k + ' ret', pg.text('w13-ctl'), W[k][1]); eq('w ' + k + ' moved', pg.text('w13-moved'), W[k][2]); }
pg.set('w13-sc', 'reuse'); pg.check('w13-fix', true); eq('reuse + check', pg.text('w13-out'), 'rejected'); eq('reuse + check ret untouched', pg.text('w13-ctl'), 'return 0x1010 (toy)');
pg.set('w13-sc', 'name'); eq('name + check still fine', pg.text('w13-out'), 'returns to main'); pg.check('w13-fix', false);
pg.set('w13-sc', 'hb-honest'); eq('echo honest', pg.text('w13-out'), 'echo "HI"');
pg.set('w13-sc', 'hb-inflated'); eq('echo inflated', pg.text('w13-out'), 'leaked 14 bytes');
pg.check('w13-fix', true); eq('echo inflated + check', pg.text('w13-out'), 'discarded'); pg.check('w13-fix', false);
pg.set('w13-sc', 'uaf'); eq('uaf role', pg.text('w13-ctl'), 'role = 1'); eq('uaf out', pg.text('w13-out'), 'role read as admin');
pg.check('w13-fix', true); eq('uaf + safe', pg.text('w13-out'), 'error caught'); pg.check('w13-fix', false);
pg.set('w13-sc', 'reuse'); pg.set('w13-step', 5); eq('step 5 mid-copy', pg.text('w13-out'), 'copying…');
const t0 = process.hrtime.bigint(); for (let s = 0; s <= 16; s++) pg.set('w13-step', s); console.log('17 interactions ms', Number(process.hrtime.bigint() - t0) / 1e6);
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'ALL AGREE');
