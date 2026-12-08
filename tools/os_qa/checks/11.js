// checks/11.js — every number lesson 11 quotes. Run: node tools/os_qa/checks/11.js
// The device-cost model is analytic and uses ILLUSTRATIVE parameters (not measurements of any real machine):
//   work w = 2 us of handling per event, interrupt entry i = 5 us, poll check c = 0.5 us every P = 50 us, budget B = 64.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const W = 2, C = 0.5;                               // fixed in the widget
const DEF = { i: 5, P: 50, B: 64 };                 // the widget's default slider values

// the exact model the widget uses (lam in events per second, times in microseconds; results are fractions of one CPU)
function model(lam, o) {
  const l = lam / 1e6, i = o.i, P = o.P, B = o.B;            // l: events per microsecond
  // interrupts: every arriving event pays the entry cost i first (interrupts outrank everything); only the CPU left
  // over does the work w, so delivered events fall once l*i eats the processor (receive livelock).
  const intCpu = Math.min(1, l * (i + W));
  const intDel = Math.min(l, Math.max(0, (1 - l * i) / W));
  // polling: a check every P us costs c, plus w per event; no entry cost
  const pollCpu = Math.min(1, C / P + l * W);
  const pollDel = Math.min(l, (1 - C / P) / W);
  // hybrid (NAPI-like): an interrupt starts a busy period with interrupts off; the kernel then polls until the queue
  // is empty (one entry per batch of at most B events). With random (Poisson) arrivals the mean busy period of a queue
  // whose first service is i + w and later services w holds E[N] = 1 + l(i + w)/(1 - l w) events.
  const rho = l * W;
  const EN = rho < 1 ? 1 + l * (i + W) / (1 - rho) : Infinity;
  const k = Math.min(B, EN);
  const hybCpu = Math.min(1, l * (W + i / k));
  const hybDel = Math.min(l, 1 / (W + i / B));
  return { intCpu, pollCpu, hybCpu, intDel: intDel * 1e6, pollDel: pollDel * 1e6, hybDel: hybDel * 1e6, batch: k,
    crossover: C / (P * i) * 1e6, livelock: 1e6 / (i + W), zero: 1e6 / i };
}
const pct = x => (100 * x).toFixed(1) + '%';
console.log('ILLUSTRATIVE parameters: work', W, 'us, interrupt', DEF.i, 'us, poll check', C, 'us every', DEF.P, 'us, budget', DEF.B);
const m0 = model(1e5, DEF);
console.log('crossover (interrupt cost = polling cost): c/(P*i) =', m0.crossover.toFixed(0), 'events/s');
console.log('interrupt livelock onset 1/(i+w) =', m0.livelock.toFixed(0), 'events/s; delivered reaches zero at 1/i =', m0.zero.toFixed(0));
console.log('polling floor c/P =', pct(C / DEF.P), '; polling saturates at', ((1 - C / DEF.P) / W * 1e6).toFixed(0), 'events/s');
console.log('hybrid saturates at 1/(w + i/B) =', (1e6 / (W + DEF.i / DEF.B)).toFixed(0), 'events/s');
console.log('rate      | CPU: interrupts  polling  hybrid (batch) | delivered/s: interrupts  polling  hybrid');
[100, 1000, 2000, 1e4, 5e4, 1e5, 142857, 1.5e5, 2e5, 3e5].forEach(lam => {
  const m = model(lam, DEF);
  console.log(String(lam).padEnd(9), '|', pct(m.intCpu).padStart(8), pct(m.pollCpu).padStart(8), pct(m.hybCpu).padStart(8), '(' + m.batch.toFixed(2) + ')',
    '|', m.intDel.toFixed(0).padStart(8), m.pollDel.toFixed(0).padStart(8), m.hybDel.toFixed(0).padStart(8));
});
console.log('latency before the handler starts (light load): interrupts', DEF.i, 'us; polling', DEF.P / 2, 'us on average,', DEF.P, 'us worst; hybrid', DEF.i, 'us');

// a seeded event simulation of the same hybrid (Poisson arrivals) to check the closed form for E[N]
function simHybrid(lam, o, n, seed) {
  const r = OSL.rng(seed), l = lam / 1e6;
  let t = 0, arr = [];
  for (let j = 0; j < n; j++) { t += -Math.log(1 - r()) / l; arr.push(t); }
  let cpu = 0, entries = 0, j = 0, now = 0;
  while (j < n) {
    now = Math.max(now, arr[j]);                       // idle until the next arrival raises an interrupt
    entries++; now += o.i; cpu += o.i;
    let inBatch = 0;
    while (j < n && arr[j] <= now) {                   // poll: handle everything that has arrived
      if (inBatch === o.B) { entries++; now += o.i; cpu += o.i; inBatch = 0; }
      now += W; cpu += W; j++; inBatch++;
    }
  }
  return { cpu: cpu / now, perEntry: n / entries };
}
[1e4, 1e5, 2e5, 3e5].forEach(lam => {
  const s = simHybrid(lam, DEF, 200000, 11), m = model(lam, DEF);
  console.log('hybrid check at', lam, '/s: formula CPU', pct(m.hybCpu), 'batch', m.batch.toFixed(2), '| simulation (seed 11, 200,000 events) CPU', pct(s.cpu), 'batch', s.perEntry.toFixed(2));
});

// DMA vs programmed I/O for one 4 KiB block, counting instructions (no timing claimed)
const words = 4096 / 8;
console.log('programmed I/O: 4096 / 8 =', words, 'words, one load + one store each =', 2 * words, 'data-moving instructions per 4 KiB block');
const seqBlocks = 125e6 / 4096;
console.log('at 125 MB/s sequential (Cheetah, OSTEP):', seqBlocks.toFixed(0), 'blocks/s ->', (seqBlocks * 2 * words / 1e6).toFixed(1), 'million copy instructions per second; with DMA:', seqBlocks.toFixed(0), 'completion interrupts per second, or fewer if coalesced');

// disks (OSTEP ch. 37's two drives; recomputed from the datasheet values it quotes)
function disk(rpm, seekMs, mbps) {
  const rot = 60e3 / rpm, half = rot / 2, xfer = 4096 / (mbps * 1e6) * 1e3;
  const T = seekMs + half + xfer;
  return { rot, half, xfer, T, rate: 4096 / (T / 1e3) / 1e6 };
}
const ch = disk(15000, 4, 125), ba = disk(7200, 9, 105);
console.log('Cheetah: rotation', ch.rot.toFixed(2), 'ms, half', ch.half.toFixed(2), 'ms, transfer', (ch.xfer * 1e3).toFixed(1), 'us -> T', ch.T.toFixed(2), 'ms, random rate', ch.rate.toFixed(2), 'MB/s (OSTEP rounds: 6 ms, 0.66 MB/s)');
console.log('Barracuda: rotation', ba.rot.toFixed(2), 'ms, half', ba.half.toFixed(2), 'ms, transfer', (ba.xfer * 1e3).toFixed(1), 'us -> T', ba.T.toFixed(2), 'ms, random rate', ba.rate.toFixed(2), 'MB/s (OSTEP: 13.2 ms, 0.31 MB/s)');
console.log('sequential / random using OSTEP figures: Cheetah 125/0.66 =', (125 / 0.66).toFixed(0), 'x; Barracuda 105/0.31 =', (105 / 0.31).toFixed(0), 'x');
console.log('a polling CPU spinning through one 6 ms read: with the textbook 100 ns memory access that is', (6e-3 / 100e-9).toFixed(0), 'memory-access times;', '13.2 ms ->', (13.2e-3 / 100e-9).toFixed(0));
console.log('raw flash reads 25 / 75 us vs 100 ns memory:', 25e-6 / 100e-9, '/', 75e-6 / 100e-9, 'x; vs 6 ms disk:', (6e-3 / 25e-6).toFixed(0), '/', (6e-3 / 75e-6).toFixed(0), 'x faster');

// timing: the widget recomputes 120 curve points per change
let t0 = process.hrtime.bigint();
for (let rep = 0; rep < 100; rep++) for (let s = 0; s <= 120; s++) model(100 * Math.pow(3000, s / 120), { i: 1 + rep % 20, P: 50, B: 64 });
console.log('100 widget redraws of the model:', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms total');
module.exports = { model };
console.log('transfer share of a random read: Cheetah', (100 * ch.xfer / ch.T).toFixed(2) + '%, Barracuda', (100 * ba.xfer / ba.T).toFixed(2) + '%');
console.log('random as a share of sequential (OSTEP figures): Cheetah', (100 * 0.66 / 125).toFixed(2) + '%, Barracuda', (100 * 0.31 / 105).toFixed(2) + '%');
console.log('polling idle floor at P = 10 us:', pct(C / 10));
