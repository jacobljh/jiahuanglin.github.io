// w08.js — prototype for 08_brain_vs_nets widget 「随机的反馈也能教」 + self-check numbers.
// Same model as spec_check2 W08 (same LCG draws): x ∈ R^8 ~ N(0,I), 200 samples; y = T x, T 4×8 ~ N(0, 0.5²);
// net y = W2 tanh(W1 x), 3 hidden; full-batch GD lr 0.05. BP: δh = (W2ᵀe)⊙(1−h²); FA: δh = (B e)⊙(1−h²), B fixed 3×4 ~ N(0,0.5²);
// FIX: W1 frozen. loss[t] = mean over samples of Σ_o e² after t updates. angle[t] = angle(W2ᵀ, B) after t updates.
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function mat(r, a, b, sc) { var M = []; for (var i = 0; i < a; i++) { M.push([]); for (var j = 0; j < b; j++) M[i].push(sc * gauss(r)); } return M; }
function train(mode, steps, seed) {
  var r = lcg(seed), nIn = 8, nH = 3, nOut = 4, P = 200, X = mat(r, P, nIn, 1), T = mat(r, nOut, nIn, 0.5);
  var Y = X.map(function (x) { return T.map(function (row) { var s = 0; for (var j = 0; j < nIn; j++) s += row[j] * x[j]; return s; }); });
  var r2 = lcg(seed + 99), W1 = mat(r2, nH, nIn, 0.3), W2 = mat(r2, nOut, nH, 0.3), B = mat(r2, nH, nOut, 0.5), lr = 0.05;
  var loss = [], ang = [], t, p, o, j, i;
  function angle() { var d = 0, na = 0, nb = 0; for (j = 0; j < nH; j++) for (o = 0; o < nOut; o++) { d += W2[o][j] * B[j][o]; na += W2[o][j] * W2[o][j]; nb += B[j][o] * B[j][o]; } return Math.acos(d / Math.sqrt(na * nb)) * 180 / Math.PI; }
  for (t = 0; t <= steps; t++) {
    var L = 0, g1 = [], g2 = [];
    for (j = 0; j < nH; j++) { g1.push([]); for (i = 0; i < nIn; i++) g1[j].push(0); }
    for (o = 0; o < nOut; o++) { g2.push([]); for (j = 0; j < nH; j++) g2[o].push(0); }
    for (p = 0; p < P; p++) {
      var x = X[p], h = [], e = [];
      for (j = 0; j < nH; j++) { var a = 0; for (i = 0; i < nIn; i++) a += W1[j][i] * x[i]; h.push(Math.tanh(a)); }
      for (o = 0; o < nOut; o++) { var yo = 0; for (j = 0; j < nH; j++) yo += W2[o][j] * h[j]; e.push(yo - Y[p][o]); L += e[o] * e[o]; }
      for (o = 0; o < nOut; o++) for (j = 0; j < nH; j++) g2[o][j] += e[o] * h[j] / P;
      if (mode !== 'FIX') for (j = 0; j < nH; j++) { var back = 0; for (o = 0; o < nOut; o++) back += (mode === 'BP' ? W2[o][j] : B[j][o]) * e[o]; var dh = back * (1 - h[j] * h[j]); for (i = 0; i < nIn; i++) g1[j][i] += dh * x[i] / P; }
    }
    loss.push(L / P); ang.push(angle());
    if (t === steps) break;
    for (o = 0; o < nOut; o++) for (j = 0; j < nH; j++) W2[o][j] -= lr * g2[o][j];
    for (j = 0; j < nH; j++) for (i = 0; i < nIn; i++) W1[j][i] -= lr * g1[j][i];
  }
  return { loss: loss, ang: ang };
}
[4, 7, 9].forEach(function (sd) {
  var b = train('BP', 600, sd), f = train('FA', 600, sd), z = train('FIX', 600, sd);
  console.log('seed ' + sd + ' every 50: BP ' + b.loss.filter(function (_, k) { return k % 50 === 0; }).map(function (v) { return v.toFixed(3); }).join(' '));
  console.log('          FA ' + f.loss.filter(function (_, k) { return k % 50 === 0; }).map(function (v) { return v.toFixed(3); }).join(' '));
  console.log('          FIX ' + z.loss.filter(function (_, k) { return k % 50 === 0; }).map(function (v) { return v.toFixed(3); }).join(' '));
  console.log('          FA angle: t0 ' + f.ang[0].toFixed(2) + ' t50 ' + f.ang[50].toFixed(2) + ' t100 ' + f.ang[100].toFixed(2) + ' t300 ' + f.ang[300].toFixed(2) + ' t600 ' + f.ang[600].toFixed(2) + ' | BP angle(W2ᵀ,B) t600 ' + b.ang[600].toFixed(2));
  console.log('          at 100 steps: BP ' + b.loss[100].toFixed(3) + ' FA ' + f.loss[100].toFixed(3) + ' FIX ' + z.loss[100].toFixed(3));
});
// self-check: one-hidden-layer backprop numbers for a tiny example (e = 2, W2 column for hidden j = [0.5, -1, 0, 0], h_j = 0.6)
console.log('SC: δh = (0.5·2)·(1 − 0.36) =', (0.5 * 2 * (1 - 0.36)).toFixed(3));
// self-check 1: one hidden unit h = 0.6, output weights w = (0.5, −1), output errors e = (0.4, 0.2); FA feedback B = (1, 1)
(function () { var h = 0.6, w = [0.5, -1], e = [0.4, 0.2], Bf = [1, 1]; var bp = (w[0] * e[0] + w[1] * e[1]) * (1 - h * h), fa = (Bf[0] * e[0] + Bf[1] * e[1]) * (1 - h * h); console.log('SC1: BP δh =', bp.toFixed(3), ' FA δh =', fa.toFixed(3)); })();
// FIX angle for seed 4 (control) and first step where FA angle < 45
(function () { var z = train('FIX', 600, 4), f = train('FA', 600, 4), k; for (k = 0; k < f.ang.length; k++) if (f.ang[k] < 45) break; console.log('FIX angle t600', z.ang[600].toFixed(2), ' FA angle first <45° at step', k, f.ang[k].toFixed(2)); })();
