// w14_final.js — numbers for 14_finale (W14 「拆开一句『更好』」). Run: node tools/taste_qa/proto/w14_final.js
// Model (BIBLE §5 W14, all component sizes 示意): a judge's said difference "乙 比 甲 好 Δ 分" (10-point scale) =
//   t (the thing itself, for YOUR stated purpose) + L (label, 1.2) + S (crowd, 0.8) + C (criterion difference, 0.7) + noise.
// Noise sd 1.0 per judge; a panel of n judges who judge separately is averaged → sd 1/√n.
// Toggles: 盲着比 → L = 0; 各自独立打分 → S = 0; 说清用途 → C = 0.
//
// CHANGE vs the spec (spec_check_c W14): the spec's KPI 「方向判断对的概率」 was Φ(t/sd) in every state, so it read 69.1% even
// in 「日常一句话」 where 2.7 of the 3.2 points are label, crowd and criterion. But those offsets push toward 乙 whichever cup
// is really better (the label is on 乙, the chart shows 乙, the speaker's purpose favours 乙) — they say nothing about the
// thing. A sentence that says 「乙更好」 in both worlds cannot tell the worlds apart. So the KPI is now the chance that the
// said difference points the right way when the listener does not know which cup is really better (two equally likely
// worlds: 乙 better by t, or 甲 better by t; offsets b = L + S + C unchanged):
//   P(direction right) = ½·[Φ((t + b)/sd) + Φ((t − b)/sd)]      (= Φ(t/sd) when b = 0, i.e. the spec's number).
function erf(x){ var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1/(1 + 0.3275911*x);
  return s*(1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x)); }
function Phi(z){ return 0.5*(1 + erf(z/Math.SQRT2)); }
var LABEL = 1.2, SOCIAL = 0.8, CRIT = 0.7, SD1 = 1.0;
function w14(o){
  var t = o.t === undefined ? 0.5 : o.t, n = o.n || 1;
  var L = o.blind ? 0 : LABEL, S = o.indep ? 0 : SOCIAL, C = o.purpose ? 0 : CRIT;
  var b = L + S + C, claim = t + b, sd = SD1/Math.sqrt(n);
  var pR = Phi((t + b)/sd), pW = Phi((t - b)/sd);
  return { claim: claim, share: claim > 1e-9 ? t/claim : null, sd: sd, b: b,
           pRight: pR, pWrongWorld: pW, pDir: 0.5*(pR + pW), specLiteral: Phi(t/sd) };
}
var pc = function(x){ return x === null ? '—' : (100*x).toFixed(1) + '%'; };
function show(lab, o){ var r = w14(o);
  console.log(lab.padEnd(22) + '说出来的差 ' + r.claim.toFixed(2) + ' 分 | 关于东西本身 ' + pc(r.share) + ' | 噪声 sd ' + r.sd.toFixed(2) +
    ' | 方向判断对 ' + pc(r.pDir) + '  (乙真好时 ' + pc(r.pRight) + ', 甲真好时 ' + pc(r.pWrongWorld) + '; spec Φ(t/sd) ' + pc(r.specLiteral) + ')'); }

console.log('--- presets (widget buttons w14-p0..p3)');
show('P0 日常一句话', { blind: 0, indep: 0, purpose: 0, n: 1 });
show('P1 只做盲比', { blind: 1, indep: 0, purpose: 0, n: 1 });
show('P2 盲比+独立+说清用途', { blind: 1, indep: 1, purpose: 1, n: 1 });
show('P3 请 9 位评委', { blind: 1, indep: 1, purpose: 1, n: 9 });

console.log('--- component shares of the 3.2 in 日常一句话');
var tot = 0.5 + LABEL + SOCIAL + CRIT;
console.log('东西本身 ' + pc(0.5/tot) + ' | 标签 ' + pc(LABEL/tot) + ' | 人群 ' + pc(SOCIAL/tot) + ' | 标准差别 ' + pc(CRIT/tot) + ' | 冒充者合计 ' + (LABEL + SOCIAL + CRIT).toFixed(1) + ' 分 = ' + pc((LABEL + SOCIAL + CRIT)/tot));

console.log('--- every toggle combination, n = 1 and n = 9');
[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1]].forEach(function(c){
  var a = w14({ blind: c[0], indep: c[1], purpose: c[2], n: 1 }), z = w14({ blind: c[0], indep: c[1], purpose: c[2], n: 9 });
  console.log('盲' + c[0] + ' 独立' + c[1] + ' 用途' + c[2] + ': 差 ' + a.claim.toFixed(2) + ' 本身 ' + pc(a.share) + ' | n=1 方向 ' + pc(a.pDir) + ' | n=9 方向 ' + pc(z.pDir));
});

console.log('--- more judges do not rescue a sentence full of impostors (日常一句话, n = 1..15)');
[1, 3, 5, 9, 15].forEach(function(n){ console.log('n=' + n + ': 方向 ' + pc(w14({ n: n }).pDir)); });

console.log('--- clean comparison (all three toggles), n = 1..15');
[1, 2, 4, 9, 11, 15].forEach(function(n){ console.log('n=' + n + ': sd ' + w14({ blind: 1, indep: 1, purpose: 1, n: n }).sd.toFixed(2) + ' 方向 ' + pc(w14({ blind: 1, indep: 1, purpose: 1, n: n }).pDir)); });
var n95 = 0; for(var n = 1; n <= 100; n++){ if(w14({ blind: 1, indep: 1, purpose: 1, n: n }).pDir >= 0.95){ n95 = n; break; } }
console.log('SC3: smallest n with ≥ 95% (clean, t = 0.5): n = ' + n95 + ' → ' + pc(w14({ blind: 1, indep: 1, purpose: 1, n: n95 }).pDir) + '; n = ' + (n95 - 1) + ' → ' + pc(w14({ blind: 1, indep: 1, purpose: 1, n: n95 - 1 }).pDir));
console.log('SC3: closed form n ≥ (1.645/0.5)² = ' + Math.pow(1.6449/0.5, 2).toFixed(2));

console.log('--- self-check 1: 日常一句话 but 9 judges');
show('SC1 日常 + 9 位评委', { n: 9 });
console.log('--- self-check 2 / prose: blind + independent, purpose NOT stated');
show('盲+独立, 不说用途', { blind: 1, indep: 1, purpose: 0, n: 1 });
show('盲+独立, 不说用途, n=9', { blind: 1, indep: 1, purpose: 0, n: 9 });
console.log('--- the thing has no difference (t = 0)');
show('t=0 日常', { t: 0 }); show('t=0 全遮', { t: 0, blind: 1, indep: 1, purpose: 1 });
console.log('--- slider ends (t = 1.5)');
show('t=1.5 日常', { t: 1.5 }); show('t=1.5 全遮', { t: 1.5, blind: 1, indep: 1, purpose: 1 });
