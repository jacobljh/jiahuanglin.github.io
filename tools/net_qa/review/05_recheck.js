// Independent recheck of lesson 05 numbers (reviewer). node tools/net_qa/review/05_recheck.js
function p(k, v) { console.log(k.padEnd(44), v); }
var N = ['A', 'B', 'C', 'D', 'E', 'F'], INF = 16;
var E = { 'A-B': 1, 'B-C': 1, 'C-D': 1, 'B-E': 4, 'E-F': 1, 'D-F': 3 };
function links(down) { var L = {}; N.forEach(function (x) { L[x] = []; }); Object.keys(E).forEach(function (k) { if (down.indexOf(k) >= 0) return; var u = k[0], v = k[2]; L[u].push([v, E[k]]); L[v].push([u, E[k]]); }); return L; }
// exact shortest distances (Floyd)
function apsp(L) { var d = {}; N.forEach(function (x) { d[x] = {}; N.forEach(function (y) { d[x][y] = x === y ? 0 : Infinity; }); L[x].forEach(function (yc) { d[x][yc[0]] = yc[1]; }); });
  N.forEach(function (k) { N.forEach(function (i) { N.forEach(function (j) { if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]; }); }); }); return d; }
var d0 = apsp(links([])); p('true distances to D', N.map(function (x) { return x + d0[x].D; }).join(' '));
p('C-D down: A to D', apsp(links(['C-D'])).A.D);
p('messages per DV round (2 per link)', 2 * Object.keys(E).length);
// distance vector; tie rule 'order' = first neighbour in adjacency order (as the widget); 'keep' = keep previous next hop on ties
function dv(L, s, split, tie) {
  var n = {}; N.forEach(function (x) {
    if (x === 'D') { n[x] = { d: 0, h: 'D' }; return; }
    var cand = L[x].filter(function (yc) { return !(split && s[yc[0]].h === x); }).map(function (yc) { return { d: Math.min(INF, yc[1] + s[yc[0]].d), h: yc[0] }; });
    var best = { d: INF, h: null };
    cand.forEach(function (c) { if (c.d < best.d || (tie === 'keep' && c.d === best.d && c.d < INF && c.h === s[x].h)) best = c; });
    if (best.d >= INF) best = { d: INF, h: null };
    n[x] = best;
  }); return n;
}
function walk(s, L, from) { var x = from, seen = [x]; while (x !== 'D') { var h = s[x].h; if (!h) return 'drop'; if (!L[x].some(function (yc) { return yc[0] === h; })) return 'drop-dead-link'; if (seen.indexOf(h) >= 0) return 'loop ' + seen.concat(h).join(''); seen.push(h); x = h; } return 'ok'; }
function eq(a, b) { return N.every(function (x) { return a[x].d === b[x].d && a[x].h === b[x].h; }); }
function run(stepper, start, L, R) { var st = [start]; for (var r = 1; r <= R; r++) st.push(stepper(st[r - 1])); var c = R; while (c > 0 && eq(st[c - 1], st[R])) c--; return { st: st, conv: c }; }
var init = {}; N.forEach(function (x) { init[x] = x === 'D' ? { d: 0, h: 'D', path: ['D'] } : { d: INF, h: null, path: null }; });
['order', 'keep'].forEach(function (tie) {
  var Lf = links([]), sc = run(function (s) { return dv(Lf, s, false, tie); }, init, Lf, 20);
  if (tie === 'order') for (var r = 0; r <= 3; r++) p('scratch round ' + r, N.filter(function (x) { return x !== 'D'; }).map(function (x) { var q = sc.st[r][x]; return x + '=' + (q.d >= INF ? '∞' : q.d + (q.h ? 'v' + q.h : '')); }).join(' '));
  p('[' + tie + '] scratch converges after', sc.conv);
  var conv0 = sc.st[20];
  [['cut', ['C-D', 'D-F']], ['cd', ['C-D']]].forEach(function (S) {
    var L = links(S[1]);
    [false, true].forEach(function (split) {
      var R = run(function (s) { return dv(L, s, split, tie); }, conv0, L, 20), loops = [];
      R.st.forEach(function (s, k) { if (/^loop/.test(walk(s, L, 'A'))) loops.push(k); });
      p('[' + tie + '] ' + S[0] + (split ? ' +SH' : ' DV') + ' conv / A loops', R.conv + ' / ' + loops.join(','));
      if (tie === 'order' && !split && S[0] === 'cut') for (var r = 0; r <= 3; r++) p('  cut round ' + r, N.filter(function (x) { return x !== 'D'; }).map(function (x) { var q = R.st[r][x]; return x + '=' + (q.d >= INF ? '∞' : q.d + 'v' + q.h); }).join(' ') + '  A: ' + walk(R.st[r], L, 'A'));
      if (tie === 'order' && !split && S[0] === 'cd') { p('  cd round 7 / 8', [7, 8].map(function (r) { return N.map(function (x) { return x + R.st[r][x].d + R.st[r][x].h; }).join(' '); }).join(' | ')); p('  cd A first reaches 9 at round', R.st.findIndex(function (s) { return s.A.d === 9; })); }
      if (tie === 'order' && !split && S[0] === 'cut') p('  cut: first round all at 16', R.st.findIndex(function (s) { return N.every(function (x) { return x === 'D' || s[x].d === INF; }); }));
    });
  });
});
p('15 rounds x 30 s', 15 * 30 + ' s = ' + 15 * 30 / 60 + ' min');
// path vector
function pv(L, s) { var n = {}; N.forEach(function (x) {
  if (x === 'D') { n[x] = { d: 0, h: 'D', path: ['D'] }; return; }
  var best = null; L[x].forEach(function (yc) { var q = s[yc[0]]; if (!q.path || q.path.indexOf(x) >= 0) return; var c = yc[1] + q.d; if (!best || c < best.d) best = { d: c, h: yc[0], path: [x].concat(q.path) }; });
  n[x] = best || { d: INF, h: null, path: null }; }); return n; }
var Lf = links([]), pvs = run(function (s) { return pv(Lf, s); }, init, Lf, 20);
p('PV scratch conv', pvs.conv);
[['cut', ['C-D', 'D-F']], ['cd', ['C-D']]].forEach(function (S) {
  var L = links(S[1]), R = run(function (s) { return pv(L, s); }, pvs.st[20], L, 20), info = [];
  R.st.forEach(function (s, k) { var w = walk(s, L, 'A'); if (w !== 'ok') info.push(k + ':' + w); });
  var anyLoop = []; R.st.forEach(function (s, k) { N.forEach(function (x) { var h = s[x].h; if (h && h !== 'D' && s[h].h === x) anyLoop.push(k + ':' + x + h); }); });
  p('PV ' + S[0] + ' conv / A non-ok', R.conv + ' / ' + info.join(' '));
  p('PV ' + S[0] + ' two-router loops anywhere', anyLoop.join(' '));
});
// link state: x knows a failed link at round r if within r hops (in the surviving graph) of either end; then shortest path on known graph
function hopsFrom(L, s) { var h = {}; h[s] = 0; var q = [s]; while (q.length) { var u = q.shift(); L[u].forEach(function (yc) { if (h[yc[0]] === undefined) { h[yc[0]] = h[u] + 1; q.push(yc[0]); } }); } return h; }
function ls(down, r) { var Lnow = links(down), s = {};
  N.forEach(function (x) {
    var stillBelieved = down.filter(function (k) { return ![k[0], k[2]].some(function (e) { var h = hopsFrom(Lnow, e)[x]; return h !== undefined && h <= r; }); });
    var Lk = links(down.filter(function (k) { return stillBelieved.indexOf(k) < 0; }));
    // Bellman-Ford from x on its believed graph, track first hop
    var dist = {}, fh = {}; N.forEach(function (y) { dist[y] = Infinity; }); dist[x] = 0;
    for (var it = 0; it < 6; it++) N.forEach(function (u) { Lk[u].forEach(function (yc) { var nd = dist[u] + yc[1]; if (nd < dist[yc[0]]) { dist[yc[0]] = nd; fh[yc[0]] = u === x ? yc[0] : fh[u]; } }); });
    s[x] = x === 'D' ? { d: 0, h: 'D' } : dist.D < Infinity ? { d: dist.D, h: fh.D } : { d: INF, h: null };
  }); return s; }
[['cut', ['C-D', 'D-F']], ['cd', ['C-D']]].forEach(function (S) {
  var L = links(S[1]), st = []; for (var r = 0; r <= 20; r++) st.push(ls(S[1], r));
  var c = 20; while (c > 0 && eq(st[c - 1], st[20])) c--;
  var info = []; st.forEach(function (s, k) { var w = walk(s, L, 'A'); if (w !== 'ok') info.push(k + ':' + w); });
  p('LS ' + S[0] + ' conv / A non-ok', c + ' / ' + info.join(' ') + ' / A final ' + st[20].A.d);
});
p('surviving links after C-D fails', Object.keys(E).length - 1);
p('N^2 for N=1000', 1000 * 1000);
