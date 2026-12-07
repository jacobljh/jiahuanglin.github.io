'use strict';
/* lead probe for Lesson 11: a closed-loop step-out episode on the Street.
 *   node episode_probe.js '{"n":200,"model":"bbba","v0":5,"a":3.5,"tau":0.3,"m":2,"win":3}'
 * Camera at the shuttle's front; world fixed; the pedestrian walks out from the van's shadow edge at speed u; detector score per frame; brake after m alarms in the last `win` frames. */
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js'));
require(path.join(root, 'tables.js'));
const T = SV.TABLES;
const spec = JSON.parse(process.argv[2] || '{}');
const N = spec.n || 100, v0 = spec.v0 || 5, A = spec.a || 3.5, TAU = spec.tau || 0.3, M = spec.m || 2, WIN = spec.win || 3, U = spec.u || 1.4, DT = 0.1, TMAX = spec.tmax || 6;
const mk = T.models['swap@' + (spec.model || 'bbba')], model = { dim: 110, w: mk.w, mu: mk.mu, sd: mk.sd };
const thr = spec.thr !== undefined ? spec.thr : mk.thrReal;                 // per-frame threshold at 10% false alarms on street frames
const HALF = 1.0, PR = 0.25;                                               // shuttle half-width, pedestrian radius used for the path test

function shiftScene(sc, s, xped) {
  const parts = sc.parts.map((p) => { const q = Object.assign({}, p); q.z = p.z - s; if (sc.ped && p.id === sc.ped.id) q.x = xped; return q; });
  return { insts: sc.insts, parts: parts, ped: sc.ped, van: sc.van, mode: sc.mode };
}
function episode(seed, brakeEnabled, forced) {
  const rs = SV.stream(seed, 'scene'), rl = SV.stream(seed, 'look');
  const sc = SV.drawScene(SV.REAL.scene, rs, { ped: true, mode: 'emerge', vis: 0 }), look = SV.drawLook(SV.REAL.look, sc, rl);
  const pp = sc.ped.parts[0], x0 = pp.x, zp = pp.z;
  let s = 0, v = v0, tb = Infinity, alarms = [], tDet = null, collided = false, vImp = 0, k = 0, margin = null;
  const traces = [];
  for (k = 0; k * DT < TMAX; k++) {
    const t = k * DT;
    // advance the shuttle one frame period at 1 ms resolution, braking from tb
    // (positions at the frame time are the state at the start of the period)
    const xped = x0 - U * t;
    if (!(zp - s > 0.3)) break;
    const scn = shiftScene(sc, s, xped), ren = SV.render(scn, look, { maps: false }), x = SV.sense(ren.rad, SV.REAL.sensor, SV.stream(seed, 'sensor' + k));
    const sc_ = SV.score(model, x).s, al = sc_ > thr;
    alarms.push(al); traces.push(sc_);
    const recent = alarms.slice(-WIN).filter(Boolean).length;
    if (tDet === null && recent >= M) { tDet = t; if (brakeEnabled) tb = t + TAU; }
    // integrate to the next frame
    for (let i = 0; i < 100; i++) {
      const tt = t + i * 0.001;
      if (tt >= tb && v > 0) v = Math.max(0, v - A * 0.001);
      s += v * 0.001;
      const xp = x0 - U * (tt);
      if (!collided && zp - s <= 0 && Math.abs(xp) < HALF + PR) { collided = true; vImp = v; }
      if (collided) break;
    }
    if (collided) break;
    if (v <= 0) { margin = zp - s; break; }
  }
  if (!collided && margin === null) margin = zp - s;          // passed without stopping or time ran out: margin = remaining distance to the pedestrian's plane (<0 if passed)
  return { z0: zp, tDet: tDet, collided: collided, vImp: vImp, margin: margin };
}
const t0 = Date.now();
const out = { brake: [], never: [] };
for (let i = 0; i < N; i++) { const seed = 21000000 + i; out.brake.push(episode(seed, true)); out.never.push(episode(seed, false)); }
const rate = (a) => a.filter((e) => e.collided).length / a.length;
const det = out.brake.filter((e) => e.tDet !== null).length / N;
const bins = [[7, 12], [12, 17], [17, 24], [24, 40]];
const rows = bins.map(([a, b]) => { const ix = out.brake.map((e, i) => i).filter((i) => out.brake[i].z0 >= a && out.brake[i].z0 < b); return { bin: a + '-' + b, n: ix.length, brake: +(ix.filter((i) => out.brake[i].collided).length / Math.max(1, ix.length)).toFixed(3), never: +(ix.filter((i) => out.never[i].collided).length / Math.max(1, ix.length)).toFixed(3), det: +(ix.filter((i) => out.brake[i].tDet !== null).length / Math.max(1, ix.length)).toFixed(3) }; });
console.log(JSON.stringify({ spec: { v0: v0, a: A, tau: TAU, m: M, win: WIN, u: U, thr: +thr.toFixed(3) }, N: N, brakeCollide: rate(out.brake), neverCollide: rate(out.never), detected: det, rows: rows, secPerEpisodePair: (Date.now() - t0) / 1000 / N }));
