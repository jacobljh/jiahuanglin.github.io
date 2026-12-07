#!/usr/bin/env node
// w18.js — prototype of the 18_online_crime widget 「骗子也在解基率题」 (a toy model in the spirit of Herley 2012; 示意 units).
// Spec model (BIBLE §5 W18): 1e6 messages; viable fraction θ respond w.p. .9 and pay w.p. .5 (gain G=1000); non-viable respond
// w.p. .01·p² (p = 可信度); every responder costs C. Writer change: viable people also answer an absurd letter less often:
// they respond w.p. .9·p^a with a = 0.25 (a = 0 gives the spec model). Reason: with a = 0 the scammer's profit rises all the way
// to the slider floor (p = .01), so the canvas "optimum" is just the left edge; with a = .25 there is an interior optimum and the
// lesson can show that the scammer does NOT maximise victims (the most plausible letter catches the most people and loses money).
'use strict';
function w18(o) {
  var N = 1e6, th = o.th == null ? 1e-4 : o.th, p = o.p == null ? 0.05 : o.p, C = o.C == null ? 20 : o.C, a = o.a == null ? 0.25 : o.a, G = 1000;
  var V = N * th, resV = 0.9 * V * Math.pow(p, a), resN = (N - V) * 0.01 * p * p, paid = 0.5 * resV;
  return { V: V, resV: resV, resN: resN, res: resV + resN, paid: paid, wasted: resN, profit: paid * G - C * (resV + resN) };
}
function best(o) { var bp = 0.01, bv = -1e18, p, v; for (p = 0.01; p <= 1.00001; p += 0.01) { v = w18(Object.assign({}, o, { p: p })).profit; if (v > bv) { bv = v; bp = p; } } return { p: bp, v: bv }; }
function show(k, o) { var v = w18(o), b = best(o); console.log(k.padEnd(14), 'resp', v.res.toFixed(0), 'paid', v.paid.toFixed(1), 'wasted', v.wasted.toFixed(0), 'profit', v.profit.toFixed(0), '| opt p', b.p.toFixed(2), 'opt profit', b.v.toFixed(0), 'paid@opt', w18(Object.assign({}, o, { p: b.p })).paid.toFixed(1)); return v; }
console.log('-- spec model (a=0), reproduces BIBLE 已核');
[1, .5, .2, .05].forEach(function (p) { show('a0 p' + p, { p: p, a: 0 }); });
console.log('-- lesson model (a=.25)');
show('像真的 p1', { p: 1 }); show('半真半假 p.5', { p: .5 }); show('荒唐 p.05', { p: .05 }); show('受害者少 θ1e-5', { p: .05, th: 1e-5 });
show('p.2', { p: .2 }); show('p.12', { p: .12 }); show('p.13', { p: .13 });
show('θ1e-3 p.05', { p: .05, th: 1e-3 }); show('C50', { p: .05, C: 50 }); show('C5', { p: .05, C: 5 });
// break-even plausibility (largest p with profit ≥ 0)
function breakeven(o) { var p, last = 0; for (p = 0.01; p <= 1.00001; p += 0.001) if (w18(Object.assign({}, o, { p: p })).profit >= 0) last = p; return last; }
console.log('break-even p θ1e-4', breakeven({}).toFixed(3), 'θ1e-5', breakeven({ th: 1e-5 }).toFixed(3));
var b4 = best({}), b5 = best({ th: 1e-5 });
console.log('density /10: victims at optimum', w18({ p: b4.p }).paid.toFixed(1), '->', w18({ p: b5.p, th: 1e-5 }).paid.toFixed(1), ' ratio', (w18({ p: b4.p }).paid / w18({ p: b5.p, th: 1e-5 }).paid).toFixed(1), ' profit ratio', (b4.v / b5.v).toFixed(1));
console.log('-- self-check');
show('SC θ5e-4 p.05', { p: .05, th: 5e-4 });
console.log('Q1: θ 10→50 per 100k, optimum p', best({}).p.toFixed(2), '->', best({ th: 5e-4 }).p.toFixed(2));
console.log('Q3 (NRC Table S-1, 10 spies in 10,000, catch 8): flagged', 8 + 1598, ' share true', (100 * 8 / (8 + 1598)).toFixed(2) + '%');
console.log('prose: non-viable reply rate at optimum p=.13, per 10,000:', (1e4 * 0.01 * 0.13 * 0.13).toFixed(2));
console.log('prose: victims p1 -> p.05 drop', (100 * (1 - w18({ p: .05 }).paid / w18({ p: 1 }).paid)).toFixed(1) + '%', ' profit p.05 θ1e-4 -> θ1e-5 ratio', (w18({ p: .05 }).profit / w18({ p: .05, th: 1e-5 }).profit).toFixed(1));
