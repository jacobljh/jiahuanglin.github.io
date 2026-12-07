// w04.js — prototype for 04_rl_dopamine widget 「TD 赛道」 + self-check numbers. Same model as spec_check1 W04.
function run(alpha, gamma, n, omit) {
  var T = 12, tc = 2, tr = 7, V = [], hist = [], k, t; for (t = 0; t <= T; t++) V.push(0);
  for (k = 0; k < n; k++) {
    var om = omit && k === n - 1, d = []; for (t = 0; t < T; t++) d.push(0);
    d[tc] = gamma * V[tc];
    for (t = tc; t < T - 1; t++) { var r = (t + 1 === tr && !om) ? 1 : 0, vn = (t + 1 >= tr) ? 0 : V[t + 1], dl = r + gamma * vn - V[t]; d[t + 1] = dl; V[t] += alpha * dl; }
    hist.push(d);
  }
  return hist;
}
function kp(a, g, n, om) { var h = run(a, g, n, om), d = h[n - 1], pk = 0, cross = 0, t; for (t = 0; t < 12; t++) if (d[t] > d[pk]) pk = t; for (t = 0; t < h.length; t++) if (h[t][2] > h[t][7]) { cross = t + 1; break; }
  return 'n' + n + (om ? ' omit' : '') + ' a' + a + ' g' + g + ': cue ' + d[2].toFixed(2) + ' rew ' + d[7].toFixed(2) + ' peak@' + pk + ' cross ' + (cross || '—') + ' row ' + d.map(function (x) { return x.toFixed(2); }).join(' '); }
console.log(kp(0.2, 0.95, 1)); console.log(kp(0.2, 0.95, 14)); console.log(kp(0.2, 0.95, 200)); console.log(kp(0.2, 0.95, 60, true));
console.log(kp(0.1, 0.95, 14)); console.log(kp(0.1, 0.95, 200)); console.log(kp(0.2, 0.95, 6)); console.log(kp(0.2, 0.95, 11)); console.log(kp(0.2, 0.95, 16));console.log(kp(0.2, 0.95, 19));
console.log(kp(0.5, 0.95, 200)); console.log(kp(0.2, 0.8, 200));
// self-check: (1) γ 0.9, reward 3 steps after the cue, learned: cue δ = 0.9^3
console.log('SC1 0.9^3 =', Math.pow(0.9, 3).toFixed(3), ' SC3 0.95^7 =', Math.pow(0.95, 7).toFixed(3), ' 0.95^5 =', Math.pow(0.95, 5).toFixed(3));
