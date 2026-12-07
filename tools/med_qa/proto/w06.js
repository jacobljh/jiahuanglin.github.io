// w06 — 早发现的账 (lesson 06). node tools/med_qa/proto/w06.js
// Model = BIBLE §5 06 (same as spec_check1.js screening()): per 1000 screened, P = 20 progressive cancers; unscreened: diagnosed at clinical onset,
// survival after clinical dx X ~ Exp(mean M = 4 y) on a 200-point quantile grid. Screening: s = 0.7 found early, lead time L ~ Exp(mean lam) (grid,
// independent of X); fraction b of screen-found progressive cases cured; O non-progressive lesions found only by screening (all "survive").
// Survival from date of diagnosis, 5-year horizon; deaths = clinical onset + X ≤ 15 y.
'use strict';
const f = (x, d = 1) => Number(x.toFixed(d));
function model(lam, b, O, P = 20, M = 4, s = 0.7) {
  const G = 200, q = i => (i + 0.5) / G; let surv0 = 0, dead0 = 0, survDet = 0;
  const X = [], Lq = [];
  for (let i = 0; i < G; i++) { X.push(-M * Math.log(1 - q(i))); Lq.push(-lam * Math.log(1 - q(i))); }
  for (let i = 0; i < G; i++) { if (X[i] > 5) surv0++; if (X[i] <= 15) dead0++; }
  surv0 /= G; const deadFrac = dead0 / G;
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) if (Lq[j] + X[i] > 5) survDet++;
  survDet /= G * G;
  const det = s * P, notDet = (1 - s) * P, cured = b * det;
  const deathsNo = P * deadFrac, deathsS = (notDet + det - cured) * deadFrac;
  const survS = (notDet * surv0 + (det - cured) * survDet + cured + O) / (P + O);
  return { survNo: surv0, survS, deathsNo, deathsS, dxNo: P, dxS: P + O, O, meanLead: lam };
}
const show = (lab, lam, b, O) => { const r = model(lam, b, O); console.log(lab.padEnd(26), `5y ${f(r.survNo * 100)}% → ${f(r.survS * 100)}%   deaths ${f(r.deathsNo, 2)} → ${f(r.deathsS, 2)}   dx ${r.dxNo} → ${r.dxS}  overdx ${O}`); return r; };
show('只有领先时间 λ2 b0 O0', 2, 0, 0);
show('加上过度诊断 O6', 2, 0, 6);
show('筛查真有好处 O6 b0.2', 2, 0.2, 6);
show('过度诊断很多 O15', 2, 0, 15);
show('λ0 b0 O0', 0, 0, 0);
show('λ0.5 O6', 0.5, 0, 6);
show('λ4 b0 O0', 4, 0, 0);
show('λ4 O0 b0.3', 4, 0.3, 0);
show('λ2 b0.2 O0', 2, 0.2, 0);
show('λ0 b0 O6', 0, 0, 6);
show('λ0 b0.3 O0', 0, 0.3, 0);
show('λ4 b0 O20', 4, 0, 20);
{ const a = model(2, 0, 6), c = model(2, 0.2, 6); console.log('benefit preset: deaths avoided', f(a.deathsS - c.deathsS, 2), ' survival gain vs no-benefit', f((c.survS - a.survS) * 100, 1), 'pp'); }
console.log('analytic check P(X>5) =', f(Math.exp(-5 / 4) * 100, 2) + '%  (grid 28.5%)');
console.log('PSPI: (440+2000)/3000 =', f(2440 / 3000 * 100, 1) + '%');
console.log('self-check Q3: (40+100)/200 =', (40 + 100) / 200 * 100 + '%');
console.log('ERSPC 1000/781 =', f(1000 / 781, 2), ' UK panel 129/43 =', f(129 / 43, 1), ' 681 cancers, overdx share 129/681 =', f(129 / 681 * 100, 1) + '%');
console.log('Korea/US-UK: 98 vs 71 survival; 26 vs 27 deaths per 100k');
