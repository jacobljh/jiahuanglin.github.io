// Independent recheck of lesson 10 (exemplar reviewer). Run from repo root: node tools/net_qa/review/10_recheck.js
// Written from the page text before reading checks/10.js.
const NET = require('../../../all_lessons/networking/netsim.js');
const f = (x, d = 1) => x.toFixed(d);
const ser = 12000 / 20e3, rtt0 = 40 + ser, bdp = 20e3 * rtt0 / 12000;
console.log('ser', ser, 'rtt0', rtt0, 'bdp', f(bdp, 2), 'pipe+queue', f(bdp + 67, 1), '2x64', 128, '3x64', 192);
console.log('Jacobson factor', 32000 / 40);

// §1 table: no congestion control, window 64, timer-only go-back, fixed 100 ms timer, flows 2 s apart, 30 s, seed 7
function run(N, mode, q) {
  const flows = [];
  for (let i = 0; i < N; i++) flows.push(mode === 'none'
    ? { algo: 'tcp', cc: 'fixed', window: 64, iw: 64, sack: false, dupThresh: 99, rto: 100, start: i * 2000 }
    : { algo: 'tcp', cc: 'reno', start: i * 2000 });
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: Math.round(67 * q) }, flows, duration: 30000, seed: 7, sampleMs: 50 });
  let del = 0, dup = 0, sent = 0;
  R.flows.forEach(fl => { del += fl.delivered; dup += fl.dupReceived; sent += fl.sent; });
  // per-flow rate over the last 10 s from the delivered counter
  const idx = t => Math.round(t / R.sampleMs);
  const last = R.flows.map(fl => (fl.series[2 * idx(29950) + 1] - fl.series[2 * idx(19950) + 1]) * 12000 / 10e6);
  return { R, gp: del * 12000 / 30e6, busy: R.utilization, dup: dup / R.departed, drop: R.dropsQueue / sent, last, jain: NET.jain(last), qms: R.meanQueue * ser,
    rtx: R.flows.reduce((a, fl) => a + fl.retransmits, 0) / sent };
}
for (const N of [1, 2, 3, 4, 6]) {
  const s = run(N, 'none', 1);
  console.log(`none N=${N} q=1: goodput ${f(s.gp)} busy ${f(100 * s.busy, 0)}% dup ${f(100 * s.dup, 0)}% drop ${f(100 * s.drop, 0)}% perflow(last10) ${s.last.map(x => f(x, 1)).join('/')}`);
}
{ const s = run(4, 'none', 0.25); console.log(`none N=4 q=0.25: goodput ${f(s.gp)} drop ${f(100 * s.drop, 0)}%`); }
for (const q of [0.25, 0.5, 1, 2]) for (const N of [1, 2, 3, 4, 5, 6]) {
  const s = run(N, 'reno', q);
  console.log(`reno N=${N} q=${q}: goodput ${f(s.gp)} busy ${f(100 * s.busy, 0)}% dup ${f(100 * s.dup, 1)}% drop ${f(100 * s.drop, 1)}% rtx ${f(100 * s.rtx, 2)}% jain ${f(s.jain, 2)} last10 ${s.last.map(x => f(x, 2)).join('/')} meanQ ${f(s.qms, 1)} ms`);
}

// §3 two-user geometry, start (0.1, 0.6), 2000 rounds, overloaded when x1 + x2 > 1
function cj(inc, dec) {
  let x = [0.1, 0.6], cuts = 0, below = null;
  for (let r = 0; r < 2000; r++) {
    if (x[0] + x[1] > 1) { x = x.map(dec); cuts++; if (below === null && Math.abs(x[1] - x[0]) < 0.01) below = cuts; }
    else x = x.map(inc);
    x = x.map(v => Math.max(0, v));
  }
  return { x, cuts, below };
}
const rules = { AIMD: [v => v + 0.01, v => v * 0.5], AIAD: [v => v + 0.01, v => v - 0.05], MIMD: [v => v * 1.05, v => v * 0.5], MIAD: [v => v * 1.05, v => v - 0.05] };
for (const k in rules) { const r = cj(...rules[k]); console.log(k, r.x.map(v => f(v, 3)).join(' / '), 'gap', f(r.x[1] - r.x[0], 3), 'ratio', f(r.x[1] / r.x[0], 2), 'gap<0.01 after cuts', r.below); }

// §4 slow start arithmetic
console.log('AI from 1 to pipe: 67 RTTs =', f(67 * rtt0 / 1000, 2), 's');
const bdp100 = 100e6 * 0.1 / 12000; console.log('100M/100ms pipe', f(bdp100, 1), '(with ser', f(100e6 * 0.10012 / 12000, 1) + ')', 'AI', f(bdp100 * 0.1, 1), 's');
const rounds = (w0, target) => { let w = w0, n = 0; while (w < target) { w *= 2; n++; } return n; };
console.log('doubling lab from 1:', rounds(1, bdp), 'from 10:', rounds(10, bdp), '100M path from 10:', rounds(10, bdp100));

// §5 fluid sawtooth utilisation (window W=BDP+B halves; rate = min(w, BDP)/BDP; w grows linearly in time per RTT)
function fluid(B) {
  // integrate over one tooth in small steps of window; time per window step = RTT(w) = max(w,BDP)/BDP * rtt0
  const W = bdp + B; let w = W / 2, t = 0, sent = 0; const dw = 0.001;
  while (w < W) { const r = Math.max(w, bdp) / bdp * rtt0; t += r * dw; sent += Math.min(w, bdp) / bdp * r * dw; w += dw; }
  return sent / t;
}
for (const [q, B] of [[0.1, 7], [0.25, 17], [0.5, 34], [1, 67]]) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: B }, flows: [{ algo: 'tcp', cc: 'reno' }], duration: 30000, seed: 7, sampleMs: 50 });
  const fl = R.flows[0], i10 = 10000 / 50, i30 = R.flows[0].series.length / 2 - 1;
  const u = (fl.series[2 * i30 + 1] - fl.series[2 * i10 + 1]) * 12000 / ((i30 - i10) * 50 * 20e3);
  console.log(`buffer ${q} BDP (${B}): fluid ${f(100 * fluid(B), 1)}%  toy 10–30 s ${f(100 * u, 1)}% (B from round: ${Math.round(67 * q)})`);
}
// Mathis
for (const p of [0.001, 0.003, 0.01]) {
  const model = 12000 / 0.040 * Math.sqrt(1.5 / p) / 1e6;
  const toys = [];
  for (const dur of [60000]) for (let s = 1; s <= 1; s++) {
    const R = NET.run({ link: { rateMbps: 1000, delayMs: 20, buffer: 100000, loss: p }, flows: [{ algo: 'tcp', cc: 'reno' }], duration: dur, seed: 7, sampleMs: 50 });
    toys.push(R.flows[0].goodputMbps);
  }
  console.log(`Mathis p=${p}: model ${f(model, 2)} toy(60s seed7, whole) ${toys.map(x => f(x, 2)).join(',')} ratio ${f(toys[0] / model, 3)}`);
}
const Wp = 10e9 * 0.1 / 12000, p10 = 1.5 / (Wp * Wp);
console.log('10G/100ms pipe', f(Wp, 0), 'p', p10.toExponential(2), '1/p', (1 / p10).toExponential(2), 'climb RTTs', f(Wp / 2, 0), '=', f(Wp / 2 * 0.1 / 60, 1), 'min');

// §6 RTT unfairness, reproduced from the settings checks/10.js uses (the page had not stated them):
// both Reno flows start at t = 0, 67-packet drop-tail queue, second flow +20 ms each way (RTT 80.6 ms), 60 s run,
// shares measured from delivered packets between 30 s and 60 s; seed 7 (irrelevant: no random loss).
function pair(dur, from, loss, seed, extra) {
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss }, flows: [{ algo: 'tcp', cc: 'reno', ...extra }, { algo: 'tcp', cc: 'reno', extraDelayMs: 20, ...extra }], duration: dur, seed, sampleMs: 50 });
  // delivered at time t: count inorder timestamps <= t (independent of the sampled series)
  const at = (fl, t) => fl.inorder.filter(x => x !== undefined && x <= t).length;
  const g = R.flows.map(fl => (at(fl, dur) - at(fl, from)) * 12000 / ((dur - from) * 1000));
  return { g, ratio: g[0] / g[1] };
}
const base = pair(60000, 30000, 0, 7, {});
console.log('§6 lockstep 60 s, 30–60 s:', base.g.map(x => f(x, 2)).join(' / '), 'ratio', f(base.ratio, 2));
console.log('   same with seed 1:', f(pair(60000, 30000, 0, 1, {}).ratio, 2), ' rbuf Infinity (window quirk unreachable?):', f(pair(60000, 30000, 0, 7, { rbuf: Infinity }).ratio, 2));
for (const [dur, from] of [[30000, 5000], [30000, 15000], [60000, 5000], [120000, 60000], [120000, 5000]]) console.log(`   window sensitivity: ${dur / 1000} s run, from ${from / 1000} s: ratio ${f(pair(dur, from, 0, 7, {}).ratio, 2)}`);
const rl = [1, 2, 3, 4, 5, 6, 7, 8].map(s => pair(60000, 30000, 0.001, s, {}).ratio).sort((a, b) => a - b);
console.log('§6 0.1% loss seeds 1–8:', rl.map(x => f(x, 2)).join(' '), 'median', f((rl[3] + rl[4]) / 2, 2));
const rl30 = [1, 2, 3, 4, 5, 6, 7, 8].map(s => pair(30000, 5000, 0.001, s, {}).ratio).sort((a, b) => a - b);
console.log('   (30 s run from 5 s, for comparison):', rl30.map(x => f(x, 2)).join(' '));

// Mathis toy, settings of checks/10.js: 1 Gbit/s, 20 ms each way, buffer 5000, rbuf 100000, 60 s, whole-run goodput
for (const p of [0.001, 0.003, 0.01]) {
  const model = 12000 / 0.0400 * Math.sqrt(1.5 / p) / 1e6, out = [];
  for (let s = 1; s <= 8; s++) {
    const R = NET.run({ link: { rateMbps: 1000, delayMs: 20, buffer: 5000, loss: p }, flows: [{ algo: 'tcp', cc: 'reno', rbuf: 100000 }], duration: 60000, seed: s });
    out.push(R.flows[0].goodputMbps);
  }
  const m = NET.mean(out);
  console.log(`Mathis p=${p}: model ${f(model, 2)}; toy seeds 1–8 ${out.map(x => f(x, 1)).join(' ')} mean ${f(m, 2)} (+${f(100 * (m / model - 1), 0)}%), seed 3 ${f(out[2], 2)} (+${f(100 * (out[2] / model - 1), 1)}%)`);
}
// window quirk: none of lesson 10's runs sets appRate, so unread stays 0 and the advertised window is constant;
// confirm the widget runs are unchanged with rbuf = Infinity
for (const [N, mode, q] of [[2, 'reno', 1], [3, 'none', 1], [6, 'none', 1], [4, 'reno', 0.25]]) {
  const a = run(N, mode, q).gp;
  const flows = []; for (let i = 0; i < N; i++) flows.push(mode === 'none' ? { algo: 'tcp', cc: 'fixed', window: 64, iw: 64, sack: false, dupThresh: 99, rto: 100, start: i * 2000, rbuf: Infinity } : { algo: 'tcp', cc: 'reno', start: i * 2000, rbuf: Infinity });
  const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: Math.round(67 * q) }, flows, duration: 30000, seed: 7, sampleMs: 50 });
  console.log(`quirk check ${mode} N=${N} q=${q}: goodput ${f(a, 3)} vs rbuf=Infinity ${f(R.flows.reduce((s, fl) => s + fl.delivered, 0) * 12000 / 30e6, 3)}`);
}
