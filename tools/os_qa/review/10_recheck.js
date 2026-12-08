// Independent recheck of lesson 10 (reviewer). Run from repo root: node tools/os_qa/review/10_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const ITEMS = 12, MAXT = 5000;
// programs copied from the widget's inline script
const lock = (a, tag) => [tag + ': li r0, 1', 'xchg r0, [' + a + ']', 'jz r0, ' + tag + 'ok', 'li r1, 1', 'li r2, ' + a, 'sys 6', 'jmp ' + tag, tag + 'ok: nop'];
const unlock = a => ['li r0, 0', 'st r0, [' + a + ']', 'li r2, ' + a, 'sys 7'];
function consumer(w, n) {
  const wt = w === 'spin' ? unlock(1).concat(['jmp top']) : unlock(1).concat(['li r1, 0', 'li r2, 4', 'sys 6'], lock(1, 'l2'), [w === 'while' ? 'jmp chk' : 'nop', 'jmp take']);
  return ['li r3, ' + n, 'top: nop'].concat(lock(1, 'l1'), ['chk: ld r0, [4]', 'jnz r0, take', 'empty: nop'], wt,
    ['take: ld r0, [4]', 'addi r0, -1', 'st r0, [4]', 'ld r0, [6]', 'ld r1, [5]', 'add r1, r0', 'st r1, [5]'], unlock(1), ['li r2, 4', 'sys 7', 'addi r3, -1', 'jnz r3, top', 'sys 1']).join('\n');
}
function producer(w, n) {
  const wt = w === 'spin' ? unlock(1).concat(['jmp top']) : unlock(1).concat(['li r1, 1', 'li r2, 4', 'sys 6', 'jmp top']);
  return ['li r3, ' + n, 'top: nop'].concat(lock(1, 'p1'), ['ld r0, [4]', 'jz r0, put', 'full: nop'], wt,
    ['put: st r3, [6]', 'li r0, 1', 'st r0, [4]'], unlock(1), ['li r2, 4', 'sys 7', 'addi r3, -1', 'jnz r3, top', 'sys 1']).join('\n');
}
const worker = (x, y, n) => ['li r3, ' + n, 'top: nop'].concat(lock(x, 'la'), lock(y, 'lb'), ['ld r0, [0]', 'addi r0, 1', 'st r0, [0]'], unlock(y), unlock(x), ['addi r3, -1', 'jnz r3, top', 'sys 1']).join('\n');
const medianOf = rs => rs.slice().sort((a, b) => (a.unf ? Infinity : a.ticks) - (b.unf ? Infinity : b.ticks) || a.s - b.s)[24]; // lower median of 50
function buf(w, m) {
  const P = OSL.asm(producer(w, ITEMS)), C = OSL.asm(consumer(w, ITEMS / 2)), rs = [];
  for (let s = 1; s <= 50; s++) {
    const R = OSL.run({ procs: [{ name: 'p', code: P.code }, { name: 'c1', code: C.code }, { name: 'c2', code: C.code }], mode: 'protected', preempt: { seed: s, maxRun: m }, maxTicks: MAXT });
    // replay the count word and the checks independently from the exec trace
    let count = 0, low = 0, puts = 0, takes = 0, fails = 0;
    R.trace.forEach(e => {
      if (e.kind !== 'exec') return;
      if (e.pid === 0 && e.pc === P.labels.full) fails++;
      if (e.pid > 0 && e.pc === C.labels.empty) fails++;
      if (e.pid === 0 && e.pc === P.labels.put) puts++;
      if (e.pid > 0 && e.pc === C.labels.take) takes++;
    });
    R.stats.writes.filter(x => x.pa === 4).forEach(x => { count = x.v; low = Math.min(low, count); });
    rs.push({ s, ticks: R.ticks, low, puts, takes, fails, sum: R.mem[5], final: R.mem[4], unf: !R.procs.every(p => p.state === 'done'), dead: R.stats.deadlock });
  }
  return { rs, med: medianOf(rs), neg: rs.filter(r => r.low < 0).length, allTwelve: rs.every(r => r.puts === 12 && r.takes === 12 && !r.unf), maxTicksFinished: Math.max(...rs.filter(r => !r.unf).map(r => r.ticks), 0) };
}
function locks(order, m) {
  const rs = [];
  for (let s = 1; s <= 50; s++) {
    const R = OSL.run({ procs: [{ name: 't1', src: worker(1, 2, 3) }, { name: 't2', src: order === 'same' ? worker(1, 2, 3) : worker(2, 1, 3) }], mode: 'protected', preempt: { seed: s, maxRun: m }, maxTicks: MAXT });
    rs.push({ s, ticks: R.ticks, dead: R.stats.deadlock, unf: R.stats.deadlock, state: R.mem[1] + ',' + R.mem[2] + ' t1@' + R.procs[0].regs[2] + ' t2@' + R.procs[1].regs[2] + ' ' + R.procs.map(p => p.state).join('/') });
  }
  const states = {}; rs.filter(r => r.dead).forEach(r => { states[r.state] = (states[r.state] || 0) + 1; });
  return { dead: rs.filter(r => r.dead).length, states, med: medianOf(rs) };
}
for (const [w, m] of [['spin', 30], ['while', 30], ['if', 30], ['if', 6], ['if', 2], ['while', 6], ['spin', 6]]) {
  const B = buf(w, m), r = B.med;
  console.log('buffer', w.padEnd(5), 'maxRun', String(m).padEnd(2), 'neg', B.neg + '/50', '| median seed', r.s, 'ticks', r.ticks, 'unfinished', r.unf, 'puts', r.puts, 'takes', r.takes, 'low', r.low, 'sum', r.sum, 'fails', r.fails);
}
let negWhile = 0, notAll = 0, maxFin = 0, ifNeg = [];
for (let m = 2; m <= 30; m++) { const W = buf('while', m), S = buf('spin', m); negWhile += W.neg; if (!W.allTwelve || !S.allTwelve) notAll++; maxFin = Math.max(maxFin, W.maxTicksFinished, S.maxTicksFinished); ifNeg.push(buf('if', m).neg); }
console.log('while: runs with count<0 over maxRun 2..30:', negWhile, '; settings where a correct variant missed 12/12:', notAll, '; longest correct run', maxFin, 'ticks; if-neg per setting', ifNeg.join(','));
for (const m of [2, 6, 15, 30]) { const O = locks('opposite', m), S = locks('same', m); console.log('two locks maxRun', m, 'opposite deadlocked', O.dead + '/50', JSON.stringify(O.states), '| same', S.dead + '/50'); }
let sameDead = 0, oppMin = 99, oppStates = new Set(); for (let m = 2; m <= 30; m++) { sameDead += locks('same', m).dead; const O = locks('opposite', m); oppMin = Math.min(oppMin, O.dead); Object.keys(O.states).forEach(k => oppStates.add(k)); }
console.log('same order deadlocks over maxRun 2..30:', sameDead, '; opposite min rate', oppMin, '; deadlock end states', [...oppStates]);
console.log('Lu et al.: 31/105 =', (100 * 31 / 105).toFixed(1) + '%', '; 97% of 74 =', (0.97 * 74).toFixed(1));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/10_waiting_and_deadlock.html'));
const show = l => console.log('page', l, ['w10-items', 'w10-min', 'w10-neg', 'w10-dead', 'w10-ticks'].map(id => page.text(id)).join(' | '));
show('default (if, m6)');
page.set('w10-w', 'while'); page.set('w10-m', 30); show('while m30');
page.set('w10-w', 'spin'); show('spin m30');
page.set('w10-s', 'locks'); page.set('w10-m', 6); show('locks opposite m6');
page.set('w10-o', 'same'); show('locks same m6');
