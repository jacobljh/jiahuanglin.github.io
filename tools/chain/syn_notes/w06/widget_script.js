(function () {
  var cv = document.getElementById('w06-canvas');
  if (!cv || !window.SV || !SV.view || !SV.l06 || !SV.L06) return;
  var V = SV.view, C = V.C, L = SV.l06, D = SV.L06, N = D.N;
  function $(id) { return document.getElementById(id); }
  var el = { q: $('w06-q'), qv: $('w06-q-v'), wt: $('w06-wt'), rule: $('w06-rule'), nr: $('w06-nr'), ess: $('w06-ess'), rs: $('w06-rs'), op: $('w06-op'), ex: $('w06-ex'), fa: $('w06-fa'), fd: $('w06-fd') };
  var SHARE = [null, 0.02, 0.05, 0.1, 0.25, 0.5], KEY = ['nat', 'q02', 'q05', 'q10', 'q25', 'q50'], RULE = ['pixel', 'exam', 'half'];
  var RULE_TXT = { pixel: 'any pixel', exam: '15% and 6 px²', half: 'half of him' }, PIPE = L.program();
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function armId(k, wt) { return k === 0 ? 'nat' : KEY[k] + (wt ? 'w' : 'u'); }

  /* the plan of the 1,600 training frames of a share: the training set of the seed-1 detector (scenes only, nothing rendered) */
  var plans = {};
  function plan(k) { return plans[k] || (plans[k] = L.plan(PIPE, N, SHARE[k], SV.SEEDS.train + 100000, { seedR: 16200000 })); }
  var perm = (function () { var a = [], i, j, t, r = SV.rng(2026); for (i = 0; i < N; i++) a.push(i); for (i = N - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; })();
  var street = (function () { var pl = L.plan(PIPE, 20000, null, 3000000), ped = 0, i; for (i = 0; i < pl.items.length; i++) if (pl.items[i].ped) ped++; return pl.nR / ped; })();

  /* eight close step-outs and eight open pedestrians at the same distances (frames of the street drawn in the two slices; every one counts in the exam) */
  function counting(set, n) { var out = [], i; for (i = 0; i < set.length && out.length < n; i++) if (L.counts(set[i], 'exam')) out.push(set[i]); return out; }
  var RFR = counting(L.evalSet('R', 24, D.sets.R.seed0), 8), OFR = counting(L.evalSet('open', 24, D.sets.open.seed0), 8), cache = {};
  function decide(id) {
    if (!cache[id]) {
      var M = D.models[id], m = { dim: SV.DIM, w: M.w, mu: M.mu, sd: M.sd };
      cache[id] = { r: RFR.map(function (f) { return SV.score(m, f.x).s > M.thr; }), o: OFR.map(function (f) { return SV.score(m, f.x).s > M.thr; }) };
    }
    return cache[id];
  }
  function psy(id) {
    var a = D.arms[id], n = D.sets.R.binN, out = [], b, s, h;
    for (b = 0; b < n.length; b++) { h = 0; for (s = 0; s < a.psy.length; s++) h += a.psy[s][b]; out.push(1 - h / (a.psy.length * n[b])); }
    return out;
  }
  function state() {
    var k = +el.q.value, wt = el.wt.checked && k > 0, id = armId(k, wt), a = D.arms[id], rule = el.rule.value, pl = plan(k), dc = decide(id);
    var ped = 0, pedR = 0, wPed = 0, wPedR = 0, i;
    for (i = 0; i < pl.items.length; i++) if (pl.items[i].ped) { ped++; wPed += pl.weights[i]; if (pl.items[i].isR) { pedR++; wPedR += pl.weights[i]; } }
    return { k: k, wt: wt, id: id, a: a, rule: rule, pl: pl, ess: L.ess(pl.weights), dc: dc, shareU: pedR / ped, shareW: wPedR / wPed,
             rs: mean(a.R[rule]), op: mean(a.openClose), ex: mean(a.exam), fa: mean(a.fa0), thr: mean(a.thr), fr: dc.r.filter(Boolean).length, fo: dc.o.filter(Boolean).length };
  }

  function draw(st) {
    var narrow = cv.clientWidth < 640;
    cv.style.height = (narrow ? 1240 : 820) + 'px';
    var S = V.setup(cv), ctx = S.ctx, w = S.w, pad = 8, y = 4, i, k, b;
    /* A · the training set: one dot per frame, amber = case R, dot area = the weight the frame carries */
    V.mono(ctx, narrow ? '1,600 training frames, one dot each (amber = case R)' : '1,600 training frames, one dot each: amber = case R; dot area = the weight a frame carries (weights applied: ' + (st.wt ? 'yes' : 'no') + ')', pad, y + 6, C.mute, 10);
    var cols = narrow ? 80 : 100, sp = (w - 2 * pad) / cols, gy = y + 20, wmax = 0;
    for (i = 0; i < N; i++) wmax = Math.max(wmax, st.wt ? st.pl.weights[i] : 1);
    for (i = 0; i < N; i++) {
      var pos = perm[i], it = st.pl.items[i], rr = Math.max(0.9, sp * 0.42 * Math.sqrt((st.wt ? st.pl.weights[i] : 1) / wmax));
      V.dot(ctx, pad + (pos % cols + 0.5) * sp, gy + (Math.floor(pos / cols) + 0.5) * sp, rr, it.isR ? C.amber : '#b9c9c4');
    }
    y = gy + Math.ceil(N / cols) * sp + 12;
    /* B · the same sixteen frames, scored by the detector of this share */
    V.mono(ctx, narrow ? 'eight close step-outs (top), eight open pedestrians (bottom); green = found' : 'eight close step-outs, then eight open pedestrians at the same distances, scored by the detector of this share (green = found, red = missed)', pad, y + 6, C.mute, 10);
    var tc = narrow ? 4 : 8, gap = 6, tw = (w - 2 * pad - (tc - 1) * gap) / tc, th = tw / 4;
    y += 16;
    [[RFR, st.dc.r], [OFR, st.dc.o]].forEach(function (g) {
      for (i = 0; i < 8; i++) {
        var tx = pad + (i % tc) * (tw + gap), ty = y + Math.floor(i / tc) * (th + 5), ok = g[1][i];
        V.image(ctx, tx, ty, tw, th, g[0][i].x, { gain: 1.6, border: ok ? C.green : C.red });
        ctx.strokeStyle = ok ? C.green : C.red; ctx.lineWidth = 2; ctx.strokeRect(tx, ty, tw, th);
      }
      y += Math.ceil(8 / tc) * (th + 5) + 6;
    });
    y += 12;
    /* C · the trade-off: miss rates against the share of renders spent on R */
    var bx = 40, bw = w - bx - 12, bh = narrow ? 150 : 170, by = y + 16;
    V.mono(ctx, 'miss rate at 10% false alarms, by share of renders in R (solid: as drawn, dashed: weighted p/q)', pad, y + 4, C.mute, 10);
    var Xs = [L.P_R, 0.02, 0.05, 0.1, 0.25, 0.5];
    var P = V.plot(ctx, bx, by, bw, bh, { xmin: 0.006, xmax: 0.65, xlog: true, ymin: 0, ymax: 0.7, xticks: Xs, yticks: [0, 0.2, 0.4, 0.6], yfmt: function (t) { return Math.round(100 * t) + '%'; }, xfmt: function (t) { return t < 0.01 ? 'natural' : Math.round(100 * t) + '%'; }, xlabel: 'share of the renders spent on R' });
    var series = [['R', C.red, function (a) { return mean(a.R.exam); }], ['ex', C.blue, function (a) { return mean(a.exam); }], ['op', C.teal, function (a) { return mean(a.openClose); }]];
    series.forEach(function (s) {
      [false, true].forEach(function (wt) {
        var ys = [], xs = [];
        for (k = 0; k < 6; k++) { xs.push(Xs[k]); ys.push(s[2](D.arms[armId(k, wt)])); }
        V.curve(ctx, P, xs, ys, s[1], wt ? 1.6 : 2.4, wt ? [5, 4] : []);
        V.dots(ctx, P, xs, ys, s[1], wt ? 2.2 : 3);
      });
    });
    V.line(ctx, P.X(Xs[st.k]), by, P.X(Xs[st.k]), by + bh, C.ink, 1, [3, 3]);
    series.forEach(function (s) { V.dot(ctx, P.X(Xs[st.k]), P.Y(s[2](st.a)), 5, s[1], C.white); });
    y = by + bh + 34;
    V.mono(ctx, narrow ? 'red: the rare slice' : 'red: the rare slice (R)', bx, y, C.red, 10); V.mono(ctx, narrow ? 'blue: the exam' : 'blue: the exam (all pedestrians)', narrow ? bx + 120 : bx + 170, y, C.blue, 10);
    V.mono(ctx, narrow ? 'teal: open, same range' : 'teal: open pedestrians, same range', narrow ? bx + 220 - 40 : bx + 400, y + (narrow ? 14 : 0), C.teal, 10);
    y += narrow ? 34 : 24;
    /* D · what the weights cost and what the learner is told */
    var lw = narrow ? 150 : 250, bxx = pad + lw, bww = w - bxx - 70;
    V.mono(ctx, narrow ? 'effective sample size' : 'effective sample size if weighted p/q', pad, y + 7, C.ink, 10);
    V.bar(ctx, bxx, y, bww, 14, st.ess, N, C.teal); V.mono(ctx, Math.round(st.ess) + ' of ' + N, bxx + bww + 6, y + 7, C.ink, 10);
    y += 22;
    V.mono(ctx, narrow ? 'R among pedestrians: street' : 'share of R among the pedestrians: the street', pad, y + 7, C.ink, 10);
    V.bar(ctx, bxx, y, bww, 14, street, 0.6, C.mute); V.mono(ctx, pct(street), bxx + bww + 6, y + 7, C.ink, 10);
    y += 20;
    V.mono(ctx, narrow ? 'this set, as drawn' : 'this training set, as drawn', pad, y + 7, C.ink, 10);
    V.bar(ctx, bxx, y, bww, 14, st.shareU, 0.6, C.amber); V.mono(ctx, pct(st.shareU), bxx + bww + 6, y + 7, C.ink, 10);
    y += 20;
    V.mono(ctx, narrow ? 'this set, weighted p/q' : 'this training set, weighted p/q', pad, y + 7, C.ink, 10);
    V.bar(ctx, bxx, y, bww, 14, st.shareW, 0.6, C.green); V.mono(ctx, pct(st.shareW), bxx + bww + 6, y + 7, C.ink, 10);
    y += 34;
    /* E · which pedestrians count: the miss rate on the rare slice by the visible fraction of the silhouette */
    V.mono(ctx, narrow ? 'miss by visible fraction of the silhouette (rare slice)' : 'miss rate on the rare slice by how much of the silhouette shows; a rule is a cut on this curve', pad, y + 4, C.mute, 10);
    var ex0 = 40, ew = w - ex0 - 12, eh = narrow ? 120 : 130, ey = y + 16, E = D.sets.R.edges, mm = psy(st.id), m0 = psy('nat');
    var PE = V.plot(ctx, ex0, ey, ew, eh, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 0.5, 1], yfmt: function (t) { return Math.round(100 * t) + '%'; }, xfmt: function (t) { return Math.round(100 * t) + '%'; }, xlabel: 'visible fraction of the silhouette' });
    var cut = { pixel: 0, exam: 0.15, half: 0.5 }[st.rule];
    ctx.fillStyle = C.tealSoft; ctx.fillRect(PE.X(cut), ey + 1, PE.X(1) - PE.X(cut), eh - 2);
    for (b = 0; b < mm.length; b++) {
      var x0 = PE.X(E[b]), x1 = PE.X(Math.min(1, E[b + 1]));
      ctx.fillStyle = C.amber; ctx.fillRect(x0 + 1, PE.Y(mm[b]), Math.max(1, x1 - x0 - 2), PE.Y(0) - PE.Y(mm[b]));
      V.dot(ctx, (x0 + x1) / 2, PE.Y(m0[b]), 2.6, C.ink, C.white);
    }
    RULE.forEach(function (r) { var c0 = { pixel: 0, exam: 0.15, half: 0.5 }[r]; V.line(ctx, PE.X(c0), ey, PE.X(c0), ey + eh, r === st.rule ? C.ink : C.dim, r === st.rule ? 2 : 1, [4, 3]); });
    y = ey + eh + 34;
    V.mono(ctx, 'bars: this detector; dots: the natural one; shaded: the pedestrians that count under ' + RULE_TXT[st.rule], pad, y, C.mute, 10);
  }

  function update() {
    var st = state();
    el.qv.textContent = st.k === 0 ? 'natural' : pct(SHARE[st.k], 0);
    el.nr.textContent = String(st.pl.nR); el.ess.textContent = String(Math.round(st.ess));
    el.rs.textContent = pct(st.rs); el.op.textContent = pct(st.op); el.ex.textContent = pct(st.ex); el.fa.textContent = pct(st.fa);
    el.fd.textContent = st.fr + ' / 8 + ' + st.fo + ' / 8';
    draw(st);
  }
  ['input', 'change'].forEach(function (ev) { [el.q, el.wt, el.rule].forEach(function (e) { e.addEventListener(ev, update); }); });
  window.addEventListener('resize', update);
  update();
})();
