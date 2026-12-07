(function () {
  var cv = document.getElementById('w03-canvas');
  if (!cv || !window.SV || !SV.view || !SV.l03 || !SV.l03.view || !SV.L03 || !SV.TABLES) return;
  var V = SV.view, C = V.C, L = SV.l03, X = L.view, D = SV.L03, T = SV.TABLES, KS = D.kits, BLOCK = 7;
  function $(id) { return document.getElementById(id); }
  var el = { k: $('w03-k'), kv: $('w03-k-v'), mode: $('w03-mode'), light: $('w03-light'), lv: $('w03-light-v'), det: $('w03-det'), cn: $('w03-cn'), cb: $('w03-cb'), ca: $('w03-ca'),
             fw: $('w03-fw'), rd: $('w03-rd'), gm: $('w03-gm'), bl: $('w03-bl'), ae: $('w03-ae'), ms: $('w03-ms'), gn: $('w03-gn'), cr: $('w03-cr') };
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  function pct(x) { return (100 * x).toFixed(1) + '%'; }
  function grp(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var STREET = L.storedLog(D.street, D.street.gain.length), PROG = L.storedLog(D.prog, 200), cache = {};
  /* the scene: one program frame with a pedestrian, as radiance, and the box around him */
  var BASE = SV.sample(SV.SIM0, D.fix, { ped: true }), RAD0 = SV.render(BASE.scene, BASE.look).rad, BOX = L.box(BASE.cov);
  var MODEL = { ideal: { m: L.modelOf(T.models['swap@aaaa']), thr: T.models['swap@aaaa'].thrOwn }, cal: { m: L.modelOf(D.model), thr: D.cal['16'].thrOwn[0] } };
  var PARTS = [['none', ''], ['noise', 'N'], ['blur', 'B'], ['expo', 'A'], ['n+b', 'NB'], ['n+e', 'NA'], ['b+e', 'BA'], ['all', 'NBA']];

  /* the evidence of a kit of size K: flat and edge frames drawn now, the log from the stored street frames, read by the engine's estimators */
  function kit(K) {
    if (!cache[K]) cache[K] = L.calibrate(L.flats(L.STOPS, K, 13000000 + 50000 * BLOCK), L.edge(K, 13400000 + 50000 * BLOCK), STREET.slice(0, L.LOGS_PER_K * K));
    return cache[K];
  }
  function draw(st) {
    var w0 = cv.clientWidth || 640, hA = 262, hC = 150;
    cv.style.height = Math.round(X.imagesHeight(w0) + hA + hC + 22) + 'px';
    var S = V.setup(cv), ctx = S.ctx, y = 2;
    y += X.images(ctx, 0, y, S.w, st.B) + 6;
    X[st.mode](ctx, 4, y, S.w - 8, hA, st.A); y += hA + 6;
    X.bars(ctx, 4, y, S.w - 8, hC, st.C);
  }
  function update() {
    var K = KS[+el.k.value], est = kit(K), sdv = D.est[K], light = +el.light.value / 2, mode = el.mode.value, i;
    var sw = { noise: el.cn.checked, blur: el.cb.checked, ae: el.ca.checked }, cam = L.camOf(est), rad = new Float32Array(RAD0.length), f = Math.pow(2, -light);
    for (i = 0; i < rad.length; i++) rad[i] = RAD0[i] * f;
    var gain = L.gainOf(rad, cam), imgs = [SV.sense(rad, SV.SIM0.sensor, SV.stream(D.fix, 'ideal')), L.sense(rad, cam, SV.stream(D.fix, 'cal'), sw), L.streetSense(rad, SV.stream(D.fix, 'street'))];
    var mdl = MODEL[el.det.value], vd = imgs.map(function (x) { return L.verdict(mdl.m, mdl.thr, x, BOX); }), cnr = L.cnr(imgs[1], BASE.cov, sw.ae ? gain : 1, cam);
    el.kv.textContent = String(K); el.lv.textContent = String(light);
    el.fw.textContent = grp(est.fw) + ' ± ' + grp(sdv.fw[1]); el.rd.textContent = est.read.toFixed(2) + ' ± ' + sdv.read[1].toFixed(2);
    el.gm.textContent = est.gamma.toFixed(3); el.bl.textContent = est.blur.toFixed(3) + ' ± ' + sdv.blur[1].toFixed(3);
    el.ae.textContent = est.target.toFixed(4) + ' · ' + est.maxGain.toFixed(1);
    el.ms.textContent = pct(mean(D.cal[K].realMiss)) + ' · ' + pct(mean(T.swap.aaba.realMiss));
    el.gn.textContent = (sw.ae ? gain : 1).toFixed(2); el.cr.textContent = cnr.toFixed(1) + ' (ideal observer finds ' + Math.round(100 * L.Phi(cnr - D.cnr.z)) + '%)';
    var code = (sw.noise ? 'N' : '') + (sw.blur ? 'B' : '') + (sw.ae ? 'A' : '');
    var bars = PARTS.map(function (p) { return { label: p[0], v: mean(p[1] === '' ? T.swap.aaaa.realMiss : p[1] === 'NBA' ? T.swap.aaba.realMiss : D.abl[p[1]].realMiss), color: C.tealSoft, sel: p[1] === code }; });
    bars.push({ label: 'cal.', v: mean(D.cal[K].realMiss), color: C.teal, sel: code === 'NBA' });
    var A = mode === 'noise' ? { levels: est.levels, law: est.law } : mode === 'edge' ? { first: est.edge.first, per: est.edge.per, mean: est.edge.sigma } : { street: STREET.slice(0, L.LOGS_PER_K * K), prog: PROG, target: est.target, maxGain: est.maxGain };
    draw({ mode: mode, A: A, C: { bars: bars }, B: { names: ['ideal sensor', 'calibrated sensor', "the street's camera"], imgs: imgs, model: mdl.m, thr: mdl.thr, cov: BASE.cov, verdicts: vd } });
  }
  ['input', 'change'].forEach(function (ev) { [el.k, el.mode, el.light, el.det, el.cn, el.cb, el.ca].forEach(function (e) { e.addEventListener(ev, update); }); });
  window.addEventListener('resize', update);
  update();
})();
