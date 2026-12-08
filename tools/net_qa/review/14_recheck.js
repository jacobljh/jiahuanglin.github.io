// Independent recheck of lesson 14 (reviewer). Written from the page prose, before reading checks/14.js.
// Model (page §1): 20 Mbit/s bottleneck, 0.6 ms/packet, RTT r, IW 10, +1 packet per packet acked,
// pipe full -> stream at (equal share of) link rate; 2 handshake RTTs; no loss; requests instant.
const SER = 0.6;
const f1 = x => x.toFixed(1), f0 = x => Math.round(x).toLocaleString('en-US');

// my own round model: returns {rounds, extra ms, final window}
function fetch(n, w, share, r) {
  const pipe = r / SER / share;            // packets per connection that fill its share of the pipe
  let rounds = 0, left = n;
  while (true) {
    rounds++;                              // this round's data starts arriving rounds*r after request
    if (w >= pipe) return { rounds, ms: left * SER * share, w: w + left };
    const s = Math.min(Math.floor(w), left);
    left -= s;
    if (left === 0) return { rounds, ms: s * SER * share, w: w + s };
    w += s;
  }
}
function h2(N, n, r) { const q = fetch(N * n, 10, 1, r); return { ms: (2 + q.rounds) * r + q.ms, rt: 2 + q.rounds }; }
function h1(N, n, r, C) {
  C = Math.min(C, N);
  const queues = Array.from({ length: C }, (_, i) => Math.floor(N / C) + (i < N % C ? 1 : 0));
  let t = 2 * r, rt = 2, w = 10;
  for (let step = 0; step < queues[0]; step++) {
    const active = queues.filter(q => q > step).length;
    const q = fetch(n, w, active, r);
    t += q.rounds * r + q.ms; rt += q.rounds; w = q.w;
  }
  return { ms: t, rt };
}
function fresh(N, n, r) { const q = fetch(n, 10, 1, r); return { ms: N * ((2 + q.rounds) * r + q.ms), rt: N * (2 + q.rounds) }; }

console.log('§1 KB/request', (2652 / 74).toFixed(1), ' 2652 KB at 20 Mbit/s ms', f0(2652e3 * 8 / 20e6 * 1000));
console.log('§1 74 RTT at 40 / 100', 74 * 40, 74 * 100, ' 3r lab(40.6)', f1(3 * 40.6), ' 3r 100', 300);
const one = fetch(20, 10, 1, 100);
console.log('§1 one object fresh @100', (2 + one.rounds) * 100 + one.ms, 'rounds', 2 + one.rounds);
const fr = fresh(74, 20, 100); console.log('§1 new conn per object', f0(fr.ms), 'rt', fr.rt, 'MB', 74 * 30 / 1000);
const a = fetch(20, 10, 1, 100); console.log('§2 window after 1st object', a.w, ' next fetch', JSON.stringify(fetch(20, 30, 1, 100)));
for (const [N, n, r] of [[10, 20, 100], [74, 20, 100], [150, 20, 100], [74, 4, 100], [74, 100, 100], [74, 20, 40]]) {
  const A = h1(N, n, r, 1), B = h1(N, n, r, 6), C = h2(N, n, r), fl = N * n * SER;
  console.log(`table ${N}x${n * 1.5}KB r=${r}: h1x1 ${f0(A.ms)} (${A.rt} rt)  h1x6 ${f0(B.ms)} (${B.rt} rt)  h2 ${f0(C.ms)} (${C.rt} rt)  floor ${f0(fl)}  wait% ${[A, B, C].map(z => (100 * (z.ms - fl) / z.ms).toFixed(0)).join('/')}`);
}
// crossover: smallest N from which HTTP/2 beats six connections (and stays ahead)
for (const [n, r] of [[20, 40], [20, 100], [20, 20], [20, 200], [4, 100], [4, 40], [4, 20], [100, 100]]) {
  const wins = []; for (let N = 5; N <= 150; N++) wins.push(h2(N, n, r).ms < h1(N, n, r, 6).ms);
  const first = wins.indexOf(true) + 5; let last = -1; for (let i = 0; i < wins.length; i++) if (!wins[i]) last = i + 5;
  console.log(`crossover n=${n} r=${r}: first win N=${first}, last loss N=${last}`);
}
// HPACK
console.log('HPACK 74x500', 74 * 500, 'pkts', Math.ceil(74 * 500 / 1500), ' compressed', 500 + 73 * 50, 'pkts', Math.ceil((500 + 73 * 50) / 1500), 'saving%', (100 * (1 - (500 + 73 * 50) / 37000)).toFixed(1));
// rounds to send 25 request packets from IW 10
{ let w = 10, s = 0, k = 0; while (s < 25) { s += w; w *= 2; k++; } console.log('request rounds for 25 pkts', k); }
// loss
console.log('§6 pkts', 74 * 20, ' P(>=1 loss @0.1%)', (100 * (1 - Math.pow(0.999, 1480))).toFixed(1), ' E[loss@1%]', (0.01 * 1480).toFixed(1), ' 6-conn agg after one halving', (100 * 5.5 / 6).toFixed(1));
console.log('§3 6/7', (100 * 6 / 7).toFixed(1), ' 60 pkts bytes', 60 * 1500, ' queues', 74 / 6);
// pipe at 100 ms, H2 round breakdown
console.log('pipe@100', (100 / SER).toFixed(1), ' h2 1480 remaining after 310:', 1480 - 310, (1170 * 0.6));
// detail of the 6 KB crossover (non-monotonic?)
for (const r of [100, 40]) { let s = ''; for (let N = 5; N <= 20; N++) s += `${N}:${Math.round(h2(N, 4, r).ms)}/${Math.round(h1(N, 4, r, 6).ms)} `; console.log('6KB r=' + r, s); }
