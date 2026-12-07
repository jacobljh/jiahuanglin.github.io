'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); const L = require(path.join(root, 'l11_episode.js')); require(path.join(root, 'l12_data.js'));
const D = SV.L12, SYS = D.systems, SH = L.shuttle(), dStop = L.dStop(SH);
function avgRanks(a) { const idx = a.map((v, i) => i).sort((i, j) => a[i] - a[j]), r = new Array(a.length); let s = 0; while (s < idx.length) { let e = s; while (e + 1 < idx.length && a[idx[e + 1]] === a[idx[s]]) e++; for (let k = s; k <= e; k++) r[idx[k]] = (s + e) / 2 + 1; s = e + 1; } return r; }
function pearson(x, y) { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sxx * syy); }
const spearman = (a, b) => pearson(avgRanks(a), avgRanks(b));
function kendall(a, b) { let c = 0, d = 0, ta = 0, tb = 0; const n = a.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const x = Math.sign(a[i] - a[j]), y = Math.sign(b[i] - b[j]); if (x === 0 && y === 0) continue; if (x === 0) ta++; else if (y === 0) tb++; else if (x === y) c++; else d++; } return (c - d) / Math.sqrt((c + d + ta) * (c + d + tb)); }
const exam = SYS.map((c) => SV.TABLES.swap[c].realMiss[0]);
function cells(id, p) { const w = D.data[id], n = w.n, col = [], mg = [], bits = [];
  SYS.forEach((c, j) => { let s = 0, m = 0; const b = new Uint8Array(n), mm = new Float64Array(n); for (let i = 0; i < n; i++) { b[i] = +w.col[p][j][i]; const k = w.kd[p][j].charCodeAt(i) - 49; mm[i] = k < 0 ? -dStop : w.zc[i] / 1000 - SH.v0 * k * L.DT - dStop; s += b[i]; m += mm[i]; } col.push(s / n); mg.push(m / n); bits.push(b); });
  return { col, mg, bits }; }
const st = cells('street', 'S');
console.log('street col%', SYS.map((c, j) => c + ':' + (100 * st.col[j]).toFixed(1)).join(' '));
console.log('street margin', SYS.map((c, j) => c + ':' + st.mg[j].toFixed(2)).join(' '));
console.log('exam vs street col: rho', spearman(exam, st.col).toFixed(3), 'tau', kendall(exam, st.col).toFixed(3), ' vs margin rho', spearman(exam, st.mg.map((x) => -x)).toFixed(3));
for (const w of ['aaaa', 'aaba', 'abba', 'bbba']) for (const p of ['S', 'W']) {
  const c = cells(w, p);
  console.log(w, p, 'col%', SYS.map((s, j) => s + ':' + Math.round(100 * c.col[j])).join(' '));
  console.log('    rho', spearman(c.col, st.col).toFixed(3), 'tau', kendall(c.col, st.col).toFixed(3), 'rho(margin)', spearman(c.mg.map((x) => -x), st.mg.map((x) => -x)).toFixed(3), 'margin-vs-streetcol', spearman(c.mg.map((x) => -x), st.col).toFixed(3), ' best:', SYS[c.col.indexOf(Math.min(...c.col))], 'street best:', SYS[st.col.indexOf(Math.min(...st.col))]);
}
