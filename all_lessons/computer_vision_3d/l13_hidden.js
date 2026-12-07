/* l13_hidden.js — private engine of 3D lesson 13 (new track), "Imagining the unseen: generative 3D".
 *
 * A thin warehouse layer over the old lesson-13 engine (l13_sampling.js, global L13) and flatland.js's shape family (FL.shape):
 *   - a load seen from above is a star-shaped outline, radius R(phi) = 1 + sum_k a_k cos k phi + b_k sin k phi (theta, 10 numbers);
 *   - two kinds exist, equally common (SH.classes()): kind 0 "oval" = a two-drum bundle, kind 1 "trefoil" = a three-drum bundle;
 *   - one unit of radius is H13.SCALE = 60 cm, so a bundle is about 1.2 m across;
 *   - the robot's LiDAR reads the outline every 5 degrees (H13.STEP) across the arc it has seen, centred on the side facing the aisle
 *     (H13.ALPHA in the object's own frame), with 2 cm of noise (the LiDAR's ±2 cm, H13.SIG in units);
 *   - the true load and the noise on every probe are fixed (seeds below), so a wider arc only REVEALS more of the same readings.
 * With a two-kind Gaussian prior and linear readings the posterior is exact (SH.mixturePosterior), so the "trained" models are replaced
 * by their exact optima: the squared-error network by the posterior mean, the diffusion model's denoiser by L13.epsHat.
 *
 *   H13.truth()               theta of the true load (a three-drum bundle)
 *   H13.front(half)           the readings within +-half degrees of the facing side: {ang, r}
 *   H13.post(half)            {w (oval weight), comp, mean, F}: posterior, its mean, and an L13-compatible object for reverse diffusion
 *   H13.reverse(F, rng)       one reverse-diffusion draw (deterministic DDIM, 60 steps, as L13.reverse) that also keeps every step's
 *                             clean-sample estimate: {th, est: [theta after step 1 .. 60]}
 *   H13.draws(half, batch)    8 draws, cached; batch changes the seeds ("ask again")
 *   H13.err(a, b, half)       rms radius difference over the part of the outline NOT seen, in cm
 *   H13.stats(half, batch, k) every number the widget prints (k = denoising steps shown, 0..60)
 * Deterministic: no Math.random, no Date.  Depends on FL (flatland.js) and L13 (l13_sampling.js).  Global H13; module.exports in node.
 */
(function (root) {
'use strict';
var FL = root.FL || (typeof require !== 'undefined' ? require('./flatland.js') : null);
if (!root.FL && FL) root.FL = FL;
var L13 = root.L13 || (typeof require !== 'undefined' ? require('./l13_sampling.js') : null);
var SH = FL.shape, D = SH.dim, Mth = Math, PI = Mth.PI;
var H13 = { SCALE: 60, SIG: 2 / 60, STEP: 5, ALPHA: PI / 3, TRUE_SEED: 55, NOISE_SEED: 1055, N: 8, VALID: L13.VALID };

/* the probes: every 5 degrees around the outline, d = -180 .. 175 degrees from the facing side, each with its own fixed noise */
H13.probes = [];
(function () { var rng = FL.rng(H13.NOISE_SEED); for (var d = -180; d < 180; d += H13.STEP) H13.probes.push({ d: d, a: H13.ALPHA + d * PI / 180, n: FL.randn(rng) }); })();
var TRUTH = null;
H13.truth = function () { return TRUTH || (TRUTH = L13.shape(H13.TRUE_SEED % 2, FL.rng(H13.TRUE_SEED))); };
H13.seen = function (p, half) { return Mth.abs(p.d) <= half + 1e-9; };
H13.front = function (half) {
  var th = H13.truth(), ang = [], r = [];
  H13.probes.forEach(function (p) { if (H13.seen(p, half)) { ang.push(p.a); r.push(SH.radius(th, p.a) + H13.SIG * p.n); } });
  return { ang: ang, r: r };
};
var POST = {};
H13.post = function (half) {
  if (POST[half]) return POST[half];
  var fr = H13.front(half), comp = SH.mixturePosterior(fr.ang, fr.r, H13.SIG, L13.classes());
  var w = [comp[0].w, comp[1].w];
  return (POST[half] = { half: half, fr: fr, w: w[0], comp: comp, mean: SH.mixtureMean(comp), F: { post: { comp: comp, w: w }, cache: {}, n: Mth.round(half) } });
};

/* rms radius difference over the probes not seen, in cm */
H13.err = function (a, b, half) {
  var s = 0, n = 0;
  H13.probes.forEach(function (p) { if (!H13.seen(p, half)) { var d = SH.radius(a, p.a) - SH.radius(b, p.a); s += d * d; n++; } });
  return n ? H13.SCALE * Mth.sqrt(s / n) : 0;
};
H13.kind = L13.kind;            // 0 two-drum (oval), 1 three-drum (trefoil)
H13.hybrid = L13.hybrid;        // how much of the other kind an outline carries; a real bundle has <= 0.5 (95% of them)
H13.valid = function (th) { return L13.hybrid(th) <= H13.VALID; };

/* reverse diffusion, step by step: the same loop as L13.reverse, keeping each step's estimate of the clean outline */
H13.reverse = function (F, rng) {
  var M = L13.diffModel(F), z = new Float64Array(D), x0 = new Float64Array(D), eps = new Float64Array(D), i, k, est = [];
  for (i = 0; i < D; i++) z[i] = FL.randn(rng);                                          // start from pure noise
  for (k = 0; k < L13.TDDIM; k++) {
    L13.epsHat(M.P[k], D, z, M.a[k], M.s[k], eps);                                       // the denoiser's guess of the noise
    for (i = 0; i < D; i++) x0[i] = (z[i] - M.s[k] * eps[i]) / M.a[k];                   // so: its guess of the clean outline
    for (i = 0; i < D; i++) z[i] = M.a[k + 1] * x0[i] + M.s[k + 1] * eps[i];              // take a small step toward it
    est.push(Float64Array.from(x0, function (v) { return v * L13.SC; }));
  }
  return { th: Float64Array.from(z, function (v) { return v * L13.SC; }), est: est };
};
var DRAWS = {};
H13.draws = function (half, batch) {
  var key = half + '/' + batch;
  if (DRAWS[key]) return DRAWS[key];
  var P = H13.post(half), out = [];
  for (var j = 0; j < H13.N; j++) out.push(H13.reverse(P.F, FL.rng((7919 * (batch + 1) + 104729 * j + 13) >>> 0)));
  return (DRAWS[key] = out);
};
function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length; return n % 2 ? b[(n - 1) / 2] : 0.5 * (b[n / 2 - 1] + b[n / 2]); }
/* k = number of denoising steps shown (0 = before the first step: pure noise is not an outline, so k = 0 shows step 1's estimate) */
H13.at = function (d, k) { return k >= L13.TDDIM ? d.th : d.est[Mth.max(0, k - 1)]; };
H13.stats = function (half, batch, k) {
  var P = H13.post(half), T = H13.truth(), ds = H13.draws(half, batch), kk = k === undefined ? L13.TDDIM : k;
  var ths = ds.map(function (d) { return H13.at(d, kk); });
  var errs = ths.map(function (th) { return H13.err(th, T, half); }), se = 0, valid = 0, oval = 0, pd = 0, np = 0, i, j;
  for (i = 0; i < ths.length; i++) {
    se += errs[i] * errs[i]; if (H13.valid(ths[i])) valid++; if (H13.kind(ths[i]) === 0) oval++;
    for (j = 0; j < i; j++) { var e = H13.err(ths[i], ths[j], half); pd += e * e; np++; }
  }
  return {
    half: half, seenDeg: 2 * half, wOval: P.w, wTref: 1 - P.w,
    avgErr: H13.err(P.mean, T, half), avgH: H13.hybrid(P.mean), avgValid: H13.valid(P.mean),
    smpErrMed: median(errs), smpErrRms: Mth.sqrt(se / ths.length), smpValid: valid / ths.length, smpOval: oval / ths.length,
    spread: np ? Mth.sqrt(pd / np) : 0, ths: ths, errs: errs
  };
};

root.H13 = H13;
if (typeof module !== 'undefined' && module.exports) module.exports = H13;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
