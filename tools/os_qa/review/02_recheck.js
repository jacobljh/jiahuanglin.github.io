// Independent recheck of lesson 02 (reviewer). Run from repo root: node tools/os_qa/review/02_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// programs copied from the widget's inline script
const A_BARE = ['li r1, 10', 'li r0, 0', 'st r0, [64]', 'loop: ld r0, [64]', 'add r0, r1', 'st r0, [64]', 'addi r1, -1', 'sys 0', 'jnz r1, loop', 'ld r0, [64]', 'out r0', 'halt'].join('\n');
const A_PROT = ['li r1, 10', 'li r0, 0', 'st r0, [0]', 'loop: ld r0, [0]', 'add r0, r1', 'st r0, [0]', 'addi r1, -1', 'jnz r1, loop', 'ld r0, [0]', 'sys 4', 'sys 1'].join('\n');
function progB(kind) {
  const L = kind === 'stray' ? 20 : 16;
  const tail = kind === 'greedy' ? ['spin: jmp spin'] : kind === 'device' ? ['out r0', 'sys 0'] : ['sys 0'];
  return ['li r3, 10', 'round: li r0, 9', 'li r2, 48', 'li r1, ' + L, 'fill: st r0, [r2]', 'addi r2, 1', 'addi r1, -1', 'jnz r1, fill'].concat(tail, ['addi r3, -1', 'jnz r3, round', 'halt']).join('\n');
}
function run(mode, kind, q) {
  return OSL.run({ procs: [{ name: 'A', src: mode === 'bare' ? A_BARE : A_PROT, base: 64, bound: 64 }, { name: 'B', src: progB(kind), base: 0, bound: 64 }], mode, quantum: q, maxTicks: 2000, owners: true });
}
function summary(R) {
  const aOut = R.out.filter(o => o.pid === 0).map(o => o.v);
  let aLast = -1, kill = null, firstStore64 = null, nStoresB = 0;
  R.trace.forEach(e => {
    if (e.pid === 0 && e.kind === 'exec') aLast = e.t;
    if (e.kind === 'kill') kill = e;
  });
  const hit = new Set(R.stats.writes.filter(w => w.pid === 1 && w.own === 0).map(w => w.pa));
  return { aOut, dev: R.out.map(o => o.v), aDone: R.procs[0].state === 'done' ? aLast + 1 : null, kill: kill && { t: kill.t, why: kill.why },
    hitCells: [...hit].sort((a, b) => a - b), ticks: R.ticks, kernel: R.stats.kernel, sw: R.stats.switches, bState: R.procs[1].state, bWhy: R.procs[1].why,
    bExecBeforeEnd: R.trace.filter(e => e.pid === 1 && e.kind === 'exec').length };
}
for (const mode of ['bare', 'protected']) for (const kind of ['stray', 'greedy', 'device']) {
  console.log(mode, kind, 'q8', JSON.stringify(summary(run(mode, kind, 8))));
}
// bare greedy: how many ticks after B takes over? A's last exec
{
  const R = run('bare', 'greedy', 8);
  const aEx = R.trace.filter(e => e.pid === 0 && e.kind === 'exec').length;
  console.log('bare greedy: A executed', aEx, 'ticks; remaining after A', R.ticks - aEx);
}
// protected stray: which store number names address 64?
{
  const R = run('protected', 'stray', 8);
  const bStores = R.trace.filter(e => e.pid === 1 && e.kind === 'exec' && e.op === 'st');
  console.log('protected stray: B stores executed before kill', bStores.length, '(the last is the refused one) -> refused store is #', bStores.length);
}
// kernel share vs quantum, B greedy
for (const q of [2, 4, 8, 16, 32]) {
  const R = run('protected', 'greedy', q);
  console.log('greedy q', q, 'kernel', R.stats.kernel, 'of', R.ticks, (100 * R.stats.kernel / R.ticks).toFixed(1) + '%', 'steady 1/(q+1)=', (100 / (q + 1)).toFixed(1) + '%', 'A share', (100 * R.trace.filter(e => e.pid === 0 && e.kind === 'exec').length / R.ticks).toFixed(1) + '%');
}
// analytic
for (const hz of [100, 250, 300, 1000]) console.log('HZ', hz, 'tick ms', (1000 / hz).toFixed(2), '6us:', (hz * 6e-6 * 100).toFixed(3) + '%', '1us:', (hz * 1e-6 * 100).toFixed(3) + '%');
{
  const R = run('protected', 'greedy', 4);
  const share = 100 * R.stats.kernel / R.ticks;
  console.log('ratio toy q4 share / 0.15% =', (share / 0.15).toFixed(1), '(using 20.0 ->', (20.0 / 0.15).toFixed(1), ')');
}
console.log('4 us x 200 MHz =', 4e-6 * 200e6, 'cycles');

// DOM probe: confirm widget readouts at quoted settings
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/02_privilege_and_the_trap.html'));
page.set('w02-mode', 'protected'); page.set('w02-b', 'greedy'); page.set('w02-q', 4);
console.log('DOM q4 greedy kernel:', page.text('w02-kern'), '| A prints', page.text('w02-ans'), '| done', page.text('w02-done'));
page.set('w02-q', 16);
console.log('DOM q16 greedy kernel:', page.text('w02-kern'));
page.set('w02-q', 8); page.set('w02-b', 'stray');
console.log('DOM q8 stray fate:', page.text('w02-fate'), '| A prints', page.text('w02-ans'), '| done', page.text('w02-done'));
page.set('w02-b', 'device');
console.log('DOM q8 device fate:', page.text('w02-fate'), '| device', page.text('w02-dev'));
page.set('w02-mode', 'bare');
console.log('DOM bare device: device', page.text('w02-dev'), '| A prints', page.text('w02-ans'));
page.set('w02-b', 'stray');
console.log('DOM bare stray: A prints', page.text('w02-ans'));
page.set('w02-b', 'greedy');
console.log('DOM bare greedy: A prints', page.text('w02-ans'), '| fate', page.text('w02-fate'));
