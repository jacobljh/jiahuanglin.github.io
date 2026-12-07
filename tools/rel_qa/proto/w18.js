// w18.js — prototype for W18 「谁来担保陌生人的信任」. node tools/rel_qa/proto/w18.js
// r = clamp(0.7(1−S) + 0.5 I − 0.1, 0, 1); trust = min(1, S + e·r·(1−S)), e = 0.8 default (示意)
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
function w(S, I, e = 0.8) { const r = Math.max(0, Math.min(1, 0.7 * (1 - S) + 0.5 * I - 0.1)); const rel = e * r * (1 - S); const trust = Math.min(1, S + rel);
  return { r, trust, relShare: trust > 0 ? rel / trust : 0, secShare: trust > 0 ? S / trust : 0 }; }
for (const [nm, S, I] of [['弱国家、不安全', 0.2, 0.8], ['强国家、安全', 0.9, 0.1], ['强国家、不安全', 0.9, 0.7], ['弱国家、安全', 0.2, 0.2], ['无国家无保障', 0, 1], ['S=0.5 I=0.5', 0.5, 0.5]]) {
  const x = w(S, I); console.log(nm.padEnd(10), 'r', pc(x.r), 'trust', pc(x.trust), 'rel share', pc(x.relShare), 'sec share', pc(x.secShare));
}
// e = 0 (religion carries no trust)
console.log('e=0 weak/insecure', JSON.stringify(w(0.2, 0.8, 0)));
console.log('e=0.4 weak/insecure', pc(w(0.2, 0.8, 0.4).trust));
// self-check: from weak/insecure, raise S only to 0.9 keeping I=0.8
console.log('S=0.9 I=0.8', pc(w(0.9, 0.8).r), 'S=0.2 I=0.1', pc(w(0.2, 0.1).r));
// sensitivity: dr/dS = -0.7, dr/dI = 0.5
// contour: r=0 line: 0.7(1-S)+0.5I = 0.1
console.log('r=0 at I=0 when S >=', (1 - 0.1 / 0.7).toFixed(3));
// self-check 2: strong-state-insecure (0.9,0.7) -> lower I to 0.1
console.log('(0.9,0.7)->(0.9,0.1)', pc(w(0.9, 0.7).r), '->', pc(w(0.9, 0.1).r), '; trust', pc(w(0.9, 0.7).trust), '->', pc(w(0.9, 0.1).trust));
// self-check Q2 (lesson 18): doubling in ten years -> annual net growth
console.log('Q2 doubling in 10 yrs = ', pc(Math.pow(2, 0.1) - 1), '/yr');
