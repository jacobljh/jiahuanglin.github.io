const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(root + '/street.js'); require(root + '/tables.js'); const L = require(root + '/l07_labels.js');
const rd = (n) => JSON.parse(fs.readFileSync(__dirname + '/jobs/' + n + '.json', 'utf8'));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const f1 = (x) => (100 * x).toFixed(1);
const S = rd('scene'); console.log('range', JSON.stringify(S.range));
const P = rd('ped'), c = P.cols, n = c.i.length; console.log('ped rows', n, 'sigF', P.sigF, 'sigX', P.sigX);
// per-seed R slice
for (const id of ['modal', 'amodal', 'rel50', 'shift05', 'fine']) { const rows = rd(id); console.log(id, 'R exam per seed', rows.map((r) => f1(r.R.exam[1])).join(' '), ' whole exam per seed', rows.map((r) => f1(r.rules.exam[1])).join(' ')); }
// existing models: rules
const ex = P.existing, ids = Object.keys(ex), rows = Array.from({ length: n }, (_, k) => ({ area: c.a[k], full: c.f[k] }));
const RULES = L.RULES, tab = {};
ids.forEach((id) => { tab[id] = {}; RULES.forEach((r) => { tab[id][r] = L.miss(rows, ex[id].sc.map(Number), ex[id].thr, r).miss; }); });
// spearman across rules
function ranks(a) { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = new Array(a.length); idx.forEach((p, k) => { r[p[1]] = k; }); return r; }
function pear(a, b) { const ma = mean(a), mb = mean(b); let nn = 0, da = 0, db = 0; for (let i = 0; i < a.length; i++) { nn += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; } return nn / Math.sqrt(da * db); }
const sw = ids.filter((i) => i.startsWith('swap@')), l6 = ids.filter((i) => i.startsWith('l06@'));
for (const grp of [sw, l6]) { for (const r of ['pixel', 'half', 'reason', 'amodal']) console.log(grp[0].slice(0, 4), 'spearman exam vs', r, pear(ranks(grp.map((i) => tab[i].exam)), ranks(grp.map((i) => tab[i][r]))).toFixed(3)); }
// flips: pairs where order under exam differs from order under rule r by margin > 0.5 point both ways
const flips = [];
for (const grp of [sw, l6]) for (let a = 0; a < grp.length; a++) for (let b = a + 1; b < grp.length; b++) for (const r1 of RULES) for (const r2 of RULES) {
  if (r1 >= r2) continue; const d1 = tab[grp[a]][r1] - tab[grp[b]][r1], d2 = tab[grp[a]][r2] - tab[grp[b]][r2];
  if (d1 * d2 < 0 && Math.min(Math.abs(d1), Math.abs(d2)) > 0.006) flips.push([grp[a], grp[b], r1, r2, (100 * d1).toFixed(1), (100 * d2).toFixed(1)]);
}
console.log('flips with both margins > 0.6 points:', flips.length); flips.slice(0, 20).forEach((f) => console.log(f.join(' ')));
console.log('l06 detectors by rule:'); l6.forEach((i) => console.log(i.padEnd(10), RULES.map((r) => f1(tab[i][r])).join(' ')));
