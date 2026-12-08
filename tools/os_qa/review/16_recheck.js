// Independent recheck of lesson 16 (reviewer). Run from repo root: node tools/os_qa/review/16_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// ---- coherence: my own MSI model, per-cache state table (M / S / I); a transfer = a miss when some other cache
// holds the line, or an upgrade S->M that must invalidate another sharer; the first touch of a line from memory is cold.
function msi(accesses) {
  const st = {}; // line -> array of states per core
  const touched = new Set();
  let xfer = 0, cold = 0, byLine = {};
  for (const { c, line, w } of accesses) {
    if (!st[line]) st[line] = {};
    const s = st[line], me = s[c] || 'I';
    const others = Object.keys(s).filter(k => +k !== c && s[k] !== 'I');
    let kind = 'hit';
    if (!touched.has(line)) { kind = 'cold'; touched.add(line); }
    else if (w) { if (me !== 'M' && others.length) kind = 'xfer'; }
    else if (me === 'I') kind = 'xfer';
    if (w) { for (const k of others) s[k] = 'I'; s[c] = 'M'; }
    else if (me === 'I') { for (const k of others) if (s[k] === 'M') s[k] = 'S'; s[c] = 'S'; }
    if (kind === 'xfer') { xfer++; byLine[line] = (byLine[line] || 0) + 1; }
    if (kind === 'cold') cold++;
  }
  return { xfer, cold, byLine };
}
function counters(n, padded) { const a = []; for (let i = 0; i < 1000; i++) for (let c = 0; c < n; c++) a.push({ c, line: padded ? c : 0, w: true }); return a; }
// spinlock as the page describes: holder h = k mod n acquires (write lock line 0), 10 turns of (holder writes data
// line 1, every other core touches line 0: write for exchange, read for read-spin), release (write line 0); 10 per core.
function lock(n, xchg) {
  const a = [];
  for (let k = 0; k < 10 * n; k++) { const h = k % n; a.push({ c: h, line: 0, w: true });
    for (let t = 0; t < 10; t++) { a.push({ c: h, line: 1, w: true }); for (let c = 0; c < n; c++) if (c !== h) a.push({ c, line: 0, w: xchg }); }
    a.push({ c: h, line: 0, w: true }); }
  return a;
}
for (const n of [1, 2, 4, 8]) {
  const S = msi(counters(n, false)), P = msi(counters(n, true));
  const X = msi(lock(n, true)), R = msi(lock(n, false));
  console.log(`n=${n}: shared/false ${S.xfer} (${(S.xfer / (1000 * n)).toFixed(4)}/inc) padded ${P.xfer} cold ${P.cold} | xchg ${X.xfer} = ${(X.xfer / (10 * n)).toFixed(2)}/cs lines ${JSON.stringify(X.byLine)} | read ${R.xfer} = ${(R.xfer / (10 * n)).toFixed(2)}/cs lines ${JSON.stringify(R.byLine)}`);
}

// ---- scheduling with the widget's jobs and options
const jobs = []; for (let i = 0; i < 7; i++) jobs.push({ arrive: i * 3, bursts: [20 + 7 * i, 10, 30 - 2 * i, 10, 25] });
const cpuWork = jobs.reduce((s, j) => s + j.bursts[0] + j.bursts[2] + j.bursts[4], 0);
const sch = (n, m, kind) => OSL.schedule(jobs, { policy: 'rr', quantum: 5, cpus: n, migrateCost: m, switchCost: 1, percore: kind !== 'global', steal: kind === 'steal' });
console.log('total CPU work', cpuWork);
for (const m of [5, 0]) {
  const one = sch(1, m, 'global');
  console.log(`m=${m}: one core makespan ${one.makespan}, overhead ${one.segs.filter(s => s.id < 0).reduce((s, x) => s + x.t1 - x.t0, 0)}`);
  for (const n of [2, 4, 8]) for (const k of ['global', 'percore', 'steal']) {
    const R = sch(n, m, k), ov = R.segs.filter(s => s.id < 0).reduce((s, x) => s + x.t1 - x.t0, 0);
    const busy = R.util * R.makespan * n;
    console.log(`  n=${n} ${k.padEnd(7)} makespan ${R.makespan} util ${(100 * R.util).toFixed(1)}% overhead ${ov} busy ${busy.toFixed(0)} (= work + overhead? ${Math.round(busy) === cpuWork + ov}) speed-up ${(one.makespan / R.makespan).toFixed(3)}`);
  }
}

// ---- Amdahl
const am = (p, n) => 1 / ((1 - p) + p / n);
for (const p of [0.95, 0.99]) console.log('Amdahl p', p, [4, 16, 64].map(n => am(p, n).toFixed(3)).join(' / '), 'limit', (1 / (1 - p)).toFixed(1));
console.log('padding waste per counter', 64 - 8, 'B');

// ---- the page's readouts
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/16_many_cores.html'));
const show = l => console.log(l, '|', page.text('w16-x'), '|', page.text('w16-per'), '|', page.text('w16-mk'), '|', page.text('w16-su'), '|', page.text('w16-ut'));
show('default n=4 shared');
page.set('w16-n', 2); show('n=2 shared');
page.set('w16-n', 4); page.set('w16-s', 'false'); show('n=4 false');
page.set('w16-s', 'padded'); show('n=4 padded');
page.set('w16-s', 'xchg'); show('n=4 xchg');
page.set('w16-s', 'read'); show('n=4 read');
page.set('w16-n', 8); show('n=8 read');
page.set('w16-s', 'xchg'); show('n=8 xchg');
page.set('w16-n', 2); show('n=2 xchg');
page.set('w16-s', 'sched'); show('n=2 sched m=5');
page.set('w16-m', 0); show('n=2 sched m=0');

// ---- reviewer addition: why stealing loses at 8 cores (migrations counted from the segments)
for (const k of ['percore', 'steal']) {
  const R = sch(8, 5, k), last = {}; let mig = 0;
  R.segs.filter(s => s.id >= 0).sort((a, b) => a.t0 - b.t0).forEach(s => { if (last[s.id] !== undefined && last[s.id] !== s.cpu) mig++; last[s.id] = s.cpu; });
  console.log(`8 cores, migrate 5, ${k}: makespan ${R.makespan}, migrations ${mig}, switches ${R.switches}`);
}
