// w03.js — numbers for 03_expectation (prose, widget presets, self-check). node tools/taste_qa/proto/w03.js
// Model (BIBLE §5 W03 v2): Gaussian prior from the label N(μL, σL²) (贵 μ = 7, 便宜 μ = 3, 0–10 scale) times a Gaussian
// likelihood centred on what is in the cup (true value 5) with sd σs. Posterior mean = (μL/σL² + 5/σs²)/(1/σL² + 1/σs²)
// = w·μL + (1 − w)·5 with w = (1/σL²)/(1/σL² + 1/σs²); posterior sd = 1/√(1/σL² + 1/σs²). Gap between the two labels = w·(7 − 3).
// Re-derived independently below by brute-force numerical integration of prior × likelihood on a grid.
function wOf(sS, sL){ return (1/(sL*sL))/(1/(sL*sL) + 1/(sS*sS)); }
function post(mu, sS, sL){ var w = wOf(sS, sL); return w*mu + (1 - w)*5; }
function gridPost(mu, sS, sL){ var a = 0, b = 0; for(var x = -20; x <= 30; x += 0.001){ var p = Math.exp(-(x - mu)*(x - mu)/(2*sL*sL) - (x - 5)*(x - 5)/(2*sS*sS)); a += p*x; b += p; } return a/b; }
var S = {novice: {dense: 1, like: 3}, expert: {dense: 0.5, like: 2}};
var f1 = function(x){ return x.toFixed(1); }, pct = function(x){ return (100*x).toFixed(1) + '%'; };
console.log('--- presets & all four cells, σL = 1.5');
[['新手·有多浓', 'novice', 'dense'], ['新手·好不好喝', 'novice', 'like'], ['专家·有多浓', 'expert', 'dense'], ['专家·好不好喝', 'expert', 'like']].forEach(function(c){
  var sS = S[c[1]][c[2]], w = wOf(sS, 1.5), hi = post(7, sS, 1.5), lo = post(3, sS, 1.5);
  console.log(c[0] + ': σs=' + sS + ' 权重 ' + pct(w) + '  贵 ' + f1(hi) + '  便宜 ' + f1(lo) + '  差 ' + f1(hi - lo) + ' (exact ' + (hi - lo).toFixed(3) + ')  grid check 贵 ' + gridPost(7, sS, 1.5).toFixed(3) + ' vs ' + hi.toFixed(3) +
    '  posterior sd ' + (1/Math.sqrt(1/2.25 + 1/(sS*sS))).toFixed(2)); });
console.log('遮住标签: w = 0 → 贵 5.0, 便宜 5.0, 差 0.0');
console.log('ratio pleasantness/intensity gap (novice):', ((post(7, 3, 1.5) - post(3, 3, 1.5))/(post(7, 1, 1.5) - post(3, 1, 1.5))).toFixed(2));
console.log('--- σL sweep, novice 好不好喝');
[0.5, 1, 1.5, 2, 3, 4].forEach(function(sL){ console.log('σL=' + sL + ': w ' + pct(wOf(3, sL)) + ' gap ' + f1(4*wOf(3, sL)) + ' | 有多浓 gap ' + f1(4*wOf(1, sL))); });
console.log('--- self-check');
console.log('SC1 novice 好不好喝, σL = 3: w', pct(wOf(3, 3)), 'gap', f1(4*wOf(3, 3)), '贵', f1(post(7, 3, 3)), '便宜', f1(post(3, 3, 3)));
console.log('SC3 σs needed for gap ≤ 1.23 on 好不好喝: σs = 1 gives', (4*wOf(1, 1.5)).toFixed(3), '; σs = 2 gives', (4*wOf(2, 1.5)).toFixed(3));
