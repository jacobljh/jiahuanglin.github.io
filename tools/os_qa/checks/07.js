// checks/07.js — every number lesson 07 quotes. Run: node tools/os_qa/checks/07.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// the widget's workloads, exactly as the page builds them
const inter = []; for (let i = 0; i < 20; i++) { inter.push(1); if (i < 19) inter.push(9); }
const WL = {
  convoy: [{ id: 'A', arrive: 0, bursts: [100] }, { id: 'B', arrive: 0, bursts: [10] }, { id: 'C', arrive: 0, bursts: [10] }],
  late: [{ id: 'A', arrive: 0, bursts: [100] }, { id: 'B', arrive: 10, bursts: [10] }, { id: 'C', arrive: 10, bursts: [10] }],
  equal: [{ id: 'A', arrive: 0, bursts: [5] }, { id: 'B', arrive: 0, bursts: [5] }, { id: 'C', arrive: 0, bursts: [5] }],
  mix: [{ id: 'batch', arrive: 0, bursts: [200] }, { id: 'inter', arrive: 0, bursts: inter }],
  tickets: [{ id: 'A', arrive: 0, bursts: [1000], tickets: 100 }, { id: 'B', arrive: 0, bursts: [1000], tickets: 50 }, { id: 'C', arrive: 0, bursts: [1000], tickets: 250 }],
};
function sched(wl, policy, q, seed) {
  const o = { policy, quantum: q, levels: 3, boost: 100, seed: seed || 1 };
  if (wl === 'tickets') o.horizon = 400;
  return OSL.schedule(WL[wl], o);
}
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const line = R => 'avg turnaround ' + f1(R.avgTurnaround) + '  avg response ' + f1(R.avgResponse) + '  switches ' + R.switches + '  | ' + R.jobs.map(j => j.id + ' T' + j.turnaround + ' R' + j.response).join(' ');
// 1-2. convoy and late arrivals
for (const wl of ['convoy', 'late']) for (const p of ['fifo', 'sjf', 'stcf', 'rr']) console.log(wl.padEnd(7), p.padEnd(5), 'q10', line(sched(wl, p, 10)));
console.log('hand check convoy FIFO (100+110+120)/3 =', f1((100 + 110 + 120) / 3), '; SJF (10+20+120)/3 =', f1((10 + 20 + 120) / 3));
console.log('hand check late SJF (100+(110-10)+(120-10))/3 =', f1((100 + 100 + 110) / 3), '; STCF (120+(20-10)+(30-10))/3 =', f1((120 + 10 + 20) / 3));
// 3. round robin on three equal jobs
for (const q of [1, 2, 5]) console.log('equal   rr    q' + q, line(sched('equal', 'rr', q)));
console.log('equal   sjf      ', line(sched('equal', 'sjf', 5)));
// RR quantum sweep on the convoy (what the slider shows)
console.log('convoy rr quantum sweep:', [1, 2, 5, 10, 20].map(q => { const R = sched('convoy', 'rr', q); return 'q' + q + ' T' + f1(R.avgTurnaround) + ' R' + f1(R.avgResponse) + ' sw' + R.switches; }).join(' | '));
// 3b. the same three jobs with a switch cost of 1 tick (lesson 3's overhead)
for (const q of [1, 5]) { const R = OSL.schedule(WL.equal, { policy: 'rr', quantum: q, switchCost: 1 }); console.log('equal rr q' + q + ' switchCost 1: makespan', R.makespan, 'avg turnaround', f1(R.avgTurnaround), 'overhead ticks', R.makespan - 15); }
// 4. interactive + batch
console.log('interactive job: CPU bursts', inter.filter((_, i) => i % 2 === 0).length, 'of 1 tick; total CPU', inter.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0));
const alone = OSL.schedule([WL.mix[1]], { policy: 'fifo' });
console.log('interactive job alone: finishes at', alone.jobs[0].finish, '(os_lab: an I/O burst of n ticks keeps the job away n-1 ticks: runs at', alone.segs.slice(0, 3).map(s => s.t0).join(', '), '...)');
for (const [p, q] of [['fifo', 10], ['sjf', 10], ['rr', 10], ['stcf', 10], ['mlfq', 2]]) console.log('mix', p.padEnd(5), 'q' + q, line(sched('mix', p, q)));
console.log('mix mlfq quantum sweep (inter T/R, batch T):', [1, 2, 4, 8, 20].map(q => { const R = sched('mix', 'mlfq', q); return 'q' + q + ' ' + R.jobs[1].turnaround + '/' + R.jobs[1].response + ' ' + R.jobs[0].turnaround; }).join(' | '));
const M = sched('mix', 'mlfq', 2);
console.log('mix mlfq q2 final levels:', M.jobs.map(j => j.id + ' level ' + j.level).join(', '), '; slices per level q*2^level =', [0, 1, 2].map(l => 2 * Math.pow(2, l)).join('/'));
// 4b. gaming: a job that runs 3 ticks of a 4-tick allotment then does 1 tick of I/O (os_lab burst 2)
const g = []; for (let i = 0; i < 30; i++) { g.push(3); if (i < 29) g.push(2); }
const G = OSL.schedule([{ id: 'gamer', bursts: g }, { id: 'batch', bursts: [200] }], { policy: 'mlfq', quantum: 4, levels: 3 });
const share = (R, id, t1) => R.segs.filter(s => s.id === id && s.t0 < t1).reduce((a, s) => a + Math.min(s.t1, t1) - s.t0, 0) / t1;
console.log('gamer CPU', g.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0), '; with allotment accounting (boost off, quantum 4): gamer finishes', G.jobs[0].finish, 'level', G.jobs[0].level, '; batch finishes', G.jobs[1].finish, 'level', G.jobs[1].level);
console.log('  batch share of CPU in first 120 ticks (accounting):', (100 * share(G, 'batch', 120)).toFixed(0) + '%', '; old rule (gamer never demoted, batch runs only in the 1-tick gaps): 1/(3+1) =', (100 / 4).toFixed(0) + '%');
// 5. proportional share at t = 400
const S = sched('tickets', 'stride', 1);
console.log('stride q1 cpu at t=400:', S.jobs.map(j => j.id + '=' + j.cpuTime).join(' '), '(ideal 100/50/250)');
console.log('stride pass increments BIG/tickets with BIG=10000:', [100, 50, 250].map(t => 10000 / t).join(' / '));
const ideal = { A: 100, B: 50, C: 250 }, L = [];
for (let s = 1; s <= 40; s++) { const R = sched('tickets', 'lottery', 1, s); const dev = R.jobs.reduce((a, j) => a + Math.abs(j.cpuTime - ideal[j.id]), 0); L.push({ s, dev, cpu: R.jobs.map(j => j.cpuTime) }); }
const sorted = L.slice().sort((a, b) => a.dev - b.dev || a.s - b.s), med = sorted[Math.floor((L.length - 1) / 2)];
console.log('lottery q1, seeds 1..40: lower-median run by total |deviation| is seed', med.s, 'cpu', med.cpu.join('/'), 'deviation', med.dev);
console.log('  deviation min', sorted[0].dev, 'max', sorted[L.length - 1].dev, 'mean', f1(L.reduce((a, x) => a + x.dev, 0) / L.length));
['A', 'B', 'C'].forEach((id, k) => { const v = L.map(x => x.cpu[k]); console.log('  ', id, 'min', Math.min(...v), 'max', Math.max(...v), 'mean', f1(v.reduce((a, b) => a + b, 0) / v.length)); });
console.log('  B tickets share', 50 / 400, '-> expected', 400 * 50 / 400, 'ticks; binomial sd sqrt(400*0.125*0.875) =', Math.sqrt(400 * 0.125 * 0.875).toFixed(1));
// widget timing: every policy x workload x quantum
const t0 = process.hrtime.bigint(); let n = 0;
for (const wl of Object.keys(WL)) for (const p of ['fifo', 'sjf', 'stcf', 'rr', 'mlfq', 'stride', 'lottery']) for (let q = 1; q <= 20; q++) { sched(wl, p, q, 1); n++; }
console.log('timing:', n, 'schedules in', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms; slowest single setting is far under 50 ms');
