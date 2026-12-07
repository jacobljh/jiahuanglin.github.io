// proto w12 「同一场风暴，两种政府」 — final model (BIBLE §5 12; changes noted in tools/regimes_qa/w/12/notes.md)
// 96 months t = 0..95. One deterministic shock path hits two executives elected the same way:
// BOTH systems hold a general election at t = 48 (so the ONLY difference is the confidence rule).
// Approval of whoever holds the executive:
//   a_t = clamp(a_{t-1} + r·(F − a_{t-1}) − wear + amp·shock_t, 3, 90)
//   F = 54 − 18·pol (level approval drifts back to), r = 0.12·(1 − 0.5·pol) (how fast), wear = 0.10 / month,
//   a new government / president starts at H = 56 − 8·pol ("honeymoon"). Polarization = lower ceiling, slower recovery.
// shock_t = −4.2·exp(−((t−19)/7)²)  [the storm: a recession centred on month 19]
//           −2.5·exp(−((t−80)/4)²)  [a smaller scandal late in the second term]
//           + 0.7·noise_t            [LCG seed 12, mean removed; fixed, no Math.random]
// Parliamentary: a < 35 for 3 consecutive months → no-confidence: government falls, successor starts at H.
// Presidential: no mid-term exit. Midterms at t = 24 and 72: if a < 45 the other side wins the legislature →
//   divided government (counted as gridlock months) until the next election (t = 48 / end).
//   Crisis month = presidential month with a < 25 (deep unpopularity, no constitutional exit).
var N = 96;
function noise(){
  var seed = 12, out = [], s = 0, t;
  for (t = 0; t < N; t++){ seed = (seed*1103515245 + 12345) & 0x7fffffff; var u = seed/0x7fffffff*2 - 1; out.push(u); s += u; }
  var m = s/N; return out.map(function(u){ return u - m; });
}
var NZ = noise();
function shock(t){
  return -4.2*Math.exp(-Math.pow((t - 19)/7, 2)) - 2.5*Math.exp(-Math.pow((t - 80)/4, 2)) + 0.7*NZ[t];
}
function sim(amp, pol){
  var F = 54 - 18*pol, r = 0.12*(1 - 0.5*pol), H = 56 - 8*pol, wear = 0.10;
  var P = {a:[], falls:[], low:0, govs:1}, R = {a:[], low:0, crisis:0, dead:0, div:[], cri:[]};
  var ap = H, ar = H, run = 0, divided = false, t;
  for (t = 0; t < N; t++){
    if (t === 48){ ap = H; ar = H; run = 0; divided = false; P.govs++; }
    else if (t > 0){
      var d = amp*shock(t);
      ap = Math.max(3, Math.min(90, ap + r*(F - ap) - wear + d));
      ar = Math.max(3, Math.min(90, ar + r*(F - ar) - wear + d));
    }
    P.a.push(ap);
    if (ap < 35){ run++; P.low++; } else run = 0;
    if (run >= 3){ P.falls.push(t); P.govs++; ap = H; run = 0; }
    if ((t === 24 || t === 72) && ar < 45) divided = true;
    R.a.push(ar);
    if (divided){ R.dead++; R.div.push(t); }
    if (ar < 35) R.low++;
    if (ar < 25){ R.crisis++; R.cri.push(t); }
  }
  P.life = N/P.govs;
  return {P:P, R:R};
}
function row(amp, pol){
  var o = sim(amp, pol);
  return [o.P.falls.length, o.P.low, o.R.low, o.R.dead, o.R.crisis, Math.round(o.P.life)];
}
if (require.main === module){
  console.log('[falls, parlLow, presLow, dead, crisis, life]');
  console.log('calm   .2/.1', row(0.2, 0.1).join(), JSON.stringify(sim(0.2,0.1).P.falls));
  console.log('default 1/.3', row(1, 0.3).join(), JSON.stringify(sim(1,0.3).P.falls), 'divided', sim(1,.3).R.div[0], '-', sim(1,.3).R.div.slice(-1)[0], 'crisis', JSON.stringify(sim(1,.3).R.cri));
  console.log('polar  1/.9', row(1, 0.9).join(), JSON.stringify(sim(1,0.9).P.falls));
  var s = 'amp sweep (pol .3): '; for (var a = 0; a <= 2.001; a += 0.1) s += a.toFixed(1) + '[' + row(a, 0.3).join() + '] '; console.log(s);
  s = 'pol sweep (amp 1): '; for (var q = 0; q <= 1.001; q += 0.1) s += q.toFixed(1) + '[' + row(1, q).join() + '] '; console.log(s);
  // monotonic checks over the slider grid: crisis and gridlock never fall as amp or pol rise
  var bad = 0, mx = 0, mn = 99;
  for (var i = 0; i <= 20; i++) for (var j = 0; j <= 10; j++){
    var o = sim(i/10, j/10), r0 = row(i/10, j/10);
    o.P.a.concat(o.R.a).forEach(function(v){ mx = Math.max(mx, v); mn = Math.min(mn, v); });
    if (i < 20){ var r1 = row((i+1)/10, j/10); if (r1[3] < r0[3] || r1[4] < r0[4] || r1[2] < r0[2]) bad++; }
    if (j < 10){ var r2 = row(i/10, (j+1)/10); if (r2[3] < r0[3] || r2[4] < r0[4] || r2[2] < r0[2]) bad++; }
  }
  console.log('non-monotone pairs', bad, 'approval range', mn.toFixed(1), mx.toFixed(1));
  console.log('parl max low run never > 3: parlLow <= 3*falls+2 everywhere?');
}
module.exports = {sim: sim, shock: shock, row: row};
