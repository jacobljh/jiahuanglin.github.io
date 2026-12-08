// checks/17.js — every number lesson 17 (capstone: loading a page) quotes.
// Run from the repo root: node tools/net_qa/checks/17.js
// The budget model is extracted verbatim from the page (between `// <budget>` markers) and run here with netsim.js,
// so the prose, the tables and the widget all come from one function. The widget is then driven through dom_probe.
'use strict';
const fs = require('fs'), path = require('path');
const NET = require('../../../all_lessons/networking/netsim.js');
const c14 = require('./14.js');                          // lesson 14's own model (page / resp), for the six-connection row
const PAGE = path.join(__dirname, '../../../all_lessons/networking/17_capstone.html');
const html = fs.readFileSync(PAGE, 'utf8');
const m = /\/\/ <budget>([\s\S]*?)\/\/ <\/budget>/.exec(html);
if (!m) throw new Error('no <budget> block in the page');
const M = new Function('NET', m[1] + '; return { budget: budget, resp: resp, lossPenalty: lossPenalty, toyLast: toyLast, levers: levers };')(NET);

const f0 = v => Math.round(v).toLocaleString('en-US'), f1 = v => v.toFixed(1), pc = (v, d) => (100 * v).toFixed(d === undefined ? 1 : d) + '%';
const W = (o, ch) => Object.assign({}, o, ch);
const PH = ['dns', 'setup', 'first', 'server', 'slow', 'bytes', 'loss'];
let fails = 0;
function expect(label, got, want) { const ok = got === want; if (!ok) fails++; console.log(`${ok ? '  ok ' : '  BAD'} ${label}: ${got}${ok ? '' : ' (want ' + want + ')'}`); }

// ---- the four visits ----
const A = { rtt: 100, rate: 20, objects: 74, loss: 0, dns: 'cold', proto: 'tcp', hit: -1, queue: 0 };
const B = W(A, { hit: 0.9 }), C = W(B, { dns: 'cached', proto: 'zero' }), D = W(A, { loss: 0.01 });
const V = { A, B, C, D }, NAMES = { A: 'cold, far origin', B: 'cold, CDN edge', C: 'returning, edge, 0-RTT', D: 'far origin, 1% loss' };
const BV = {};
for (const k in V) {
  const b = M.budget(V[k]); BV[k] = b;
  const sum = PH.reduce((s, p) => s + b[p], 0);
  if (Math.abs(sum - b.total) > 1e-9) throw new Error('phases do not sum to the total');
  console.log(`§3 table ${k} (${NAMES[k]}): ${PH.map(p => p + ' ' + f0(b[p])).join(' | ')} | total ${f0(b.total)} (phases sum ${f0(sum)}); round trips on the connection ${b.rounds}`);
  // rounded phases must also sum to the rounded total as printed in the table
  const rs = PH.reduce((s, p) => s + Math.round(b[p]), 0);
  if (rs !== Math.round(b.total)) console.log(`  note: rounded phases sum to ${rs}, total rounds to ${Math.round(b.total)}`);
}
const share = b => ({ rt: (b.dns + b.setup + b.first + b.slow) / b.total, by: b.bytes / b.total });
console.log(`§3 A: round trips (DNS + setup + request + slow start) ${f0(BV.A.dns + BV.A.setup + BV.A.first + BV.A.slow)} ms = ${pc(share(BV.A).rt)}; bytes ${f0(BV.A.bytes)} = ${pc(share(BV.A).by)}; 8 round trips = 2 handshakes + request + ${BV.A.rounds - 3} slow-start rounds`);
console.log(`§3 B: round trips ${f0(BV.B.dns + BV.B.setup + BV.B.first + BV.B.slow)} ms = ${pc(share(BV.B).rt)}; bytes ${f0(BV.B.bytes)} = ${pc(share(BV.B).by)}`);
console.log(`§3 C: bytes ${f0(BV.C.bytes)} of ${f0(BV.C.total)}; B - C = ${f0(BV.B.total - BV.C.total)} (DNS ${f0(BV.B.dns - BV.C.dns)} + setup ${f0(BV.B.setup - BV.C.setup)})`);
console.log(`§3 pipe at 100 ms: ${f1(20000 * 100 / 12000)} packets; at 10 ms: ${f1(20000 * 10 / 12000)}; slow-start rounds (k) at 100: ${M.resp(1480, 10, 1, 100, 20).k}, at 10: ${M.resp(1480, 10, 1, 10, 20).k}`);
console.log(`§3 bytes alone: 1,480 x 0.6 = ${f0(1480 * 0.6)} ms; page 74 x 30 KB = ${74 * 30} KB = ${74 * 20} packets`);
console.log(`§3 mean miss line at 90% hits: 0.1 x (100 + 50) = ${f0(0.1 * 150)} ms`);
console.log(`§3 P(at least one of 74 objects misses): 90% hits ${pc(1 - Math.pow(0.9, 74), 2)}, 98% hits ${pc(1 - Math.pow(0.98, 74))}`);

// ---- §2 conventions ----
console.log(`§2 100 ms round trip = fibre floor for ${f0(100 / 1000 * (299792.458 / 1.4682) / 2)} km; 10 ms edge = ${f0(10 / 1000 * (299792.458 / 1.4682) / 2)} km each way`);
console.log(`§2 lesson 13's tally: 95 + 3 x 40.6 = ${f1(95 + 3 * 40.6)} ms; this lesson's convention: 95 + 3 x 40 + 0.6 (one packet) = ${f1(95 + 3 * 40 + 0.6)} ms`);
for (const rt of [100, 10]) { const q = M.resp(1480, 10, 1, rt, 20); console.log(`§2 toy vs model, no loss, r=${rt}: model ${f1(q.k * rt + q.x)} ms, toy ${f1(M.toyLast(1480, rt, 20, 0, 'page-0'))} ms`); }

// ---- §4 loss ----
const mathis = (rttMs, p) => 1500 * 8 / (rttMs / 1000) * Math.sqrt(1.5 / p);
console.log(`§4 Mathis at 100 ms, 1%: ${(mathis(100, 0.01) / 1e6).toFixed(2)} Mbit/s; the page's ${1480 * 12000 / 1e6} Mbit at that rate: ${f1(1480 * 12000 / mathis(100, 0.01))} s`);
{ const base = M.toyLast(1480, 100, 20, 0, 'page-0'), xs = [];
  for (let i = 1; i <= 10; i++) xs.push(M.toyLast(1480, 100, 20, 0.01, 'page-' + i) - base);
  console.log(`§4 D loss repair per seed: ${xs.map(f0).join(', ')}; mean ${f0(NET.mean(xs))}; range ${f0(Math.min(...xs))}–${f0(Math.max(...xs))}; transfer ${f1((M.resp(1480, 10, 1, 100, 20).k * 100 + M.resp(1480, 10, 1, 100, 20).x + NET.mean(xs)) / 1000)} s instead of ${f1(base / 1000)}`); }
{ // buffer robustness (same seeds, same rule; only the queue size changes)
  const tl = (buf, loss, seed) => { const R = NET.run({ link: { rateMbps: 20, delayMs: 50, buffer: buf, loss: loss }, flows: [{ algo: 'tcp', cc: 'reno', count: 1480 }], duration: 900000, sampleMs: 5000, seed: seed }); let l = 0; R.flows[0].inorder.forEach(t => { l = Math.max(l, t); }); return 50 + l; };
  const pens = [67, 167, 1000].map(buf => { const b0 = tl(buf, 0, 'page-0'); let s = 0; for (let i = 1; i <= 10; i++) s += tl(buf, 0.01, 'page-' + i) - b0; return s / 10; });
  console.log(`§4 1% at 100 ms, buffers 67 / 167 / 1,000 packets: mean loss repair ${pens.map(f0).join(' / ')} ms (range ${f0(Math.min(...pens))}–${f0(Math.max(...pens))})`);
}
const A01 = M.budget(W(A, { loss: 0.001 }));
console.log(`§4 A at 0.1%: loss repair ${f0(A01.loss)} ms vs the connection's round trips (setup + request + slow start) ${f0(A01.setup + A01.first + A01.slow)} ms`);
console.log(`§4 D with 5x rate: saves ${f0(BV.D.total - M.budget(W(D, { rate: 100 })).total)} ms`);
console.log(`§4 edge (10 ms): 1% loss repair ${f0(M.budget(W(B, { loss: 0.01 })).loss)} ms; 0.1% ${f0(M.budget(W(B, { loss: 0.001 })).loss)} ms`);
console.log(`§4 lost SYN or SYN-ACK at 1%: 1 - 0.99^2 = ${pc(1 - 0.99 * 0.99, 2)}; waits the initial RTO of 1 s (RFC 6298; Linux TCP_TIMEOUT_INIT)`);

// ---- §5 lever table ----
const LEV = [['a link 5x faster', o => W(o, { rate: o.rate * 5 })], ['CDN edge 90%', o => W(o, { hit: 0.9 })], ['QUIC', o => W(o, { proto: 'quic' })],
  ['0-RTT', o => W(o, { proto: 'zero' })], ['DNS cached', o => W(o, { dns: 'cached' })], ['CoDel', o => W(o, { queue: Math.min(o.queue, 5) })]];
for (const k of ['A', 'B', 'D']) {
  const t = BV[k].total;
  console.log(`§5 ${k} (${f0(t)} ms): ` + LEV.map(([n, fn]) => `${n} ${(M.budget(fn(V[k])).total - t) === 0 ? '0' : f0(M.budget(fn(V[k])).total - t)}`).join(' | '));
}
[[100, 'A, D'], [10, 'B']].forEach(([r, k]) => console.log(`§5 six HTTP/1.1 connections minus HTTP/2 (lesson 14's model, 74 x 30 KB) at r=${r} (${k}): ${f0(c14.page('h1', 74, 20, r, 6).ms - c14.page('h2', 74, 20, r, 1).ms)} ms`));
console.log(`§5 10 objects at 100 ms: six connections minus HTTP/2 = ${f0(c14.page('h1', 10, 20, 100, 6).ms - c14.page('h2', 10, 20, 100, 1).ms)} ms`);
{ const q161 = M.budget(W(A, { queue: 161 })), q40 = M.budget(W(A, { queue: 40 })), q5 = M.budget(W(A, { queue: 5 }));
  console.log(`§5 A with a 161 ms queue: ${f0(q161.total)} ms (round trips on the connection ${q161.rounds}, pipe ${f0(20000 * 261 / 12000)} packets); with 5 ms: ${f0(q5.total)} (saves ${f0(q161.total - q5.total)}); with 40 ms: ${f0(q40.total)} (CoDel saves ${f0(q40.total - q5.total)})`); }
console.log(`§5 B: bytes share ${pc(share(BV.B).by, 0)}`);
// §3 widget note: dragging the origin round trip by 10 ms on visit A
{ const a110 = M.budget(W(A, { rtt: 110 })), a90 = M.budget(W(A, { rtt: 90 }));
  console.log(`§3 note: A at 90 / 100 / 110 ms: ${f0(a90.total)} / ${f0(BV.A.total)} / ${f0(a110.total)} ms (rounds ${a90.rounds} / ${BV.A.rounds} / ${a110.rounds}); +10 ms -> +${f0(a110.total - BV.A.total)}, -10 ms -> ${f0(a90.total - BV.A.total)}`); }

// ---- §6 map numbers (recomputed) ----
const v = 299792.458 / 1.4682;
console.log(`§6 1: ${(1e6 / v).toFixed(2)} µs/km; lab pipe ${f1(20e6 * 0.0406 / 12000)} packets | 2: stuffing 2/256 = ${pc(2 / 256, 2)}, worst x2 | 3: 1/(2e) = ${pc(1 / (2 * Math.E))}, 1/e = ${pc(1 / Math.E)}`);
console.log(`§6 4: 12,000 bits at 10 Gbit/s = ${(12000 / 10e9 * 1e6).toFixed(1)} µs | 5: 15 rounds x 30 s = ${15 * 30 / 60} min | 7: 12,000 bits / 40.6 ms = ${(12000 / 0.0406 / 1e6).toFixed(2)} Mbit/s`);
console.log(`§6 9: 65,535 B / 40.6 ms = ${(65535 * 8 / 0.0406 / 1e6).toFixed(1)} Mbit/s | 11: 1,000 x 0.6 = ${1000 * 0.6} ms | 12: 5+20+30+60 = ${5 + 20 + 30 + 60}, cached 5 | 13: floor(64,512 / (10/60 x 140)) = ${Math.floor(64512 / (10 / 60 * 140))}`);
console.log(`§6 16: 1 - 0.99^100 = ${pc(1 - Math.pow(0.99, 100))} | quoted, not computed: 74 requests (2024), 2011, about a million prefixes, about 2x CPU (2017), 1 s / 200 ms timer floors`);

// ---- widget timing ----
{ const t0 = process.hrtime.bigint(); M.budget(W(A, { objects: 150, rtt: 300, queue: 161, loss: 0.02 })); M.levers(W(A, { objects: 150, rtt: 300, queue: 161, loss: 0.02 }));
  console.log(`widget: worst setting (150 objects, 300 ms, 161 ms queue, 2% loss) with all lever runs in ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms (cached afterwards)`); }

// ---- widget oracle: drive the page's own widget and compare with the numbers above ----
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) { fails++; console.log('  BAD page problems: ' + page.problems.join('; ')); }
const LEVNAME = { A: 'a CDN edge, 90% hits: −615 ms', B: 'a link 5× faster: −692 ms', C: null, D: 'a CDN edge, 90% hits: −9,144 ms' };
for (const k of ['A', 'B', 'C', 'D']) {
  page.set('w17-s', k);
  const b = BV[k], best = M.levers(V[k]);
  expect(`widget ${k} page time`, page.text('w17-t'), f0(b.total) + ' ms');
  expect(`widget ${k} round trips`, page.text('w17-k'), b.rounds + ' (+ DNS)');
  expect(`widget ${k} shares`, page.text('w17-h'), pc(share(b).rt) + ' · ' + pc(share(b).by));
  expect(`widget ${k} lever`, page.text('w17-v'), best.name + ': −' + f0(best.save) + ' ms');
  if (LEVNAME[k]) expect(`widget ${k} lever as the prose names it`, page.text('w17-v'), LEVNAME[k]);
}
// settings the prose names
page.set('w17-s', 'A'); page.set('w17-q', '161'); expect('widget A + 161 ms queue', page.text('w17-t'), f0(M.budget(W(A, { queue: 161 })).total) + ' ms');
expect('widget A + 161 ms queue lever', page.text('w17-v'), 'CoDel (5 ms queue): −' + f0(M.budget(W(A, { queue: 161 })).total - M.budget(W(A, { queue: 5 })).total) + ' ms');
page.set('w17-q', '40'); expect('widget A + 40 ms queue', page.text('w17-t'), f0(M.budget(W(A, { queue: 40 })).total) + ' ms');
page.set('w17-q', '5'); expect('widget A + 5 ms queue', page.text('w17-t'), f0(M.budget(W(A, { queue: 5 })).total) + ' ms');
expect('widget scenario select switched to custom', page.value('w17-s'), 'X');
page.set('w17-s', 'A'); page.set('w17-l', '0.001'); expect('widget A + 0.1% loss', page.text('w17-t'), f0(A01.total) + ' ms');
page.set('w17-s', 'B'); page.set('w17-l', '0.01'); expect('widget B + 1% loss', page.text('w17-t'), f0(M.budget(W(B, { loss: 0.01 })).total) + ' ms');
page.set('w17-s', 'A'); page.set('w17-r', 110); expect('widget A at 110 ms', page.text('w17-t'), f0(M.budget(W(A, { rtt: 110 })).total) + ' ms');
page.set('w17-s', 'A'); page.set('w17-b', 100); expect('widget A at 100 Mbit/s', page.text('w17-t'), f0(M.budget(W(A, { rate: 100 })).total) + ' ms');
console.log(fails ? `widget oracle FAILED (${fails})` : 'widget oracle OK');
process.exitCode = fails ? 1 : 0;
