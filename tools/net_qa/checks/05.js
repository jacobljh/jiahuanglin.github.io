// checks/05.js — every number lesson 05 (routing) quotes. Run: node tools/net_qa/checks/05.js
'use strict';

// ---- the widget's model, copied verbatim from the page's script ----
var NODES = ['A', 'B', 'C', 'D', 'E', 'F'], DEST = 'D', INF = 16, ROUNDS = 20;
var EDGES = [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['B', 'E', 4], ['E', 'F', 1], ['D', 'F', 3]];
var FAIL = { scratch: [], cd: ['C-D'], cut: ['C-D', 'D-F'] };
function live(sc) { return EDGES.filter(function (e) { return FAIL[sc].indexOf(e[0] + '-' + e[1]) < 0; }); }
function nbrs(edges, x) { return edges.filter(function (e) { return e[0] === x || e[1] === x; }).map(function (e) { return [e[0] === x ? e[1] : e[0], e[2]]; }); }
function hasLink(edges, x, y) { return edges.some(function (e) { return (e[0] === x && e[1] === y) || (e[0] === y && e[1] === x); }); }
function dijkstra(edges, src) {                   // distance and first hop from src to every router
  var dist = {}, first = {}, done = {};
  NODES.forEach(function (x) { dist[x] = Infinity; first[x] = null; }); dist[src] = 0;
  for (var k = 0; k < NODES.length; k++) {
    var u = null; NODES.forEach(function (x) { if (!done[x] && (u === null || dist[x] < dist[u])) u = x; });
    if (dist[u] === Infinity) break; done[u] = true;
    nbrs(edges, u).forEach(function (yc) { var y = yc[0], d = dist[u] + yc[1]; if (d < dist[y]) { dist[y] = d; first[y] = u === src ? y : first[u]; } });
  }
  return { dist: dist, first: first };
}
function same(a, b) { return NODES.every(function (x) { return a[x].d === b[x].d && a[x].nh === b[x].nh; }); }
function dvStep(edges, prev, split) {             // one synchronous round of Bellman-Ford
  var s = {};
  NODES.forEach(function (x) {
    if (x === DEST) { s[x] = { d: 0, nh: DEST }; return; }
    var best = INF, bn = null;
    nbrs(edges, x).forEach(function (yc) {
      var y = yc[0]; if (split && prev[y].nh === x) return;      // split horizon: y does not tell x routes it learned from x
      var v = Math.min(INF, yc[1] + prev[y].d); if (v < best) { best = v; bn = y; }
    });
    s[x] = { d: best, nh: best < INF ? bn : null };
  });
  return s;
}
function pvStep(edges, prev) {                    // path vector: whole paths; refuse any path that contains yourself
  var s = {};
  NODES.forEach(function (x) {
    if (x === DEST) { s[x] = { d: 0, nh: DEST, path: [DEST] }; return; }
    var best = null;
    nbrs(edges, x).forEach(function (yc) {
      var p = prev[yc[0]].path; if (!p || p.indexOf(x) >= 0) return;
      var v = yc[1] + prev[yc[0]].d; if (!best || v < best.d) best = { d: v, nh: yc[0], path: [x].concat(p) };
    });
    s[x] = best || { d: INF, nh: null, path: null };
  });
  return s;
}
function hops(edges, from) { var h = {}, q = [from]; h[from] = 0; while (q.length) { var u = q.shift(); nbrs(edges, u).forEach(function (yc) { if (h[yc[0]] === undefined) { h[yc[0]] = h[u] + 1; q.push(yc[0]); } }); } return h; }
function lsState(sc, r) {                          // each router runs Dijkstra on the map it has received so far
  var now = live(sc), s = {};
  NODES.forEach(function (x) {
    var known;
    if (sc === 'scratch') {                         // a router's adjacency reaches routers r hops away after r rounds
      var hx = hops(EDGES, x);
      known = EDGES.filter(function (e) { return (hx[e[0]] !== undefined && hx[e[0]] <= r) || (hx[e[1]] !== undefined && hx[e[1]] <= r); });
    } else {                                        // the failure is reported by the routers at its ends, over the surviving links
      known = EDGES.filter(function (e) {
        var id = e[0] + '-' + e[1]; if (FAIL[sc].indexOf(id) < 0) return true;
        return ![e[0], e[1]].some(function (end) { var h = hops(now, end)[x]; return h !== undefined && h <= r; });
      });
    }
    var dj = dijkstra(known, x);
    s[x] = x === DEST ? { d: 0, nh: DEST } : dj.dist[DEST] < Infinity ? { d: dj.dist[DEST], nh: dj.first[DEST] } : { d: INF, nh: null };
  });
  return s;
}
function initial(sc, algo) {                       // round 0: from scratch, or the converged tables just before the failure
  var s = {};
  if (sc === 'scratch') { NODES.forEach(function (x) { s[x] = x === DEST ? { d: 0, nh: DEST, path: [DEST] } : { d: INF, nh: null, path: null }; }); return s; }
  var h = history('scratch', algo === 'ls' ? 'dv' : algo);
  return h.states[h.states.length - 1];
}
function history(sc, algo) {
  var states = [], edges = live(sc), s;
  if (algo === 'ls') { for (var r = 0; r <= ROUNDS; r++) states.push(lsState(sc, r)); }
  else {
    s = initial(sc, algo); states.push(s);
    for (var k = 1; k <= ROUNDS; k++) { s = algo === 'pv' ? pvStep(edges, s) : dvStep(edges, s, algo === 'sh'); states.push(s); }
  }
  var conv = ROUNDS; for (var j = ROUNDS; j > 0 && same(states[j - 1], states[ROUNDS]); j--) conv = j - 1;
  return { states: states, conv: conv, edges: edges };
}
function walk(st, edges, from) {                  // follow each router's current next hop from `from`
  var x = from, seen = [x];
  for (;;) {
    if (x === DEST) return { kind: 'delivered', path: seen };
    var nh = st[x].nh;
    if (!nh) return { kind: 'dropped (no route)', path: seen };
    if (!hasLink(edges, x, nh)) return { kind: 'dropped (sent into a failed link)', path: seen.concat([nh]) };
    if (seen.indexOf(nh) >= 0) return { kind: 'loops', path: seen.concat([nh]) };
    seen.push(nh); x = nh;
  }
}
// ---- end of the widget's model ----

function row(s) { return NODES.map(function (x) { return x + (s[x].d >= INF ? '∞' : s[x].d) + (s[x].nh && x !== DEST ? '→' + s[x].nh : ''); }).join(' '); }
var t0 = process.hrtime.bigint();
['scratch', 'cd', 'cut'].forEach(function (sc) {
  ['dv', 'sh', 'pv', 'ls'].forEach(function (al) {
    var H = history(sc, al), fin = H.states[ROUNDS];
    var loops = [], drops = [];
    H.states.forEach(function (st, r) { var w = walk(st, H.edges, 'A'); if (w.kind === 'loops') loops.push(r); if (w.kind.indexOf('dropped') === 0) drops.push(r); });
    console.log(`${sc} ${al}: converged after ${H.conv} rounds; final ${row(fin)}; packet from A loops in rounds [${loops.join(',')}], dropped in [${drops.join(',')}], final ${walk(fin, H.edges, 'A').kind} ${walk(fin, H.edges, 'A').path.join('→')}`);
  });
});
console.log(`(all 12 histories: ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms)`);
['scratch', 'cd', 'cut'].forEach(function (sc) {
  ['dv', 'sh', 'pv', 'ls'].forEach(function (al) {
    var H = history(sc, al); console.log(`  ${sc} ${al} rounds 0-${Math.min(16, ROUNDS)}: ` + H.states.slice(0, 17).map(function (s, r) { return r + ':' + row(s); }).filter(function (_, r) { return r <= H.conv + 1; }).join(' | '));
  });
});
// walks at specific rounds quoted on the page
[['cut', 'dv', 1], ['cut', 'dv', 2], ['cut', 'pv', 2], ['cut', 'dv', 5], ['cd', 'dv', 1], ['cd', 'ls', 0], ['cd', 'ls', 1], ['cut', 'pv', 1]].forEach(function (q) {
  var H = history(q[0], q[1]), w = walk(H.states[q[2]], H.edges, 'A'); console.log(`walk ${q[0]} ${q[1]} round ${q[2]}: ${w.kind} ${w.path.join('→')}`);
});
console.log('Dijkstra from A, full graph:', JSON.stringify(dijkstra(EDGES, 'A').dist), ' after C-D fails:', JSON.stringify(dijkstra(live('cd'), 'A').dist));
// §3 RIP timing
console.log('§3 count to infinity: 15 rounds x 30 s =', 15 * 30, 's =', 15 * 30 / 60, 'min; with split horizon 4 rounds =', 4 * 30, 's');
console.log('§2 DV messages per round = 2 x links =', 2 * EDGES.length, '; 15 rounds =', 15 * 2 * EDGES.length);
// §4 flooding one LSA with duplicate suppression
function floodMsgs(edges, origin) { var got = {}, msgs = 0, q = [[origin, null]]; got[origin] = 1; while (q.length) { var it = q.shift(); nbrs(edges, it[0]).forEach(function (yc) { if (yc[0] === it[1]) return; msgs++; if (!got[yc[0]]) { got[yc[0]] = 1; q.push([yc[0], it[0]]); } }); } return msgs; }
console.log('§4 one LSA flooded from C over the 5 surviving links (C-D failed):', floodMsgs(live('cd'), 'C'), 'messages; from D:', floodMsgs(live('cd'), 'D'));
console.log('§4 Dijkstra on N routers, L links: N=6 L=6 trivial; N=1000 with simple O(N^2) scan:', (1000 * 1000).toLocaleString('en-US'), 'steps');
// §5 BGP numbers
console.log('§5 77,900 ASes; 1,040,000-1,050,000 IPv4 prefixes -> about', (1045000 / 77900).toFixed(1), 'prefixes per AS on average');
