// checks/10.js — every number lesson 10 quotes. Run: node tools/moe_qa/checks/10.js
// simulate() is copied verbatim into the widget of 10_hiding_the_all_to_all.html.
var SMS = 132, SAT = 20;   // H800 SMs; V3: 20 SMs suffice for communication
// o = {r: comm/compute, a: attention share of compute, s: SMs for comm, hook: bool, L: layers}
// returns the two schedules: tasks {mb, layer, kind, lane, t0, t1}
function simulate(o) {
  var L = o.L, comp = 1, comm = o.r, dispShare = 1 / 3;                 // FP8 dispatch 1 byte, BF16 combine 2 bytes
  // no overlap: one batch, everything in sequence, comm kernels may use every SM (nothing else is running)
  var serial = [], t = 0;
  for (var l = 0; l < L; l++) {
    [['attn', 'compute', comp * o.a], ['dispatch', 'comm', comm * dispShare], ['experts', 'compute', comp * (1 - o.a)], ['combine', 'comm', comm * (1 - dispShare)]]
      .forEach(function (p) { serial.push({ mb: 0, layer: l, kind: p[0], lane: p[1], t0: t, t1: t + p[2] }); t += p[2]; });
  }
  // two micro-batches: half the work each; compute runs on the SMs left over, comm at min(1, s/SAT) speed
  var cSlow = o.hook ? 1 : SMS / (SMS - o.s), mSlow = o.hook ? 1 : Math.max(1, SAT / Math.max(o.s, 1e-9));
  var tasks = [];
  for (var mb = 0; mb < 2; mb++) for (l = 0; l < L; l++) {
    tasks.push({ mb: mb, layer: l, kind: 'attn', lane: 'compute', dur: comp * o.a / 2 * cSlow });
    tasks.push({ mb: mb, layer: l, kind: 'dispatch', lane: 'comm', dur: comm * dispShare / 2 * mSlow });
    tasks.push({ mb: mb, layer: l, kind: 'experts', lane: 'compute', dur: comp * (1 - o.a) / 2 * cSlow });
    tasks.push({ mb: mb, layer: l, kind: 'combine', lane: 'comm', dur: comm * (1 - dispShare) / 2 * mSlow });
  }
  var next = [0, 0], end = [0, 0], free = { compute: 0, comm: 0 }, per = 4 * L, done = [], left = tasks.length;
  while (left > 0) {
    var best = -1, bestStart = Infinity;
    for (mb = 0; mb < 2; mb++) {
      if (next[mb] >= per) continue;
      var task = tasks[mb * per + next[mb]], st = Math.max(end[mb], free[task.lane]);
      if (st < bestStart - 1e-12) { bestStart = st; best = mb; }
    }
    var tk = tasks[best * per + next[best]];
    tk.t0 = bestStart; tk.t1 = bestStart + tk.dur; free[tk.lane] = tk.t1; end[best] = tk.t1; next[best]++; left--; done.push(tk);
  }
  var span = Math.max(end[0], end[1]), busy = 0;
  done.forEach(function (x) { if (x.lane === 'compute') busy += x.dur; });
  var serialSpan = t, serialBusy = L * comp;
  return { serial: serial, overlap: done, serialLayer: serialSpan / L, overlapLayer: span / L, speedup: serialSpan / span,
    idleSerial: 1 - serialBusy / serialSpan, idleOverlap: 1 - busy / span, steady: Math.max(comp * cSlow, comm * mSlow), cSlow: cSlow, mSlow: mSlow };
}
if (typeof module !== 'undefined' && require.main === module) {
  const f = (x) => x.toFixed(3), p = (x) => (100 * x).toFixed(1) + '%';
  console.log('analytic ideal speed-up (1+r)/max(1,r):');
  [0.25, 0.5, 0.65, 1, 1.04, 2, 2.09, 3].forEach(r => console.log(`  r=${r}: ${f((1 + r) / Math.max(1, r))}  idle without overlap ${p(r / (1 + r))}`));
  console.log('SM tax: 20 of 132 SMs -> compute slows x', f(132 / 112), ' (', p(20 / 132), 'of SMs )');
  [1, 0.65, 2.09].forEach(r => console.log(`  r=${r} with 20-SM tax: overlap layer ${f(Math.max(132 / 112, r))}, speed-up ${f((1 + r) / Math.max(132 / 112, r))}`));
  // break-even: overlap with SM tax beats serial when max(132/(132-s), r) < 1 + r -> always for r>0 if 132/(132-s) < 1+r
  console.log('widget runs (L = 4 layers):');
  const runs = [
    ['default r=1 a=0.5 s=20 SM', { r: 1, a: 0.5, s: 20, hook: false, L: 4 }],
    ['r=1 hook', { r: 1, a: 0.5, s: 20, hook: true, L: 4 }],
    ['r=1 s=10', { r: 1, a: 0.5, s: 10, hook: false, L: 4 }],
    ['r=1 s=40', { r: 1, a: 0.5, s: 40, hook: false, L: 4 }],
    ['r=2 s=20', { r: 2, a: 0.5, s: 20, hook: false, L: 4 }],
    ['r=0.5 s=20', { r: 0.5, a: 0.5, s: 20, hook: false, L: 4 }],
    ['r=1 a=0.2 s=20', { r: 1, a: 0.2, s: 20, hook: false, L: 4 }],
    ['r=1 s=20 L=58', { r: 1, a: 0.5, s: 20, hook: false, L: 58 }],
  ];
  runs.forEach(([lbl, o]) => { const R = simulate(o);
    console.log(`  ${lbl}: serial/layer ${f(R.serialLayer)}  overlap/layer ${f(R.overlapLayer)}  steady bound ${f(R.steady)}  speed-up ${f(R.speedup)}  idle ${p(R.idleSerial)} -> ${p(R.idleOverlap)}`); });
  // SM sweep at r = 1 to find the best s
  let best = null;
  for (let s = 2; s <= 40; s += 2) { const R = simulate({ r: 1, a: 0.5, s, hook: false, L: 4 }); if (!best || R.overlapLayer < best.v - 1e-12) best = { s, v: R.overlapLayer }; }
  console.log('best SM count at r=1 (L=4):', best.s, 'layer', f(best.v));
  // DualPipe bubble terms from the V3 report's Table 2 at PP = 16 (symbolic): (PP-1)=15, (PP/2-1)=7
  console.log('PP=16: 1F1B bubble (PP-1)=15 chunks of (F+B); DualPipe (PP/2-1)=7 of (F&B+B-3W)');
  // B14 decode unit: 144 GPUs x 2 routed = 288 = 256 + 32
  console.log('decode EP144 x 2 routed =', 144 * 2, '= 256 + 32');
  console.log('lesson 9 ratio 2.09 (experts only) with attention = expert compute on the compute side: r =', (2.09 / 2).toFixed(3));
  console.log('40 SMs of 132 =', (100 * 40 / 132).toFixed(1) + '% of the chip');
}
module.exports = { simulate };
