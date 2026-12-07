#!/usr/bin/env node
/* checks_cv/05.js — recomputes every computed number in 05_learning_from_examples.html and asserts the widget readouts
 * quoted by "What to try" and sections 6–7.   node tools/vision_qa/checks_cv/05.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const PL = require(path.join(DIR, 'packline.js'));
const L5 = require(path.join(DIR, 'l05_learn.js'));
const PAGE = path.join(DIR, '05_learning_from_examples.html');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3), pct = (x) => Math.round(100 * x) + '%';

/* 1. the embedded measurements are what the renderer gives (every 3rd parcel re-rendered and re-measured) */
const html = fs.readFileSync(PAGE, 'utf8');
const RAW = L5.RAW.split(';').map((s) => s.split(',').map(Number));
eq('embedded_rows', RAW.length, 360);
let mism = 0;
for (let i = 0; i < 360; i += 3) {
  const pile = i < 240, id = pile ? L5.PILE.first + i : L5.WEEK1.first + (i - 240), dmg = (pile ? i : i - 240) % 2 === 1;
  const shade = pile && dmg ? L5.BELT.returns : L5.BELT.line;
  const R = L5.render(id, dmg, shade, id), m = L5.measure(R.scene, R.frame);
  const row = [Math.round(m.dark * 1e4), Math.round(m.edge * 1e4), Math.round(m.belt * 10)];
  if (row.join() !== RAW[i].join()) { mism++; if (mism < 4) console.log('  row ' + i + ' page ' + RAW[i] + ' render ' + row); }
}
eq('rerendered_rows_mismatched', mism, 0);
const rows = RAW.map((a, i) => ({ dark: a[0] / 1e4, edge: a[1] / 1e4, belt: a[2] / 10, y: (i < 240 ? i : i - 240) % 2 }));
const pile = rows.slice(0, 240), week1 = rows.slice(240);

/* §1 the hand rules on the 240-photo pile (print = the parcel has at least one print mark) */
const printed = [], types = [];
for (let i = 0; i < 240; i++) {
  const sp = L5.spec(L5.PILE.first + i, i % 2 === 1);
  types.push(sp.damage ? sp.damage.type : '-');
  const sc = PL.scene({ objects: [sp], light: PL.STATION.light });
  printed.push(PL.randomMarks(L5.PILE.first + i, sc, 0, 2, ['logo', 'text', 'marker']).length > 0);
}
function rule(thr) {
  let ok = 0, fa = 0, faPrint = 0, miss = 0, missTear = 0;
  pile.forEach((r, i) => {
    const flag = r.dark > thr;
    if (flag === (r.y === 1)) ok++;
    if (flag && !r.y) { fa++; if (printed[i]) faPrint++; }
    if (!flag && r.y) { miss++; if (types[i] === 'tear') missTear++; }
  });
  return { ok, fa, faPrint, miss, missTear };
}
const A = rule(0.005), B = rule(0.02);
eq('ruleA_right', A.ok, 165); eq('ruleA_pct', pct(A.ok / 240), '69%');
eq('ruleA_false_alarms', A.fa, 61); eq('ruleA_false_alarms_with_print', A.faPrint, 61);
eq('ruleA_missed', A.miss, 14); eq('ruleA_missed_tears', A.missTear, 14);
eq('ruleB_false_alarms', B.fa, 19); eq('ruleB_missed', B.miss, 41); eq('ruleB_missed_tears', B.missTear, 37);
eq('belt_grey_ours', pile.filter((r) => !r.y).reduce((a, r) => a + r.belt, 0) / 120 | 0, 51);
eq('belt_grey_returns', Math.round(pile.filter((r) => r.y).reduce((a, r) => a + r.belt, 0) / 120), 71);

/* §2 the squash, §3 the loss */
const sq = (s) => 1 / (1 + Math.exp(-s));
eq('squash_1_2_3_m2', [1, 2, 3, -2].map((s) => f2(sq(s))).join(' '), '0.73 0.88 0.95 0.12');
eq('loss_0.9_0.5_0.1_0.01', [0.9, 0.5, 0.1, 0.01].map((p) => f2(-Math.log(p))).join(' '), '0.11 0.69 2.30 4.61');

/* §4 the four-parcel valley: intact 1%, 3%; damaged 4%, 7%; score = dark - t */
const toy = [[1, 0], [3, 0], [4, 1], [7, 1]];
const Lt = (t) => toy.reduce((a, [x, y]) => a - Math.log(y ? sq(x - t) : 1 - sq(x - t)), 0) / toy.length;
eq('toy_loss_t0..6', [0, 1, 2, 3, 4, 5, 6].map((t) => f2(Lt(t))).join(' '), '1.10 0.72 0.44 0.29 0.28 0.40 0.62');
let best = 0; for (let t = 0; t <= 8; t += 0.01) if (Lt(t) < Lt(best)) best = t;
eq('toy_min_t', best.toFixed(1), '3.6'); eq('toy_min_loss', f2(Lt(best)), '0.26');
eq('toy_L1', f3(Lt(1)), '0.718'); eq('toy_L1.1', f3(Lt(1.1)), '0.685');
eq('toy_nudge_slope', f2((Lt(1.1) - Lt(1)) / 0.1), '-0.33');
const formula = -toy.reduce((a, [x, y]) => a + (sq(x - 1) - y), 0) / 4;
eq('toy_formula_slope', f2(formula), '-0.33');
eq('toy_p_minus_y', toy.map(([x, y]) => f2(sq(x - 1) - y)).join(' '), '0.50 0.88 -0.05 -0.00');
let t = 1; const walk = [];
for (let k = 0; k < 5; k++) { walk.push(f2(t) + '(' + f3(Lt(t)) + ')'); t -= 2 * (Lt(t + 0.1) - Lt(t)) / 0.1; }
eq('toy_walk_step2', walk.join(' '), '1.00(0.718) 1.66(0.523) 2.16(0.406) 2.55(0.340) 2.83(0.304)');

/* §7 the shortcut model's knobs, recomputed independently of the page (same split, same standardisation) */
const order = pile.map((_, i) => i), rnd = PL.rng(505);
for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
const train = order.slice(0, 160).map((k) => pile[k]);
function fitLine(f2name) {
  const X = train.map((r) => [r.dark, r[f2name]]), mu = [0, 1].map((j) => X.reduce((a, x) => a + x[j], 0) / X.length);
  const sd = [0, 1].map((j) => Math.sqrt(X.reduce((a, x) => a + (x[j] - mu[j]) ** 2, 0) / X.length));
  const Z = X.map((x) => [(x[0] - mu[0]) / sd[0], (x[1] - mu[1]) / sd[1]]);
  let w = [2, 0], b = -2 * (0.005 - mu[0]) / sd[0];
  for (let s = 0; s < 3000; s++) {
    let g0 = 0, g1 = 0, gb = 0;
    Z.forEach((z, n) => { const e = sq(b + w[0] * z[0] + w[1] * z[1]) - train[n].y; gb += e; g0 += e * z[0]; g1 += e * z[1]; });
    b -= gb / Z.length; w = [w[0] - g0 / Z.length, w[1] - g1 / Z.length];
  }
  return w;
}
const wb = fitLine('belt'), we = fitLine('edge');
eq('belt_knob_over_dark_knob', (wb[1] / wb[0]).toFixed(1), '3.3');
eq('edge_knob_sign_after_training', we[1] < 0 ? 'negative' : 'positive', 'negative');
/* the line model's training mistakes at 3000 steps: how many, and how many are tears called intact */
{
  const X = train.map((r) => [r.dark, r.edge]), mu = [0, 1].map((j) => X.reduce((a, x) => a + x[j], 0) / X.length);
  const sd = [0, 1].map((j) => Math.sqrt(X.reduce((a, x) => a + (x[j] - mu[j]) ** 2, 0) / X.length));
  let b = -2 * (0.005 - mu[0]) / sd[0], w = [2, 0];
  const Z = X.map((x) => [(x[0] - mu[0]) / sd[0], (x[1] - mu[1]) / sd[1]]);
  for (let s = 0; s < 3000; s++) { let g0 = 0, g1 = 0, gb = 0; Z.forEach((z, n) => { const e = sq(b + w[0] * z[0] + w[1] * z[1]) - train[n].y; gb += e; g0 += e * z[0]; g1 += e * z[1]; }); b -= gb / 160; w = [w[0] - g0 / 160, w[1] - g1 / 160]; }
  const wrongIdx = order.slice(0, 160).filter((k, n) => (b + w[0] * Z[n][0] + w[1] * Z[n][1] > 0) !== (pile[k].y === 1));
  eq('line_3000_train_wrong', wrongIdx.length, 31);
  eq('line_3000_tears_called_intact', wrongIdx.filter((k) => pile[k].y && types[k] === 'tear').length, 26);
}

/* §8 knob count */
eq('raw_pixel_numbers', 160 * 120 * 3, 57600);

/* Check yourself */
const cy = [0.9, 0.3, 0.8, 0.05].map((p) => -Math.log(p));
eq('cy_losses', cy.map(f3).join(' '), '0.105 1.204 0.223 2.996');
eq('cy_mean', f2(cy.reduce((a, b) => a + b, 0) / 4), '1.13');
eq('cy_fourth_share_over_half', cy[3] / cy.reduce((a, b) => a + b, 0) > 0.5, true);

/* the widget, driven headless */
const page = loadPage(PAGE);
const STEPS = [0, 1, 2, 3, 5, 10, 20, 30, 50, 100, 200, 300, 500, 1000, 2000, 3000];
function at(model, f, lr, step) { page.set('w05-model', model); page.set('w05-f2', f); page.set('w05-lr', lr); page.set('w05-steps', STEPS.indexOf(step));
  return { loss: page.text('w05-loss'), acc: page.text('w05-acc'), wk: page.text('w05-wk'), swap: page.text('w05-swap'), knobs: page.text('w05-knobs') }; }
let r = at('line', 'edge', '1', 0);
eq('w_open_loss', r.loss.split(' / ')[0], '0.555'); eq('w_open_acc', r.acc, '66% / 74%'); eq('w_open_knobs', r.knobs, '3');
r = at('line', 'edge', '1', 10); eq('w_line_10_loss', r.loss.split(' / ')[0], '0.475'); eq('w_line_10_acc', r.acc, '78% / 74%');
r = at('line', 'edge', '1', 100); eq('w_line_100_loss', r.loss.split(' / ')[0], '0.446'); eq('w_line_100_acc', r.acc, '80% / 74%');
r = at('line', 'edge', '1', 3000); eq('w_line_3000_loss', r.loss.split(' / ')[0], '0.434'); eq('w_line_3000_acc', r.acc, '81% / 76%'); eq('w_line_3000_week1', r.wk, '77%');
eq('w_line_swap_dash', r.swap, '—');
r = at('line', 'edge', '0.1', 100); eq('w_lr0.1_100_loss', r.loss.split(' / ')[0], '0.475');
r = at('line', 'edge', '30', 3); eq('w_lr30_3_loss', r.loss.split(' / ')[0], '3.589');
r = at('line', 'edge', '30', 3000); eq('w_lr30_3000_acc', r.acc.split(' / ')[0], '57%');
r = at('bumps', 'edge', '1', 3000); eq('w_bumps_acc', r.acc, '97% / 74%'); eq('w_bumps_week1', r.wk, '70%'); eq('w_bumps_knobs', r.knobs, '161');
eq('w_bumps_3000_losses', r.loss, '0.117 / 0.558');
r = at('bumps', 'edge', '1', 1000); eq('w_bumps_1000_val_loss', r.loss.split(' / ')[1], '0.520');
r = at('curved', 'edge', '1', 3000); eq('w_curved_acc', r.acc, '78% / 76%'); eq('w_curved_knobs', r.knobs, '10');
r = at('line', 'belt', '1', 3); eq('w_belt_3_acc', r.acc, '99% / 100%');
r = at('line', 'belt', '1', 10); eq('w_belt_10_acc', r.acc, '100% / 100%');
r = at('line', 'belt', '1', 3000); eq('w_belt_3000_week1', r.wk, '53%'); eq('w_belt_3000_swap', r.swap, '4 / 42');

if (bad) { console.log('FAIL ' + bad + ' mismatch(es)'); process.exit(1); }
console.log('OK all numbers match');
