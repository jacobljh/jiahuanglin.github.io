// review_mf_18.js — reviewer mf: recompute every number in 18's prose and self-checks (node tools/med_qa/proto/review_mf_18.js)
'use strict';
function E(rr){ var r = rr >= 1 ? rr : 1/rr; return r + Math.sqrt(r*(r - 1)); }
function dec(lab, rr, p0){ var p1 = Math.min(1, p0*rr), d = p1 - p0; console.log(lab.padEnd(34), 'per1000', (1000*p0).toFixed(2), '->', (1000*p1).toFixed(2), 'abs', (1000*d).toFixed(2), 'N', (1/Math.abs(d)).toFixed(2), 'E', E(p1/p0).toFixed(3)); }
dec('halved 2/1000 (p0, 反直觉)', 0.5, 0.002);
dec('halved 20% (p1)', 0.5, 0.2);
dec('+30% obs 1% (p2)', 1.3, 0.01);
dec('-20% 10% (p3)', 0.8, 0.1);
dec('+300% 0.1% (prose, sc2)', 4, 0.001);
dec('tea -40% 5% (sc1)', 0.6, 0.05);
dec('cap +300% 30%', 4, 0.3);
dec('-5% 0.1%', 0.95, 0.001);
console.log('benefit ratio p1/p0 abs:', (0.2*0.5)/(0.002*0.5));      // 一百倍
console.log('E(1.3)', E(1.3).toFixed(3), ' E(0.6)', E(0.6).toFixed(3), ' E(0.5)', E(0.5).toFixed(3), ' E(0.8)', E(0.8).toFixed(3));
// Sumner 2014 (FACTS 18): 40/33/36 % of press releases; 58 vs 17, 81 vs 18, 86 vs 10 — all FACTS, no arithmetic.
// 「三分之一以上」: 33% and 36% — 33% is just under 1/3; FACTS' own suggested wording uses 「三分之一以上」 for the pair.
console.log('screening sc2: 30% -> 60% =', 60/30, 'x');
