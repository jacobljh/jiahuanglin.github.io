// w05 — 验前、验后 (lesson 05). node tools/med_qa/proto/w05.js
// Same formulas as the widget: PPV = se·p/(se·p+(1−sp)(1−p)); miss = (1−se)p/((1−se)p+sp(1−p)); LR+ = se/(1−sp); LR− = (1−se)/sp;
// two independent positives: post-odds = pre-odds × LR+².
'use strict';
const f = (x, d = 1) => Number(x.toFixed(d));
function calc(p, se, sp, twice) {
  const lrp = se / (1 - sp), lrn = (1 - se) / sp, o = p / (1 - p);
  const op = o * (twice ? lrp * lrp : lrp), on = o * lrn;
  const N = 10000, D = N * p, H = N - D;
  const tp = twice ? D * se * se : D * se, fp = twice ? H * (1 - sp) * (1 - sp) : H * (1 - sp);
  return { ppv: op / (1 + op), miss: on / (1 + on), lrp, lrn, D, H, tp, fp, fn: D * (1 - se), tn: H * sp };
}
const show = (lab, p, se, sp, tw) => { const r = calc(p, se, sp, tw); console.log(lab.padEnd(34), `PPV ${f(r.ppv * 100, 1)}%  miss ${f(r.miss * 100, 2)}%  LR+ ${f(r.lrp, 1)} LR− ${f(r.lrn, 2)}  /10000: sick ${f(r.D, 0)} TP ${f(r.tp, 1)} FP ${f(r.fp, 1)} FN ${f(r.fn, 1)} TN ${f(r.tn, 0)}`); return r; };
console.log('== presets');
show('筛查人群 1% 90/91', 0.01, 0.9, 0.91);
show('门诊 30% 90/91', 0.3, 0.9, 0.91);
show('极罕见 0.1% 90/91', 0.001, 0.9, 0.91);
show('快速·无症状 0.5% 55/99.6', 0.005, 0.55, 0.996);
show('快速·无症状 0.5% 55/99.5', 0.005, 0.55, 0.995);
show('两次阳性 1%', 0.01, 0.9, 0.91, true);
show('两次阳性 0.1%', 0.001, 0.9, 0.91, true);
show('两次阳性 30%', 0.3, 0.9, 0.91, true);
show('50% 90/91', 0.5, 0.9, 0.91);
show('快速 30% 55/99.6', 0.3, 0.55, 0.996);
show('快速 30% 55/99.6 twice', 0.3, 0.55, 0.996, true);
show('快速 0.5% twice', 0.005, 0.55, 0.996, true);
console.log('== Gigerenzer natural frequencies /1000: sick 10, TP 9, FP', f(990 * 0.09, 1), ' PPV 9/(9+89) =', f(9 / 98 * 100, 1) + '%');
console.log('== FOBT (FACTS): LR+ 0.67/0.09 =', f(0.67 / 0.09, 2), ' LR− 0.33/0.91 =', f(0.33 / 0.91, 2), ' PPV 20/200 =', 20 / 200, ' prev 30/2030 =', f(30 / 2030 * 100, 2) + '%');
{ const o = 0.0148 / (1 - 0.0148), op = o * 0.67 / 0.09; console.log('   via odds: pre-odds', f(o, 4), '× 7.44 =', f(op, 3), '→ post', f(op / (1 + op) * 100, 1) + '%'); }
console.log('== Cochrane per 1000 @0.5%: TP', 1000 * 0.005 * 0.55, ' FP sp99.5', f(995 * 0.005, 2), ' FP sp99.6', f(995 * 0.004, 2), ' FN', f(5 * 0.45, 2), ' implied sp from 4.0/995 =', f(100 - 4.0 / 995 * 100, 2) + '%');
console.log('   share false among positives 4.0/6.7 =', f(4 / 6.7 * 100, 0) + '%');
console.log('== self-check: 50% clinic odds 1 ×10 → ', f(10 / 11 * 100, 1) + '%');
console.log('   LR rule of thumb: from 30% with LR 10 →', f(calc(0.3, 0.9, 0.91).ppv * 100, 1), '% (+', f(calc(0.3, 0.9, 0.91).ppv * 100 - 30, 1), 'pp)');
console.log('   from 50% with LR 10 → 90.9 (+40.9 pp); from 1% → 9.2 (+8.2 pp)');
// prevalence list used by the slider
const PREV = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
console.log('== PPV across slider (90/91):', PREV.map(p => (p * 100) + '%→' + f(calc(p, 0.9, 0.91).ppv * 100, 1) + '%').join('  '));
// sp sensitivity: how high must sp be for PPV 50% at 1% with se 90
for (const sp of [0.95, 0.99, 0.995, 0.999]) console.log('   1% se90 sp', sp, '→ PPV', f(calc(0.01, 0.9, sp).ppv * 100, 1) + '%');
