'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const W = 96, H = 24, HW = W * H;
function lin(x) { const Y = new Float32Array(HW); for (let i = 0; i < HW; i++) Y[i] = (x[i] + x[HW + i] + x[2 * HW + i]) / 3; return Y; }
function norm(f, comp) { for (let i = 0; i < f.length; i++) f[i] = comp ? Math.sqrt(f[i]) : f[i]; let s = 0; for (const a of f) s += a * a; s = Math.sqrt(s) || 1; for (let i = 0; i < f.length; i++) f[i] /= s; return f; }
const FEATS = {
  col96: (x) => { const Y = lin(x), f = new Float64Array(96); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) f[u] += Math.abs(Y[v*W+Math.min(W-1,u+1)] - Y[v*W+Math.max(0,u-1)]); return norm(f, true); },
  colsm: (x) => { const Y = lin(x), Z = new Float32Array(HW); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += Y[Math.min(H-1,Math.max(0,v+a))*W+Math.min(W-1,Math.max(0,u+b))]; Z[v*W+u] = s / 9; }
     const f = new Float64Array(96); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) f[u] += Math.abs(Z[v*W+Math.min(W-1,u+2)] - Z[v*W+Math.max(0,u-2)]); return norm(f, true); },
  colthr: (x) => { const Y = lin(x), g = new Float32Array(HW); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) g[v*W+u] = Math.abs(Y[v*W+Math.min(W-1,u+1)] - Y[v*W+Math.max(0,u-1)]); const srt = Array.from(g).sort((a, b) => a - b), med = srt[HW >> 1] || 1e-6, f = new Float64Array(96);
     for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) if (g[v*W+u] > 4 * med) f[u] += 1; return norm(f, false); },
  colthr3: (x) => { const Y = lin(x), g = new Float32Array(HW); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) g[v*W+u] = Math.abs(Y[v*W+Math.min(W-1,u+1)] - Y[v*W+Math.max(0,u-1)]); const srt = Array.from(g).sort((a, b) => a - b), med = srt[HW >> 1] || 1e-6, f = new Float64Array(96 * 3);
     for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) if (g[v*W+u] > 4 * med) f[Math.floor(v / 8) * 96 + u] += 1; return norm(f, false); },
};
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'});
const S = 150, Ls = 4, frames = [];
for (let s = 0; s < S; s++) for (let j = 0; j < Ls; j++) { const sc = 19300000 + s; frames.push({ g: s, rec: L.make(pipe, { scene: sc, look: j === 0 ? sc : sc + 1000003 * j, sensor: j === 0 ? sc : sc + 2000003 * j }) }); }
for (const mode in FEATS) {
  const F = frames.map(fr => FEATS[mode](fr.rec.x)); let sib = 0, tot = 0, ysame = 0, sib3 = 0;
  for (let i = 0; i < F.length; i++) { const sims = []; for (let j = 0; j < F.length; j++) { if (j === i) continue; let d = 0; for (let k = 0; k < F[i].length; k++) d += F[i][k] * F[j][k]; sims.push([d, j]); } sims.sort((a, b) => b[0] - a[0]); tot++; if (frames[sims[0][1]].g === frames[i].g) sib++; if (frames[sims[0][1]].rec.y === frames[i].rec.y) ysame++; let c3 = 0; for (let q = 0; q < 3; q++) if (frames[sims[q][1]].g === frames[i].g) c3++; sib3 += c3 / 3; }
  console.log(mode.padEnd(10), 'dim', F[0].length, 'NN is sibling', (sib / tot).toFixed(3), 'top3 siblings', (sib3 / tot).toFixed(3), 'NN same label', (ysame / tot).toFixed(3));
}
