// Independent recheck of lesson 11 (reviewer). Run from repo root: node tools/os_qa/review/11_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const f = (x, d) => Number(x).toFixed(d);
const P = (x) => (100 * x).toFixed(2) + '%';

// §2 disk arithmetic (OSTEP ch. 37 figures)
const rot15 = 60000 / 15000, rot72 = 60000 / 7200;
const xf15 = 4096 / 125e6 * 1e6, xf72 = 4096 / 105e6 * 1e6;         // µs, 4 KB = 4096 B
console.log('half rotation ms', f(rot15 / 2, 3), f(rot72 / 2, 3));
console.log('transfer us', f(xf15, 1), f(xf72, 1), '(OSTEP rounds 4KB/125MB/s to 30 us with KB=1000: ', f(4000 / 125e6 * 1e6, 1), ')');
console.log('random read ms', f(4 + rot15 / 2 + xf15 / 1000, 3), f(9 + rot72 / 2 + xf72 / 1000, 3));
console.log('transfer share %', f(100 * (xf15 / 1000) / 6, 2), f(100 * (xf72 / 1000) / 13.2, 2));
console.log('memory accesses per read (100 ns)', 6e-3 / 100e-9, Math.round(13.2e-3 / 100e-9));

// §3 analytic model (illustrative w=2, i=5, P=50, c=0.5, B=64) — derived independently
const w = 2, i = 5, Pp = 50, c = 0.5, B = 64;
console.log('crossover /s', c / (Pp * i) * 1e6, ' poll floor', c / Pp, ' at P=10', c / 10);
console.log('livelock onset /s', f(1e6 / (w + i), 1), ' zero handled at /s', 1e6 / i);
function EN(lam) { return 1 + lam * (i + w) / (1 - lam * w); } // M/G/1 busy period with exceptional first service
for (const r of [1000, 100000, 200000, 300000]) {
  const lam = r / 1e6;
  const intC = Math.min(1, lam * (w + i)), pollC = c / Pp + lam * w, k = Math.min(B, EN(lam)), hyb = lam * (w + i / k);
  const done = Math.max(0, Math.min(lam, (1 - lam * i) / w)) * 1e6;
  console.log('rate', r, 'int', P(intC), 'poll', P(pollC), 'hyb', P(hyb), 'EN', f(k, 3), 'intHandled/s', f(done, 0));
}
console.log('hybrid max handled /s', f(1e6 / (w + i / B), 1));

// my own event simulation of the hybrid (Poisson arrivals, own PRNG via OSL.rng)
function sim(rate, seed, n) {
  const r = OSL.rng(seed), lam = rate / 1e6;
  let t = 0, arr = [];
  for (let k = 0; k < n; k++) { t += -Math.log(1 - r()) / lam; arr.push(t); }
  let clock = 0, busy = 0, entries = 0, idx = 0;
  while (idx < n) {
    if (clock < arr[idx]) clock = arr[idx];             // idle until next arrival; it interrupts
    clock += i; busy += i; entries++;
    let inBatch = 0;
    while (idx < n && arr[idx] <= clock) {               // poll: handle all queued (incl. arrivals meanwhile)
      if (inBatch === B) { clock += i; busy += i; entries++; inBatch = 0; }
      clock += w; busy += w; idx++; inBatch++;
    }
  }
  return { cpu: busy / arr[n - 1], perEntry: n / entries };
}
for (const r of [1000, 100000, 200000, 300000]) {
  const s = sim(r, 2026, 200000);
  console.log('sim', r, 'cpu', P(s.cpu), 'events/entry', f(s.perEntry, 3));
}

// §4 DMA arithmetic
const words = 4096 / 8, instr = 2 * words, blocks = 125e6 / 4096;
console.log('words', words, 'instr/block', instr, 'blocks/s', f(blocks, 1), 'instr/s (M)', f(blocks * instr / 1e6, 2));
// §6 ratios
console.log('seq/random', f(125 / 0.66, 1), f(105 / 0.31, 1));
console.log('flash vs 6 ms', 6000 / 75, 6000 / 25, ' flash in 100 ns accesses', 25e3 / 100, 75e3 / 100);

// widget probe
const pg = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/11_devices.html'));
const show = () => ['w11-rate-v', 'w11-ci', 'w11-cp', 'w11-ch', 'w11-del', 'w11-x', 'w11-ll', 'w11-lat'].map(id => pg.text(id)).join(' | ');
console.log('widget default:', show());
pg.set('w11-rate', 20); console.log('widget 200k:', show());
pg.set('w11-rate', 21); console.log('widget 300k:', show());
pg.set('w11-rate', 6); console.log('widget idx6:', show());
pg.set('w11-rate', 18); pg.set('w11-per', 10); console.log('widget P=10:', show());
pg.set('w11-rate', 0); console.log('widget min:', show());
