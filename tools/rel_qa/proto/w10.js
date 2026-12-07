// w10.js — prototype for 10_hindu_traditions widget 「没有总部的网络」 + prose / self-check numbers.
// 200 villages on a ring, each linked to 2 neighbours on each side; H shared sites; each village linked to each site
// with probability p, drawn with a seeded LCG (seed 7) in the order h = 0..H−1, i = 0..199 (one draw per pair, so
// raising p only adds links). BFS from every village; avg shortest path between villages; share of pairs ≤ 3 steps.
// "拿掉最大的一个": delete the site with the most links (ties → lowest index).
'use strict';
const N = 200, NB = 2;
function lcg(seed) { let s = seed >>> 0; return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function build(H, p, seed = 7) {
  const adj = Array.from({ length: N + H }, () => []);
  const link = (a, b) => { adj[a].push(b); adj[b].push(a); };
  for (let i = 0; i < N; i++) for (let k = 1; k <= NB; k++) link(i, (i + k) % N);
  const rnd = lcg(seed);
  for (let h = 0; h < H; h++) for (let i = 0; i < N; i++) if (rnd() < p) link(i, N + h);
  return adj;
}
function biggest(adj, H) { let b = -1, best = -1; for (let h = 0; h < H; h++) if (adj[N + h].length > best) { best = adj[N + h].length; b = N + h; } return b; }
function stats(adj, dead) {
  let sum = 0, cnt = 0, w3 = 0, un = 0; const M = adj.length; const dist = new Int32Array(M), q = new Int32Array(M);
  for (let s = 0; s < N; s++) {
    dist.fill(-1); dist[s] = 0; let qh = 0, qt = 0; q[qt++] = s;
    while (qh < qt) { const u = q[qh++]; for (const v of adj[u]) if (v !== dead && dist[v] < 0) { dist[v] = dist[u] + 1; q[qt++] = v; } }
    for (let t = 0; t < N; t++) if (t !== s) { if (dist[t] < 0) un++; else { sum += dist[t]; cnt++; if (dist[t] <= 3) w3++; } }
  }
  return { avg: sum / cnt, w3: w3 / (N * (N - 1)), un };
}
const pc = x => (x * 100).toFixed(1) + '%';
function run(H, p) { const adj = build(H, p); const full = stats(adj, -1); const b = H ? biggest(adj, H) : -1; const rem = H ? stats(adj, b) : full;
  let links = 0; for (let h = 0; h < H; h++) links += adj[N + h].length; return { full, rem, links, bigDeg: b >= 0 ? adj[b].length : 0 }; }
const cases = [[0, 0], [1, 0.1], [5, 0.1], [1, 0.5], [3, 0.05], [10, 0.05], [5, 0.02], [10, 0.1], [2, 0.1], [5, 0.2], [1, 0.3], [10, 0.3]];
for (const [H, p] of cases) { const r = run(H, p); console.log(`H=${H} p=${p}: avg ${r.full.avg.toFixed(2)} ≤3 ${pc(r.full.w3)} | remove biggest(deg ${r.bigDeg}) → avg ${r.rem.avg.toFixed(2)} ≤3 ${pc(r.rem.w3)} | site links ${r.links}`); }
// fair comparison: one centre with the same number of links as five sites at p=0.1
const five = run(5, 0.1); console.log('five sites total links', five.links);
for (let p = 0.3; p <= 0.6001; p += 0.05) { const r = run(1, +p.toFixed(2)); console.log(`one centre p=${p.toFixed(2)} links ${r.links} avg ${r.full.avg.toFixed(2)} → removed ${r.rem.avg.toFixed(2)}`); }
// remove two biggest for five sites (self-check?)
{ const adj = build(5, 0.1); const b1 = biggest(adj, 5); const deg = []; for (let h = 0; h < 5; h++) deg.push(adj[N + h].length); console.log('five-site degrees', deg.join(','));
}
// self-check: Q1 one centre p 0.5 -> 0.1 ; Q2 two sites p=0.1 remove biggest
{ const a = run(1, 0.5), b = run(1, 0.1), c = run(2, 0.1);
  console.log('Q1 one centre p=.5', a.full.avg.toFixed(2), '→ p=.1', b.full.avg.toFixed(2), '; removed both', a.rem.avg.toFixed(2), b.rem.avg.toFixed(2));
  console.log('Q2 two sites', c.full.avg.toFixed(2), '→ removed', c.rem.avg.toFixed(2), 'rise', ((c.rem.avg / c.full.avg - 1) * 100).toFixed(0) + '%'); }
