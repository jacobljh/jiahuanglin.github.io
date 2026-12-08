// checks/13.js — every number lesson 13 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/13.js
// Seeds: SEC.machine.run(input, opt, 1) (the layout is fixed without ASLR, so the seed does not matter here).
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const M = SEC.machine;
const hex4 = n => '0x' + n.toString(16).toUpperCase().padStart(4, '0');
const spaced = b => Array.from(b, x => x.toString(16).toUpperCase().padStart(2, '0')).join(' ');
console.log('§2 layout: buf at', M.BUF - 8, 'canary at', M.CANARY, 'saved FP at', M.SAVED_FP, 'return at', M.RET, 'arg at', M.ARG);
console.log('§2 bytes from buf[0] to the return address:', M.RET, '; input length that replaces the whole return address:', M.RET + 2);
const before = M.run(M.input('name'), {}, 1).before;
console.log('§2 frame before:', spaced(before), '; return', hex4(before[12] | before[13] << 8), '; saved FP', hex4(before[10] | before[11] << 8));
const runs = {};
['name', 'long', 'reuse', 'inject'].forEach(k => {
  const inp = M.input(k), o = M.run(inp, {}, 1), f = M.run(inp, { boundsCheck: true }, 1);
  runs[k] = o;
  console.log(`§3 ${k.padEnd(6)} ${inp.length} bytes -> ${o.outcome}; return ${hex4(o.ret)}; frame after ${spaced(o.after)}; with the length check: ${f.outcome}`);
});
console.log('§3 0x41 = "A":', String.fromCharCode(0x41), '; reuse input bytes 12..13:', spaced(M.input('reuse').slice(12, 14)), '-> little-endian', hex4(0x1080));
// §4 the toy echo
const HB = SEC.bytes('HIkey=TOY-SECRET');
[2, 16].forEach(c => console.log(`§4 echo claims ${c}: reply "${SEC.str(HB.slice(0, c))}" (${c - 2} bytes beyond the 2-byte payload); with the check: ${c > 2 ? 'discarded' : 'echoed'}`));
console.log('§4 memory region length', HB.length, 'bytes; private part', HB.length - 2, 'bytes');
// §5 the toy heap
const H = SEC.heap.scenario({}), Hs = SEC.heap.scenario({ safe: true });
console.log('§5 heap:', JSON.stringify(H));
console.log('§5 heap with the check:', JSON.stringify(Hs));
console.log('§5 chat message bytes: 07 01 41 41 41 41 41 41 (as written by sec_lab), role read =', H.role);
// §6 analytic
console.log('§6 Chromium: 70% memory safety x half use-after-free =', (0.70 * 0.5 * 100).toFixed(0) + '%');
// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/13_memory_unsafe_code.html'));
if (page.problems.length) { console.log('page problems:', page.problems); process.exit(1); }
const W = () => ({ moved: page.text('w13-moved'), ctl: page.text('w13-ctl'), reach: page.text('w13-reach'), out: page.text('w13-out') });
const res = {};
res.reuse = W();
page.check('w13-fix', true); res.reuseFix = W(); page.check('w13-fix', false);
['name', 'long', 'inject'].forEach(k => { page.set('w13-sc', k); res[k] = W(); });
page.set('w13-sc', 'hb-inflated'); res.hb = W();
page.check('w13-fix', true); res.hbFix = W(); page.check('w13-fix', false);
page.set('w13-sc', 'hb-honest'); res.hbh = W();
page.set('w13-sc', 'uaf'); res.uaf = W();
page.check('w13-fix', true); res.uafFix = W(); page.check('w13-fix', false);
page.set('w13-sc', 'reuse'); page.set('w13-step', 12); res.step12 = W();
Object.keys(res).forEach(k => console.log('widget', k.padEnd(9), JSON.stringify(res[k])));
const ok = res.reuse.out === 'hijack: grant_admin()' && res.reuse.ctl === 'return ' + hex4(runs.reuse.ret) + ' (toy)' && res.reuse.moved === '14 written'
  && res.reuseFix.out === 'rejected' && res.name.out === 'returns to main' && res.name.moved === '5 written' && res.name.ctl.includes(hex4(runs.name.ret))
  && res.long.out === 'crash' && res.long.ctl.includes(hex4(runs.long.ret)) && res.inject.out === "runs the input's bytes" && res.inject.ctl.includes(hex4(runs.inject.ret))
  && res.hb.out === 'leaked 14 bytes' && res.hbFix.out === 'discarded' && res.hbh.out === 'echo "HI"'
  && res.uaf.ctl === 'role = ' + H.role && res.uaf.out === 'role read as admin' && H.outcome === 'privilege-confused' && res.uafFix.out === 'error caught' && Hs.outcome === 'error-caught'
  && res.step12.moved === '12 written' && res.step12.out === 'copying…';
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
