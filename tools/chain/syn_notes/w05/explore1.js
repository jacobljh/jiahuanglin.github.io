// explore1.js — first look at a mask-based ruler on the 3000 test frames (truth used only to compare)
const path = require('path');
const SV = require(path.join(__dirname, '../../../../all_lessons/synthetic_vision_new/street.js'));
const C = SV.CAM, W = C.W, H = C.H, f = C.f, V0 = C.V0, hc = C.hc;
function labelSample(fr) {
  const ped = fr.scene.ped; let pm = null, area = 0, vm = null;
  if (ped && fr.area >= Math.max(1, 0.15 * fr.full)) {
    pm = new Uint8Array(W * H); for (let q = 0; q < W * H; q++) if (fr.cov[q] >= 0.5) pm[q] = 1; area = fr.area;
  }
  const van = fr.scene.van;
  if (van) { vm = new Uint8Array(W * H); let n = 0; for (let q = 0; q < W * H; q++) if (fr.id[q] === van.id) { vm[q] = 1; n++; } if (!n) vm = null; }
  return { ped: pm, area: area, veh: vm };
}
function ruler(lab) {
  const m = lab.ped; if (!m) return null;
  let jb = -1, u0 = W, u1 = -1, jt = H, n = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (m[j * W + i]) { n++; if (j > jb) jb = j; if (j < jt) jt = j; if (i < u0) u0 = i; if (i > u1) u1 = i; }
  if (!n) return null;
  const vf = jb + 0.75, z = f * hc / (vf - V0), wvis = u1 - u0 + 1;
  // touches a nearer vehicle?
  let touch = false;
  if (lab.veh) {
    const vm = lab.veh;
    outer: for (let j = Math.max(0, jt - 1); j <= Math.min(H - 1, jb + 1); j++) for (let i = u0; i <= u1; i++) if (m[j * W + i]) {
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const jj = j + dj, ii = i + di; if (jj >= 0 && jj < H && ii >= 0 && ii < W && vm[jj * W + ii]) { touch = true; break outer; } }
    }
  }
  return { z: z, vf: vf, jb: jb, jt: jt, u0: u0, u1: u1, wvis: wvis, wexp: f * 0.5 / z, frac: wvis / (f * 0.5 / z), touch: touch, npx: n };
}
const test = SV.real.test(3000);
const rows = [];
test.forEach((fr) => { if (!fr.scene.ped) return; const lab = labelSample(fr), R = ruler(lab); const p = fr.scene.ped.parts[0];
  rows.push({ mode: fr.mode, y: fr.y, area: fr.area, full: fr.full, ztrue: p.z, r: p.r / 0.85, exam: fr.y && fr.area >= 6, R: R }); });
const ex = rows.filter((r) => r.exam);
console.log('ped frames', rows.length, 'exam', ex.length, 'with ruler', ex.filter((r) => r.R).length);
// distance error
let e = [], rel = [];
ex.forEach((r) => { if (r.R) { e.push(r.R.z - r.ztrue); rel.push((r.R.z - r.ztrue) / r.ztrue); } });
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
console.log('z err mean', mean(e).toFixed(3), 'sd', sd(e).toFixed(3), ' rel mean', mean(rel).toFixed(4), 'sd', sd(rel).toFixed(4));
for (const [a, b] of [[8, 12], [12, 16], [16, 20], [20, 24], [24, 40]]) { const s = ex.filter((r) => r.ztrue >= a && r.ztrue < b); const ee = s.map((r) => r.R.z - r.ztrue); console.log('true z in', a, b, 'n', s.length, 'err mean', mean(ee).toFixed(2), 'sd', sd(ee).toFixed(2)); }
// step-out call vs mode
let tp = 0, fp = 0, fn = 0, tn = 0;
ex.forEach((r) => { const call = r.R.touch, tr = r.mode === 'emerge'; if (call && tr) tp++; else if (call && !tr) fp++; else if (!call && tr) fn++; else tn++; });
console.log('step-out call: tp', tp, 'fp', fp, 'fn', fn, 'tn', tn, ' share true', ((tp + fn) / ex.length).toFixed(3), 'called', ((tp + fp) / ex.length).toFixed(3));
// frac distribution for emerge vs open
const fo = ex.filter((r) => r.mode === 'open').map((r) => r.R.frac), fe = ex.filter((r) => r.mode === 'emerge').map((r) => r.R.frac);
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
console.log('frac open quantiles', [0.05, 0.25, 0.5, 0.75, 0.95].map((p) => q(fo, p).toFixed(2)).join(' '), ' emerge', [0.05, 0.25, 0.5, 0.75, 0.95].map((p) => q(fe, p).toFixed(2)).join(' '));
// shares from truth
const zb = (z) => z < 16 ? 0 : 1;
const covered = ex.filter((r) => r.mode === 'open' && r.ztrue <= 16).length / ex.length;
console.log('truth: covered (open & z<=16)', covered.toFixed(4), ' beyond16', (ex.filter((r) => r.ztrue > 16).length / ex.length).toFixed(4), ' emerge', (ex.filter((r) => r.mode === 'emerge').length / ex.length).toFixed(4));
console.log('ruler: covered (no touch & z_hat<=16)', (ex.filter((r) => !r.R.touch && r.R.z <= 16).length / ex.length).toFixed(4), ' beyond16', (ex.filter((r) => r.R.z > 16).length / ex.length).toFixed(4), ' called', (ex.filter((r) => r.R.touch).length / ex.length).toFixed(4));
// the program's own frames
const prog = SV.makeSet(SV.SIM0, 3000, 5000000);
const pr = []; prog.forEach((fr) => { if (!fr.scene.ped) return; const lab = labelSample(fr), R = ruler(lab); if (R && fr.area >= 6) pr.push({ ztrue: fr.scene.ped.parts[0].z, R: R }); });
console.log('program exam-like peds', pr.length, ' z_hat quantiles', [0, 0.01, 0.5, 0.99, 1].map((p) => q(pr.map((r) => r.R.z), p).toFixed(2)).join(' '), ' beyond16(ruler)', (pr.filter((r) => r.R.z > 16).length / pr.length).toFixed(4), 'touch', (pr.filter((r) => r.R.touch).length / pr.length).toFixed(4));
const ep = pr.map((r) => r.R.z - r.ztrue); console.log('program z err mean', mean(ep).toFixed(3), 'sd', sd(ep).toFixed(3));
