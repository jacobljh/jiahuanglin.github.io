// Independent recheck of lesson 07 (reviewer). Run from repo root: node tools/os_qa/review/07_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// workloads copied from the widget's inline script
const inter = []; for (let i = 0; i < 20; i++) { inter.push(1); if (i < 19) inter.push(9); }
const WL = {
  mix: [{ id: 'batch', arrive: 0, bursts: [200] }, { id: 'inter', arrive: 0, bursts: inter }],
  convoy: [{ id: 'A', arrive: 0, bursts: [100] }, { id: 'B', arrive: 0, bursts: [10] }, { id: 'C', arrive: 0, bursts: [10] }],
  late: [{ id: 'A', arrive: 0, bursts: [100] }, { id: 'B', arrive: 10, bursts: [10] }, { id: 'C', arrive: 10, bursts: [10] }],
  equal: [{ id: 'A', arrive: 0, bursts: [5] }, { id: 'B', arrive: 0, bursts: [5] }, { id: 'C', arrive: 0, bursts: [5] }],
  tickets: [{ id: 'A', arrive: 0, bursts: [1000], tickets: 100 }, { id: 'B', arrive: 0, bursts: [1000], tickets: 50 }, { id: 'C', arrive: 0, bursts: [1000], tickets: 250 }]
};
const one = (w, p, q, s, extra) => OSL.schedule(WL[w] || w, Object.assign({ policy: p, quantum: q, levels: 3, boost: 100, seed: s || 1 }, w === 'tickets' ? { horizon: 400 } : {}, extra || {}));
const f = x => +x.toFixed(2);

// analytic, from first principles
console.log('analytic FIFO convoy', (100 + 110 + 120) / 3, 'SJF', (10 + 20 + 120) / 3, 'SJF late', f((100 + 100 + 110) / 3), 'STCF late', (120 + 10 + 20) / 3);
console.log('analytic FIFO convoy response', (0 + 100 + 110) / 3, ' RR q10 convoy resp', (0 + 10 + 20) / 3, 'tat', f((120 + 20 + 30) / 3));
console.log('interactive alone finishes at', 20 * 1 + 19 * 8, '(20 one-tick bursts, 19 waits of 8 ticks)');
console.log('binomial sd 400 draws p=1/8', f(Math.sqrt(400 / 8 * 7 / 8)), 'strides', [100, 50, 250].map(t => 10000 / t));

// toy
for (const [w, p, q] of [['convoy', 'fifo', 2], ['convoy', 'sjf', 2], ['late', 'sjf', 2], ['late', 'stcf', 2], ['convoy', 'rr', 10], ['equal', 'rr', 1], ['equal', 'rr', 5], ['equal', 'sjf', 5], ['equal', 'fifo', 5]]) {
  const R = one(w, p, q); console.log(w, p, 'q' + q, 'tat', f(R.avgTurnaround), 'resp', f(R.avgResponse), 'sw', R.switches, 'makespan', R.makespan);
}
for (const q of [1, 5]) { const R = one('equal', 'rr', q, 1, { switchCost: 1 }); console.log('equal rr switchCost1 q' + q, 'makespan', R.makespan, 'switches', R.switches); }
for (const [p, q] of [['fifo', 2], ['rr', 10], ['stcf', 2], ['mlfq', 2], ['mlfq', 8], ['mlfq', 20]]) {
  const R = one('mix', p, q); console.log('mix', p, 'q' + q, R.jobs.map(j => j.id + ' T' + j.turnaround + ' R' + j.response + ' lvl' + j.level).join(' | '));
}
// when does batch reach the bottom level at q2? (2 + 4 = 6 ticks of CPU)
// gaming: gamer runs 3 ticks then an I/O burst of 2 (keeps it away 1 tick, os_lab quirk), 30 times = 90 CPU ticks; MLFQ q4
const gam = []; for (let i = 0; i < 30; i++) { gam.push(3); if (i < 29) gam.push(2); }
for (const boost of [100, 0]) for (const order of ['bg', 'gb']) {
  const J = order === 'bg' ? [{ id: 'batch', arrive: 0, bursts: [200] }, { id: 'gamer', arrive: 0, bursts: gam }] : [{ id: 'gamer', arrive: 0, bursts: gam }, { id: 'batch', arrive: 0, bursts: [200] }];
  const R = OSL.schedule(J, { policy: 'mlfq', quantum: 4, levels: 3, boost });
  let b120 = 0; R.segs.forEach(s => { if (s.id === 'batch') b120 += Math.max(0, Math.min(s.t1, 120) - Math.min(s.t0, 120)); });
  console.log('gaming boost', boost, order, R.jobs.map(j => j.id + ' fin ' + j.finish + ' cpu ' + j.cpuTime).join(' | '), 'batch share first 120:', f(100 * b120 / 120) + '%');
}
// stride and lottery at q1, 400 ticks
{ const R = one('tickets', 'stride', 1); console.log('stride q1', R.jobs.map(j => j.id + ' ' + j.cpuTime).join(' / ')); }
for (const q of [1, 2]) {
  const IDEAL = { A: 100, B: 50, C: 250 }, runs = [];
  for (let s = 1; s <= 40; s++) { const R = one('tickets', 'lottery', q, s); runs.push({ s, c: R.jobs.map(j => j.cpuTime), m: R.jobs.reduce((a, j) => a + Math.abs(j.cpuTime - IDEAL[j.id]), 0) }); }
  const col = k => runs.map(r => r.c[k]);
  console.log('lottery q' + q, 'A', Math.min(...col(0)), '-', Math.max(...col(0)), 'B', Math.min(...col(1)), '-', Math.max(...col(1)), 'C', Math.min(...col(2)), '-', Math.max(...col(2)));
  const sorted = runs.slice().sort((a, b) => a.m - b.m || a.s - b.s);
  console.log('  lower-median (index 19 of 40):', 'seed', sorted[19].s, sorted[19].c.join(' / '), 'dev', sorted[19].m, '; index 20:', sorted[20].c.join(' / '), 'dev', sorted[20].m);
}
// widget readouts at the settings the prose quotes
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/07_sharing_the_cpu.html'));
console.log('page default:', page.text('w07-t'), '|', page.text('w07-r'), '|', page.text('w07-j'));
page.set('w07-w', 'late'); page.set('w07-p', 'sjf'); console.log('page late sjf tat', page.text('w07-t'));
page.set('w07-p', 'stcf'); console.log('page late stcf tat', page.text('w07-t'));
page.set('w07-w', 'equal'); page.set('w07-p', 'rr'); page.set('w07-q', 1); console.log('page equal rr q1', page.text('w07-t'), page.text('w07-r'), page.text('w07-s'));
page.set('w07-w', 'tickets'); page.set('w07-p', 'stride'); console.log('page stride q1', page.text('w07-j'));
page.set('w07-p', 'lottery'); console.log('page lottery q1', page.text('w07-j'));
page.set('w07-w', 'mix'); page.set('w07-p', 'mlfq'); page.set('w07-q', 20); console.log('page mix mlfq q20', page.text('w07-j'));
