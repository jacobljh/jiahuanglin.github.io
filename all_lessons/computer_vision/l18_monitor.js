/* l18_monitor.js — lesson 18's twelve-week monitoring simulation (global M18; also require-able in node with PL).
 *
 * Week 0 is acceptance. Three slow changes then hit the station (story events, stated on the page):
 *   dust     builds up on the lens, 0.06 of packline's dust amount per week, unless the lens is cleaned;
 *   light    the enclosure's LED bar loses 0.8% of its output per week, unless someone checks the reference card and
 *            turns the current back up;
 *   boxes    from week 4 the day client's parcels arrive in a new supplier's glossier cardboard (half of them in
 *            week 4, 85% in week 5, all from week 6).
 * Image monitors are measured by packline renders, exactly as the station would measure them:
 *   card brightness  linear mean of the grey patch of a printed reference card fixed in the view (lesson 2's idea);
 *   card contrast    (bright − dark) / (bright + dark) in linear light across the card's bars: haze lowers it, a dimmer
 *                    light does not;
 *   parcel tops      the brightness of the brightest 5% of each parcel's top (glossy board throws lamp highlights),
 *                    averaged over the week's parcels: half night-shift boxes, half day-client boxes.
 * The damage model's scores follow lesson 8's score model (raw output z, normal per shift and class, threshold 0.39),
 * shifted by the changes as stated in SHIFT below (a story model, not a measurement).
 *   M18.run(PL, opts) -> {weeks: [...per-week record], alerts: [...], first: {week, monitor} | null}
 *   opts: {maint 'none'|'lens'|'all', retrain -1|week, level 'tight'|'normal'|'loose'}
 */
(function (root, Math) {
'use strict';
var M18 = {};
M18.WEEKS = 12;
M18.T = Math.log(0.39 / 0.61);                         // lesson 8's threshold 0.39 on the raw scale
M18.SHIFT8 = { day: { ok: [-3.0, 1.0], dam: [1.8, 1.4] }, night: { ok: [-2.6, 1.1], dam: [0.6, 1.5] } };
M18.PER_HOUR = 2400; M18.DAMAGED = 12; M18.OK = 2388; M18.MISS = 25; M18.CHECK = 0.5;
/* how each change moves the raw score (story model): OK parcels drift up (smudges and highlights look like damage),
   damaged parcels drift down (less contrast on the dent) */
M18.SHIFT = { boxOk: 0.6, boxDam: -0.5, dustOk: 0.25, dustDam: -0.6, lightOk: 1.0, lightDam: -2.0 };
M18.UNKNOWN0 = 0.05;
M18.LEVEL = { tight: 0.5, normal: 1, loose: 2 };
M18.ALERT = { bright: 0.04, contrast: 0.06, highlights: 0.08, psi: 0.10, unknown: 0.5, falseAlarms: 0.5 };
M18.NAMES = { bright: 'card brightness', contrast: 'card contrast', highlights: 'parcel tops', psi: 'score PSI',
  unknown: 'unknown rate', falseAlarms: 'false alarms' };

function rng(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0; var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r) { var u = r(); if (u < 1e-12) u = 1e-12; return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
function erfc(x) {                                     // Numerical Recipes erfc (|error| < 1.2e-7)
  var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
    t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
function above(x, m, s) { return 0.5 * erfc((x - m) / (s * Math.SQRT2)); }   // share of N(m, s) above x

/* the state of the station in week w */
M18.state = function (o, w) {
  var since = function (rate, maintained) { return w === 0 ? 0 : rate * (maintained ? ((w - 1) % 2) + 1 : w); };
  var R = o.retrain == null ? -1 : o.retrain;
  return {
    dust: since(0.06, o.maint === 'lens' || o.maint === 'all'),
    dim: since(0.008, o.maint === 'all'),
    boxes: w < 4 ? 0 : w === 4 ? 0.5 : w === 5 ? 0.85 : 1,
    retrained: R >= 0 && w >= R,
    knowsBoxes: R >= 5 && w >= R                       // a retrain helps with the new boxes only if it saw some
  };
};

/* outcomes per hour at the fixed threshold, from the shifted score model */
M18.outcomes = function (st) {
  var S = M18.SHIFT, B = M18.SHIFT8, box = st.knowsBoxes ? 0 : st.boxes, dustK = st.retrained ? 0.5 : 1;
  var common = S.dustOk * dustK * st.dust + S.lightOk * st.dim, commonD = S.dustDam * st.dust + S.lightDam * st.dim;
  var m = {
    day: { ok: B.day.ok[0] + common + S.boxOk * box, dam: B.day.dam[0] + commonD + S.boxDam * box },
    night: { ok: B.night.ok[0] + common, dam: B.night.dam[0] + commonD }
  };
  var fa = 0.5 * above(M18.T, m.day.ok, B.day.ok[1]) + 0.5 * above(M18.T, m.night.ok, B.night.ok[1]);
  var rd = above(M18.T, m.day.dam, B.day.dam[1]), rn = above(M18.T, m.night.dam, B.night.dam[1]);
  var rec = 0.5 * (rd + rn), tp = M18.DAMAGED * rec, fp = M18.OK * fa;
  return { means: m, faRate: fa, falseAlarms: fp, recall: rec, recallDay: rd, recallNight: rn, caught: tp,
    precision: tp / (tp + fp), cost: M18.MISS * (M18.DAMAGED - tp) + M18.CHECK * fp };
};

/* a sample of one week's scores (all parcels, no labels), for the PSI */
M18.sample = function (st, n, seed) {
  var o = M18.outcomes(st).means, B = M18.SHIFT8, r = rng(seed), out = new Float64Array(n);
  for (var i = 0; i < n; i++) {
    var sh = r() < 0.5 ? 'day' : 'night', dam = r() < 0.005;
    var mu = dam ? o[sh].dam : o[sh].ok, sd = dam ? B[sh].dam[1] : B[sh].ok[1];
    out[i] = mu + sd * gauss(r);
  }
  return out;
};
/* PSI = sum over bins of (actual% − expected%) · ln(actual% / expected%); bins = deciles of the reference week */
M18.psi = function (ref, cur) {
  var s = Array.prototype.slice.call(ref).sort(function (a, b) { return a - b; }), edges = [], k, i;
  for (k = 1; k < 10; k++) edges.push(s[Math.floor(k * s.length / 10)]);
  function shares(x) {
    var c = new Float64Array(10);
    for (i = 0; i < x.length; i++) { var b = 0; while (b < 9 && x[i] >= edges[b]) b++; c[b]++; }
    for (b = 0; b < 10; b++) c[b] = Math.max(c[b] / x.length, 1e-4);
    return c;
  }
  var e = shares(ref), a = shares(cur), p = 0;
  for (k = 0; k < 10; k++) p += (a[k] - e[k]) * Math.log(a[k] / e[k]);
  return p;
};

/* image monitors, rendered with packline: radiance once, then one exposure per week (a dimmer LED bar is the same
   number of electrons as a shorter exposure, so dimming is applied as exposure × (1 − dim)) */
var CACHE = null;
function scenes(PL) {
  if (CACHE) return CACHE;
  var L = PL.STATION.light, card = { type: 'parcel', id: 9, x: 400, y: 300, l: 420, w: 300, h: 2, seed: 12, tape: false, label: { module: 1.125, seed: 4 } };
  var sc = PL.scene({ objects: [card], light: L }), li = PL.labelInfo(sc, 0);
  var view = { x0: li.cx - 20, y0: li.cy - 12, w: 40, h: 24 };
  var box = function (tone, gloss) { return PL.radiance(PL.scene({ objects: [{ type: 'parcel', id: 1, x: 400, y: 300, l: 420, w: 300, h: 100, seed: 30, label: false, tone: tone, gloss: gloss }], light: L }), { w: 80, h: 60 }); };
  CACHE = { card: PL.radiance(sc, { w: 64, h: 38, view: view }), day: box(0, 0), night: box(0.5, 0.3), fresh: box(0, 0.7) };
  return CACHE;
}
function cardStats(f) {
  var v = [], i; for (i = 0; i < f.w * f.h; i++) v.push((f.lin[i * 3] + f.lin[i * 3 + 1] + f.lin[i * 3 + 2]) / 3);
  v.sort(function (a, b) { return a - b; });
  var lo = v[Math.floor(0.1 * v.length)], hi = v[Math.floor(0.9 * v.length)], m = 0;
  for (i = 0; i < v.length; i++) m += v[i];
  return { bright: m / v.length, contrast: (hi - lo) / (hi + lo) };
}
function topP95(PL, rad, sensor) {                    // grey level of the brightest 5% of the parcel's top
  var f = PL.expose(rad, sensor), g = PL.gray(f), v = [];
  for (var i = 0; i < f.w * f.h; i++) if (f.ids[i] === 1) v.push(g.data[i]);
  v.sort(function (a, b) { return a - b; });
  return v[Math.floor(0.95 * v.length)];
}
var IMG = {};
M18.images = function (PL, st, w) {
  var key = st.dust.toFixed(4) + '|' + st.dim.toFixed(4) + '|' + st.boxes + '|' + w;
  if (IMG[key]) return IMG[key];
  var C = scenes(PL), sen = function (seed) {
    return { exposureMs: PL.STATION.sensor.exposureMs * (1 - st.dim), gain: 1, beltSpeed: 0.5, seed: seed,
      dust: st.dust > 0 ? { amount: st.dust, seed: 5 } : null };
  };
  var cs = cardStats(PL.expose(C.card, sen(100 + w)));
  var hd = topP95(PL, C.day, sen(200 + w)), hn = topP95(PL, C.night, sen(300 + w)), hf = topP95(PL, C.fresh, sen(400 + w));
  IMG[key] = { bright: cs.bright, contrast: cs.contrast, highlights: 0.5 * hn + 0.5 * ((1 - st.boxes) * hd + st.boxes * hf) };
  return IMG[key];
};

M18.run = function (PL, o) {
  var weeks = [], w, k = M18.LEVEL[o.level || 'normal'], ref = null, base = null, refScores = null;
  for (w = 0; w <= M18.WEEKS; w++) {
    var st = M18.state(o, w), out = M18.outcomes(st), im = M18.images(PL, st, w);
    var scores = M18.sample(st, 4000, 900 + w);
    if (w === 0 || (st.retrained && w === o.retrain)) refScores = scores;   // compare with acceptance, or with the retrain week
    if (base && st.knowsBoxes && w === o.retrain) base.highlights = im.highlights;  // the new boxes are now the expected input
    if (!base) base = { bright: im.bright, contrast: im.contrast, highlights: im.highlights, fa: out.falseAlarms };
    /* unknown rate of the tote-item identifier (lesson 12), a stated model: 5% of items at acceptance, rising as the
       picture loses contrast and light */
    var unknown = M18.UNKNOWN0 * (1 + 3 * Math.max(0, 1 - im.contrast / base.contrast) + 2 * Math.max(0, 1 - im.bright / base.bright));
    var rec = { week: w, state: st, out: out, bright: im.bright / base.bright, contrast: im.contrast / base.contrast,
      highlights: im.highlights, highlightsRel: im.highlights / base.highlights, psi: M18.psi(refScores, scores), unknown: unknown, fired: [] };
    var A = M18.ALERT;
    if (rec.bright < 1 - A.bright * k) rec.fired.push('bright');
    if (rec.contrast < 1 - A.contrast * k) rec.fired.push('contrast');
    if (Math.abs(rec.highlightsRel - 1) > A.highlights * k) rec.fired.push('highlights');
    if (rec.psi > A.psi * k) rec.fired.push('psi');
    if (unknown > M18.UNKNOWN0 * (1 + A.unknown * k)) rec.fired.push('unknown');
    if (out.falseAlarms > base.fa * (1 + A.falseAlarms * k)) rec.fired.push('falseAlarms');
    weeks.push(rec);
  }
  var first = null, alerts = 0;
  weeks.forEach(function (r) { alerts += r.fired.length; if (!first && r.fired.length) first = { week: r.week, monitor: r.fired[0] }; });
  return { weeks: weeks, alerts: alerts, first: first, base: base };
};

if (typeof module !== 'undefined' && module.exports) module.exports = M18;
root.M18 = M18;
})(typeof window !== 'undefined' ? window : this, Math);
