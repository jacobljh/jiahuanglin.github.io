// proto/07.js — lesson 07: scheduling metrics on OSTEP-style workloads, MLFQ with an interactive job, proportional share.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const fmt = R => 'turnaround ' + R.avgTurnaround.toFixed(1) + ' response ' + R.avgResponse.toFixed(1) + ' switches ' + R.switches;
const convoy = [{ id: 'A', arrive: 0, bursts: [100] }, { id: 'B', arrive: 0, bursts: [10] }, { id: 'C', arrive: 0, bursts: [10] }];
['fifo', 'sjf', 'stcf', 'rr'].forEach(p => console.log('convoy', p.padEnd(5), fmt(OSL.schedule(convoy, { policy: p, quantum: 10 }))));
const late = [{ id: 'A', arrive: 0, bursts: [100] }, { id: 'B', arrive: 10, bursts: [10] }, { id: 'C', arrive: 10, bursts: [10] }];
['fifo', 'sjf', 'stcf', 'rr'].forEach(p => console.log('late  ', p.padEnd(5), fmt(OSL.schedule(late, { policy: p, quantum: 10 }))));
const three = [{ bursts: [5] }, { bursts: [5] }, { bursts: [5] }];
[1, 5].forEach(q => console.log('three x5 rr q' + q, fmt(OSL.schedule(three, { policy: 'rr', quantum: q }))));
console.log('three x5 sjf', fmt(OSL.schedule(three, { policy: 'sjf' })));
// interactive job (1 tick of CPU then 9 ticks of I/O, 20 times) next to a 200-tick batch job
const mix = [{ id: 'batch', arrive: 0, bursts: [200] }, { id: 'inter', arrive: 0, bursts: [].concat(...Array(20).fill([1, 9])).slice(0, 39) }];
for (const [p, o] of [['fifo', {}], ['rr', { quantum: 10 }], ['mlfq', { quantum: 2, levels: 3, boost: 100 }], ['stcf', {}]]) {
  const R = OSL.schedule(mix, Object.assign({ policy: p }, o));
  console.log('mix', p.padEnd(5), R.jobs.map(j => j.id + ': turnaround ' + j.turnaround + ' response ' + j.response).join(' | '));
}
// gaming MLFQ: a job that yields just before its allotment ends (old rule 4b) is caught by the accounting rule
const gamer = [{ id: 'gamer', bursts: [].concat(...Array(30).fill([3, 1])).slice(0, 59) }, { id: 'batch', bursts: [200] }];
const G = OSL.schedule(gamer, { policy: 'mlfq', quantum: 4, levels: 3 });
console.log('gamer vs batch (allotment accounting): cpu by t=', G.makespan, G.jobs.map(j => j.id + ' level ' + j.level + ' finish ' + j.finish).join(' | '));
// proportional share
const share = [{ id: 'A', bursts: [1000], tickets: 100 }, { id: 'B', bursts: [1000], tickets: 50 }, { id: 'C', bursts: [1000], tickets: 250 }];
['stride', 'lottery'].forEach(p => { const R = OSL.schedule(share, { policy: p, quantum: 1, horizon: 400, seed: 3 }); console.log(p, 'cpu at t=400', R.jobs.map(j => j.id + '=' + j.cpuTime).join(' '), '(ideal 100/50/250)'); });
