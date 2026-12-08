// review_g2_06.js — independent re-derivation of W06 「见得越多越喜欢吗」 (reviewer G2), from BIBLE §5 W06 and calculus.
// L(m) = q(1 − e^(−m/τ)) − βm, τ = 5, β = 0.01. dL/dm = (q/τ)e^(−m/τ) − β = 0 → m* = τ ln(q/(βτ)), exists iff q > βτ = 0.05.
// Canon pair (Cutting 2003 design): both q = 1; prior exposures common 5 / rare 3; P(common) = logistic((L_c − L_r)/s), s chosen so baseline = 57%.
// Classroom: rare +k, common +1 (if k > 0). Run: node tools/taste_qa/proto/review_g2_06.js
'use strict';
const TAU = 5;
const L = (m, q, beta = 0.01) => q * (1 - Math.exp(-m / TAU)) - beta * m;
const mStar = (q, beta = 0.01) => q > beta * TAU ? TAU * Math.log(q / (beta * TAU)) : 0;
const f2 = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(2);
console.log('q=1: m* =', mStar(1).toFixed(3), ' L(m*) =', L(mStar(1), 1).toFixed(4), ' integer argmax:', [14, 15, 16].map(m => m + ':' + L(m, 1).toFixed(4)).join(' '));
console.log('刚见几次 (q=1,m=3): L =', f2(L(3, 1)), ' Δ10 =', f2(L(13, 1) - L(3, 1)));
console.log('看到腻 (q=1,m=40): L =', f2(L(40, 1)), ' Δ10 =', f2(L(50, 1) - L(40, 1)));
console.log('本来就不讨喜 (q=−0.3,m=15): L =', f2(L(15, -0.3)), ' Δ10 =', f2(L(25, -0.3) - L(15, -0.3)), ' slope at 0 =', (-0.3 / TAU - 0.01).toFixed(3));
console.log('threshold q for monotone decline: βτ =', (0.01 * TAU).toFixed(2));
// canon calibration
const d0 = L(5, 1) - L(3, 1), s = d0 / Math.log(0.57 / 0.43);
console.log('baseline ΔL =', d0.toFixed(4), ' → s =', s.toFixed(4), '(page uses 0.571)');
const P = (k, sc) => { const d = L(5 + (k > 0 ? 1 : 0), 1) - L(3 + k, 1); return 1 / (1 + Math.exp(-d / sc)); };
for (const k of [0, 1, 2, 3, 4, 6, 8]) console.log(`classroom +${k}: P(common) = ${(100 * P(k, 0.571)).toFixed(1)}%  (s exact ${(100 * P(k, s)).toFixed(1)}%)`);
// self-check 1: β doubled
const ms2 = mStar(1, 0.02); console.log('β=0.02: m* =', ms2.toFixed(3), ' L(m*) =', L(ms2, 1, 0.02).toFixed(4), ' L(11) =', L(11, 1, 0.02).toFixed(4), ' L(12) =', L(12, 1, 0.02).toFixed(4));
// sensitivity: is 48% a free fit or a consequence? vary the prior exposures
for (const [c, r] of [[5, 3], [6, 3], [4, 2], [8, 4]]) { const dd = L(c, 1) - L(r, 1), sc = dd / Math.log(0.57 / 0.43); const d1 = L(c + 1, 1) - L(r + 4, 1); console.log(`prior ${c}/${r}: s=${sc.toFixed(3)} → after +1/+4: ${(100 / (1 + Math.exp(-d1 / sc))).toFixed(1)}%`); }
