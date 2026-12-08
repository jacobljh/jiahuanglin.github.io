// proto/11.js — lesson 11: CPU cost of polling vs interrupts vs a hybrid (NAPI-like), and receive livelock.
// Model (all in microseconds): events arrive at rate lam per second; each needs `work` us of handling.
// Interrupt: each event costs `irq` us of entry/exit overhead on top of the work. Polling: the CPU checks the device
// every `period` us, each check costs `check` us; latency is period/2 on average. Hybrid: interrupt, then poll while busy
// (one interrupt per batch of up to `budget` events).
function costs(lam, o) {
  const perSec = 1e6;
  const irq = lam * (o.work + o.irq) / perSec;                  // fraction of a CPU
  const poll = (perSec / o.period) * o.check / perSec + lam * o.work / perSec;
  const batches = Math.max(lam / o.budget, Math.min(lam, perSec / (o.work * o.budget + o.irq)));
  const hybrid = (lam * o.work + batches * o.irq) / perSec;
  return { irq, poll, hybrid, irqLatency: o.irq, pollLatency: o.period / 2 };
}
const o = { work: 2, irq: 5, period: 50, check: 0.5, budget: 64 };
for (const lam of [100, 1e3, 1e4, 1e5, 1.5e5, 3e5]) {
  const c = costs(lam, o);
  const f = x => x > 1 ? 'saturated (' + (100 * x).toFixed(0) + '%)' : (100 * x).toFixed(2) + '%';
  console.log('events/s', String(lam).padEnd(7), '| interrupts', f(c.irq), '| polling', f(c.poll), '| hybrid', f(c.hybrid));
}
console.log('crossover where interrupt cost = polling cost: lam =', (o.check * 1e6 / o.period / o.irq).toFixed(0), 'events/s');
console.log('interrupt livelock threshold: lam =', (1e6 / (o.work + o.irq)).toFixed(0), 'events/s (CPU does nothing but handle interrupts)');
// DMA vs programmed I/O for a 4 KiB block: CPU copies 8 bytes per load/store pair at an assumed 1 ns each
const bytes = 4096, pio = bytes / 8 * 2, dma = 2 * 5 + 5; // set up descriptor + completion interrupt (assumed units)
console.log('programmed I/O ~', pio, 'CPU-ns per 4 KiB vs DMA ~', dma, '(assumed units: illustrative only)');
