// Independent recheck of lesson 09 (reviewer). Run from repo root.
// Part A: analytic numbers. Part B: an independent flow-control simulator written from the page's prose
// (one drop-tail bottleneck, lossless acks, fixed packets, no congestion window, window update on every read,
// SACK/RACK-style repair, RTO backstop), to compare with the page's own simulator.
// Known limit: this model ignores the stall option when the reader is instant (unread never grows), so compare
// stall + instant settings only with the page's own simulator.
'use strict';
const f = (x, d = 2) => x.toFixed(d);
console.log('--- A: analytic');
const rttLab = 40.6, rttFar = 100 + 0.12;
console.log('5 Mbit/s =', f(5 / 12, 4), 'pkt/ms; window', f(5 / 12 * rttLab, 2), 'unread', f(100 - 5 / 12 * rttLab, 1));
console.log('BDP lab', f(20e3 * rttLab / 12000, 2), 'pkts', f(20e6 * rttLab / 1000 / 8 / 1000, 1), 'KB; far', f(100e3 * rttFar / 12000, 1), 'pkts', f(100e6 * rttFar / 1000 / 8 / 1e6, 3), 'MB');
console.log('65535 B / RTT: lab', f(65535 * 8 / rttLab / 1000, 3), 'far', f(65535 * 8 / rttFar / 1000, 3), 'at 100 ms', f(65535 * 8 / 100 / 1000, 3));
console.log('43 pkts / RTT: lab', f(43 * 12000 / rttLab / 1000, 3), 'far', f(43 * 12000 / rttFar / 1000, 3), '43 x 1500 =', 43 * 1500);
console.log('65535 x 2^14 =', 65535 * 2 ** 14, '; 2^30 B over 100 ms =', f(2 ** 30 * 8 / 0.1 / 1e9, 1), 'Gbit/s');
console.log('10G x 100 ms =', 1e10 * 0.1 / 8 / 1e6, 'MB; shift 10/11:', f(65535 * 2 ** 10 / 1e6, 1), f(65535 * 2 ** 11 / 1e6, 1), 'MB; far path shift 4/5:', f(65535 * 16 / 1e6, 3), f(65535 * 32 / 1e6, 3), 'MB');
console.log('8 MiB / 200 ms =', f(8 * 2 ** 20 * 8 / 0.2 / 1e6, 1), 'Mbit/s; decimal 8 MB:', f(8e6 * 8 / 0.2 / 1e6, 1));
console.log('pipe+queue lab', f(20e3 * rttLab / 12000 + 67, 1), 'far', f(100e3 * rttFar / 12000 + 833, 1), '1000/pipe', f(1000 / (20e3 * rttLab / 12000), 1));

console.log('--- B: independent simulator');
function sim(o) {
  const ser = 12 / o.rate, d = o.delay, B = o.queue, rbuf = o.rbuf, app = o.app, dur = o.dur || 10000;
  const ev = []; let k = 0;
  const push = (t, type, x) => { x.t = t; x.type = type; x.k = k++; let i = ev.length; ev.push(x); while (i > 0) { const p = (i - 1) >> 1; if (ev[p].t < x.t || (ev[p].t === x.t && ev[p].k < x.k)) break; ev[i] = ev[p]; i = p; } ev[i] = x; };
  const pop = () => { const top = ev[0], last = ev.pop(); if (ev.length) { let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i, x = last; if (l < ev.length && (ev[l].t < x.t || (ev[l].t === x.t && ev[l].k < x.k))) { m = l; x = ev[l]; } if (r < ev.length && (ev[r].t < x.t || (ev[r].t === x.t && ev[r].k < x.k))) m = r; if (m === i) break; ev[i] = ev[m]; i = m; } ev[i] = last; } return top; };
  let now = 0;
  // bottleneck
  const q = []; let busy = false, drops = 0;
  // sender
  let una = 0, nxt = 0, edge = rbuf, sentAt = [], sacked = [], lostQ = [], inLost = [], rackT = -1, rtx = 0, sent = 0, highest = -1;
  let srtt = 0, rttv = 0, rto = 1000, tok = 0, maxFlight = 0;
  // receiver
  let exp = 0, ooo = new Set(), unread = 0, reading = false, lastEdge = rbuf, zero = 0, delivered = [], advZeroNow = false;
  const S = { adv: [], fl: [], buf: [] };
  function arm() { tok++; push(now + rto, 'to', { tok }); }
  function send(s, isR) { sent++; if (isR) rtx++; sentAt[s] = now; if (s > highest) highest = s; arrive({ s, tx: now }); }
  function arrive(p) { if (!busy) { busy = true; push(now + ser, 'dep', { p }); } else if (q.length >= B) drops++; else q.push(p); }
  function flight() { let n = 0; for (let s = una; s < nxt; s++) if (!sacked[s] && !inLost[s]) n++; return n; }
  function trySend() {
    while (lostQ.length) { const s = lostQ.shift(); if (sacked[s] || s < una) { inLost[s] = false; continue; } inLost[s] = false; send(s, true); if (s === una) arm(); }
    while (nxt < edge) { send(nxt, sentAt[nxt] !== undefined); nxt++; }
    maxFlight = Math.max(maxFlight, nxt - una);
    if (nxt > una && !tokArmed) { arm(); tokArmed = true; }
  }
  let tokArmed = false;
  function adv() { return Math.max(0, rbuf - unread); }
  function ack(s, tx) { const e = exp + adv(); if (e - exp === 0 && !advZeroNow) { zero++; advZeroNow = true; } if (e - exp > 0) advZeroNow = false; lastEdge = e; push(now + d, 'ack', { a: exp, s, tx, e }); }
  function canRead() { return !(o.stall && now >= o.stall[0] && now < o.stall[1]); }
  function scheduleRead() { if (app === Infinity) return; if (!reading && unread > 0) { reading = true; const t = Math.max(now, o.stall && now >= o.stall[0] && now < o.stall[1] ? o.stall[1] : now) + 1 / app; push(t, 'read', {}); } }
  function deliver() { delivered.push(now); exp++; if (app !== Infinity) unread++; }
  function onRx(p) {
    if (p.s < exp || ooo.has(p.s)) { ack(p.s, p.tx); return; }
    if (p.s >= exp + adv()) { ack(-1, p.tx); return; } // beyond window: would be dropped (should not happen)
    if (p.s === exp) { deliver(); while (ooo.has(exp)) { ooo.delete(exp); deliver(); } } else ooo.add(p.s);
    ack(p.s, p.tx); scheduleRead();
  }
  function onRead() {
    reading = false;
    if (!canRead()) { reading = true; push(o.stall[1], 'read', {}); return; }
    if (unread > 0) unread--;
    if (exp + adv() >= lastEdge + 1) ack(-2, -1);
    if (unread > 0) { reading = true; push(now + 1 / app, 'read', {}); }
  }
  function onAck(m) {
    if (m.e > edge) edge = m.e;
    if (m.s >= 0 && !sacked[m.s]) { sacked[m.s] = true; if (m.tx > rackT) rackT = m.tx; }
    if (m.a > una) {
      const s = m.a - 1; if (sentAt[s] !== undefined && m.tx >= 0 && !wasR[s]) { const r = now - sentAt[s]; if (!srtt) { srtt = r; rttv = r / 2; } else { rttv = 0.75 * rttv + 0.25 * Math.abs(srtt - r); srtt = 0.875 * srtt + 0.125 * r; } rto = Math.max(200, srtt + 4 * rttv); }
      una = m.a; if (nxt < una) nxt = una; tokArmed = false; if (nxt > una) { arm(); tokArmed = true; }
    }
    for (let s = una; s < nxt; s++) if (!sacked[s] && !inLost[s] && sentAt[s] < rackT) { inLost[s] = true; lostQ.push(s); wasR[s] = true; }
    trySend();
  }
  const wasR = [];
  function onTo(m) { if (m.tok !== tok || una >= nxt) return; rto = Math.min(60000, rto * 2); for (let s = una; s < nxt; s++) if (!sacked[s] && !inLost[s]) { inLost[s] = true; lostQ.push(s); wasR[s] = true; } tokArmed = false; trySend(); if (!tokArmed && nxt > una) { arm(); tokArmed = true; } }
  push(0, 'go', {});
  for (let t = 0; t <= dur; t += 20) push(t, 'smp', {});
  while (ev.length) {
    const e = pop(); if (e.t > dur) break; now = e.t;
    if (e.type === 'go') trySend();
    else if (e.type === 'dep') { const p = e.p; push(now + d, 'rx', { p }); if (q.length) push(now + ser, 'dep', { p: q.shift() }); else busy = false; }
    else if (e.type === 'rx') onRx(e.p);
    else if (e.type === 'ack') onAck(e);
    else if (e.type === 'read') onRead();
    else if (e.type === 'to') onTo(e);
    else if (e.type === 'smp') { S.adv.push(lastEdge - exp); S.fl.push(nxt - una); S.buf.push(unread); }
  }
  const inWin = delivered.filter(t => t >= 2000 && t <= dur).length;
  const advMean = S.adv.slice(100).reduce((a, b) => a + b, 0) / (S.adv.length - 100);
  return { gp: inWin * 12000 / (dur - 2000) / 1000, drops, rtx, zero, advMean, S, maxFlight };
}
const APPS = [1, 2, 5, 10, 15, 20, 25, Infinity];
const PATHS = { lab: { rate: 20, delay: 20, queue: 67 }, far: { rate: 100, delay: 50, queue: 833 } };
function run(a, rbuf, p, stall) { return sim({ rate: PATHS[p].rate, delay: PATHS[p].delay, queue: PATHS[p].queue, rbuf, app: a === Infinity ? Infinity : a / 12, stall: stall ? [4000, 6000] : null }); }
const sh = (l, r) => console.log(l, `gp=${f(r.gp)} drops=${r.drops} rtx=${r.rtx} zero=${r.zero} meanAdv=${f(r.advMean, 1)} maxFlight=${r.maxFlight}`);
// §2 slow reader
{ const r = run(5, 100, 'lab', false); sh('§2 5 Mbit/s, 100, lab', r);
  const t = r.S.adv.findIndex(v => v <= 18); console.log('   adv first <=18 at sample', t, '=', t * 20, 'ms; buffer at 2 s', r.S.buf[100], 'adv at 2 s', r.S.adv[100]); }
sh('§2 stall 4-6 s, 5 Mbit/s, 100, lab', run(5, 100, 'lab', true));
for (const p of ['lab', 'far']) for (const b of [43, 100, 1000]) { sh(`instant ${p} rbuf ${b}`, run(Infinity, b, p, false)); }
sh('far 1000, 5 Mbit/s', run(5, 1000, 'far', false));
sh('far 1000, 1 Mbit/s', run(1, 1000, 'far', false));
for (const a of APPS) sh(`lab 100 a=${a}`, run(a, 100, 'lab', false));
module.exports = { sim, run };
