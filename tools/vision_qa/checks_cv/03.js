#!/usr/bin/env node
/* checks_cv/03.js — recomputes every computed number in 03_neighbourhoods_filters_edges.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/03.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const PL = require(path.join(ROOT, 'all_lessons/computer_vision/packline.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
function ok(label, cond, info) { console.log(label + ' ' + (info !== undefined ? info : '') + (cond ? '' : '   <-- FAILED')); if (!cond) bad++; }
const f0 = (x) => x.toFixed(0), f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);
const W = 160, H = 120, MM = 5, ST = PL.STATION;
const sens = (seed) => Object.assign({}, ST.sensor, { seed });
function parcel(rot, h, label, dmg, extra) {
  return Object.assign({ type: 'parcel', x: 390, y: 300, angle: rot, l: 400, w: 300, h: h, seed: 31,
    label: label === undefined ? { u: -50, v: -75, seed: 5 } : label, damage: dmg === undefined ? { type: 'crush', where: 0.1, seed: 4 } : dmg }, extra || {});
}
const DIM = { overhead: 2.8, ambient: 0.14, falloff: 0.04 };
const rad = (objs, light) => PL.radiance(PL.scene({ objects: objs, light: light || ST.light }), { w: W, h: H });

/* the frame of the widget's opening state */
const R0 = rad([parcel(0, 150)]);
const F1 = PL.expose(R0, sens(1)), F2 = PL.expose(R0, sens(2)), G1 = PL.gray(F1), G2 = PL.gray(F2);
const LB = PL.labelInfo(PL.scene({ objects: [parcel(0, 150)] }), 0);
function regions(f, L) {
  const a = L.angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), reg = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (f.damage[i] === 1) { reg[i] = 4; continue; }
    const X = (x + 0.5) * MM - L.cx, Y = (y + 0.5) * MM - L.cy, u = X * ca + Y * sa, v = -X * sa + Y * ca;
    if (Math.abs(u) <= L.l / 2 + MM && Math.abs(v) <= L.w / 2 + MM) { reg[i] = 3; continue; }
    let e = false;
    for (let dy = -2; dy <= 2 && !e; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && f.ids[yy * W + xx] !== f.ids[i]) { e = true; break; } }
    reg[i] = e ? 2 : (f.ids[i] ? 1 : 0);
  }
  return reg;
}
const REG = regions(F1, LB);

/* §1 the two 3x3 neighbourhoods and the station's typical values */
function patch(g, x, y) { const out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) out.push(Math.round(g.data[(y + dy) * W + x + dx])); return out; }
const PO = patch(G1, 49, 24), PC = patch(G1, 120, 89);
eq('patch_outline', PO.join(' '), '52 50 53 107 100 104 136 138 137');
eq('patch_crush', PC.join(' '), '106 104 96 101 99 95 98 92 96');
ok('outline_pixel_on_boundary', REG[24 * W + 49] === 2, REG[24 * W + 49]);
ok('crush_pixel_in_crush', F1.damage[89 * W + 120] === 1, F1.damage[89 * W + 120]);
eq('cardboard_mean', f0(PL.regionMean(F1, 92, 30, 22, 18)), '138');
eq('belt_mean', f0(PL.regionMean(F1, 2, 2, 20, 15)), '49');   // prose: "about 50"
function dark(g, reg) { let c = 0, e = 0; for (let i = 0; i < W * H; i++) { const v = g.data[i]; if (v > 65 && v < 115) { if (reg && reg[i] === 4) c++; else e++; } } return [c, e]; }
const D1 = dark(G1, REG);
eq('flags_crush_k1', D1[0], 83);
eq('flags_else_k1', D1[1], 291);
let onOutline = 0; for (let i = 0; i < W * H; i++) { const v = G1.data[i]; if (v > 65 && v < 115 && REG[i] !== 4 && REG[i] === 2) onOutline++; }
ok('flags_else_mostly_outline', onOutline / D1[1] > 0.9, onOutline + '/' + D1[1]);
const FI = PL.expose(rad([parcel(0, 150, undefined, null)]), sens(1));
eq('flags_intact_parcel', dark(PL.gray(FI))[1], 323);

/* §2 averages, noise, box vs Gaussian */
eq('avg_outline', f1(PO.reduce((a, b) => a + b, 0) / 9), '97.4');
eq('avg_crush', f1(PC.reduce((a, b) => a + b, 0) / 9), '98.6');
function noiseAfter(row) { return PL.noiseSigma(PL.blurSep(G1, row), PL.blurSep(G2, row), 92, 30, 22, 18); }
eq('noise_k1', f2(noiseAfter(PL.boxRow(1))), '1.39');
eq('noise_box3', f2(noiseAfter(PL.boxRow(3))), '0.47');
eq('noise_box5', f2(noiseAfter(PL.boxRow(5))), '0.26');
eq('noise_k1_over_3', f2(1.39 / 3), '0.46');
eq('noise_k1_over_5', f2(1.39 / 5), '0.28');
eq('noise_gauss3', f2(noiseAfter(PL.gaussRow(3))), '0.59');
eq('noise_one_pixel_rounded', f1(noiseAfter(PL.boxRow(1))), '1.4');

/* §3 Sobel by hand on the two windows */
function sob(p) { const sx = (p[2] + 2 * p[5] + p[8]) - (p[0] + 2 * p[3] + p[6]), sy = (p[6] + 2 * p[7] + p[8]) - (p[0] + 2 * p[1] + p[2]); return [sx, sy, Math.hypot(sx, sy)]; }
const SO = sob(PO), SC = sob(PC);
eq('sobel_outline_sy', SO[1], 344); eq('sobel_outline_sum_parts', (136 + 2 * 138 + 137) + ' ' + (52 + 2 * 50 + 53), '549 205');
eq('sobel_outline_sx', SO[0], -4);
eq('sobel_crush_sy', SC[1], -32); eq('sobel_crush_sx', SC[0], -24);
eq('mag_outline', f0(SO[2]), '344'); eq('mag_crush', f0(SC[2]), '40');
const ENG = PL.sobel(G1);
ok('engine_sobel_near_hand_outline', Math.abs(ENG.gy.data[24 * W + 49] - 344) < 4 && Math.abs(ENG.gx.data[24 * W + 49] + 4) < 4, f0(ENG.gy.data[24 * W + 49]) + ' ' + f0(ENG.gx.data[24 * W + 49]) + ' (unrounded pixels)');
eq('sobel_noise_factor', f1(Math.sqrt(1 + 4 + 1 + 1 + 4 + 1)), '3.5');
/* outline edge strength at full light vs LED bar at 70% */
const FD = PL.expose(rad([parcel(0, 150)], DIM), sens(1)), ED = PL.sobel(PL.gray(FD));
let m1 = 0, md = 0, cnt = 0; for (let i = 0; i < W * H; i++) if (REG[i] === 2 && ENG.mag.data[i] > 150) { m1 += ENG.mag.data[i]; md += ED.mag.data[i]; cnt++; }
eq('outline_edge_full', f0(m1 / cnt), '276'); eq('outline_edge_dim', f0(md / cnt), '238');
eq('outline_edge_drop_pct', f0(100 * (1 - md / m1)), '14');

/* §4 edge counts (k = 1) and the label's share */
function edges(g) { const s = PL.sobel(g), c = [0, 0, 0, 0, 0]; for (let i = 0; i < W * H; i++) if (s.mag.data[i] >= 100) c[REG[i]]++; return c; }
const EC = edges(G1), ET = EC.reduce((a, b) => a + b, 0);
eq('edges_outline_k1', EC[2], 913); eq('edges_label_k1', EC[3], 668);
eq('label_share_of_edges_pct', f0(100 * EC[3] / ET), '40');
const topArea = 400 * 300 * LB.k * LB.k, labArea = LB.l * LB.w;
eq('label_share_of_top', '1/' + f0(topArea / labArea), '1/8');
eq('flags_else_k5', dark(PL.blurSep(G1, PL.gaussRow(5)), REG)[1], 624);

/* §5 template matching */
const REFP = { type: 'parcel', x: 400, y: 300, angle: 0, l: 350, w: 250, h: 150, seed: 77, label: { u: 0, v: 0, seed: 9 } };
const refG = PL.gray(PL.render(PL.scene({ objects: [REFP], light: ST.light }), { w: W, h: H, sensor: sens(7) }));
const RL = PL.labelInfo(PL.scene({ objects: [REFP] }), 0);
const TW = Math.round(RL.l / MM) + 6, TH = Math.round(RL.w / MM) + 6, TX = Math.round(RL.cx / MM - TW / 2), TY = Math.round(RL.cy / MM - TH / 2);
eq('template_size', TW + 'x' + TH + '=' + TW * TH, '41x30=1230');
eq('positions', (W - TW + 1) + 'x' + (H - TH + 1) + '=' + (W - TW + 1) * (H - TH + 1), '120x91=10920');
eq('template_mults_millions', f0(TW * TH * (W - TW + 1) * (H - TH + 1) / 1e6), '13');
eq('fullres_mults_billions', f0(TW * TH * 64 * (1280 - TW * 8 + 1) * (960 - TH * 8 + 1) / 1e9), '54');
const tmpl = (k) => PL.crop(PL.blurSep(refG, PL.gaussRow(k)), TX, TY, TW, TH);
function match(objs, k, light) {
  const f = PL.expose(rad(objs, light), sens(1)), m = PL.matchTemplate(PL.blurSep(PL.gray(f), PL.gaussRow(k)), tmpl(k));
  return m;
}
function onLab(m, rot, h) {
  const L = PL.labelInfo(PL.scene({ objects: [parcel(rot, h)] }), 0), a = L.angle * Math.PI / 180;
  const mx = (m.bx + TW / 2) * MM - L.cx, my = (m.by + TH / 2) * MM - L.cy;
  return Math.abs(mx * Math.cos(a) + my * Math.sin(a)) <= L.l / 2 && Math.abs(-mx * Math.sin(a) + my * Math.cos(a)) <= L.w / 2;
}
const M = {};
[[1, 0, 150], [3, 0, 150], [5, 0, 150], [9, 0, 150], [5, 5, 150], [5, 10, 150], [5, 40, 150], [5, 0, 180], [5, 0, 190], [5, 0, 250]].forEach(function (c) {
  const m = match([parcel(c[1], c[2])], c[0]); M[c.join(',')] = m;
  console.log('ncc k' + c[0] + ' rot' + c[1] + ' h' + c[2] + ' ' + f2(m.best) + (onLab(m, c[1], c[2]) ? ' on' : ' off'));
});
eq('ncc_k1', f2(M['1,0,150'].best), '0.56'); eq('ncc_k3', f2(M['3,0,150'].best), '0.80'); eq('ncc_k5', f2(M['5,0,150'].best), '0.87');
eq('ncc_k9', f2(M['9,0,150'].best), '0.91');
eq('ncc_dim_k5', f2(match([parcel(0, 150)], 5, DIM).best), '0.87');
eq('ncc_rot5', f2(M['5,5,150'].best), '0.80'); eq('ncc_rot10', f2(M['5,10,150'].best), '0.70'); eq('ncc_rot40', f2(M['5,40,150'].best), '0.49');
eq('ncc_h180', f2(M['5,0,180'].best), '0.80'); eq('ncc_h190', f2(M['5,0,190'].best), '0.73'); eq('ncc_h250', f2(M['5,0,250'].best), '0.68');
ok('h250_off_label', !onLab(M['5,0,250'], 0, 250), 'off');
/* five parcels without a label */
const NOLAB = [parcel(0, 150, false), parcel(30, 300, false), parcel(12, 220, false, null, { seed: 58, l: 360, w: 260, x: 420 }),
  parcel(70, 120, false, null, { seed: 91, l: 300, w: 300, y: 320 }), parcel(0, 350, false, { type: 'stain', where: 0.4, seed: 2 }, { seed: 14, l: 460, w: 280, x: 380 })];
function worst(k) { return Math.max.apply(null, NOLAB.map((p) => match([p], k).best)); }
eq('nolabel_max_k5', f2(worst(5)), '0.68');
eq('nolabel_max_k9', f2(worst(9)), '0.78');
eq('mag_150', f2(1000 / 850), '1.18'); eq('mag_250', f2(1000 / 750), '1.33'); eq('mag_ratio_pct', f0(100 * (850 / 750 - 1)), '13');

/* §6 costs, separability, aliasing */
const PIX = 1280 * 960;
eq('fullres_pixels_millions', f2(PIX / 1e6), '1.23');
eq('gauss9_mults_millions', f1(81 * PIX / 1e6), '99.5');
eq('gauss9_sep_mults_millions', f0(18 * PIX / 1e6), '22');
(function () {
  const g = PL.gaussRow(9), K = []; for (let j = 0; j < 9; j++) { K.push([]); for (let i = 0; i < 9; i++) K[j].push(g[j] * g[i]); }
  const A = PL.convolve(G1, K), B = PL.blurSep(G1, g); let mx = 0; for (let i = 0; i < W * H; i++) mx = Math.max(mx, Math.abs(A.data[i] - B.data[i]));
  ok('separable_equals_2d', mx < 1e-4, mx.toExponential(2));
})();
(function () {
  const L0 = PL.labelInfo(PL.scene({ objects: [parcel(0, 150)] }), 0);
  const view = { x0: L0.cx - L0.l / 2 + 20, y0: L0.cy + L0.barsAcross[0] + 4, w: 100, h: 20 };
  function samp(dx) {
    const p = parcel(0, 150); p.x += dx;
    const G = PL.gray(PL.render(PL.scene({ objects: [p], light: ST.light }), { w: 160, h: 32, view, sensor: Object.assign({}, ST.sensor, { seed: 1, noise: false }) }));
    const pick = [], avg = []; for (let i = 0; i < 20; i++) { pick.push(G.data[16 * G.w + i * 8 + 4]); let s = 0; for (let yy = 12; yy < 20; yy++) for (let xx = i * 8; xx < i * 8 + 8; xx++) s += G.data[yy * G.w + xx]; avg.push(s / 64); }
    return { pick, avg };
  }
  const a = samp(0), b = samp(0.625 / LB.k);   // the top face moves 0.625 mm in the image = one full-resolution pixel
  let jumps = 0, da = 0; for (let i = 0; i < 20; i++) { if (Math.abs(a.pick[i] - b.pick[i]) > 50) jumps++; da += Math.abs(a.avg[i] - b.avg[i]); }
  eq('alias_jumps_of_20', jumps, 6);
  eq('alias_avg_change', f0(da / 20), '13');
})();
/* Check yourself */
eq('cy_pixels', PIX, 1228800);
eq('cy_7x7_frame_M', f1(49 * PIX / 1e6), '60.2'); eq('cy_7x7_sec_G', f2(49 * PIX * 30 / 1e9), '1.81');
eq('cy_sep_frame_M', f1(14 * PIX / 1e6), '17.2'); eq('cy_sep_sec_M', f0(14 * PIX * 30 / 1e6), '516');
eq('cy_ratio', 49 / 14, 3.5); eq('cy_half_pixels', PIX / 4, 307200); eq('tear_px_full_half', (5 * 1.6) + ' ' + (5 * 1.6 / 2), '8 4');

/* the widget itself */
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision/03_neighbourhoods_filters_edges.html'));
eq('w_open_noise', page.text('w03-noise'), '1.39');
eq('w_open_flags', page.text('w03-flags'), '83 / 291');
eq('w_open_edges', page.text('w03-edges'), '913 / 668');
page.set('w03-k', 5); eq('w_k5_flags', page.text('w03-flags').split(' / ')[1], '624');
page.set('w03-op', 'box');
page.set('w03-k', 1); eq('w_box1_noise', page.text('w03-noise'), '1.39');
page.set('w03-k', 3); eq('w_box3_noise', page.text('w03-noise'), '0.47');
page.set('w03-k', 5); eq('w_box5_noise', page.text('w03-noise'), '0.26');
page.set('w03-op', 'gauss'); page.set('w03-k', 3); eq('w_gauss3_noise', page.text('w03-noise'), '0.59');
page.set('w03-k', 9); eq('w_cost9', page.text('w03-cost'), '81 (2 passes: 18)');
page.set('w03-op', 'ncc'); page.set('w03-k', 1); eq('w_ncc_k1', page.text('w03-match'), '0.56 below 0.75 ✗');
page.set('w03-k', 5); eq('w_ncc_k5', page.text('w03-match'), '0.87 on the label ✓');
page.check('w03-dim', true); eq('w_ncc_dim', page.text('w03-match'), '0.87 on the label ✓'); page.check('w03-dim', false);
page.set('w03-rot', 5); eq('w_rot5', page.text('w03-match'), '0.80 on the label ✓');
page.set('w03-rot', 10); eq('w_rot10', page.text('w03-match'), '0.70 below 0.75 ✗');
page.set('w03-rot', 40); eq('w_rot40', page.num('w03-match').toFixed(2), '0.49');
page.set('w03-rot', 0); page.set('w03-h', 180); eq('w_h180', page.text('w03-match'), '0.80 on the label ✓');
page.set('w03-h', 190); eq('w_h190', page.text('w03-match'), '0.73 below 0.75 ✗');
page.set('w03-h', 250); eq('w_h250', page.text('w03-match'), '0.68 off the label ✗');

console.log(bad ? 'FAIL ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);
