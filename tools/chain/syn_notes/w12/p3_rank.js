'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js'));
const f = process.argv[2];
const { SYS, out } = JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8'));
function avgRanks(a) { const idx = a.map((v, i) => i).sort((i, j) => a[i] - a[j]), r = new Array(a.length); let s = 0; while (s < idx.length) { let e = s; while (e + 1 < idx.length && a[idx[e + 1]] === a[idx[s]]) e++; for (let k = s; k <= e; k++) r[idx[k]] = (s + e) / 2 + 1; s = e + 1; } return r; }
function pearson(x, y) { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sxx * syy); }
const spearman = (a, b) => pearson(avgRanks(a), avgRanks(b));
function kendall(a, b) { let c = 0, d = 0, ta = 0, tb = 0; const n = a.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const x = Math.sign(a[i] - a[j]), y = Math.sign(b[i] - b[j]); if (x === 0 && y === 0) continue; if (x === 0) ta++; else if (y === 0) tb++; else if (x === y) c++; else d++; } return (c - d) / Math.sqrt((c + d + ta) * (c + d + tb)); }
const exam = SYS.map((c) => SV.TABLES.swap[c].realMiss[0]);
const st = out.street;
console.log('street collision % (mode 0):', SYS.map((c, j) => c + ':' + (100 * st.col[0][j]).toFixed(1)).join(' '));
console.log('exam miss %:', SYS.map((c, j) => c + ':' + (100 * exam[j]).toFixed(1)).join(' '));
console.log('exam vs street collision: rho', spearman(exam, st.col[0]).toFixed(3), 'tau', kendall(exam, st.col[0]).toFixed(3), ' vs margin: rho', spearman(exam, st.mg[0].map((x) => -x)).toFixed(3));
for (const w of ['aaaa', 'aaba', 'abba', 'bbba']) {
  const o = out[w];
  const line = (v, name) => { if (!o.col[v] || !o.col[v].length || (v === 1 && !o.thr2)) return; console.log(w, name, 'collision %', SYS.map((c, j) => c + ':' + Math.round(100 * o.col[v][j])).join(' ')); console.log('   rho(col)', spearman(o.col[v], st.col[0]).toFixed(3), 'tau', kendall(o.col[v], st.col[0]).toFixed(3), ' rho(margin)', spearman(o.mg[v].map((x) => -x), st.mg[0].map((x) => -x)).toFixed(3), ' rho(margin vs street col)', spearman(o.mg[v].map((x) => -x), st.col[0]).toFixed(3)); };
  line(0, 'thrReal'); line(1, 'own thr');
}
