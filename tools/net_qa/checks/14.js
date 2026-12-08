// checks/14.js — every number lesson 14 (the web over TCP: HTTP/1.1 and HTTP/2) quotes.
// Run from the repo root: node tools/net_qa/checks/14.js
'use strict';

// ---- the page-load model: identical to the page's inline script (ES5 there) ----
var RATE = 20, SER = 1500 * 8 / (RATE * 1000);       // lab bottleneck: 20 Mbit/s, 0.6 ms per 1,500-byte packet
var IW = 10, SETUP_RT = 2;                           // initial window 10 packets; TCP handshake + full TLS 1.3 = 2 round trips
// One response of n packets on a connection whose window is w, while `a` connections share the link equally.
// Returns time from the request leaving the client to the last packet arriving, as k round trips + x packet-times,
// and the window afterwards (slow start: +1 packet per packet acknowledged; no loss).
function resp(n, w, a, r) {
  var bdp = RATE * 1000 * r / 12000 / a, sa = SER * a, k = 1, x = 0, sent = 0;   // first byte one round trip after the request
  for (;;) {
    if (w >= bdp) { x += (n - sent) * sa; w += n - sent; return { k: k, x: x, w: w }; }   // pipe full: the rest streams at the share rate
    var send = Math.min(Math.floor(w), n - sent);
    sent += send;
    if (sent === n) { x += send * sa; w += send; return { k: k, x: x, w: w }; }
    k += 1; w += send;                                                                 // next round one round trip later
  }
}
// protocol: 'h1' (HTTP/1.1 on C connections, one request at a time each), 'h2' (all requests multiplexed on one),
// 'h10' (a new connection per object, one at a time). Returns total ms, round trips, packet-time ms, waterfall rows.
function page(proto, N, n, r, C) {
  var rows = [], k = 0, x = 0, i;
  if (proto === 'h2') {
    var q = resp(N * n, IW, 1, r);
    k = SETUP_RT + q.k; x = q.x;
    rows.push([{ s: 0, e: SETUP_RT * r, t: 'setup' }, { s: SETUP_RT * r, e: (SETUP_RT + 1) * r, t: 'wait' }, { s: (SETUP_RT + 1) * r, e: k * r + x, t: 'data', obj: N }]);
  } else if (proto === 'h10') {
    for (i = 0; i < N; i++) { var q1 = resp(n, IW, 1, r); k += SETUP_RT + q1.k; x += q1.x; }
  } else {
    var Ce = Math.min(C, N), per = [], w = IW, t = SETUP_RT * r, steps = Math.ceil(N / Ce);
    for (i = 0; i < Ce; i++) { per.push(Math.floor(N / Ce) + (i < N % Ce ? 1 : 0)); rows.push([{ s: 0, e: t, t: 'setup' }]); }
    k = SETUP_RT;
    for (var st = 0; st < steps; st++) {
      var a = 0; for (i = 0; i < Ce; i++) if (per[i] > st) a++;
      var q2 = resp(n, w, a, r);
      for (i = 0; i < Ce; i++) if (per[i] > st) { rows[i].push({ s: t, e: t + r, t: 'wait' }); rows[i].push({ s: t + r, e: t + q2.k * r + q2.x, t: 'data', obj: 1 }); }
      t += q2.k * r + q2.x; k += q2.k; x += q2.x; w = q2.w;
    }
  }
  return { ms: k * r + x, k: k, x: x, rows: rows };
}
module.exports = { page: page, resp: resp };
if (require.main !== module) return;

const f0 = v => v.toFixed(0), f1 = v => v.toFixed(1);
const SIZES = { 6: 4, 30: 20, 150: 100 };                  // object size KB (1,000 B) -> 1,500-byte packets
console.log(`model: ${RATE} Mbit/s, ${SER} ms per packet; object sizes ${Object.keys(SIZES).map(k => k + ' KB = ' + SIZES[k] + ' packets').join(', ')}`);
Object.keys(SIZES).forEach(k => { if (SIZES[k] !== Math.ceil(k * 1000 / 1500)) throw new Error('size'); });

// §1 a page (HTTP Archive 2024: 74 requests, 2,652 KB desktop median)
console.log(`§1 2,652 KB / 74 requests = ${f1(2652 / 74)} KB per request on average`);
[40, 100].forEach(r => console.log(`§1 r=${r}: 74 round trips one after another = ${f0(74 * r)} ms; 2,652 KB at 20 Mbit/s = ${f0(2652e3 * 8 / 20e6 * 1000)} ms of transmission`));
[40.6, 100].forEach(r => console.log(`§1 new connection, first byte after TCP 1 + TLS 1.3 1 + request 1 = 3 round trips: r=${r}: ${f1(3 * r)} ms`));
// slow start of one 30 KB object on a fresh connection
[40, 100].forEach(r => { const q = resp(20, IW, 1, r); console.log(`§1 one 30 KB object (20 packets) on a new connection, r=${r}: response takes ${q.k} round trips + ${f1(q.x)} ms; with setup ${f0((SETUP_RT + q.k) * r + q.x)} ms; ${SETUP_RT + q.k} round trips, ${f1(q.x)} ms of transmission`); });

// §2 new connection per object vs one persistent connection
console.log('§2 74 objects x 30 KB:');
[40, 100].forEach(r => {
  const a = page('h10', 74, 20, r, 1), b = page('h1', 74, 20, r, 1);
  console.log(`  r=${r}: new connection per object ${f0(a.ms)} ms (${a.k} RTs + ${f0(a.x)} ms); one persistent connection ${f0(b.ms)} ms (${b.k} RTs + ${f0(b.x)} ms)`);
});
{ const q1 = resp(20, IW, 1, 100), q2 = resp(20, q1.w, 1, 100); console.log(`§2 r=100: object 1 on a fresh window: ${q1.k} RTs, window after ${q1.w}; object 2: ${q2.k} RT + ${f0(q2.x)} ms`); }
console.log('§2 pipelining example: first response needs 300 ms of server time; responses must return in order, so each later response waits 300 ms behind it');

// §3 six connections
console.log(`§3 six connections: aggregate initial window ${6 * IW} packets = ${6 * IW * 1500} B vs one connection's ${IW} (${IW * 1500} B)`);
console.log(`§3 handshakes: 6 connections x 2 round trips = 12 round trips of handshaking, done in parallel: same 2 round trips of time`);
// §3/§5 the table
const TAB = [[10, 30], [74, 30], [150, 30], [74, 6], [74, 150]];
[40, 100].forEach(r => TAB.forEach(([N, kb]) => {
  const n = SIZES[kb], a = page('h1', N, n, r, 1), b = page('h1', N, n, r, 6), c = page('h2', N, n, r, 1);
  console.log(`§5 r=${r} N=${N} x ${kb} KB: HTTP/1.1x1 ${f0(a.ms)} (${a.k} RTs + ${f0(a.x)} ms) | x6 ${f0(b.ms)} (${b.k} RTs + ${f0(b.x)}) | HTTP/2 ${f0(c.ms)} (${c.k} RTs + ${f0(c.x)}) | bytes alone ${f0(N * n * SER)} ms | best ${[['1.1x1', a.ms], ['1.1x6', b.ms], ['h2', c.ms]].sort((p, q) => p[1] - q[1])[0][0]}`);
}));
// crossover: smallest N (30 KB, r=100 and 40) where HTTP/2 beats six connections
[20, 40, 100, 200].forEach(r => { let cross = null; for (let N = 5; N <= 150; N++) { if (page('h2', N, 20, r, 1).ms < page('h1', N, 20, r, 6).ms) { cross = N; break; } } console.log(`§5 r=${r}, 30 KB objects: HTTP/2 first beats six connections at N = ${cross}`); });
[6, 150].forEach(kb => [40, 100].forEach(r => { let cross = null; for (let N = 5; N <= 150; N++) { if (page('h2', N, SIZES[kb], r, 1).ms < page('h1', N, SIZES[kb], r, 6).ms) { cross = N; break; } } console.log(`§5 r=${r}, ${kb} KB objects: HTTP/2 first beats six connections at N = ${cross}`); }));
// the 10-object case in detail at r=100
{ const r = 100, h2 = page('h2', 10, 20, r, 1), h6 = page('h1', 10, 20, r, 6);
  console.log(`§5 r=100, 10 x 30 KB = 200 packets: HTTP/2 slow start rounds from 10: 10+20+40+80 = 150 after 4 rounds, the rest in round 5: ${h2.k} RTs + ${f0(h2.x)} ms = ${f0(h2.ms)}; six connections ${h6.k} RTs + ${f0(h6.x)} ms = ${f0(h6.ms)}`); }
console.log(`§5 lower bound for 74 x 30 KB = 1,480 packets at 20 Mbit/s: ${f0(1480 * SER)} ms of transmission`);

// §4 header compression arithmetic (headers sizes are assumptions)
const H = 500, Href = 50, NREQ = 74;
const raw = H * NREQ, comp = H + (NREQ - 1) * Href;
console.log(`§4 suppose ${H} B of headers per request: ${NREQ} requests = ${raw} B = ${Math.ceil(raw / 1500)} packets > IW ${IW}: requests need ${(() => { let w = IW, s = 0, k = 0; while (s < Math.ceil(raw / 1500)) { s += w; w *= 2; k++; } return k; })()} round trips to leave`);
console.log(`§4 if repeats cost ${Href} B each: ${comp} B = ${Math.ceil(comp / 1500)} packets: one flight; ${(100 * (1 - comp / raw)).toFixed(0)}% fewer header bytes`);

// §6 one connection, one byte order
const P = 74 * 20;
[0.001, 0.01].forEach(p => console.log(`§6 ${P} packets, loss ${p * 100}%: expected losses ${f1(P * p)}; P(at least one) = ${(100 * (1 - Math.pow(1 - p, P))).toFixed(1)}%`));
console.log(`§6 one loss: HTTP/2's single window halves (100% -> 50% of the aggregate); six equal connections: one of six halves -> ${(100 * (5 + 0.5) / 6).toFixed(1)}% of the aggregate`);

// widget timing
let t0 = process.hrtime.bigint();
for (const r of [20, 40, 100, 200]) for (const kb of [6, 30, 150]) for (let N = 5; N <= 150; N++) { page('h1', N, SIZES[kb], r, 1); page('h1', N, SIZES[kb], r, 6); page('h2', N, SIZES[kb], r, 1); }
console.log(`widget: every setting (4 x 3 x 146 x 3 protocols) computed in ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms`);
// widget default readouts: N=74, r=100, 30 KB
{ const r = 100, floor = 74 * 20 * SER; ['h1:1', 'h1:6', 'h2:1'].forEach(s => { const [p, C] = s.split(':'), g = page(p, 74, 20, r, +C); console.log(`widget default ${s}: ${f0(g.ms)} ms; round trips on the critical path ${g.k}; bytes alone ${f0(floor)} ms, so ${f0(g.ms - floor)} ms (${f0(100 * (g.ms - floor) / g.ms)}%) is waiting; connections ${p === 'h2' ? 1 : C}; handshakes ${p === 'h2' ? 1 : C} x 2 round trips`); }); }
// §3 per-flow fairness: six flows against one other flow (equal round trips) at a shared bottleneck
console.log(`§3 six connections vs one other connection, equal RTTs: browser share 6/7 = ${(100 * 6 / 7).toFixed(1)}%`);
// §4 the HTTP/2 rounds at r = 100 ms, 74 x 30 KB
{ const r = 100, bdp = RATE * 1000 * r / 12000; let w = IW, sent = 0, k = 1, rounds = [];
  while (w < bdp) { const s = Math.min(w, 1480 - sent); rounds.push(s); sent += s; w += s; k++; }
  console.log(`§4 r=100: pipe ${f1(bdp)} packets; slow-start rounds ${rounds.join(', ')} (${sent} packets) then ${1480 - sent} packets at full rate = ${f0((1480 - sent) * SER)} ms; page 74 x 30 KB = ${74 * 30} KB`); }
console.log(`§3 74 objects over 6 connections: ${74 % 6} connections carry ${Math.ceil(74 / 6)}, ${6 - 74 % 6} carry ${Math.floor(74 / 6)}`);
console.log(`prompt: 2,652 KB = ${(2652 / 1000).toFixed(1)} MB at 20 Mbit/s = ${(2652e3 * 8 / 20e6).toFixed(1)} s; 35.8 KB ~ 36 KB; 74 x 100 ms = ${(74 * 0.1).toFixed(1)} s`);
// §3 caveat quoted from lesson 10 (RULING 5): same runs as checks/10.js, recomputed here
{
  const NET = require('../../../all_lessons/networking/netsim.js');
  const rttPair = (extra, loss, seed) => {
    const R = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss: loss }, flows: [{ algo: 'tcp', cc: 'reno' }, { algo: 'tcp', cc: 'reno', extraDelayMs: extra }], duration: 60000, seed: seed, sampleMs: 100 });
    const g = R.flows.map(f => { const s = f.series, k = s.length / 2; return (s[2 * (k - 1) + 1] - s[2 * (k - 301) + 1]) * 12000 / 30e6; });
    return g[0] / g[1];
  };
  const rs = [1, 2, 3, 4, 5, 6, 7, 8].map(s => rttPair(20, 0.001, s)).sort((a, b) => a - b);
  console.log(`§3 lesson 10's caveat: 41 vs 81 ms lockstep drop-tail ${rttPair(20, 0, 7).toFixed(1)}x; with 0.1% random loss, 8 seeds ${rs[0].toFixed(1)}–${rs[7].toFixed(1)}x`);
}
// reviewer: the 6 KB crossover is not monotonic; print where HTTP/2 wins and from which N it stays ahead
[[20, 40], [20, 100], [4, 40], [4, 100]].forEach(([n, r]) => {
  const win = []; for (let N = 5; N <= 150; N++) win.push(page('h2', N, n, r, 1).ms < page('h1', N, n, r, 6).ms);
  let from = 151; for (let N = 150; N >= 5 && win[N - 5]; N--) from = N;
  const wins = []; for (let N = 5; N < from; N++) if (win[N - 5]) wins.push(N);
  console.log(`§5 r=${r}, ${n * 1.5} KB objects: HTTP/2 ahead for every N from ${from}; earlier wins at N = ${wins.join(', ') || 'none'}`);
});
