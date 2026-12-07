/* l17_budget.js — lesson 17's frame-pipeline simulator (global B17; also require-able in node).
 *
 * The camera delivers a frame every 33.3 ms (30 fps). Each frame then needs four steps of work on the computer:
 * decode (raw sensor data to an RGB image, always at full size), resize + normalise (to the model's input size), the
 * model, and post-processing (boxes, tracker, decision). The step times below are illustrative story numbers for our
 * system, labelled as such on the page: a workstation GPU and a small edge box beside the conveyor.
 *
 *   B17.config(opts)  -> {stages: per-frame mean times (ms), modelCall(batch) ms, acc: recalls, tearPx}
 *   B17.simulate(opts) -> {fps, dropped, latMean, latP99, slowest, procMean, procP99, procs, frames}
 *     procs[i] = the busiest worker's time on frame i (sequential: all four steps; pipelined: the longest step)
 *   opts.window = how many frames after the first second keep their step spans for drawing (frames).
 *   opts: {device 'workstation'|'edge', res 0..6 (index into B17.RES), backbone 'large'|'medium'|'small'|'distilled',
 *          prec 'fp32'|'fp16'|'int8day'|'int8all', pipeline bool, batch 1..8, n frames (3000), seed}
 *
 * Two ways to run the steps:
 *   sequential  one worker does decode → resize → model → post for a frame, then takes the next frame that arrives;
 *               frames that arrive while it is busy are lost (the camera overwrites its buffer).
 *   pipelined   each step has its own worker (CPU threads for decode, resize and post, the accelerator for the model),
 *               so frame k+1 can be decoded while frame k is in the model. A frame is admitted only while fewer than
 *               batch + 2 frames are in flight; otherwise it is dropped (a real-time system drops, it does not queue).
 * Deterministic: a seeded generator (mulberry32) makes the per-frame jitter and the rare slow frames.
 */
(function (root, Math) {
'use strict';
var B17 = {};
B17.T = 1000 / 30;                                     // ms between camera frames
B17.CAPTURE = 8;                                       // exposure 1.25 ms + read-out and transfer: latency only
B17.RES = [[1280, 960], [960, 720], [800, 600], [640, 480], [480, 360], [320, 240], [160, 120]];
B17.DEVICES = {
  workstation: { decode: 4, resize0: 1.5, resizeF: 1.5, call: 2, model: 178, post: 4 },
  edge:        { decode: 9, resize0: 3.0, resizeF: 3.0, call: 3, model: 450, post: 6 }
};
B17.BACKBONE = { large: 1, medium: 0.45, small: 0.16, distilled: 0.16 };
B17.PREC = { fp32: 1, fp16: 0.6, int8day: 0.33, int8all: 0.33 };
/* accuracy cost of each knob, measured by the team on the week-one audit set (story numbers):
   recall in % for day damage, night damage, and the narrow (about 5 mm) tears */
B17.BASE = { day: 95, night: 76, tear: 90 };
B17.RES_COST = [ [0, 90], [0, 89], [0, 88], [-1, 85], [-3, 74], [-8, 52], [-20, 15] ];   // [all recall, tear recall]
B17.BB_COST = { large: 0, medium: -1, small: -5, distilled: -2 };
B17.PREC_COST = { fp32: [0, 0, 0], fp16: [0, 0, 0], int8day: [-1, -9, -2], int8all: [-1, -1, -1] };   // [day, night, tear]

function rng(seed) {                                   // mulberry32, as PL.rng
  var a = (seed >>> 0) || 1;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0; var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r) { var u = r(); if (u < 1e-12) u = 1e-12; return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

B17.config = function (o) {
  var d = B17.DEVICES[o.device || 'workstation'], R = B17.RES[o.res || 0];
  var f = R[0] * R[1] / (1280 * 960);                  // share of the full frame's pixels the model sees
  var perFrame = d.model * B17.BACKBONE[o.backbone || 'large'] * B17.PREC[o.prec || 'fp32'] * f;
  var rc = B17.RES_COST[o.res || 0], bc = B17.BB_COST[o.backbone || 'large'], pc = B17.PREC_COST[o.prec || 'fp32'];
  return {
    pixels: f, perFrame: perFrame,
    stages: { decode: d.decode, resize: d.resize0 + d.resizeF * f, model: d.call + perFrame, post: d.post },
    /* one call on a batch of b frames: the fixed call cost once, and up to 25% better use of the chip per frame */
    modelCall: function (b) { return d.call + b * perFrame * (1 - 0.25 * (1 - 1 / b)); },
    acc: { day: B17.BASE.day + rc[0] + bc + pc[0], night: B17.BASE.night + rc[0] + bc + pc[1], tear: rc[1] + bc + pc[2] },
    tearPx: 5 * 1.6 * R[0] / 1280                       // the narrowest tear worth catching, 5 mm, in model pixels
  };
};

/* per-frame step times with jitter: 4% wobble everywhere (2% on the accelerator), and two kinds of rare slow frame:
   a crowded tote (post-processing +10 ms, 1 frame in 25) and an operating-system hiccup (decode +15 ms, 1 in 100) */
function stepTimes(c, r) {
  var s = c.stages, w = function (x, k) { var g = gauss(r); g = g > 3 ? 3 : g < -3 ? -3 : g; return x * (1 + k * g); };
  var t = { decode: w(s.decode, 0.04), resize: w(s.resize, 0.04), modelK: 1 + 0.02 * Math.max(-3, Math.min(3, gauss(r))), post: w(s.post, 0.04) };
  if (r() < 0.04) t.post += 10;
  if (r() < 0.01) t.decode += 15;
  return t;
}

B17.simulate = function (o) {
  var c = B17.config(o), N = o.n || 3000, B = Math.max(1, o.batch | 0 || 1), T = B17.T, r = rng(o.seed || 17);
  var times = [], i;
  for (i = 0; i < N; i++) times.push(stepTimes(c, r));
  var lat = [], proc = [], done = 0, frames = [], W0 = 30, W1 = 30 + (o.window || 0);
  function inWin(k) { return k >= W0 && k < W1; }
  function record(k, start, fin, steps) {
    if (k >= 30) { lat.push(B17.CAPTURE + fin - k * T); proc.push(steps); done++; }   // the first second is warm-up
  }
  if (!o.pipeline) {
    /* one worker: collect a batch of B consecutive frames, then do every step for all of them */
    var free = 0; i = 0;
    while (i < N) {
      while (i < N && i * T < free - 1e-9) { if (inWin(i)) frames.push({ k: i, dropped: true }); i++; }
      if (i + B > N) break;
      var g0 = i, start = (i + B - 1) * T, t = start, spans = [], j;
      for (j = g0; j < g0 + B; j++) { var a = t; t += times[j].decode; spans.push([a, t, 'decode', j]); a = t; t += times[j].resize; spans.push([a, t, 'resize', j]); }
      var mc = c.modelCall(B) * times[g0].modelK; spans.push([t, t + mc, 'model', g0]); t += mc;
      for (j = g0; j < g0 + B; j++) {
        var a2 = t; t += times[j].post; spans.push([a2, t, 'post', j]);
        record(j, start, t, times[j].decode + times[j].resize + mc / B + times[j].post);
      }
      if (inWin(g0)) frames.push({ k: g0, spans: spans });
      free = t; i = g0 + B;
    }
  } else {
    /* one worker per step; frames flow through in order; at most B + 2 frames in flight */
    var dF = 0, rF = 0, mF = 0, pF = 0, inflight = [], group = [], cap = B + 2;
    for (i = 0; i < N; i++) {
      var arr = i * T, live = 0, q;
      for (q = 0; q < inflight.length; q++) if (inflight[q] > arr) live++;
      live += group.length;
      if (live >= cap) { if (inWin(i)) frames.push({ k: i, dropped: true }); continue; }
      var ds = Math.max(arr, dF), de = ds + times[i].decode; dF = de;
      var rs = Math.max(de, rF), re = rs + times[i].resize; rF = re;
      group.push({ k: i, ds: ds, de: de, rs: rs, re: re });
      if (group.length < B) continue;
      var ms = Math.max(re, mF), me = ms + c.modelCall(B) * times[group[0].k].modelK; mF = me;
      for (q = 0; q < group.length; q++) {
        var G = group[q], ps = Math.max(me, pF), pe = ps + times[G.k].post; pF = pe;
        inflight.push(pe);
        record(G.k, G.ds, pe, Math.max(G.de - G.ds, G.re - G.rs, (me - ms) / B, pe - ps));
        if (inWin(G.k)) frames.push({ k: G.k, spans: [[G.ds, G.de, 'decode', G.k], [G.rs, G.re, 'resize', G.k], [ms, me, 'model', G.k], [ps, pe, 'post', G.k]] });
      }
      group = [];
      if (inflight.length > 64) inflight = inflight.slice(-32);
    }
  }
  var sorted = lat.slice().sort(function (a, b) { return a - b; }), ps2 = proc.slice().sort(function (a, b) { return a - b; });
  var mean = 0; for (i = 0; i < lat.length; i++) mean += lat[i]; mean /= Math.max(1, lat.length);
  var pm = 0; for (i = 0; i < proc.length; i++) pm += proc[i]; pm /= Math.max(1, proc.length);
  var p99 = function (a) { return a.length ? a[Math.max(0, Math.ceil(0.99 * a.length) - 1)] : 0; };
  var st = c.stages, slow = 'decode';
  ['resize', 'model', 'post'].forEach(function (k) { if (st[k] > st[slow]) slow = k; });
  var seen = N - 30;
  return { config: c, fps: 30 * done / seen, dropped: 1 - done / seen, latMean: mean, latP99: p99(sorted),
    procMean: pm, procP99: p99(ps2), procs: proc, slowest: slow, frames: frames };
};

if (typeof module !== 'undefined' && module.exports) module.exports = B17;
root.B17 = B17;
})(typeof window !== 'undefined' ? window : this, Math);
