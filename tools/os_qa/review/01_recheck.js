// Exemplar review, lesson 01: recompute every number the page quotes, independently of checks/01.js.
// Run from the repo root: node tools/os_qa/review/01_recheck.js
// Part 1: my own bare-machine interpreter for the instructions lesson 01 uses (no os_lab).
// Part 2: the same runs through os_lab with the widget's exact settings; both must agree with each other and the page.
'use strict';
var OSL = require('../../../all_lessons/operating_systems/os_lab.js');

function parse(src) {
  var lines = src.split('\n'), code = [], labels = {};
  lines.forEach(function (l) {
    l = l.replace(/;.*/, '').trim(); if (!l) return;
    var m = l.match(/^(\w+):\s*(.*)$/); if (m) { labels[m[1]] = code.length; l = m[2]; }
    var sp = l.indexOf(' '), op = sp < 0 ? l : l.slice(0, sp), args = sp < 0 ? [] : l.slice(sp + 1).split(',').map(function (s) { return s.trim(); });
    code.push({ op: op, args: args });
  });
  code.forEach(function (c) { c.args = c.args.map(function (a) { return labels[a] !== undefined ? { lab: labels[a] } : a; }); });
  return code;
}
function reg(a) { return +a.slice(1); }
function memAddr(a, regs) { var m = a.match(/^\[(r\d)?\+?(-?\d+)?\]$/); return (m[1] ? regs[reg(m[1])] : 0) + (m[2] ? +m[2] : 0); }

// Bare machine: one instruction per tick; sys 0 hands the processor to the other program; halt ends a program.
function bare(progs, maxTicks) {
  var mem = new Array(128).fill(0), P = progs.map(function (p) { return { code: parse(p.src), pc: 0, r: [0, 0, 0, 0], done: false, ex: 0, base: p.base, bound: p.bound }; });
  var t = 0, cur = 0, out = [], writes = [], who = [];
  while (t < maxTicks && P.some(function (p) { return !p.done; })) {
    var p = P[cur];
    if (p.done) { cur = 1 - cur; continue; }
    var c = p.code[p.pc], a = c.args, next = p.pc + 1, yieldNow = false;
    switch (c.op) {
      case 'li': p.r[reg(a[0])] = +a[1]; break;
      case 'ld': p.r[reg(a[0])] = mem[memAddr(a[1], p.r)]; break;
      case 'st': var ad = memAddr(a[1], p.r); mem[ad] = p.r[reg(a[0])]; writes.push({ t: t, pid: cur, pa: ad }); break;
      case 'add': p.r[reg(a[0])] += p.r[reg(a[1])]; break;
      case 'addi': p.r[reg(a[0])] += +a[1]; break;
      case 'jnz': if (p.r[reg(a[0])] !== 0) next = a[1].lab; break;
      case 'jmp': next = a[0].lab; break;
      case 'out': out.push({ t: t, pid: cur, v: p.r[reg(a[0])] }); break;
      case 'sys': yieldNow = true; break;
      case 'halt': p.done = true; break;
      default: throw new Error(c.op);
    }
    p.pc = next; p.ex++; who.push(cur); t++;
    if (p.done || yieldNow) { var o = 1 - cur; if (!P[o].done) cur = o; }
  }
  return { ticks: t, mem: mem, out: out, writes: writes, who: who, P: P };
}

var A = ['li r1, 10', 'li r0, 0', 'st r0, [64]', 'loop: ld r0, [64]', 'add r0, r1', 'st r0, [64]', 'addi r1, -1', 'sys 0', 'jnz r1, loop', 'ld r0, [64]', 'out r0', 'halt'].join('\n');
var Aalone = ['li r1, 10', 'li r0, 0', 'st r0, [64]', 'loop: ld r0, [64]', 'add r0, r1', 'st r0, [64]', 'addi r1, -1', 'jnz r1, loop', 'ld r0, [64]', 'out r0', 'halt'].join('\n');
function progB(L, greedy) {
  return ['li r3, 10', 'round: li r0, 9', 'li r2, 48', 'li r1, ' + L, 'fill: st r0, [r2]', 'addi r2, 1', 'addi r1, -1', 'jnz r1, fill', greedy ? 'spin: jmp spin' : 'sys 0', 'addi r3, -1', 'jnz r3, round', 'halt'].join('\n');
}
function mine(L, greedy) {
  var R = bare([{ src: A, base: 64, bound: 64 }, { src: progB(L, greedy), base: 0, bound: 64 }], 2000);
  var hit = {}; R.writes.forEach(function (w) { if (w.pid === 1 && w.pa >= 64) hit[w.pa] = 1; });
  var aTicks = R.who.filter(function (x) { return x === 0; }).length;
  var firstB = R.who.indexOf(1);
  return { ans: R.out.length ? R.out[0].v : null, hit: Object.keys(hit).map(Number).sort(function (x, y) { return x - y; }), aEx: R.P[0].ex, bEx: R.P[1].ex, ticks: R.ticks, share: aTicks / R.ticks, aBeforeB: firstB, aAfter: R.who.slice(firstB).filter(function (x) { return x === 0; }).length };
}
function lab(L, greedy) {
  var R = OSL.run({ procs: [{ name: 'A', src: A, base: 64, bound: 64 }, { name: 'B', src: progB(L, greedy), base: 0, bound: 64 }], mode: 'bare', owners: true, maxTicks: 2000 });
  var hit = {}; R.stats.writes.forEach(function (w) { if (w.pid === 1 && w.own === 0) hit[w.pa] = 1; });
  var aTicks = R.trace.filter(function (e) { return e.pid === 0; }).length;
  return { ans: R.out.length ? R.out[0].v : null, hit: Object.keys(hit).map(Number).sort(function (x, y) { return x - y; }), aEx: R.procs[0].executed, bEx: R.procs[1].executed, ticks: R.ticks, share: aTicks / R.ticks };
}

var bad = 0;
function row(name, page, me, labv) {
  var ok = String(page) === String(me) && (labv === undefined || String(me) === String(labv));
  if (!ok) bad++;
  console.log((ok ? 'ok  ' : 'BAD ') + name + ': page ' + page + ' | mine ' + me + (labv === undefined ? '' : ' | os_lab ' + labv));
}

// Section 1: instruction counts. os_lab's opcode table: ordinary + privileged + atomic.
var ISA = ['li', 'mov', 'ld', 'st', 'add', 'addi', 'sub', 'jz', 'jnz', 'jmp', 'sys', 'halt', 'nop', 'out', 'cli', 'sti', 'xchg', 'faa'];
OSL.asm(ISA.map(function (o) { return o === 'halt' || o === 'nop' || o === 'cli' || o === 'sti' ? o : o === 'sys' ? 'sys 0' : o === 'jmp' ? 'x: jmp x' : o === 'jz' || o === 'jnz' ? o + ' r0, x' : o === 'li' || o === 'addi' ? o + ' r0, 1' : o === 'out' ? 'out r0' : o === 'ld' || o === 'st' || o === 'xchg' || o === 'faa' ? o + ' r0, [1]' : o + ' r0, r1'; }).join('\n'));
row('instructions in the menu', 18, ISA.length);
var used = {}; (A + '\n' + progB(16, false) + '\n' + progB(16, true)).split('\n').forEach(function (l) { var m = l.replace(/^\w+:\s*/, '').trim().split(' ')[0]; used[m] = 1; });
row('instructions this lesson uses', 10, Object.keys(used).length);
console.log('     used: ' + Object.keys(used).sort().join(' '));

// Section 2: A alone prints 55
var alone = bare([{ src: Aalone, base: 64, bound: 64 }, { src: 'halt', base: 0, bound: 64 }], 2000);
row('A alone prints', 55, alone.out[0].v);
row('1 + ... + 10', 55, (10 * 11) / 2);

// Section 3: polite, L = 16
var m16 = mine(16, false), l16 = lab(16, false);
row('L16 A prints', 55, m16.ans, l16.ans);
row('L16 A instructions', 66, m16.aEx, l16.aEx);
row('L16 B instructions', 702, m16.bEx, l16.bEx);
row('L16 ticks', 768, m16.ticks, l16.ticks);
row('L16 A share', '8.6%', (100 * m16.share).toFixed(1) + '%', (100 * l16.share).toFixed(1) + '%');
row('L16 B share over 90%', true, 1 - m16.share > 0.9);
row('L16 cells of A hit', 0, m16.hit.length, l16.hit.length);
// derivations: A = 3 + 10*6 + 3; B = 1 + 10*(3 + 16*4 + 3) + 1
row('A count by formula', 66, 3 + 10 * 6 + 3);
row('B count by formula', 702, 1 + 10 * (3 + 16 * 4 + 3) + 1);

// Section 4: stray store
var m17 = mine(17, false), l17 = lab(17, false), m20 = mine(20, false), l20 = lab(20, false);
row('L17 A prints', 9, m17.ans, l17.ans);
row('L17 cells hit', '64', m17.hit.join(','), l17.hit.join(','));
row('L20 A prints', 9, m20.ans, l20.ans);
row('L20 cells hit', '64,65,66,67', m20.hit.join(','), l20.hit.join(','));
var all9 = true, allLab9 = true, below = true;
for (var L = 4; L <= 32; L++) {
  var mm = mine(L, false), ll = lab(L, false);
  if (L > 16) { if (mm.ans !== 9) all9 = false; if (ll.ans !== 9) allLab9 = false; }
  else if (mm.ans !== 55 || ll.ans !== 55) below = false;
}
row('A prints 9 for every L in 17..32', true, all9, allLab9);
row('A prints 55 for every L in 4..16', true, below);

// Failure two: never yields
var mg = mine(16, true), lg = lab(16, true);
row('greedy: A instructions before B first runs', 8, mg.aBeforeB);
row('greedy: A ticks after B starts', 0, mg.aAfter);
row('greedy: remaining ticks', '1,992', (2000 - mg.aBeforeB).toLocaleString('en-US'));
row('greedy: A prints', 'nothing', mg.ans === null ? 'nothing' : mg.ans, lg.ans === null ? 'nothing' : lg.ans);
row('greedy: ticks run', 2000, mg.ticks, lg.ticks);
for (var L2 = 4; L2 <= 32; L2 += 14) { var g2 = mine(L2, true); row('greedy L' + L2 + ': A gets 8 ticks then none', '8/0', g2.aBeforeB + '/' + g2.aAfter); }

console.log(bad ? bad + ' MISMATCH(ES)' : 'all rechecked numbers agree');

// ---- Part 3: the widget, driven headless at every setting the prose names ----
var path = require('path');
var loadPage = require(path.resolve(__dirname, '../../chain/dom_probe.js')).loadPage;
var page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/01_one_machine_two_programs.html'));
function rd() { return ['w01-ans', 'w01-hit', 'w01-share', 'w01-ticks', 'w01-now'].map(function (id) { return page.text(id); }).join(' | '); }
page.set('w01-b', 'polite'); page.set('w01-t', 100);
page.set('w01-len', 16); row('widget L16 polite', '55 | 0 | 8.6% | 768 | A finished', rd());
page.set('w01-len', 17); row('widget L17 polite', '9 | 1 | 8.2% | 808 | A finished', rd());
page.set('w01-len', 20); row('widget L20 polite', '9 | 4 | 7.1% | 928 | A finished', rd());
page.set('w01-len', 16); page.set('w01-b', 'greedy'); row('widget greedy', 'nothing | 0 | 0.4% | 2,000 | A never finished', rd());
page.set('w01-len', 4); page.set('w01-b', 'polite'); var lo = page.text('w01-share'); page.set('w01-len', 32); var hi = page.text('w01-share');
row('first slider changes a readout (share at L4 vs L32)', true, lo !== hi);
console.log(bad ? bad + ' MISMATCH(ES) incl. widget' : 'widget readouts agree too');
