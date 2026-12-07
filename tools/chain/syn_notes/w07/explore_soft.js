const path = require('path'); const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(root + '/street.js'); require(root + '/tables.js'); const L = require(root + '/l07_labels.js');
const PIPE = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'b', look: 'b', sensor: 'b', label: 'a' });
const frames = SV.makeSet(PIPE, 600, SV.SEEDS.train + 100000);
const C = SV.CAM, W = C.W;
let tot = 0, removed = 0, added = 0, byBand = [0, 0, 0, 0], byBandAll = [0, 0, 0, 0], edge = 0, core = 0, kept = 0, edgeAll = 0, coreAll = 0;
frames.forEach((f) => {
  if (!f.scene.ped) return;
  const a = L.cellLabels({ cov: f.cov, y: L.present(f.area, f.full, { kvis: 1 }) }), s = L.strip(f, L.ARMS.soft), b = L.cellLabels(s);
  const sil = L.cover(f.scene, { only: 'ped' }); let vmin = 99, vmax = -1, u0 = 99, u1 = -1; for (let q = 0; q < sil.length; q++) if (sil[q] >= 0.5) { const v = Math.floor(q / W), u = q % W; vmin = Math.min(vmin, v); vmax = Math.max(vmax, v); u0 = Math.min(u0, u); u1 = Math.max(u1, u); }
  if (vmax < 0) return;
  const nu = a.nu;
  for (let c = 0; c < a.lab.length; c++) {
    if (!a.lab[c] && !b.lab[c]) continue; const p = L.cellPixel(c, nu), rel = (p.v - vmin) / Math.max(1, vmax - vmin + 1), band = Math.min(3, Math.floor(rel * 4)), edgeCell = p.u <= u0 + 0.5 || p.u >= u1 - 0.5;
    if (a.lab[c]) { byBandAll[band]++; if (edgeCell) edgeAll++; else coreAll++; }
    if (a.lab[c] && !b.lab[c]) { removed++; byBand[band]++; if (edgeCell) edge++; else core++; }
    if (!a.lab[c] && b.lab[c]) added++;
  }
});
console.log('removed', removed, 'added', added, 'by quarter of the silhouette height (top..bottom) removed', byBand.join('/'), 'all positives', byBandAll.join('/'));
console.log('removed on the silhouette edge columns', edge, 'in the core', core, ' | all positives edge', edgeAll, 'core', coreAll);
