#!/usr/bin/env node
/* checks_3d/12_fit.js — train the two heads that l12_points.js stores (L12.W, the PointNet head; L12.WL, the list baseline) and
 * print them as JS, with their accuracies, and the recall-against-distance table the widget plots (L12.RECALL).  Deterministic: same data seeds, plain gradient descent, fixed steps.
 * Run: node tools/vision_qa/checks_3d/12_fit.js            (prints the weights to paste into l12_points.js)
 * Used by checks_3d/12.js to confirm the stored weights are what this training produces. */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
global.FL = require(path.join(ROOT, 'all_lessons/computer_vision_3d/flatland.js'));
const L12 = require(path.join(ROOT, 'all_lessons/computer_vision_3d/l12_points.js'));
function fit() {
  const tr = L12.makeSet(2000, 12), te = L12.makeSet(800, 99);
  const Y = tr.map((s) => s.y), Yt = te.map((s) => s.y);
  const W = L12.train(tr.map((s) => L12.expand(s.f)), Y, 4, 3000, 0.5);
  const WL = L12.train(tr.map((s) => s.l), Y, 4, 3000, 0.5);
  return { tr, te, W, WL,
    accW: L12.accuracy(W, tr.map((s) => L12.expand(s.f)), Y), accWt: L12.accuracy(W, te.map((s) => L12.expand(s.f)), Yt),
    accL: L12.accuracy(WL, tr.map((s) => s.l), Y), accLt: L12.accuracy(WL, te.map((s) => s.l), Yt), accLs: L12.accuracy(WL, te.map((s) => s.ls), Yt) };
}
/* recall against distance (2…30 m) for both LiDARs, with whatever head L12.W holds */
function recallTable() {
  const out = { 16: [], 8: [] };
  [16, 8].forEach((b) => { for (let d = 2; d <= 30; d++) out[b].push(+L12.recall(d, b).toFixed(4)); });
  return out;
}
fit.recallTable = recallTable;
module.exports = fit;
if (require.main === module) {
  const R = fit();
  const fmt = (W) => '[\n' + W.map((r) => '  [' + r.map((v) => v.toPrecision(12)).join(', ') + ']').join(',\n') + '\n]';
  console.log('// PointNet head: train ' + R.accW.toFixed(3) + ', test ' + R.accWt.toFixed(3));
  console.log('// list baseline: train ' + R.accL.toFixed(3) + ', test ' + R.accLt.toFixed(3) + ', test shuffled ' + R.accLs.toFixed(3));
  console.log('L12.W = ' + fmt(R.W) + ';');
  console.log('L12.WL = ' + fmt(R.WL) + ';');
  L12.W = R.W; console.log('L12.RECALL = ' + JSON.stringify(recallTable()) + ';');
}
