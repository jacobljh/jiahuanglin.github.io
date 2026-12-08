// w00.js — numbers quoted in 00_orientation (prose + self-check). node tools/taste_qa/proto/w00.js
function acc(dp, r){ var D = dp <= 0 ? 0 : dp/Math.sqrt(1 + dp*dp), rho = r*D; return {D: D, rho: rho, acc: 0.5 + Math.asin(rho)/Math.PI}; }
var cases = [['分得细，看错地方', 3, 0.1], ['看对地方，分不清', 0.3, 1], ['两样都有', 2, 0.9], ['一样也没有', 0.3, 0.1],
  ['自测1a d=3 r=0', 3, 0], ['自测1b d=1 r=0.8', 1, 0.8], ['自测3 d=2 r=1', 2, 1], ['自测3 d=5 r=1', 5, 1], ['d=5 r=0.1', 5, 0.1], ['d=3 r=0.5', 3, 0.5]];
cases.forEach(function(c){ var o = acc(c[1], c[2]); console.log(c[0] + ': D=' + o.D.toFixed(3) + ' rho=' + o.rho.toFixed(3) + ' acc=' + (100*o.acc).toFixed(1) + '%'); });
