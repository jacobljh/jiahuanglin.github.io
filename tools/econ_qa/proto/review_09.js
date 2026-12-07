// review_09.js -- independent re-derivation of lesson 09 widget numbers (reviewer's own, written from the lesson text, not copied from w09.js)
// Players 0,1,2 = conditional cooperators; 3 = free rider. Endowment 20, 10 rounds, payoff_i = 20 - c_i + m*sum(c) - sanctions.
function run(mode, m, s, k, rho) {
  const E = 20, R = 10;
  let c = [Math.min(E, 30 * m), Math.min(E, 30 * m), Math.min(E, 30 * m), 0];
  const hist = [], pay = [], det = [];
  function settle(c) {
    const S = c.reduce((a, b) => a + b, 0);
    const base = c.map(x => E - x + m * S);
    const loss = [0, 0, 0, 0], cost = [0, 0, 0, 0];
    if (mode === 'punish') {
      for (let j = 0; j < 4; j++) {
        let raw = 0; const rc = [0, 0, 0, 0];
        for (let i = 0; i < k; i++) { if (i !== j && c[i] > c[j]) { raw += s * (c[i] - c[j]); rc[i] += s * (c[i] - c[j]) / 3; } }
        const scale = raw > 0 ? Math.min(1, base[j] / raw) : 1;
        loss[j] = raw * scale;
        for (let q = 0; q < 4; q++) cost[q] += rc[q] * scale;
      }
    } else if (mode === 'rep') {
      const xb = (c[0] + c[1] + c[2]) / 3; const g = Math.max(0, xb - c[3]);
      loss[3] = Math.min(base[3], rho / 2 * g * g);
    }
    return { base, loss, cost, net: base.map((b, i) => b - loss[i] - cost[i]) };
  }
  hist.push(c.slice()); det.push(settle(c));
  for (let t = 2; t <= R; t++) {
    const nxt = [];
    for (let i = 0; i < 3; i++) {
      const others = [0, 1, 2, 3].filter(j => j !== i);
      const mu = others.reduce((a, j) => a + c[j], 0) / 3;
      const gap = Math.max(0, ...others.map(j => c[i] - c[j]));
      const f = c[i] < 0.05 ? 1 : Math.min(1, gap / c[i]);
      const tgt = Math.max(0, Math.min(E, mu + 2.5 * (1 - f) - 0.5 * f));
      nxt[i] = c[i] + 0.45 * (tgt - c[i]);
    }
    const xbar = (c[0] + c[1] + c[2]) / 3;
    let fr = 0;
    if (mode === 'punish') fr = (k * s > (1 - m) + 1e-9) ? xbar : 0;
    if (mode === 'rep') fr = Math.max(0, xbar - (1 - m) / rho);
    nxt[3] = c[3] + 0.8 * (fr - c[3]);
    c = nxt; hist.push(c.slice()); det.push(settle(c));
  }
  const mean = hist.map(h => h.reduce((a, b) => a + b, 0) / 4);
  const avgPay = det.reduce((a, d) => a + d.net.reduce((x, y) => x + y, 0) / 4, 0) / R;
  const frP = det.reduce((a, d) => a + d.net[3], 0) / R;
  const ccP = det.reduce((a, d) => a + (d.net[0] + d.net[1] + d.net[2]) / 3, 0) / R;
  const waste = det.reduce((a, d) => a + d.loss.reduce((x, y) => x + y, 0) + d.cost.reduce((x, y) => x + y, 0), 0);
  return { hist, det, mean, avgPay, gap: frP - ccP, waste };
}
const f1 = x => x.toFixed(1);
let r;
for (const [name, mode, m, s, k, rho] of [
  ['none', 'none', .4, .4, 3, .12], ['pun k3', 'punish', .4, .4, 3, .12], ['pun k2', 'punish', .4, .4, 2, .12], ['pun k1', 'punish', .4, .4, 1, .12],
  ['rep .12', 'rep', .4, .4, 3, .12], ['rep .30', 'rep', .4, .4, 3, .3],
  ['none m.2', 'none', .2, .4, 3, .12], ['pun m.2 k3', 'punish', .2, .4, 3, .12],
]) {
  r = run(mode, m, s, k, rho);
  console.log(name.padEnd(11), 'mean:', r.mean.map(f1).join(' '), '| end', f1(r.mean[9]), 'avgPay', f1(r.avgPay), 'gap', (r.gap >= 0 ? '+' : '') + f1(r.gap), 'waste', f1(r.waste));
}
// round-1 accounts
r = run('none', .4, .4, 3, .12);
console.log('none r1 net', r.det[0].net.map(f1).join(','), '(expected FR 34.4, CC 22.4)');
r = run('punish', .4, .4, 3, .12);
console.log('pun3 r1 net', r.det[0].net.map(f1).join(','), 'loss', r.det[0].loss.map(f1).join(','), '; purple line r1', f1(r.mean[0]), 'r10', f1(r.mean[9]));
r = run('punish', .4, .4, 2, .12);
console.log('pun2 r1 net', r.det[0].net.map(x => x.toFixed(2)).join(','), '(unpunishing CC 22.4 vs punishers 20.8)', '; r10 mean', f1(r.mean[9]));
r = run('punish', .4, .4, 1, .12);
console.log('pun1 r1 net', r.det[0].net.map(x => x.toFixed(2)).join(','), '; k*s=', 1 * .4, 'vs 1-m=', 1 - .4, '; punisher 10-round total vs others:',
  [0, 1, 2, 3].map(p => f1(r.det.reduce((a, d) => a + d.net[p], 0))).join(','));
// threshold checks
console.log('threshold k > (1-m)/s =', (1 - .4) / .4);
console.log('rep gap (1-m)/rho =', (1 - .4) / .12, ' ; rho=.3 gap', (.6 / .3));
// k=2 vs k=3 same-height line?
const a3 = run('punish', .4, .4, 3, .12), a2 = run('punish', .4, .4, 2, .12);
console.log('k3 vs k2 mean path:', a3.mean.map(f1).join(' '), '|', a2.mean.map(f1).join(' '));
// 2nd-order free riding totals over 10 rounds, k=2: who is better off
const tot = p => f1(a2.det.reduce((a, d) => a + d.net[p], 0));
console.log('k2 10-round totals per player (0,1 punish; 2 does not; 3 FR):', [0, 1, 2, 3].map(tot).join(' '));
// full-contribution benchmark
console.log('80m @ m=.4 =', 80 * .4, ' m=.2: 4m=', 4 * .2);
// dilemma condition
console.log('1/4<m<1:', 0.25 < 0.4 && 0.4 < 1, '; each token: self +m=0.4 -> net -0.6; group 4m=1.6 -> net +0.6');
