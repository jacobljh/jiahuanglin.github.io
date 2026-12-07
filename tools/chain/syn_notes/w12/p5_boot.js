'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); const L = require(path.join(root, 'l11_episode.js')); require(path.join(root, 'l12_data.js'));
const D = SV.L12, SYS = D.systems, SH = L.shuttle(), dStop = L.dStop(SH), M = SYS.length;
function avgRanks(a) { const idx = a.map((v, i) => i).sort((i, j) => a[i] - a[j]), r = new Array(a.length); let s = 0; while (s < idx.length) { let e = s; while (e + 1 < idx.length && a[idx[e + 1]] === a[idx[s]]) e++; for (let k = s; k <= e; k++) r[idx[k]] = (s + e) / 2 + 1; s = e + 1; } return r; }
function pearson(x, y) { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sxx * syy); }
const spearman = (a, b) => pearson(avgRanks(a), avgRanks(b));
function cells(id, p) { const w = D.data[id], n = w.n, col = [], mg = [], bits = [], mgs = []; SYS.forEach((c, j) => { let s = 0, m = 0; const b = new Uint8Array(n), mm = new Float64Array(n); for (let i = 0; i < n; i++) { b[i] = +w.col[p][j][i]; const k = w.kd[p][j].charCodeAt(i) - 49; mm[i] = k < 0 ? -dStop : w.zc[i] / 1000 - SH.v0 * k * L.DT - dStop; s += b[i]; m += mm[i]; } col.push(s / n); mg.push(m / n); bits.push(b); mgs.push(mm); }); return { col, mg, bits, mgs, n }; }
const st = cells('street', 'S'), ev = {}; ['aaaa', 'aaba', 'abba', 'bbba'].forEach((w) => { ev[w] = cells(w, 'S'); });
const exam = SYS.map((c) => SV.TABLES.swap[c].realMiss[0]);
const R = 400, NG = [20, 40, 80, 160, 320, 640, 1280, 2560];
const bestIdx = (a) => a.indexOf(Math.min(...a));
const truth = bestIdx(st.col);
console.log('street best', SYS[truth], 'rates', st.col.map((x) => (100 * x).toFixed(1)).join(' '));
for (const n of NG) {
  const acc = { exam: [], aaaa: [], aaba: [], abba: [], bbba: [], 'self': [] }, hit = [], hitm = [], within1 = [], accm = { aaaa: [], aaba: [], abba: [], bbba: [], exam: [] }, selfm = [];
  for (let r = 0; r < R; r++) {
    const rng = SV.rng(7000 + r), ph = new Array(M), mh = new Array(M);
    for (let j = 0; j < M; j++) { let k = 0, mm = 0; for (let i = 0; i < n; i++) { const q = Math.floor(rng() * st.n); k += st.bits[j][q]; mm += st.mgs[j][q]; } ph[j] = k / n; mh[j] = mm / n; }
    acc.exam.push(spearman(exam, ph)); for (const w of Object.keys(ev)) { acc[w].push(spearman(ev[w].col, ph)); accm[w].push(spearman(ev[w].mg.map((x) => -x), mh.map((x) => -x))); }
    accm.exam.push(spearman(exam, mh.map((x) => -x)));
    const b = bestIdx(ph); hit.push(b === truth ? 1 : 0); within1.push(st.col[b] - st.col[truth] <= 0.01 ? 1 : 0); hitm.push(bestIdx(mh.map((x) => -x)) === bestIdx(st.mg.map((x) => -x)) ? 1 : 0);
  }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, p9 = (a) => mean(a.map((x) => (x >= 0.9 ? 1 : 0)));
  console.log('n', n, 'col: mean rho / P(rho>=0.9):', Object.keys(acc).filter((k) => k !== 'self').map((k) => k + ' ' + mean(acc[k]).toFixed(2) + '/' + p9(acc[k]).toFixed(2)).join('  '), '| best right', mean(hit).toFixed(2), 'within1pt', mean(within1).toFixed(2));
  console.log('      margin: ', Object.keys(accm).map((k) => k + ' ' + mean(accm[k]).toFixed(2) + '/' + p9(accm[k]).toFixed(2)).join('  '), '| best right (margin)', mean(hitm).toFixed(2));
}
