// Independent recheck of lesson 15 (reviewer), written from the page prose before reading checks/15.js.
const NET = require('../../../all_lessons/networking/netsim.js');
const N = 600, LOSS = [0, 0.005, 0.01, 0.02, 0.03, 0.04, 0.05];
const runCache = {};
function run(loss, seed) {
  const key = loss + ':' + seed;
  if (!runCache[key]) runCache[key] = NET.run({ link: { rateMbps: 20, delayMs: 20, buffer: 67, loss }, flows: [{ algo: 'tcp', cc: 'reno', count: N }], duration: 60000, seed });
  return runCache[key];
}
// my own delivery rules (not the page's code): deliver when all predecessors (global / same stream) have arrived
function stats(arr, K, layout) {
  const stream = i => layout === 'seq' ? Math.floor(i * K / N) : i % K;
  let wt = 0, wq = 0, ht = 0, hq = 0, last = 0;
  const dT = new Array(N), dQ = new Array(N), compT = Array(K).fill(0), compQ = Array(K).fill(0);
  for (let i = 0; i < N; i++) {
    if (arr[i] === undefined || !isFinite(arr[i])) throw new Error('packet ' + i + ' never arrived');
    let t = arr[i], q = arr[i];
    for (let j = 0; j < i; j++) { if (arr[j] > t) t = arr[j]; if (stream(j) === stream(i) && arr[j] > q) q = arr[j]; }
    dT[i] = t; dQ[i] = q;
    wt += t - arr[i]; wq += q - arr[i]; if (t - arr[i] > 1) ht++; if (q - arr[i] > 1) hq++;
    last = Math.max(last, arr[i]);
    compT[stream(i)] = Math.max(compT[stream(i)], t); compQ[stream(i)] = Math.max(compQ[stream(i)], q);
  }
  return { wt: wt / N, wq: wq / N, ht: ht / N, hq: hq / N, last, lastT: Math.max(...dT), lastQ: Math.max(...dQ), firstT: Math.min(...compT), firstQ: Math.min(...compQ) };
}
function avg(loss, K, layout) {
  const rs = []; for (let s = 1; s <= 20; s++) rs.push(stats(run(loss, 'quic-' + s).flows[0].arrive, K, layout));
  const m = f => rs.reduce((a, x) => a + x[f], 0) / rs.length;
  return { rs, wt: m('wt'), wq: m('wq'), ht: m('ht'), hq: m('hq') };
}
const p = (a) => `TCP ${a.wt.toFixed(1)} / QUIC ${a.wq.toFixed(1)} ms; held ${(100 * a.ht).toFixed(0)}% / ${(100 * a.hq).toFixed(0)}%`;
const d = avg(0.02, 8, 'rr');
console.log('2%, 8 rr, 20 seeds:', p(d));
console.log('  per-seed TCP range', Math.min(...d.rs.map(r => r.wt)).toFixed(1), '-', Math.max(...d.rs.map(r => r.wt)).toFixed(1),
  ' QUIC range', Math.min(...d.rs.map(r => r.wq)).toFixed(1), '-', Math.max(...d.rs.map(r => r.wq)).toFixed(1),
  ' flips', d.rs.filter(r => r.wq >= r.wt).length);
console.log('  seed quic-1: last arrival', d.rs[0].last.toFixed(1), ' last delivery TCP/QUIC', d.rs[0].lastT.toFixed(1), d.rs[0].lastQ.toFixed(1), ' first object TCP/QUIC', d.rs[0].firstT.toFixed(0), d.rs[0].firstQ.toFixed(0));
console.log('2%, K=1:', p(avg(0.02, 1, 'rr')));
console.log('2%, K=16:', p(avg(0.02, 16, 'rr')));
console.log('2%, K=4:', p(avg(0.02, 4, 'rr')));
console.log('2%, 8 seq:', p(avg(0.02, 8, 'seq')));
const z = avg(0, 8, 'rr'); console.log('0%, 8 rr:', p(z), ' queue drops at 0% (seed quic-1):', run(0, 'quic-1').dropsQueue, ' distinct drops over seeds?', new Set([1,2,3].map(s => run(0, 'quic-' + s).dropsQueue)).size);
for (const l of LOSS) console.log(`loss ${l * 100}% 8 rr: ${p(avg(l, 8, 'rr'))}`);
// last byte equal under both rules, every seed/setting?
let unequal = 0; for (const l of LOSS) for (let s = 1; s <= 20; s++) for (const K of [1, 4, 8, 16]) for (const y of ['rr', 'seq']) { const st = stats(run(l, 'quic-' + s).flows[0].arrive, K, y); if (Math.abs(st.lastT - st.lastQ) > 1e-9) unequal++; }
console.log('settings where last delivery differs between rules:', unequal);
console.log('900 KB', N * 1500 / 1000, ' 9/8 RTT lab', (9 / 8 * 40.6).toFixed(1), 'grace', (40.6 / 8).toFixed(1), ' 5/4', (5 / 4 * 40.6).toFixed(1));
for (const r of [40.6, 100, 200]) console.log('r', r, '3r', (3 * r).toFixed(1), '2r', (2 * r).toFixed(1), 'r', r);
console.log('ms per 1000 km RTT', (2 * 1000 / (299792.458 / 1.4682)).toFixed(2));
