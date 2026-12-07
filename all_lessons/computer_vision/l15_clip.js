/* l15_clip.js — a toy CLIP for lesson 15 ("Asking in words"). Global VL in the browser; require-able in node.
 *
 * What is real and what is a stand-in. The zero-shot machinery is the real thing: every frame and every sentence is
 * a unit vector in one shared space, the score is the cosine (dot product of unit vectors), a softmax with a
 * temperature turns two scores into two probabilities, an ensemble averages the sentence vectors of several wordings,
 * and a few-shot probe classifies by the nearest class average of a few labelled frame vectors. The ENCODERS are
 * stand-ins: a frame's vector is built from what is in it (tote, items, crush, printed words) with fixed "how well
 * web pictures taught this" strengths, plus seeded noise; a sentence's vector is built from the concepts it names,
 * the context words of its wording, and a seeded "quirk" per wording. The strengths are chosen to mimic the published
 * pattern (good at common objects, weak at fine warehouse damage and at counting); the numbers are not CLIP's.
 *
 * API
 *   VL.D                               32 (dimensions of the shared space)
 *   VL.QUESTIONS                       {bottle, crush, count}: each {wordings: [{a, b}], ...}
 *   VL.testSet(q, printed) -> [{y, v, ex}]   200 labelled frames (100 per class), seeded; printed = 'BOTTLE' on boxes
 *   VL.textPair(q, j) -> {a, b}        the unit vectors of wording j's two sentences
 *   VL.ensemble(q, js) -> {a, b}       average of several wordings' vectors, re-normalised
 *   VL.zeroShot(set, pair, tau) -> {acc, conf, pA: Float64Array}
 *   VL.probe(q, set, shots, draw, printed) -> {acc, conf}   nearest class average of `shots` labelled frames per class
 *   VL.run(opts) -> every readout the page shows   opts {q, k, shots, tau, printed}
 *   VL.softmax2(sa, sb, tau) -> probability of a
 */
(function (root, Math, Float64Array) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var VL = {}, D = 32;
VL.D = D;

function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gauss(seed) { var r = PL.rng(seed), v = new Float64Array(D); for (var i = 0; i < D; i++) v[i] = PL.randn(r); return v; }
function unit(v) { var s = 0, i; for (i = 0; i < D; i++) s += v[i] * v[i]; s = Math.sqrt(s) || 1; var o = new Float64Array(D); for (i = 0; i < D; i++) o[i] = v[i] / s; return o; }
function addTo(a, b, w) { for (var i = 0; i < D; i++) a[i] += w * b[i]; return a; }
function dot(a, b) { var s = 0; for (var i = 0; i < D; i++) s += a[i] * b[i]; return s; }
VL.dot = dot; VL.unit = unit;
var U = {};
function u(name) {                                   // one fixed direction per concept or word
  if (U[name]) return U[name];
  if (name === 'crushTop') U[name] = unit(addTo(addTo(new Float64Array(D), u('crushed'), 0.4), unit(gauss(hashStr('crushTop'))), 0.92));   // what a top-down dent looks like: only partly what web captions call "crushed"
  else if (name === 'three' || name === 'four') U[name] = unit(addTo(gauss(hashStr('count')), gauss(hashStr(name + '*')), 0.35));   // 3 and 4 nearly the same
  else U[name] = unit(gauss(hashStr(name)));
  return U[name];
}
/* how strongly the stand-in image encoder sees each concept (web pictures teach bottles well, crushed corners and counts badly) */
var SEE = { tote: 1.0, parcel: 1.0, cardboard: 0.8, label: 0.6, tape: 0.3, bottle: 0.9, box: 0.5, pouch: 0.5, can: 0.6, tube: 0.5, crushed: 0.6, three: 0.25, four: 0.25 };
VL.SEE = SEE;
var NOISE = 0.5, PRINTED = 0.9;                     // per-frame noise length; strength of a printed word

/* the three questions, eight wordings each (sentence a = the class we look for) */
VL.QUESTIONS = {
  bottle: { a: 'bottle', b: 'no bottle', classA: { bottle: 1 }, classB: { box: 1, pouch: 0.6 }, wordings: [
    { a: 'bottle', b: 'box', ctx: [], q: 1.0, A: { bottle: 1 }, B: { box: 1 } },
    { a: 'a bottle', b: 'boxes', ctx: [], q: 0.9, A: { bottle: 1 }, B: { box: 1 } },
    { a: 'a photo of a bottle', b: 'a photo of boxes', ctx: ['photo'], q: 0.6 },
    { a: 'a tote with a bottle in it', b: 'a tote with boxes in it', ctx: ['tote'], q: 0.5 },
    { a: 'a plastic bottle among items', b: 'boxes and pouches', ctx: ['items'], q: 0.6 },
    { a: 'top view of a blue tote holding a bottle', b: 'top view of a blue tote holding boxes and pouches', ctx: ['tote', 'top view'], q: 0.45 },
    { a: 'a bottle of liquid in a bin', b: 'dry goods in a bin', ctx: ['bin'], q: 0.6, B: { box: 0.6, pouch: 0.6, can: 0.4, tube: 0.4 } },
    { a: 'liquids', b: 'dry goods', ctx: [], q: 1.0, A: { bottle: 0.7, can: 0.3 }, B: { box: 0.6, pouch: 0.6, can: 0.4, tube: 0.4 } }] },
  crush: { a: 'crushed', b: 'intact', classA: { cardboard: 0.6, crushed: 1 }, classB: { cardboard: 0.6, intact: 1 }, wordings: [
    { a: 'crushed', b: 'undamaged', ctx: [], q: 1.0, A: { crushed: 1 }, B: { intact: 1 } },
    { a: 'a crushed box', b: 'a box', ctx: [], q: 0.9, A: { cardboard: 0.6, crushed: 1 }, B: { cardboard: 0.6 } },
    { a: 'a photo of a crushed box', b: 'a photo of an undamaged box', ctx: ['photo'], q: 0.6 },
    { a: 'a cardboard parcel with a crushed corner', b: 'a cardboard parcel in good condition', ctx: ['parcel'], q: 0.5 },
    { a: 'a damaged package', b: 'a package', ctx: ['package'], q: 0.6 },
    { a: 'top view of a dented parcel on a conveyor', b: 'top view of a parcel on a conveyor', ctx: ['parcel', 'top view'], q: 0.45 },
    { a: 'a box with a crushed corner', b: 'a box with square corners', ctx: [], q: 0.6 },
    { a: 'damaged', b: 'fine', ctx: [], q: 1.0, A: { crushed: 1 }, B: { intact: 1 } }] },
  count: { a: '3 items', b: '4 items', classA: { three: 1 }, classB: { four: 1 }, wordings: [
    { a: 'three', b: 'four', ctx: [], q: 1.0, A: { three: 1 }, B: { four: 1 } },
    { a: '3 items', b: '4 items', ctx: ['items'], q: 0.9 },
    { a: 'a photo of three items', b: 'a photo of four items', ctx: ['photo', 'items'], q: 0.6 },
    { a: 'a tote holding three items', b: 'a tote holding four items', ctx: ['tote', 'items'], q: 0.5 },
    { a: 'three products in a bin', b: 'four products in a bin', ctx: ['bin'], q: 0.6 },
    { a: 'top view of a tote with exactly three items', b: 'top view of a tote with exactly four items', ctx: ['tote', 'top view'], q: 0.45 },
    { a: 'a few items', b: 'several items', ctx: ['items'], q: 0.8 },
    { a: 'three things', b: 'four things', ctx: [], q: 1.0 }] }
};

/* the stand-in text encoder: named concepts + context words + this wording's quirk, then unit length */
var TXT = {};
VL.textPair = function (q, j) {
  var key = q + j; if (TXT[key]) return TXT[key];
  var Q = VL.QUESTIONS[q], W = Q.wordings[j];
  function enc(concepts, side) {
    var v = new Float64Array(D), k;
    for (k in concepts) addTo(v, u(k), concepts[k]);
    W.ctx.forEach(function (c) { addTo(v, u(c), 0.5); });
    addTo(v, unit(gauss(hashStr(q + '|' + j + '|' + side))), W.q);     // the quirk: what else these exact words drag in
    return unit(v);
  }
  return (TXT[key] = { a: enc(W.A || Q.classA, 'a'), b: enc(W.B || Q.classB, 'b') });
};
VL.ensemble = function (q, js) {
  var a = new Float64Array(D), b = new Float64Array(D);
  js.forEach(function (j) { var p = VL.textPair(q, j); addTo(a, p.a, 1); addTo(b, p.b, 1); });
  return { a: unit(a), b: unit(b) };
};

/* the stand-in image encoder */
var SHAPES = ['box', 'pouch', 'can', 'tube'];
function frame(q, y, r, printed, rp) {
  var v = new Float64Array(D), ex = { items: [], printed: false, sev: 0 }, i, n, s;
  if (q === 'crush') {
    addTo(v, u('parcel'), SEE.parcel); addTo(v, u('cardboard'), SEE.cardboard); addTo(v, u('label'), SEE.label); addTo(v, u('tape'), SEE.tape);
    if (y) { ex.sev = 0.4 + 0.6 * r(); addTo(v, u('crushTop'), SEE.crushed * ex.sev); }
  } else {
    addTo(v, u('tote'), SEE.tote);
    if (q === 'bottle') {
      n = y ? 1 + Math.floor(r() * 5) : 2 + Math.floor(r() * 5);
      if (y) { s = 0.35 + 0.65 * r(); ex.items.push({ shape: 'bottle', vis: s }); addTo(v, u('bottle'), SEE.bottle * s); }
      for (i = 0; i < n; i++) { var sh = SHAPES[Math.floor(r() * 4)], vis = 0.5 + 0.5 * r(); ex.items.push({ shape: sh, vis: vis }); addTo(v, u(sh), SEE[sh] * vis); }
      if (!y && rp() < 0.3 && printed) { ex.printed = true; addTo(v, u('bottle'), PRINTED); }     // a box printed with the word BOTTLE
    } else {
      n = y ? 3 : 4;
      for (i = 0; i < n; i++) { var sh2 = ['bottle', 'box', 'pouch', 'can', 'tube'][Math.floor(r() * 5)], vis2 = 0.5 + 0.5 * r(); ex.items.push({ shape: sh2, vis: vis2 }); addTo(v, u(sh2), SEE[sh2] * vis2); }
      addTo(v, u(y ? 'three' : 'four'), SEE.three);
    }
  }
  var g = gauss(Math.floor(r() * 4294967295));
  addTo(v, g, NOISE / Math.sqrt(D));
  return { y: y, v: unit(v), ex: ex };
}
var SETS = {};
VL.testSet = function (q, printed, pool) {
  var key = q + (printed ? 'P' : '') + (pool ? 'pool' : ''); if (SETS[key]) return SETS[key];
  var r = PL.rng(hashStr(key.replace('P', '') + 'set')), out = [], n = pool ? 64 : 100, i;
  for (i = 0; i < n; i++) out.push(frame(q, 1, r, printed, r));
  var r2 = PL.rng(hashStr(key.replace('P', '') + 'neg')), rp = PL.rng(hashStr(key.replace('P', '') + 'printed'));   // own stream: ticking 'printed' adds words, nothing else
  for (i = 0; i < n; i++) out.push(frame(q, 0, r2, printed, rp));
  return (SETS[key] = out);
};

VL.softmax2 = function (sa, sb, tau) { var d = (sb - sa) / tau; return 1 / (1 + Math.exp(d)); };
VL.zeroShot = function (set, pair, tau) {
  var right = 0, conf = 0, pA = new Float64Array(set.length);
  for (var i = 0; i < set.length; i++) {
    var sa = dot(set[i].v, pair.a), sb = dot(set[i].v, pair.b);   // cosine: both are unit vectors
    var p = VL.softmax2(sa, sb, tau);                              // e^(sa/tau) / (e^(sa/tau) + e^(sb/tau))
    pA[i] = p; conf += Math.max(p, 1 - p);
    if ((p > 0.5) === (set[i].y === 1)) right++;
  }
  return { acc: right / set.length, conf: conf / set.length, pA: pA };
};
VL.probe = function (q, set, shots, draw, printed, tau) {
  var pool = VL.testSet(q, printed, true), r = PL.rng(1000 + draw), idx = [], i, j;
  for (i = 0; i < 64; i++) idx.push(i);
  for (i = 63; i > 0; i--) { j = Math.floor(r() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
  var a = new Float64Array(D), b = new Float64Array(D);
  for (i = 0; i < shots; i++) { addTo(a, pool[idx[i]].v, 1); addTo(b, pool[64 + idx[i]].v, 1); }   // the class averages
  return VL.zeroShot(set, { a: unit(a), b: unit(b) }, tau);
};
VL.run = function (o) {
  var q = o.q || 'bottle', k = o.k || 1, shots = o.shots || 0, tau = o.tau || 0.05, printed = !!o.printed && q === 'bottle';
  var set = VL.testSet(q, printed), accs = [], res = null, w;
  function windowOf(s) { var js = []; for (var t = 0; t < k; t++) js.push((s + t) % 8); return js; }
  for (w = 0; w < 8; w++) {
    var r = shots > 0 ? VL.probe(q, set, shots, w, printed, tau) : VL.zeroShot(set, VL.ensemble(q, windowOf(w)), tau);
    accs.push(r.acc); if (w === 0) res = r;
  }
  var single = [];
  for (w = 0; w < 8; w++) single.push(VL.zeroShot(set, VL.textPair(q, w), tau).acc);
  var fooled = 0, nPrinted = 0;
  if (printed) set.forEach(function (f, i) { if (f.ex.printed) { nPrinted++; if (res.pA[i] > 0.5) fooled++; } });
  return { q: q, k: k, shots: shots, tau: tau, printed: printed, acc: res.acc, conf: res.conf, pA: res.pA, set: set,
    min: Math.min.apply(null, accs), max: Math.max.apply(null, accs), accs: accs, single: single,
    fooled: fooled, nPrinted: nPrinted, window: windowOf(0), labels: 2 * shots };
};

if (typeof module !== 'undefined' && module.exports) module.exports = VL;
root.VL = VL;
})(typeof window !== 'undefined' ? window : this, Math, Float64Array);
