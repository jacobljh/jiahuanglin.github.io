(function () {
  var cv = document.getElementById('w04-canvas');
  if (!cv || !window.SV || !SV.view || !SV.l04 || !SV.L04) return;
  var V = SV.view, C = V.C, L = SV.l04, D = SV.L04, W = SV.CAM.W, H = SV.CAM.H, SW = D.protocol.widths, NS = [10, 30, 100, 300, 1000], SCENES = [9, 8, 5, 12, 19, 42], c0 = D.cnr.c0;
  var el = {}, TAB = L.skyTable(), LOGS = [], READS = [], cache = {};
  ['s', 'n', 'scene', 'src', 's-v', 'n-v', 'exam', 'own', 'logs', 'examall', 'ownall', 'strip', 'est'].forEach(function (k) { el[k] = document.getElementById('w04-' + k); });
  function mean(a) { var s = 0, k; for (k = 0; k < a.length; k++) s += a[k]; return s / a.length; }
  function pct(x) { return (100 * x).toFixed(1) + '%'; }
  function evidence(n) {                                              // unlabelled frames, each read once through the probes
    if (LOGS.length < n) SV.evidence.logs(n - LOGS.length, SV.SEEDS.logs + LOGS.length).forEach(function (f) { LOGS.push(f); READS.push(L.read(f, TAB)); });
    return L.summarise(READS.slice(0, n));
  }
  function frames(si, sc, src) {                                      // eight frames: one scene under eight looks of width s, or the first eight street logs
    var key = src + si + ':' + sc, m = D.models['sweep@' + SW[si]], k, f, out = [], look, pipe;
    m = { dim: 110, w: m.w, mu: m.mu, sd: m.sd, thrOwn: m.thrOwn };
    if (cache[key]) return cache[key];
    if (src === 'logs') { evidence(8); out = LOGS.slice(0, 8).map(function (g, i) { return { x: g.x, gain: g.gain, lum: READS[i] ? READS[i].lum : NaN, alarm: SV.score(m, g.x).s > m.thrOwn }; }); }
    else {
      look = SV.clone(SV.SIM0.look); look.lum = L.scaleRange(D.estimate.lum, SW[si], L.LIMITS.lum); pipe = L.program(look);
      for (k = 0; k < 8; k++) { f = L.relight(pipe, SCENES[sc], 1000 + 17 * k, 5000 + 31 * k, { ped: true }); f.cnr = L.cnr(f); f.missed = SV.score(m, f.x).s <= m.thrOwn; out.push(f); }
    }
    return (cache[key] = out);
  }
  function state() {
    var si = +el.s.value, ni = +el.n.value, src = el.src.value, fr = frames(si, +el.scene.value, src), st = { s: SW[si], n: NS[ni], src: src, est: evidence(NS[ni]), fr: fr, below: 0, missed: 0, alarms: 0 };
    fr.forEach(function (f) { if (src === 'prog') { if (f.cnr < c0) st.below++; if (f.missed) st.missed++; } else if (f.alarm) st.alarms++; });
    return st;
  }
  function draw(st) {
    cv.style.height = (cv.clientWidth < 640 ? 780 : 500) + 'px';
    var S = V.setup(cv), ctx = S.ctx, w = S.w, narrow = w < 640, pad = 8, cols = narrow ? 2 : 4, fw = Math.floor((w - (cols + 1) * pad) / cols), fh = Math.round(fw / 4), rowH = fh + 26, prog = st.src === 'prog';
    var rg = L.scaleRange(D.estimate.lum, st.s, L.LIMITS.lum), i;
    V.mono(ctx, prog ? 'one scene under eight lights, brightness ' + rg[0].toFixed(2) + ' to ' + rg[1].toFixed(2) : 'street logs, red where width ' + st.s + ' alarms', pad, 8, C.mute, 10);
    st.fr.forEach(function (f, k) {
      var x = pad + (k % cols) * (fw + pad), y = 16 + Math.floor(k / cols) * rowH, bd = prog ? (f.cnr < c0 ? C.amber : C.green) : (f.alarm ? C.red : C.green);
      V.image(ctx, x, y, fw, fh, f.x, { gain: 1.6, border: bd }); ctx.strokeStyle = bd; ctx.lineWidth = 2; ctx.strokeRect(x, y, fw, fh);
      V.mono(ctx, prog ? 'brightness ' + f.look.lum.toFixed(2) + ' · CNR ' + f.cnr.toFixed(0) : 'gain ' + f.gain.toFixed(1) + ' · brightness ' + (isNaN(f.lum) ? '?' : f.lum.toFixed(2)), x, y + fh + 9, C.mute, 9);
      V.mono(ctx, prog ? (f.cnr < c0 ? 'below' : 'above') + ' the line' + (f.missed ? ' · missed' : ' · found') : (f.alarm ? 'alarm' : 'quiet'), x, y + fh + 20, (prog ? f.missed : f.alarm) ? C.red : C.mute, 9);
    });
    var top = 16 + Math.ceil(8 / cols) * rowH + 14, ph = narrow ? 160 : S.h - top - 66, pw = narrow ? w - 2 * pad - 40 : Math.floor((w - 3 * pad) / 2) - 40, px = pad + 36, py = top + 14;
    V.mono(ctx, 'width sweep: solid brightness alone, dashed whole look', pad, top, C.mute, 10);
    var P = V.plot(ctx, px, py, pw, ph, { xmin: 0, xmax: 3, ymin: 0, ymax: 0.8, xticks: SW, yticks: [0, 0.2, 0.4, 0.6, 0.8], yfmt: function (t) { return Math.round(100 * t) + '%'; }, xlabel: 'width s' });
    [['sweep', 'realMiss', C.red, 2, 0], ['sweep', 'ownMiss', C.teal, 2, 0], ['sweep', 'logsAlarm', C.amber, 2, 0], ['wall', 'realMiss', C.red, 1.5, 1], ['wall', 'ownMiss', C.teal, 1.5, 1]].forEach(function (c) {
      var ys = SW.map(function (s) { return mean(D[c[0]][s][c[1]]); }); V.curve(ctx, P, SW, ys, c[2], c[3], c[4] ? [5, 4] : []); V.dots(ctx, P, SW, ys, c[2], 2.5);
    });
    var sh = SW.map(function (s) { return D.cnr.all[s]; }); V.curve(ctx, P, SW, sh, C.violet, 1.5, [2, 3]); V.dots(ctx, P, SW, sh, C.violet, 2);
    V.line(ctx, P.X(st.s), py, P.X(st.s), py + ph, C.ink, 1, [3, 3]);
    V.mono(ctx, 'red exam, teal own, amber alarms, violet line', px, py + ph + 36, C.mute, 9);
    var hx = narrow ? px : px + pw + 40 + pad, hy = narrow ? py + ph + 70 : py, hh = narrow ? 140 : ph, Q = V.plot(ctx, hx, hy, pw, hh, { xmin: 0, xmax: 1.2, ymin: 0, ymax: 1, xticks: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], xlabel: 'brightness read from the sky' }), bins = [], mx = 1;
    V.mono(ctx, 'sky of the first ' + st.n + ' logs; blue estimate, teal drawn', narrow ? pad : hx - 36, narrow ? hy - 14 : top, C.mute, 10);
    ctx.fillStyle = C.tealSoft; ctx.fillRect(Q.X(rg[0]), hy, Math.max(2, Q.X(rg[1]) - Q.X(rg[0])), hh);
    for (i = 0; i < 12; i++) bins.push(0);
    st.est.lums.forEach(function (v) { bins[Math.min(11, Math.max(0, Math.floor(v / 0.1)))]++; });
    bins.forEach(function (c) { mx = Math.max(mx, c); });
    bins.forEach(function (c, b) { ctx.fillStyle = C.dim; ctx.fillRect(Q.X(b * 0.1) + 1, Q.Y(c / mx), Q.X(0.1) - Q.X(0) - 2, Q.Y(0) - Q.Y(c / mx)); });
    st.est.lum.forEach(function (v) { V.line(ctx, Q.X(v), hy, Q.X(v), hy + hh, C.blue, 2, [4, 3]); });
    V.mono(ctx, 'estimate ' + st.est.lum[0].toFixed(2) + ' to ' + st.est.lum[1].toFixed(2), hx + pw, hy + hh + 36, C.blue, 9, 'right');
  }
  function update() {
    var st = state(), cl = D.sweep[st.s], al = D.wall[st.s];
    el['s-v'].textContent = String(st.s); el['n-v'].textContent = String(st.n);
    el.exam.textContent = pct(mean(cl.realMiss)); el.own.textContent = pct(mean(cl.ownMiss)); el.logs.textContent = pct(mean(cl.logsAlarm));
    el.examall.textContent = pct(mean(al.realMiss)); el.ownall.textContent = pct(mean(al.ownMiss));
    el.strip.textContent = st.src === 'prog' ? st.below + ' of 8 below the line, ' + st.missed + ' missed' : st.alarms + ' of 8 alarm';
    el.est.textContent = st.est.lum[0].toFixed(2) + ' to ' + st.est.lum[1].toFixed(2);
    draw(st);
  }
  ['input', 'change'].forEach(function (ev) { [el.s, el.n, el.scene, el.src].forEach(function (e) { e.addEventListener(ev, update); }); });
  window.addEventListener('resize', update);
  update();
})();
