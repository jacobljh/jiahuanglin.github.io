#!/usr/bin/env node
/* checks_cv/12.js — recomputes every computed number in 12_embeddings_and_retrieval.html, re-renders a sample of the
 * stored product photos (l12_feats.js must match packline exactly), and asserts the widget readouts quoted by the prose.
 *   node tools/vision_qa/checks_cv/12.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const EMB = require(path.join(DIR, 'l12_embed.js'));
const F = require(path.join(DIR, 'l12_feats.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
function ok(label, cond, info) { console.log(label + ' ' + info + (cond ? '' : '   <-- FAILED')); if (!cond) bad++; }
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2), pct = (x) => Math.round(100 * x) + '%';

/* stored measurements = fresh packline renders (a sample: first and last photo of four products) */
[[233, 0], [233, 11], [3529, 9], [153, 4]].forEach(function (c) {
  const fresh = EMB.measure(EMB.render(c[0], c[1], 130), 1);
  eq('feats_match_' + c[0] + '_' + c[1], JSON.stringify(fresh) === JSON.stringify(F[c[0]][c[1]]), true);
});

/* §2 distances and §3 triplet example */
eq('dAB', f2(Math.hypot(0.6 - 0.8, 0.8 - 0.6)), '0.28');
eq('dAC', f1(Math.hypot(0.6 + 0.6, 0)), '1.2');
eq('len_A', f1(Math.hypot(0.6, 0.8)), '1.0');
eq('triplet_loss', f2(Math.max(0, 0.30 - 0.40 + 0.2)), '0.10');
eq('triplet_after', f2(0.30 - 0.55 + 0.2), '-0.05');

/* the widget's numbers, independently of the page: same engine calls, same seeds */
const H = EMB.train({ steps: 300, hard: true, seed: 7 }), E = EMB.train({ steps: 300, hard: false, seed: 7 }), O = EMB.train({ steps: 300, hard: true, seed: 3 });
const keep = { '233:9': 1, '3079:10': 1, '3529:9': 1 };
const ev = (Wq, Wg, o) => EMB.evaluate(Wq, Wg, Object.assign({ keep: keep }, o));
let r = ev(H.snaps[0], H.snaps[0], { threshold: 0.4 });
eq('s0_r1', pct(r.r1), '69%'); eq('s0_known_rejected', pct(r.knownRejected), '32%');
r = ev(H.snaps[30], H.snaps[30], { threshold: 0.4 });
eq('s300_r1', pct(r.r1), '97%'); eq('s300_r5', pct(r.r5), '99%'); eq('s300_known_rejected', pct(r.knownRejected), '11%');
eq('s300_fa', pct(r.falseAccept), '29%');
const A = r.examples['233:9'], Cx = r.examples['3529:9'];
eq('queryA', A.top[0].sku + ' ' + f2(A.top[0].d) + ' ' + A.accepted, '233 0.22 true');
eq('queryC', Cx.top[0].sku + ' ' + f2(Cx.top[0].d) + ' ' + Cx.accepted, '153 0.23 true');
eq('easy_r1', pct(ev(E.snaps[30], E.snaps[30], { threshold: 0.4 }).r1), '86%');
const t30 = ev(H.snaps[30], H.snaps[30], { threshold: 0.3 }), t50 = ev(H.snaps[30], H.snaps[30], { threshold: 0.5 });
eq('t30_fa', pct(t30.falseAccept), '17%'); eq('t30_rej', pct(t30.knownRejected), '19%');
eq('t50_fa', pct(t50.falseAccept), '46%'); eq('t50_rej', pct(t50.knownRejected), '3%');
const wn = ev(H.snaps[30], H.snaps[30], { threshold: 0.4, withNew: true });
eq('new_gallery', wn.gallery, 160); eq('new_r1', pct(wn.r1), '96%');
eq('new_queryC', wn.examples['3529:9'].top[0].sku + ' ' + f2(wn.examples['3529:9'].top[0].d), '3529 0.14');
eq('stale_r1', pct(ev(H.snaps[30], O.snaps[30], { threshold: 0.4 }).r1), '0%');
/* §5 claims: C sits closer to the old tube than some of the old tube's own photos sit to each other;
   desk (gallery) photos sit farther from line photos than line photos from each other */
const X = EMB.std(), W = H.snaps[30];
let maxOwn = 0;
for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) maxOwn = Math.max(maxOwn, EMB.dist(EMB.embed(W, X[153][i]), EMB.embed(W, X[153][j])));
ok('tube153_max_own_distance', maxOwn > Cx.top[0].d, f2(maxOwn) + ' > ' + f2(Cx.top[0].d));
let lg = 0, nlg = 0, ll = 0, nll = 0;
EMB.KNOWN.forEach(function (s) {
  for (let i = 5; i < 12; i++) {
    for (let g = 0; g < 5; g++) { lg += EMB.dist(EMB.embed(W, X[s][i]), EMB.embed(W, X[s][g])); nlg++; }
    for (let j = i + 1; j < 12; j++) { ll += EMB.dist(EMB.embed(W, X[s][i]), EMB.embed(W, X[s][j])); nll++; }
  }
});
ok('desk_gap', lg / nlg > ll / nll, 'line-to-desk ' + f2(lg / nlg) + ' > line-to-line ' + f2(ll / nll));
eq('desk_gap_values', f2(lg / nlg) + ' ' + f2(ll / nll), '0.34 0.33');
/* check yourself: counts and costs */
const cnt = (x, n) => Math.round(x * n);
eq('cy_counts_030', [cnt(t30.knownRejected, 72), cnt(t30.knownWrong, 72), cnt(t30.falseAccept, 24)].join(','), '14,0,4');
eq('cy_counts_040', [cnt(r.knownRejected, 72), cnt(r.knownWrong, 72), cnt(r.falseAccept, 24)].join(','), '8,1,7');
eq('cy_counts_050', [cnt(t50.knownRejected, 72), cnt(t50.knownWrong, 72), cnt(t50.falseAccept, 24)].join(','), '2,2,11');
function cost(rej, wrong, fa) { return [980 * rej / 72 * 0.5, 980 * wrong / 72 * 25, 20 * fa / 24 * 25]; }
[[14, 0, 4, '95.3,0.0,83.3,178.6'], [8, 1, 7, '54.4,340.3,145.8,540.6'], [2, 2, 11, '13.6,680.6,229.2,923.3']].forEach(function (c, k) {
  const v = cost(c[0], c[1], c[2]); eq('cy_cost_' + k, v.concat([v[0] + v[1] + v[2]]).map(f1).join(','), c[3]);
});
/* §6 scale */
eq('gallery_vectors', 10000 * 20, 200000);
eq('per_week', 50 * 20, 1000);
eq('bytes_per_vector', 128 * 4, 512);
eq('gallery_MB', f1(200000 * 512 / 1e6), '102.4');
eq('madds_per_query_M', f1(200000 * 128 / 1e6), '25.6');
eq('pq_MB', f1(200000 * 8 / 1e6), '1.6');
eq('pq_ratio', 512 / 8, 64);
eq('check_vs_wrong', 25 / 0.5, 50);

/* the page shows the same */
const page = loadPage(path.join(DIR, '12_embeddings_and_retrieval.html'));
eq('page_open_r1', page.text('w12-r1'), '69%');
eq('page_open_rej', page.text('w12-krej'), '32%');
page.set('w12-steps', 300);
eq('page_s300_r1', page.text('w12-r1'), '97%'); eq('page_s300_fa', page.text('w12-fa'), '29%'); eq('page_s300_rej', page.text('w12-krej'), '11%');
page.set('w12-neg', 'easy'); eq('page_easy_r1', page.text('w12-r1'), '86%'); page.set('w12-neg', 'hard');
page.set('w12-thr', 0.3); eq('page_t30', page.text('w12-fa') + ' ' + page.text('w12-krej'), '17% 19%');
page.set('w12-thr', 0.5); eq('page_t50', page.text('w12-fa') + ' ' + page.text('w12-krej'), '46% 3%');
page.set('w12-thr', 0.4); page.set('w12-gal', 'new');
eq('page_new', page.text('w12-r1') + ' ' + page.text('w12-gsize'), '96% 160 vectors × 8 numbers');
page.set('w12-ver', 'old'); eq('page_stale_r1', page.text('w12-r1'), '0%');

console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
