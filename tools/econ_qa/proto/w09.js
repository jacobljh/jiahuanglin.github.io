// w09 prototype: toy public-goods game, 4 players = 3 conditional cooperators (CC) + 1 free rider (FR), 10 rounds.
// payoff_i = 20 - c_i + m*sum(c)  (minus sanctions).  RULE-BASED TOY -- NOT the Fehr-Gachter experiment (see FACTS 09-B for the real numbers).
//
// Re-derivation of the spec (BIBLE 09), what was changed and why:
//  * spec had 2 CC + 1 unconditional contributor (UC, fixed 10) + 1 FR.  With a fixed UC the "decay" stops at a UC-only floor (4.25 of 20)
//    and "with punishment" tops out at 9.0: far from the near-full contribution the lab shows.  Here: 3 CC + 1 FR, no UC.
//  * CC rule is the SAME in all modes: target = mean of the other three last round + u*(1-f) - delta*f, f = (largest shortfall of anyone below me)/(my own level),
//    c <- c + lam*(target - c).  Nobody below me -> I raise a bit (trust); someone far below -> I trim (don't be a sucker).
//  * Only the FR rule depends on the regime (that is the point: sanctions change the free rider's arithmetic, not the cooperators' character).
//      punish: the FR compares the private cost of one more token (1-m) with the sanction bite k*s (k willing punishers, each imposes s per token of gap).
//              If k*s > 1-m it matches the cooperators' level (partial adjustment lamFR), else it stays at 0.   => threshold k > (1-m)/s.
//      rep   : off-ledger reputation loss rho/2*gap^2 (gap = cooperators' mean - own).  FOC: c* = xbar - (1-m)/rho  (>=0).  Partial pressure => partial compliance.
//  * Sanction accounting: punisher pays s/3 per token of gap (3:1 'efficiency'), target loses s per token per punisher, capped at target's pre-sanction payoff.
var N = 4, E = 20, R = 10;
var P = { lamCC: 0.45, delta: 0.5, up: 2.5, lamFR: 0.8, ratio: 3 };

function sim(mode, m, s, k, rho) {
  var c = [], pay = [], det = [], tot = { loss: 0, cost: 0 };
  var c0 = Math.min(E, 30 * m);
  c[1] = [c0, c0, c0, 0];
  function settle(t) {
    var cc = c[t], S = cc[0] + cc[1] + cc[2] + cc[3];
    var base = cc.map(function (ci) { return E - ci + m * S; });
    var loss = [0, 0, 0, 0], cost = [0, 0, 0, 0];
    if (mode === 'punish') {
      for (var j = 0; j < 4; j++) {
        var raw = 0, rc = [0, 0, 0, 0];
        for (var i = 0; i < k; i++) if (i !== j && cc[i] > cc[j]) { var g = cc[i] - cc[j]; raw += s * g; rc[i] += s * g / P.ratio; }
        var sc = raw > 0 ? Math.min(1, base[j] / raw) : 1;
        loss[j] = raw * sc;
        for (var q = 0; q < 4; q++) cost[q] += rc[q] * sc;
      }
    } else if (mode === 'rep') {
      var xb = (cc[0] + cc[1] + cc[2]) / 3, g3 = Math.max(0, xb - cc[3]);
      loss[3] = Math.min(base[3], rho / 2 * g3 * g3);
    }
    var net = base.map(function (b, i) { return b - loss[i] - cost[i]; });
    pay[t] = net; det[t] = { base: base, loss: loss, cost: cost };
    for (var z = 0; z < 4; z++) { tot.loss += loss[z]; tot.cost += cost[z]; }
  }
  settle(1);
  for (var t = 2; t <= R; t++) {
    var prev = c[t - 1], nxt = [];
    for (var i = 0; i < 3; i++) {
      var mu = 0, maxGap = 0;
      for (var j = 0; j < 4; j++) if (j !== i) { mu += prev[j] / 3; maxGap = Math.max(maxGap, prev[i] - prev[j]); }
      var f = prev[i] < 0.05 ? 1 : Math.min(1, maxGap / prev[i]);
      var target = Math.max(0, Math.min(E, mu + P.up * (1 - f) - P.delta * f));
      nxt[i] = prev[i] + P.lamCC * (target - prev[i]);
    }
    var xbar = (prev[0] + prev[1] + prev[2]) / 3, fr = 0;
    if (mode === 'punish') fr = (k * s > (1 - m) + 1e-9) ? xbar : 0;
    else if (mode === 'rep') fr = Math.max(0, xbar - (1 - m) / rho);
    nxt[3] = prev[3] + P.lamFR * (fr - prev[3]);
    c[t] = nxt; settle(t);
  }
  var mean = [], avgPay = 0, frPay = 0, ccPay = 0;
  for (t = 1; t <= R; t++) {
    mean[t] = (c[t][0] + c[t][1] + c[t][2] + c[t][3]) / N;
    avgPay += (pay[t][0] + pay[t][1] + pay[t][2] + pay[t][3]) / N / R;
    frPay += pay[t][3] / R; ccPay += (pay[t][0] + pay[t][1] + pay[t][2]) / 3 / R;
  }
  return { c: c, pay: pay, det: det, mean: mean, avgPay: avgPay, frPay: frPay, ccPay: ccPay, waste: tot.loss + tot.cost, tot: tot };
}
module.exports = { sim: sim, P: P };

if (require.main === module) {
  function show(label, r) {
    console.log(label.padEnd(26), 'mean:', r.mean.slice(1).map(function (x) { return x.toFixed(1); }).join(' '),
      '| avgPay', r.avgPay.toFixed(2), 'FR', r.frPay.toFixed(2), 'CC', r.ccPay.toFixed(2), 'FR-CC', (r.frPay - r.ccPay).toFixed(2), 'waste', r.waste.toFixed(1));
  }
  var m = 0.4, s = 0.4, k = 3, rho = 0.12;
  show('none', sim('none', m, s, k, rho));
  show('punish k3', sim('punish', m, s, 3, rho));
  show('punish k2', sim('punish', m, s, 2, rho));
  show('punish k1', sim('punish', m, s, 1, rho));
  show('punish k0', sim('punish', m, s, 0, rho));
  show('rep .12', sim('rep', m, s, k, rho));
  show('rep .3', sim('rep', m, s, k, 0.3));
  show('none m.2', sim('none', 0.2, s, k, rho));
  show('punish m.2 k3', sim('punish', 0.2, s, 3, rho));
  show('punish m.2 k2', sim('punish', 0.2, s, 2, rho));
  show('none m.8', sim('none', 0.8, s, k, rho));
  show('punish m.8 k1', sim('punish', 0.8, s, 1, rho));
  var r = sim('punish', m, s, 3, rho);
  [1, 2, 10].forEach(function (t) { console.log('punish t=' + t, 'c', r.c[t].map(function (x) { return x.toFixed(1); }).join(','), 'net', r.pay[t].map(function (x) { return x.toFixed(1); }).join(','), 'loss', r.det[t].loss.map(function (x) { return x.toFixed(1); }).join(','), 'cost', r.det[t].cost.map(function (x) { return x.toFixed(2); }).join(',')); });
  r = sim('none', m, s, 3, rho);
  [1, 10].forEach(function (t) { console.log('none t=' + t, 'c', r.c[t].map(function (x) { return x.toFixed(1); }).join(','), 'net', r.pay[t].map(function (x) { return x.toFixed(1); }).join(',')); });
  r = sim('punish', m, s, 2, rho);
  [1, 10].forEach(function (t) { console.log('punish k2 t=' + t, 'net', r.pay[t].map(function (x) { return x.toFixed(2); }).join(','), 'cost', r.det[t].cost.map(function (x) { return x.toFixed(2); }).join(',')); });
  // sums of payoffs per CC in k2
  var sumP = [0, 0, 0, 0]; r = sim('punish', m, s, 2, rho); for (var t2 = 1; t2 <= 10; t2++) for (var q = 0; q < 4; q++) sumP[q] += r.pay[t2][q];
  console.log('k2 10-round totals per player', sumP.map(function (x) { return x.toFixed(1); }).join(' '));
}
