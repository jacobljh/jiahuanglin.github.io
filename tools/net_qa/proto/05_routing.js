// proto 05: distance-vector (synchronous Bellman-Ford rounds) with count-to-infinity after a link failure,
// vs link-state (Dijkstra on the full map). Graph: 6 routers.
const N = ['A', 'B', 'C', 'D', 'E', 'F'];
let E = [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['B', 'E', 4], ['E', 'F', 1], ['D', 'F', 3]];
const INF = 16; // RIP's infinity
function nbrs(edges, x) { return edges.filter(e => e[0] === x || e[1] === x).map(e => [e[0] === x ? e[1] : e[0], e[2]]); }
function dvRun(edges, init, dest, maxRounds, splitHorizon) {
  // dist[x] to dest, nh[x]
  let d = Object.assign({}, init.d), nh = Object.assign({}, init.nh), hist = [];
  for (let r = 0; r < maxRounds; r++) {
    const nd = {}, nn = {};
    N.forEach(x => {
      if (x === dest) { nd[x] = 0; nn[x] = x; return; }
      let best = INF, bn = null;
      nbrs(edges, x).forEach(([y, c]) => { if (splitHorizon && nh[y] === x) return; const v = Math.min(INF, c + d[y]); if (v < best) { best = v; bn = y; } });
      nd[x] = best; nn[x] = bn;
    });
    hist.push(N.map(x => nd[x]).join(','));
    const same = N.every(x => nd[x] === d[x]); d = nd; nh = nn; if (same) return { d, nh, rounds: r, hist };
  }
  return { d, nh, rounds: maxRounds, hist };
}
const init = { d: {}, nh: {} }; N.forEach(x => { init.d[x] = x === 'D' ? 0 : INF; init.nh[x] = null; });
let s = dvRun(E, init, 'D', 50, false);
console.log('converged to D:', JSON.stringify(s.d), 'rounds', s.rounds);
// fail C-D and also D-F: D unreachable -> count to infinity
const E2 = E.filter(e => !(e[0] === 'C' && e[1] === 'D') && !(e[0] === 'D' && e[1] === 'F'));
let t = dvRun(E2, s, 'D', 50, false); console.log('D cut off, no split horizon: rounds to reach 16 =', t.rounds, 'first rounds', t.hist.slice(0, 4).join(' | '));
let u = dvRun(E2, s, 'D', 50, true); console.log('with split horizon: rounds', u.rounds);
// only C-D fails: reroute via F
const E3 = E.filter(e => !(e[0] === 'C' && e[1] === 'D'));
let v = dvRun(E3, s, 'D', 50, false); console.log('C-D fails, D still reachable via F:', JSON.stringify(v.d), 'rounds', v.rounds);
function dijkstra(edges, src) { const dist = {}, done = {}; N.forEach(x => dist[x] = Infinity); dist[src] = 0; for (let k = 0; k < N.length; k++) { let u = null; N.forEach(x => { if (!done[x] && (u === null || dist[x] < dist[u])) u = x; }); done[u] = true; nbrs(edges, u).forEach(([y, c]) => { if (dist[u] + c < dist[y]) dist[y] = dist[u] + c; }); } return dist; }
console.log('link-state from A after C-D fails:', JSON.stringify(dijkstra(E3, 'A')));
