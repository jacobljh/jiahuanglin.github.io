// 02 咖啡店开到几点 — prototype & oracle for the widget model (示意 numbers, nothing here is a real statistic).
// hours h = 7..23 (hour h covers [h, h+1)); close at T => open hours 7..T-1.
// MB(h) = 毛利 (¥/h) base pattern x eve (for h >= 17); MC(h) = 40*(h>=20 ? wage : 1) + 10.
// pi(T) = sum_{h<T}(MB-MC) - R ; avg(T) = pi(T)/(T-7)
// Deviations from BIBLE spec (to break exact ties): 7/8/9 点 = 130/160/150 (spec 150/150/150), 21 点 = 55 (spec 50).
var BASE = {7:130, 8:160, 9:150, 10:120, 11:120, 12:160, 13:160, 14:90, 15:90, 16:90, 17:110, 18:110, 19:110, 20:70, 21:55, 22:35, 23:25};
function MB(h, eve){ return BASE[h] * (h >= 17 ? eve : 1); }
function MC(h, wage){ return 40 * (h >= 20 ? wage : 1) + 10; }
function m(h, p){ return MB(h, p.eve) - MC(h, p.wage); }
function pi(T, p){ var s = 0; for(var h = 7; h < T; h++) s += m(h, p); return s - p.R; }
function avg(T, p){ return pi(T, p) / (T - 7); }
function argmaxT(f, p){ var best = 9, bv = f(9, p); for(var T = 10; T <= 24; T++){ var v = f(T, p); if(v > bv + 1e-9){ bv = v; best = T; } } return best; }
module.exports = { BASE: BASE, MB: MB, MC: MC, m: m, pi: pi, avg: avg, argmaxT: argmaxT };

if(require.main === module){
  var base = {eve: 1, wage: 1, R: 200};
  function show(label, p){
    var Tt = argmaxT(pi, p), Ta = argmaxT(avg, p);
    console.log(label, JSON.stringify(p), 'T*(total)=', Tt, 'pi*=', pi(Tt, p).toFixed(1), '| T_avg=', Ta, 'avg*=', avg(Ta, p).toFixed(2), 'pi@T_avg=', pi(Ta, p).toFixed(1), '| pi(24)=', pi(24, p).toFixed(1), 'last-hr margin@24=', m(23, p));
  }
  show('基准      ', base);
  show('夜班加倍  ', {eve: 1, wage: 2, R: 200});
  show('房租翻倍  ', {eve: 1, wage: 1, R: 400});
  show('房租为0   ', {eve: 1, wage: 1, R: 0});
  show('晚间旺1.5 ', {eve: 1.5, wage: 1, R: 200});
  show('晚间淡0.5 ', {eve: 0.5, wage: 1, R: 200});
  console.log('--- hourly margins at baseline');
  var row = []; for(var h = 7; h <= 23; h++) row.push(h + ':' + m(h, base)); console.log(row.join(' '));
  console.log('--- cumulative operating profit (no rent) / avg at baseline');
  var c = 0; for(var h2 = 7; h2 <= 23; h2++){ c += m(h2, base); console.log('close', h2 + 1, 'cum', c, 'avg(no rent)', (c / (h2 - 6)).toFixed(2), 'pi(R=200)', (c - 200), 'avg(R=200)', ((c - 200) / (h2 - 6)).toFixed(2)); }

  console.log('--- CLAIM 1: argmax_T of total profit is independent of rent (all eve x wage x R grid); report ties');
  var bad = 0, tot = 0, ties = 0, avgDiff = 0, neg = 0, minPiStar = 1e9, maxPi = -1e9, minPi = 1e9, minAvg = 1e9, maxAvg = -1e9;
  for(var e = 0.5; e <= 1.5001; e += 0.05) for(var w = 1; w <= 2.5001; w += 0.1){
    var ref = null;
    for(var R = 0; R <= 400; R += 10){
      var p = {eve: Math.round(e * 100) / 100, wage: Math.round(w * 10) / 10, R: R};
      var T1 = argmaxT(pi, p); tot++;
      if(ref === null) ref = T1; else if(T1 !== ref) bad++;
      // tie check: another T with pi within 1e-9 of the max
      var mx = pi(T1, p), cnt = 0; for(var T = 9; T <= 24; T++) if(Math.abs(pi(T, p) - mx) < 1e-9) cnt++;
      if(cnt > 1) ties++;
      if(argmaxT(avg, p) !== T1) avgDiff++;
      if(mx < 0) neg++;
      minPiStar = Math.min(minPiStar, mx);
      for(var T2 = 9; T2 <= 24; T2++){ maxPi = Math.max(maxPi, pi(T2, p)); minPi = Math.min(minPi, pi(T2, p)); maxAvg = Math.max(maxAvg, avg(T2, p)); minAvg = Math.min(minAvg, avg(T2, p)); }
    }
  }
  console.log('states', tot, 'rent-dependence violations', bad, '| states with tied optimum', ties, '| avg-argmax != total-argmax in', avgDiff, 'states | pi* < 0 in', neg, 'states | min pi*', minPiStar.toFixed(1));
  console.log('axis ranges: pi in [' + minPi.toFixed(1) + ', ' + maxPi.toFixed(1) + '], avg in [' + minAvg.toFixed(1) + ', ' + maxAvg.toFixed(1) + ']');
  console.log('--- avg-pick as a function of rent at baseline eve/wage');
  var line = []; for(var R2 = 0; R2 <= 400; R2 += 50) line.push('R=' + R2 + ':Tavg=' + argmaxT(avg, {eve: 1, wage: 1, R: R2}) + ',T*=' + argmaxT(pi, {eve: 1, wage: 1, R: R2})); console.log(line.join('  '));
  console.log('--- unique-optimum check for presets (second best gap)');
  [['基准', base], ['夜班加倍', {eve: 1, wage: 2, R: 200}], ['房租翻倍', {eve: 1, wage: 1, R: 400}], ['晚间旺', {eve: 1.5, wage: 1, R: 200}]].forEach(function(a){
    var vals = []; for(var T3 = 9; T3 <= 24; T3++) vals.push([pi(T3, a[1]), T3]); vals.sort(function(x, y){ return y[0] - x[0]; });
    console.log(a[0], 'best', vals[0].join('@'), 'second', vals[1].join('@'));
  });
}
