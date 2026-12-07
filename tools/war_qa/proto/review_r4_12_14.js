// review_r4: recompute every number quoted in prose / self-checks of lessons 12, 13, 14 (war).
// node tools/war_qa/proto/review_r4_12_14.js
const pc = x => (x * 100).toFixed(1) + '%';
// ---- 12: hazard model
function h12(m, D) {
  let d = 0.2, P = 1, z = 0;
  if (m.pk) { d += 0.4; z += 0.4; } if (m.dmz) z += 0.4; if (m.g) P += 1; if (m.jc) d += 0.2;
  const delib = Math.min(1, 0.08 * D) * (1 - Math.min(1, d * P)), acc = 0.03 * (1 - Math.min(z, 0.95));
  return 1 - (1 - delib) * (1 - acc);
}
const S = (h, T) => Math.pow(1 - h, T), med = h => Math.log(0.5) / Math.log(1 - h);
const show12 = (lab, m, D = 1) => { const h = h12(m, D); console.log('12', lab, pc(h), pc(S(h, 10)), med(h).toFixed(1)); };
show12('none', {}); show12('pk', { pk: 1 }); show12('pk+g+dmz', { pk: 1, g: 1, dmz: 1 });
show12('jc (Q1)', { jc: 1 }); show12('g (Q1)', { g: 1 }); show12('pk+g (Q2)', { pk: 1, g: 1 });
const e1 = S(h12({ pk: 1 }, 1), 10), e0 = S(h12({}, 1), 10), H1 = S(h12({ pk: 1 }, 3.5), 10), H0 = S(h12({}, 3.5), 10);
console.log('12 selection naive', pc(0.1 * e1 + 0.9 * H1), 'vs', pc(0.9 * e0 + 0.1 * H0), '| easy', pc(e1), pc(e0), '| hard', pc(H1), pc(H0));
// ---- 13: thresholds
function c13(k, a, R) { const t = k + a * R; let n = 0, co = 0; for (let i = 0; i < 100; i++) { const g = (i + .5) / 100; if (g > t) { n++; co += a * g; } } return { t: +t.toFixed(2), n, att: +(n * a).toFixed(1), co: +co.toFixed(2), per: n ? +(co / n).toFixed(3) : 0, det: +(a * R).toFixed(2) }; }
[[.5, .9], [.05, .9], [.05, .1], [.5, .1], [.2, .5], [.05, .5], [.05, .89]].forEach(([k, a]) => console.log('13', k, a, JSON.stringify(c13(k, a, .6))));
let pk = [0, 0]; for (let j = 0; j <= 100; j++) { const r = c13(.05, j / 100, .6); if (r.co > pk[1]) pk = [j / 100, r.co]; } console.log('13 coercion peak at kappa=.05', pk);
let mono = true, prev = -1; for (let j = 1; j <= 100; j++) { const r = c13(.05, j / 100, .6); if (r.n && r.per < prev) mono = false; if (r.n) prev = r.per; } console.log('13 per-use monotone in alpha:', mono);
console.log('13 ratio 89/41 =', (89 / 41).toFixed(2));
// ---- 14: fat tails
function t14(lam, a, X, T) { const r = lam * Math.pow(1000 / X, a); return { wait: Math.round(1 / r), pn: pc(Math.exp(-r * T)), t95: Math.round(Math.log(20) / r), r: r.toFixed(4) }; }
console.log('14 p0', t14(.5, .5, 1e7, 70)); console.log('14 p1', t14(.5, .5, 1e6, 70));
console.log('14 a=.4', t14(.5, .4, 1e7, 70)); console.log('14 a=.8', t14(.5, .8, 1e7, 70));
console.log('14 Q1', t14(.5, .5, 1e6, 100)); console.log('14 Q3', t14(.25, .5, 1e7, 70));
console.log('14 Q2 spliced', pc(244600 / 160000 - 1), 'same-release', pc(244600 / 187000 - 1), 'gap pp', ((244600 / 160000 - 244600 / 187000) * 100).toFixed(1), 'revision', 187000 - 160000);
console.log('14 (1/100)^0.5 =', Math.pow(0.01, 0.5), '| Clauset 95/181 =', (95 / 181).toFixed(2));
function share(a) { let s = 42, tot = 0, mx = 0; for (let i = 0; i < 100; i++) { s = (1664525 * s + 1013904223) >>> 0; const x = 1000 * Math.pow(1 - s / 4294967296, -1 / a); tot += x; if (x > mx) mx = x; } return [pc(mx / tot), mx.toExponential(2)]; }
[.5, .4, .8, .3].forEach(a => console.log('14 largest share a=' + a, share(a)));
