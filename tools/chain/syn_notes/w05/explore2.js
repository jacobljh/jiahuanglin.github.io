// explore2.js — refine the ruler: nearer-vehicle touch test, area-based visible fraction, vehicle ruler, cell tables for street and programs
const path = require('path');
const SV = require(path.join(__dirname, '../../../../all_lessons/synthetic_vision_new/street.js'));
const C = SV.CAM, W = C.W, H = C.H, f = C.f, V0 = C.V0, hc = C.hc;
function labelSample(fr) {
  const ped = fr.scene.ped; let pm = null, area = 0, vm = null;
  if (ped && fr.area >= Math.max(1, 0.15 * fr.full)) { pm = new Uint8Array(W * H); for (let q = 0; q < W * H; q++) if (fr.cov[q] >= 0.5) pm[q] = 1; area = fr.area; if (!pm.some((x) => x)) pm = null; }
  const van = fr.scene.van;
  if (van) { vm = new Uint8Array(W * H); let n = 0; for (let q = 0; q < W * H; q++) if (fr.id[q] === van.id) { vm[q] = 1; n++; } if (!n) vm = null; }
  return { ped: pm, area: area, veh: vm };
}
function bbox(m) { let jb = -1, jt = H, u0 = W, u1 = -1, n = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (m[j * W + i]) { n++; if (j > jb) jb = j; if (j < jt) jt = j; if (i < u0) u0 = i; if (i > u1) u1 = i; } return n ? { jb: jb, jt: jt, u0: u0, u1: u1, n: n } : null; }
const zOfRow = (jb) => f * hc / (jb + 0.75 - V0);
function ruler(lab) {
  const m = lab.ped; if (!m) return null; const b = bbox(m);
  const z = zOfRow(b.jb);
  let touch = false, vb = -1;
  if (lab.veh) {
    const vm = lab.veh;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (m[j * W + i]) {
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const jj = j + dj, ii = i + di; if (jj >= 0 && jj < H && ii >= 0 && ii < W && vm[jj * W + ii]) { touch = true; for (let k = H - 1; k >= 0; k--) if (vm[k * W + ii]) { if (k > vb) vb = k; break; } } }
    }
  }
  const nearer = touch && vb >= b.jb;
  const A0 = 0.75, whole = A0 * (f / (z + 0.2)) ** 2;
  return { z: z, jb: b.jb, wvis: b.u1 - b.u0 + 1, touch: touch, step: nearer, fracA: lab.area / whole, area: lab.area };
}
function vehRuler(lab) { if (!lab.veh) return null; const b = bbox(lab.veh); let jl = -1; for (let j = H - 1; j >= 0; j--) if (lab.veh[j * W + b.u0]) { jl = j; break; }
  return { near: b.jb >= H - 1 ? null : zOfRow(b.jb), nearRow: b.jb, far: zOfRow(jl), farRow: jl, u0: b.u0, u1: b.u1 }; }
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const EDGES = [8, 12, 16, 20, 24];
const binOf = (z) => { let k = 0; for (let i = 1; i < EDGES.length; i++) if (z >= EDGES[i]) k = i; return k; };
function table(rows, key) { const t = []; for (let b = 0; b < EDGES.length; b++) t.push([0, 0]); rows.forEach((r) => { t[binOf(key === 'ruler' ? r.R.z : r.ztrue)][(key === 'ruler' ? r.R.step : r.mode === 'emerge') ? 1 : 0]++; }); return t; }
function show(name, t, n) { console.log(name + '  (n=' + n + ')'); EDGES.forEach((e, b) => console.log('  ' + (b === EDGES.length - 1 ? e + '+' : e + '-' + EDGES[b + 1]).padEnd(8), (100 * t[b][0] / n).toFixed(1).padStart(6), (100 * t[b][1] / n).toFixed(1).padStart(6))); }
function collect(set) { const rows = []; set.forEach((fr) => { if (!fr.scene.ped) return; const lab = labelSample(fr); const R = ruler(lab); if (!R || fr.area < 6) return; rows.push({ mode: fr.mode, ztrue: fr.scene.ped.parts[0].z, truef: fr.area / fr.full, R: R, vr: vehRuler(lab) }); }); return rows; }
const test = SV.real.test(3000), ex = collect(test);
let tp = 0, fp = 0, fn = 0; ex.forEach((r) => { const c = r.R.step, t = r.mode === 'emerge'; if (c && t) tp++; else if (c && !t) fp++; else if (!c && t) fn++; });
console.log('street exam peds', ex.length, 'step-out call tp', tp, 'fp', fp, 'fn', fn);
show('street, ruler', table(ex, 'ruler'), ex.length); show('street, truth', table(ex, 'truth'), ex.length);
// area-based fraction vs truth
const em = ex.filter((r) => r.mode === 'emerge'), op = ex.filter((r) => r.mode === 'open');
console.log('fracA open mean', mean(op.map((r) => r.R.fracA)).toFixed(2), 'sd', sd(op.map((r) => r.R.fracA)).toFixed(2), '| emerge: mean', mean(em.map((r) => r.R.fracA)).toFixed(2), 'sd', sd(em.map((r) => r.R.fracA)).toFixed(2));
const cor = (a, b) => { const ma = mean(a), mb = mean(b); let n = 0, da = 0, db = 0; for (let i = 0; i < a.length; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; } return n / Math.sqrt(da * db); };
console.log('corr(fracA, true fraction) over all exam peds', cor(ex.map((r) => Math.min(1.2, r.R.fracA)), ex.map((r) => r.truef)).toFixed(3), ' emerge only', cor(em.map((r) => Math.min(1.2, r.R.fracA)), em.map((r) => r.truef)).toFixed(3));
const close = ex.filter((r) => r.ztrue < 12 && r.mode === 'emerge'); console.log('close step-outs in test', close.length, ' mean truef', mean(close.map((r) => r.truef)).toFixed(2));
// vehicle ruler: near/far vs truth
const vv = []; test.forEach((fr) => { if (!fr.scene.van) return; const lab = labelSample(fr), v = vehRuler(lab); if (!v) return; const p = fr.scene.van.parts[0]; vv.push({ zn: p.z - p.hz, zf: p.z + p.hz, v: v }); });
console.log('vans with masks', vv.length, 'of', test.filter((x) => x.scene.van).length, 'frames with a van,', test.length, 'frames');
const vn = vv.filter((r) => r.v.near !== null && r.zn > 7.9); console.log('near-face z err (z_near > 7.9 m only) mean', mean(vn.map((r) => r.v.near - r.zn)).toFixed(2), 'sd', sd(vn.map((r) => r.v.near - r.zn)).toFixed(2), ' n', vn.length);
console.log('van far-end z err mean', mean(vv.map((r) => r.v.far - r.zf)).toFixed(2), 'sd', sd(vv.map((r) => r.v.far - r.zf)).toFixed(2), 'far quantiles true min/max', Math.min(...vv.map((r) => r.zf)).toFixed(1), Math.max(...vv.map((r) => r.zf)).toFixed(1));
// programs
const pipes = { abba: SV.SIM0 };
function build(list) { const p = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'a', look: 'a', sensor: 'a', label: 'a' }); const R = SV.REAL.scene, S = p.scene;
  list.forEach((c) => { if (c === 'emerge') S.pEmerge = R.pEmerge; if (c === 'dist') S.z = R.z.slice(); if (c === 'body') { S.r = R.r.slice(); S.h = R.h.slice(); } if (c === 'van') { S.van = JSON.parse(JSON.stringify(R.van)); S.pVan = R.pVan; } if (c === 'clutter') { S.clutter = R.clutter; S.pRed = R.pRed; } }); return p; }
for (const list of [[], ['dist'], ['emerge'], ['dist', 'emerge'], ['dist', 'emerge', 'van'], ['dist', 'emerge', 'van', 'clutter', 'body']]) {
  const prog = SV.makeSet(build(list), 4000, 5000000), pr = collect(prog);
  const tq = table(pr, 'ruler'); const cov = (() => { let c = 0; const qn = pr.length; for (let b = 0; b < EDGES.length; b++) for (let s = 0; s < 2; s++) { const pT = table(ex, 'ruler')[b][s] / ex.length, qq = tq[b][s] / qn; if (qq >= 0.05) c += pT; } return c; })();
  console.log('program [' + list.join('+') + '] peds', pr.length, 'coverage(q>=5%)', cov.toFixed(3), ' q cells:', tq.map((r) => (100 * r[0] / pr.length).toFixed(0) + '/' + (100 * r[1] / pr.length).toFixed(0)).join('  '));
}
