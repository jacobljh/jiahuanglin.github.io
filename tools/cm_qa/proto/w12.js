// w12.js — prototype for lesson 12 「点燃」: feed-forward trace dL/dt = (−L + s)/30 ms; workspace
// dW/dt = (−W + S(g·W + L − 0.7))/20 ms, S logistic slope 8; stimulus c for dur ms; report ⇔ W(400 ms) > 0.5. Euler, 1 ms.
function w12(c, g, dur) {
  var L = 0, W = 0, peakL = 0, wEnd = 0, tIgn = -1;
  function S(u) { return 1 / (1 + Math.exp(-8 * u)); }
  for (var t = 0; t < 500; t++) { var s = t < dur ? c : 0; L += (-L + s) / 30; W += (-W + S(g * W + L - 0.7)) / 20; if (L > peakL) peakL = L; if (tIgn < 0 && W > 0.5) tIgn = t; if (t === 400) wEnd = W; }
  return { peakL: peakL, wEnd: wEnd, tIgn: tIgn };
}
function thr(g, dur) { var lo = 0, hi = 2; for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if (w12(mid, g, dur).wEnd > 0.5) hi = mid; else lo = mid; } return hi; }
var f2 = function (x) { return x.toFixed(2); }, f3 = function (x) { return x.toFixed(3); };
[0.2, 0.41, 0.42, 0.5, 0.8, 1.0].forEach(function (c) { var o = w12(c, 1.2, 100); console.log('g1.2 dur100 c' + c + ': peakL ' + f2(o.peakL) + ' W400 ' + f2(o.wEnd) + ' tIgn ' + o.tIgn); });
[1.0, 1.4, 1.6].forEach(function (g) { var o = w12(1.0, g, 100); console.log('c1 g' + g + ': peakL ' + f2(o.peakL) + ' W400 ' + f2(o.wEnd) + ' tIgn ' + o.tIgn + ' max W?'); });
(function(){ var L=0,W=0,mx=0; function S(u){return 1/(1+Math.exp(-8*u));} for(var t=0;t<500;t++){var s=t<100?1:0; L+=(-L+s)/30; W+=(-W+S(1.0*W+L-0.7))/20; if(W>mx)mx=W;} console.log('g1.0 c1: max W', f2(mx)); })();
[0.6, 1.0, 1.2, 1.4, 1.6].forEach(function (g) { console.log('g ' + g + ' c* ' + f3(thr(g, 100))); });
[50, 100, 150, 200].forEach(function (d) { console.log('dur ' + d + ' c* ' + f3(thr(1.2, d))); });
// self-check: L at the end of a 100 ms stimulus (continuous approx and Euler)
console.log('L(100)/c continuous ≈', f3(1 - Math.exp(-100 / 30)), ' Euler ≈', f3(1 - Math.pow(1 - 1 / 30, 100)), ' → c 0.42:', f3(0.42 * (1 - Math.pow(1 - 1 / 30, 100))));
// fixed points of W = S(gW − 0.7) with L = 0
[1.0, 1.2].forEach(function (g) { function S(u) { return 1 / (1 + Math.exp(-8 * u)); } var fp = []; for (var w = 0; w <= 1.0001; w += 0.001) { var a = S(g * w - 0.7) - w, b = S(g * (w + 0.001) - 0.7) - (w + 0.001); if (a * b <= 0) fp.push(w.toFixed(3)); } console.log('g ' + g + ' fixed points (L=0):', fp.join(', ')); });
// at dur 50: what c needed vs at 200
console.log('dur 50 c=0.5:', JSON.stringify(w12(0.5, 1.2, 50)), ' dur 200 c=0.35:', JSON.stringify(w12(0.35, 1.2, 200)));
// ignition at c .42 happens after stimulus offset (100 ms)?
console.log('ign at .42 =', w12(0.42, 1.2, 100).tIgn, '> 100 ms offset');
// preset 「没有回返」 g 1.0, c 0.8: peak W, first time above 0.5, W at 400
(function () { function S(u) { return 1 / (1 + Math.exp(-8 * u)); } [0.8, 1.0].forEach(function (c) { var L = 0, W = 0, mx = 0, t5 = -1, tdown = -1; for (var t = 0; t < 500; t++) { var s = t < 100 ? c : 0; L += (-L + s) / 30; W += (-W + S(1.0 * W + L - 0.7)) / 20; if (W > mx) mx = W; if (t5 < 0 && W > 0.5) t5 = t; if (t5 >= 0 && tdown < 0 && W < 0.5) tdown = t; } console.log('g1.0 c' + c + ': peak W ' + f2(mx) + ' first >0.5 at ' + t5 + ' ms, back below 0.5 at ' + tdown + ' ms, W400 ' + f2(w12(c, 1.0, 100).wEnd)); }); })();
