// Independent recheck of lesson 17 (capstone), written by the reviewer from the page's stated assumptions,
// without extracting or calling the page's budget code or checks/17.js. Run from the repo root:
//   node tools/net_qa/review/17_recheck.js
'use strict';
const path = require('path');
const NET = require('../../../all_lessons/networking/netsim.js');
const f0 = v => Math.round(v).toLocaleString('en-US'), f1 = v => v.toFixed(1), pc = (v, d = 1) => (100 * v).toFixed(d) + '%';
let bad = 0;
const eq = (label, got, want) => { const ok = got === want; if (!ok) bad++; console.log(`${ok ? '  ok ' : '  BAD'} ${label}: ${got}${ok ? '' : '  (page: ' + want + ')'}`); };

// ---------- the page's stated assumptions ----------
const PKT_BITS = 12000;                 // 1,500-byte packets
const OBJ_PKTS = 30000 / 1500;          // a 30 KB object (KB = 1,000 B) = 20 packets
const IW = 10;                          // initial window (RFC 6928)
const EDGE = 10, SERVER = 50;           // edge round trip (lesson 16's assumption), origin server time (assumption)
const DNS = { cold: 5 + 20 + 30 + 60, tld: 5 + 30 + 60, cached: 5 };   // lesson 12: stub, root, com, owner
const HANDSHAKES = { tcp: 2, quic: 1, zero: 0 };

// Slow start written as cumulative packets: after j full rounds the window is IW·2^j and IW·(2^j − 1) packets have
// gone. Returns {rounds, stream}: rounds counted from the request (the first one brings the first byte), stream =
// ms of packets clocked out at the link rate in the final, pipe-limited or last partial round.
function transfer(n, r, rate) {
  const pipe = rate * 1000 * r / PKT_BITS, s = PKT_BITS / (rate * 1000);
  for (let j = 0; ; j++) {
    const win = IW * Math.pow(2, j), gone = IW * (Math.pow(2, j) - 1);
    if (win >= pipe) return { rounds: j + 1, stream: (n - gone) * s, pipe };        // window covers the pipe
    if (gone + win >= n) return { rounds: j + 1, stream: (n - gone) * s, pipe };    // last round, page done
  }
}
function budget(o) {
  const rt = (o.hit < 0 ? o.rtt : EDGE) + o.queue, n = o.objects * OBJ_PKTS, t = transfer(n, rt, o.rate);
  const p = {
    dns: DNS[o.dns] + o.queue,
    setup: HANDSHAKES[o.proto] * rt,
    first: rt,
    server: o.hit < 0 ? SERVER : (1 - o.hit) * (o.rtt + SERVER),
    slow: (t.rounds - 1) * rt,
    bytes: t.stream,
    loss: o.loss ? lossRepair(n, rt, o.rate, o.loss).mean : 0,
  };
  p.total = Object.values(p).reduce((a, b) => a + b, 0);
  p.conn = HANDSHAKES[o.proto] + t.rounds; p.pipe = t.pipe;
  return p;
}

// ---------- toy loss runs, my own driver ----------
function lastInOrder(n, rt, rate, loss, seed, buffer = 1000) {
  const R = NET.run({ link: { rateMbps: rate, delayMs: rt / 2, buffer, loss }, flows: [{ algo: 'tcp', cc: 'reno', count: n }],
    duration: 900000, sampleMs: 5000, seed });
  const f = R.flows[0];
  let last = -1; for (let i = 0; i < n; i++) { if (f.inorder[i] === undefined) throw new Error('undelivered ' + seed); if (f.inorder[i] > last) last = f.inorder[i]; }
  return { t: rt / 2 + last, drops: R.dropsQueue, R };
}
const lossMemo = {};
function lossRepair(n, rt, rate, loss, buffer = 1000) {
  const key = [n, rt, rate, loss, buffer].join(':');
  if (lossMemo[key]) return lossMemo[key];
  const base = lastInOrder(n, rt, rate, 0, 'page-0', buffer).t, xs = [];
  for (let i = 1; i <= 10; i++) xs.push(lastInOrder(n, rt, rate, loss, 'page-' + i, buffer).t - base);
  return (lossMemo[key] = { mean: xs.reduce((a, b) => a + b, 0) / xs.length, xs, base });
}

const A = { rtt: 100, rate: 20, objects: 74, loss: 0, dns: 'cold', proto: 'tcp', hit: -1, queue: 0 };
const W = (o, ch) => Object.assign({}, o, ch);
const B = W(A, { hit: 0.9 }), C = W(B, { dns: 'cached', proto: 'zero' }), D = W(A, { loss: 0.01 });
const V = { A, B, C, D };
const PAGE = {   // the §3 table as printed
  A: [115, 200, 100, 50, 500, 702, 0, 1667], B: [115, 20, 10, 15, 10, 882, 0, 1052],
  C: [5, 0, 10, 15, 10, 882, 0, 922], D: [115, 200, 100, 50, 500, 702, 8790, 10457] };
const PH = ['dns', 'setup', 'first', 'server', 'slow', 'bytes', 'loss'];
const BV = {};
console.log('== §3 table');
for (const k of 'ABCD') {
  const b = BV[k] = budget(V[k]);
  const sum = PH.reduce((a, p) => a + b[p], 0);
  if (Math.abs(sum - b.total) > 1e-9) { bad++; console.log('  BAD phases do not sum'); }
  eq(`${k} phases`, PH.map(p => f0(b[p])).join(' / ') + ' = ' + f0(b.total), PAGE[k].slice(0, 7).map(f0).join(' / ') + ' = ' + f0(PAGE[k][7]));
  const rs = PH.reduce((a, p) => a + Math.round(b[p]), 0); eq(`${k} rounded phases sum to the rounded total`, rs, Math.round(b.total));
}
const rtShare = b => (b.dns + b.setup + b.first + b.slow) / b.total;
eq('A round-trip lines (DNS+setup+request+slow)', f0(BV.A.dns + BV.A.setup + BV.A.first + BV.A.slow) + ' ms ' + pc(rtShare(BV.A)), '915 ms 54.9%');
eq('A bytes share', pc(BV.A.bytes / BV.A.total), '42.1%');
eq('A round trips on the connection', BV.A.conn, 8);
eq('A slow-start rounds after the request', BV.A.slow / 100, 5);
eq('pipe at 100 / 10 ms', f1(BV.A.pipe) + ' / ' + f1(BV.B.pipe), '166.7 / 16.7');
eq('bytes alone 1,480 × 0.6', f0(74 * 20 * 0.6), '888');
eq('page size', `${74 * 30} KB, ${74 * 20} packets`, '2220 KB, 1480 packets');
eq('B round-trip lines', f0(BV.B.dns + BV.B.setup + BV.B.first + BV.B.slow) + ' ms ' + pc(rtShare(BV.B)), '155 ms 14.7%');
eq('B bytes share', pc(BV.B.bytes / BV.B.total) + ' (' + pc(BV.B.bytes / BV.B.total, 0) + ')', '83.8% (84%)');
eq('B response rounds (covers pipe in round 2)', transfer(1480, 10, 20).rounds + ' vs ' + transfer(1480, 100, 20).rounds, '2 vs 6');
eq('B mean miss line 0.1×(100+50)', f0(0.1 * (100 + 50)), '15');
eq('P(≥1 miss in 74) at 90% / 98%', pc(1 - Math.pow(0.9, 74), 2) + ' / ' + pc(1 - Math.pow(0.98, 74)), '99.96% / 77.6%');
eq('C saves vs B (cached lookup 110 + handshakes 20)', `${f0(DNS.cold - DNS.cached)} + ${f0(BV.B.setup - BV.C.setup)} = ${f0(BV.B.total - BV.C.total)}`, '110 + 20 = 130');
eq('C bytes of total', `${f0(BV.C.bytes)} of ${f0(BV.C.total)}`, '882 of 922');
{ const a110 = budget(W(A, { rtt: 110 })), a90 = budget(W(A, { rtt: 90 }));
  eq('drag origin RTT ±10 ms on A', `+${f0(a110.total - BV.A.total)} / ${f0(a90.total - BV.A.total)} (rounds ${a110.conn}/${a90.conn})`, '+80 / -74 (rounds 8/7)'); }

console.log('== §2 conventions');
const v = 299792.458 / 1.4682;
eq('100 ms RTT at the fibre floor, one way', f0(0.1 / 2 * v) + ' km', '10,210 km');
eq('lesson 13 tally 95 + 3×40.6', f1(95 + 3 * 40.6), '216.8');
eq('same in propagation convention 95 + 3×40 + 0.6 (first response packet)', f1(95 + 3 * 40 + 0.6), '215.6');
for (const [r, want] of [[100, '1,305 vs 1,302'], [10, '902.6 vs 902']]) {
  const toy = lastInOrder(1480, r, 20, 0, 'page-0'), t = transfer(1480, r, 20);
  const model = t.rounds * r + t.stream;
  eq(`toy vs model, no loss, r=${r}`, (r === 10 ? f1(toy.t) : f0(toy.t)) + ' vs ' + f0(model), want);
  const fl = toy.R.flows[0]; eq(`no-loss baseline r=${r}: queue drops, retransmissions`, toy.drops + ', ' + fl.retransmits, '0, 0');
}

console.log('== §4 loss');
const mathis = (rttMs, p) => PKT_BITS / (rttMs / 1000) * Math.sqrt(3 / (2 * p));
eq('Mathis 100 ms, 1%', (mathis(100, 0.01) / 1e6).toFixed(2) + ' Mbit/s', '1.47 Mbit/s');
eq('1,480 packets at that rate', f1(1480 * PKT_BITS / mathis(100, 0.01)) + ' s', '12.1 s');
console.log(`     info: Mathis at 10 ms, 1% = ${f1(mathis(10, 0.01) / 1e6)} Mbit/s (page: "ten times the 100 ms figure, most of the link's 20 Mbit/s")`);
{ const L = lossRepair(1480, 100, 20, 0.01);
  console.log('     per seed page-1..10: ' + L.xs.map(f0).join(', '));
  eq('D loss repair mean', f0(L.mean), '8,790');
  eq('D single-run range', f0(Math.min(...L.xs)) + ' to ' + f0(Math.max(...L.xs)), '4,958 to 11,392');
  const t = transfer(1480, 100, 20), model = t.rounds * 100 + t.stream;
  eq('D transfer, s', f1((model + L.mean) / 1000) + ' instead of ' + f1(model / 1000), '10.1 instead of 1.3');
  const g = 1480 * PKT_BITS / ((model + L.mean) / 1000) / 1e6; eq('toy goodput over the transfer above Mathis ("finishes sooner")', g > mathis(100, 0.01) / 1e6, true); console.log(`     info: toy ${g.toFixed(2)} Mbit/s vs formula 1.47`); }
{ const pens = [67, 167, 1000].map(b => lossRepair(1480, 100, 20, 0.01, b).mean);
  eq('buffers 67/167/1,000: mean repair', pens.map(f0).join(', '), '8,641, 8,723, 8,790'); }
{ const a01 = budget(W(A, { loss: 0.001 }));
  eq('A at 0.1%: loss repair vs connection round trips', f0(a01.loss) + ' vs ' + f0(a01.setup + a01.first + a01.slow), '897 vs 800'); }
eq('D with a 5× link saves', f0(BV.D.total - budget(W(D, { rate: 100 })).total), '54');
eq('edge 1% / 0.1% repair', f0(budget(W(B, { loss: 0.01 })).loss) + ' / ' + f0(budget(W(B, { loss: 0.001 })).loss), '261 / 1');
eq('lost SYN or SYN-ACK at 1%', pc(1 - 0.99 * 0.99, 2), '1.99%');

console.log('== §5 levers (each alone)');
const LEV = [['5× link', o => W(o, { rate: o.rate * 5 })], ['CDN 90%', o => W(o, { hit: 0.9 })], ['QUIC', o => W(o, { proto: 'quic' })],
  ['0-RTT', o => W(o, { proto: 'zero' })], ['DNS cached', o => W(o, { dns: 'cached' })], ['CoDel', o => W(o, { queue: Math.min(o.queue, 5) })]];
const TAB = { A: [-477, -615, -100, -200, -110, 0], B: [-692, 0, -10, -20, -110, 0], D: [-54, -9144, -100, -200, -110, 0] };
for (const k of ['A', 'B', 'D']) eq(`lever row ${k}`, LEV.map(([, fn]) => f0(budget(fn(V[k])).total - BV[k].total)).join(' '), TAB[k].map(f0).join(' '));
// six HTTP/1.1 connections (my own implementation of lesson 14's prose model): objects dealt round-robin, one request
// at a time per connection, windows carried over, connections in lockstep sharing the link equally.
function oneResp(n, w, share, r) {   // returns {k, x, w}
  const pipe = 20000 * r / PKT_BITS / share, s = 0.6 * share; let k = 1, sent = 0;
  while (true) {
    if (w >= pipe) return { k, x: (n - sent) * s, w: w + n - sent };
    const send = Math.min(Math.floor(w), n - sent);
    if (sent + send === n) return { k, x: send * s, w: w + send };
    sent += send; w += send; k++;
  }
}
function h1(N, n, r, C) {
  const per = Array.from({ length: Math.min(C, N) }, (_, i) => Math.floor(N / C) + (i < N % C ? 1 : 0));
  let t = 2 * r, w = IW;
  for (let st = 0; st < Math.max(...per); st++) { const a = per.filter(c => c > st).length, q = oneResp(n, w, a, r); t += q.k * r + q.x; w = q.w; }
  return t;
}
const h2 = (N, n, r) => { const q = oneResp(N * n, IW, 1, r); return (2 + q.k) * r + q.x; };
eq('six conns minus HTTP/2 at 100 / 10 ms (74 × 30 KB)', f0(h1(74, 20, 100, 6) - h2(74, 20, 100)) + ' / ' + f0(h1(74, 20, 10, 6) - h2(74, 20, 10)), '950 / 116');
eq('10 objects at 100 ms: HTTP/2 minus six conns', f0(h2(10, 20, 100) - h1(10, 20, 100, 6)) + ` (${f0(h1(10, 20, 100, 6))} vs ${f0(h2(10, 20, 100))})`, '146 (584 vs 730)');
{ const q161 = budget(W(A, { queue: 161 })), q40 = budget(W(A, { queue: 40 })), q5 = budget(W(A, { queue: 5 }));
  eq('A + 161 ms queue', f0(q161.total) + ` (pipe ${f0(q161.pipe)}, conn rounds ${q161.conn})`, '3,185 (pipe 435, conn rounds 9)');
  eq('A + 5 ms queue, saving', f0(q5.total) + ', ' + f0(q161.total - q5.total), '1,712, 1,473');
  eq('A + 40 ms queue, CoDel saving', f0(q40.total) + ', ' + f0(q40.total - q5.total), '2,027, 315');
  const others = LEV.slice(0, 5).map(([nm, fn]) => [nm, q161.total - budget(fn(W(A, { queue: 161 }))).total]);
  console.log('     other levers on A + 161 ms queue: ' + others.map(([nm, s]) => nm + ' −' + f0(s)).join(', '));
  eq('CoDel beats every other single change on A + 161', others.every(([, s]) => s < q161.total - q5.total), true);
  // "more than any other single change saves on the first visit" (A without a queue): best is CDN 615
  eq('1,473 > best lever on A alone (615)', q161.total - q5.total > 615, true); }
eq('161 ms = 268 × 0.6; 40 ms ≈ 67 × 0.6', f1(268 * 0.6) + ' / ' + f1(67 * 0.6), '160.8 / 40.2');

console.log('== §6 map');
eq('µs per km, lab pipe', (1e6 / v).toFixed(2) + ', ' + f1(20e6 * 0.0406 / PKT_BITS), '4.90, 67.7');
eq('stuffing 2/256', pc(2 / 256, 2), '0.78%');
eq('ALOHA maxima', pc(1 / (2 * Math.E)) + ' / ' + pc(1 / Math.E), '18.4% / 36.8%');
eq('1,500 B at 10 Gbit/s', (PKT_BITS / 10e9 * 1e6).toFixed(1) + ' µs', '1.2 µs');
eq('RIP count to infinity 15 × 30 s', 15 * 30 / 60 + ' min', '7.5 min');
eq('stop-and-wait 12,000 b / 40.6 ms', (PKT_BITS / 0.0406 / 1e6).toFixed(2), '0.30');
eq('65,535 B / 40.6 ms', f1(65535 * 8 / 0.0406 / 1e6), '12.9');
eq('1,000 × 0.6 ms', String(1000 * 0.6), '600');
eq('NAT hosts per address', String(Math.floor(64512 / (10 / 60 * 140))), '2764');
eq('1 − 0.99^100', pc(1 - Math.pow(0.99, 100)), '63.4%');

console.log('== widget driven through dom_probe');
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.join(__dirname, '../../../all_lessons/networking/17_capstone.html'));
if (page.problems.length) { bad++; console.log('  BAD problems: ' + page.problems.join('; ')); }
const lev = o => { let best = null; const t = budget(o).total, L = [['a link 5× faster', W(o, { rate: o.rate * 5 })]];
  if (o.hit < 0) L.push(['a CDN edge, 90% hits', W(o, { hit: 0.9 })]); else if (o.hit < 1) L.push(['every object an edge hit', W(o, { hit: 1 })]);
  if (o.proto === 'tcp') L.push(['QUIC', W(o, { proto: 'quic' })]); if (o.proto !== 'zero') L.push(['QUIC 0-RTT', W(o, { proto: 'zero' })]);
  if (o.dns !== 'cached') L.push(['the name in the resolver cache', W(o, { dns: 'cached' })]); if (o.queue > 5) L.push(['CoDel (5 ms queue)', W(o, { queue: 5 })]);
  for (const [nm, c] of L) { const s = t - budget(c).total; if (!best || s > best.s) best = { nm, s }; } return best.s > 0 ? best.nm + ': −' + f0(best.s) + ' ms' : 'none'; };
function check(label, o) {
  const b = budget(o);
  eq(`${label} page time`, page.text('w17-t'), f0(b.total) + ' ms');
  eq(`${label} round trips`, page.text('w17-k'), b.conn + ' (+ DNS)');
  eq(`${label} shares`, page.text('w17-h'), pc(rtShare(b)) + ' · ' + pc(b.bytes / b.total));
  eq(`${label} lever`, page.text('w17-v'), lev(o));
}
for (const k of 'ABCD') { page.set('w17-s', k); check('visit ' + k, V[k]); }
const named = [['A r=110', A, { 'w17-r': 110 }, { rtt: 110 }], ['A r=90', A, { 'w17-r': 90 }, { rtt: 90 }],
  ['A q=161', A, { 'w17-q': '161' }, { queue: 161 }], ['A q=40', A, { 'w17-q': '40' }, { queue: 40 }], ['A q=5', A, { 'w17-q': '5' }, { queue: 5 }],
  ['A 0.1%', A, { 'w17-l': '0.001' }, { loss: 0.001 }], ['B 1%', B, { 'w17-l': '0.01' }, { loss: 0.01 }], ['B 0.1%', B, { 'w17-l': '0.001' }, { loss: 0.001 }],
  ['A 100 Mbit/s', A, { 'w17-b': 100 }, { rate: 100 }], ['B 100 Mbit/s', B, { 'w17-b': 100 }, { rate: 100 }], ['D 100 Mbit/s', D, { 'w17-b': 100 }, { rate: 100 }],
  ['A QUIC', A, { 'w17-p': 'quic' }, { proto: 'quic' }], ['A cached DNS', A, { 'w17-d': 'cached' }, { dns: 'cached' }], ['D CDN 90%', D, { 'w17-c': '0.9' }, { hit: 0.9 }]];
for (const [label, base, sets, ch] of named) {
  page.set('w17-s', Object.keys(V).find(k => V[k] === base));
  for (const id in sets) page.set(id, sets[id]);
  check(label, W(base, ch));
}
eq('custom after a change', page.value('w17-s'), 'X');
// first range slider drives a readout
page.set('w17-s', 'A'); const t1 = page.text('w17-t'); page.set('w17-r', 200); const t2 = page.text('w17-t');
eq('first slider (origin RTT) changes page time', t1 !== t2, true);
console.log(bad ? `RECHECK: ${bad} mismatch(es)` : 'RECHECK: all numbers match');
process.exitCode = bad ? 1 : 0;
