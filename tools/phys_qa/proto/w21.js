// w21.js — prototype + prose/self-check arithmetic for 21_resolution（两颗星，能不能分开）. Run: node tools/phys_qa/proto/w21.js
// 链条（每一节被上一节逼出）
//  一 因为第 20 课说「完美的镜子＋高倍目镜」似乎没有上限，所以必须先问：旗子在天上占多大的角？（要看细，就是要分开两个很近的方向）
//  二 因为镜子只对一个方向严格「同时到齐」，所以必须问：偏开一点点的方向，镜子两边差了多少？→ Dθ；差满一个 λ 才变暗 → 每个点都是宽约 λ/D 的斑
//  三 因为极限只看 λ/D，所以能反过来算：要看见旗子，D 得多大？→ 170 m；做不到就只能走近
//  四 因为斑在焦面上就已成形，所以必须问：目镜的倍数还能帮多少？→ 放大到眼睛的 1′ 为止；于是能读懂规格牌
//  五 因为地面上的大镜子连 λ/D 也达不到，所以必须问：谁又弄乱了步调？→ 空气，块的大小 r0 顶替了 D
//  六 动手：D、λ、角距、r0 一起变，看是谁说了算
//  七 因为模糊 = λ/(步调一致的宽度)，所以出路只有三条：离开空气、把步调补回来、把两边拉得更开（只有两边的间隔要紧 → 干涉）；剩下能动的只有 λ → 22
'use strict';
const as = 206264.806, P = (...a) => console.log(...a);
const th = (l, D) => 1.22 * l / D * as;
P('== 一'); const Lm = 3.844e8;
P('flag 1.5 m: rad', (1.5 / Lm).toExponential(2), 'mas', (1.5 / Lm * as * 1e3).toFixed(2), 'image at f=1 m nm', (1.5 / Lm * 1e9).toFixed(1), '; 1 rad = ', as.toFixed(0), '″; 1″ at 1 km mm', (1000 / as * 1e3).toFixed(1), '1′ at 1km cm', (1e5 / as * 60).toFixed(0), 'Moon 31′ / flag', (31 * 60 / (1.5 / Lm * as)).toExponential(2));
P('== 二'); for (const D of [.003, .007, .06, .1, .2, .3, 2.4, 8.2, 10, 39]) P(D, 'm', th(550e-9, D).toFixed(4), '″  on Moon', (1.22 * 550e-9 / D * Lm).toFixed(1), 'm');
P('λ/D 100 mm:', (550e-9 / .1 * as).toFixed(2), '″; 138.4/D(mm):', (1.22 * 550e-6 * as).toFixed(1));
P('path difference across 100 mm at θ=0.1″:', (.1 * .1 / as * 1e9).toFixed(0), 'nm;  at 1.13″', (.1 * 1.134 / as * 1e9).toFixed(0));
P('== 三'); P('D for flag', (1.22 * 550e-9 * Lm / 1.5).toFixed(0), 'm; Hubble .05″ on Moon', (.05 / as * Lm).toFixed(0), 'm; LRO .25 m @21 km', (.25 / 21000 * as).toFixed(2), '″ needs D cm', (1.22 * 550e-9 / (.25 / 21000) * 100).toFixed(1));
P('== 四'); const s1 = 1.22 * 550e-6 * as; // ″·mm
P('M for blob=1′ per mm', (60 / s1).toFixed(3), ' 2×/mm → blob ′', (2 * s1 / 60).toFixed(1), 'exit pupil at 1′ mm', (s1 / 60).toFixed(1));
P('60 mm: limit', (s1 / 60).toFixed(1), '″; 675× blob ′', (675 * s1 / 60 / 60).toFixed(0), 'exit pupil', (60 / 675).toFixed(3), 'dimmer than 120×', ((675 / 120) ** 2).toFixed(1));
P('100 mm: M at 1′', (60 / th(550e-9, .1)).toFixed(0), '; 200×: blob ′', (200 * th(550e-9, .1) / 60).toFixed(1));
P('Zeiss 300 mm: limit', th(550e-9, .3).toFixed(2), 'M at 1′', (60 / th(550e-9, .3)).toFixed(0));
P('== 五'); P('n−1 per K', (2.93e-4 / 273).toExponential(2), '; 1 m of air 1 K warmer: µm', (2.93e-4 / 273 * 1e6).toFixed(2), '= λ ×', (2.93e-4 / 273 / 550e-9).toFixed(1));
P('.98λ/r0 @500 nm 10 cm', (.98 * 500e-9 / .1 * as).toFixed(2), '20 cm', (.98 * 500e-9 / .2 * as).toFixed(2), '; D whose λ/D equals 1″ cm', (550e-9 * as * 100).toFixed(0));
P('== 七'); P('Keck 1.65 µm 10 m', th(1.65e-6, 10).toFixed(3), '; Michelson 3.07 m 575 nm', th(575e-9, 3.07).toFixed(4), '; through 2.5 m alone', th(575e-9, 2.5).toFixed(3), '; EHT 1.3 mm/10700 km µas', (1.3e-3 / 1.07e7 * as * 1e6).toFixed(1), '; VLTI 130 m 2 µm mas', (2e-6 / 130 * as * 1e3).toFixed(1), 'car lights? 2.2 µm/130 m on Moon m', (2.2e-6 / 130 * Lm).toFixed(1));
P('== 自测'); P('300 m @21 cm ′', (th(.21, 300) / 60).toFixed(2), '; D for 1′ at 21 cm m', (1.22 * .21 / (60 / as)).toFixed(0));
P('130/650: M 25mm', 650 / 25, '10mm', 650 / 10, '2mm', 650 / 2, '; max', 2 * 130, '; limit', th(550e-9, .13).toFixed(2), 'exit', (130 / 26).toFixed(1), (130 / 65).toFixed(1), (130 / 325).toFixed(2), 'blob at 325× ′', (325 * th(550e-9, .13) / 60).toFixed(1), 'at 65×', (65 * th(550e-9, .13) / 60).toFixed(1));
P('stop Q: two 1 m mirrors 100 m apart: ″', (550e-9 / 100 * as).toFixed(4), 'area vs 100 m dish', (100 * 100 / 2).toFixed(0));

// ---- widget model ----
function J0(x) { x = Math.abs(x); if (x < 8) { const y = x * x; return (57568490574 + y * (-13362590354 + y * (651619640.7 + y * (-11214424.18 + y * (77392.33017 + y * -184.9052456))))) / (57568490411 + y * (1029532985 + y * (9494680.718 + y * (59272.64853 + y * (267.8532712 + y))))); } const z = 8 / x, y = z * z, q = x - .785398164; return Math.sqrt(.636619772 / x) * (Math.cos(q) * (1 + y * (-.1098628627e-2 + y * (.2734510407e-4 + y * (-.2073370639e-5 + y * .2093887211e-6)))) - z * Math.sin(q) * (-.1562499995e-1 + y * (.1430488765e-3 + y * (-.6911147651e-5 + y * (.7621095161e-6 - y * .934935152e-7))))); }
function model(D, l, r0at500, sep, N = 300) {
  const r0 = r0at500 ? r0at500 * Math.pow(l / 500e-9, 1.2) : 0, fc = D / l, fm = r0 ? Math.min(fc, 2.2 * r0 / l) : fc;
  const w = [], f = []; for (let i = 0; i < N; i++) { f[i] = (i + .5) / N * fm; const u = f[i] / fc; w[i] = (Math.acos(u) - u * Math.sqrt(1 - u * u)) * (r0 ? Math.exp(-3.44 * Math.pow(l * f[i] / r0, 5 / 3)) : 1) * f[i]; }
  const RC = 12 / fm * as; const raw = r => { let s = 0; for (let i = 0; i < N; i++) s += w[i] * J0(2 * Math.PI * f[i] * r / as); return s; };
  const p0 = raw(0), pc = raw(RC) / p0; const p = r => { r = Math.abs(r); return r > RC ? 0 : Math.max(0, raw(r) / p0); };
  let lo = 0, hi = 2 / fm * as; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; p(m) > .5 ? lo = m : hi = m; }
  const mid = 2 * p(sep / 2); let mx = mid; for (let i = 0; i <= 100; i++) { const x = sep / 2 * i / 100 * 1.0; const v = p(x - sep / 2) + p(x + sep / 2); if (v > mx) mx = v; }
  return { lim: 1.22 * l / D * as, fwhm: 2 * lo, dip: mid / mx, r0 };
}
P('== widget'); const show = (n, D, l, r, s) => { const t = process.hrtime.bigint(); const m = model(D, l, r, s); P(n, 'lim', m.lim.toFixed(3), 'fwhm', m.fwhm.toFixed(3), 'dip', m.dip.toFixed(3), 'ms', Number(process.hrtime.bigint() - t) / 1e6); };
show('p0 100mm vac', .1, 550e-9, 0, 1); show('p1 200mm vac', .2, 550e-9, 0, 1); show('p2 10 m vac', 10, 550e-9, 0, 1); show('p3 10 m atm', 10, 550e-9, .1, 1); show('200mm atm', .2, 550e-9, .1, 1); show('100mm atm', .1, 550e-9, .1, 1); show('10 m r0=20', 10, 550e-9, .2, 1); show('10 m 2µm r0 10', 10, 2e-6, .1, 1);
show('Rayleigh', .1, 550e-9, 0, th(550e-9, .1)); show('10m 5cm', 10, 400e-9, .05, 1); show('10 m vac 5″', 10, 400e-9, 0, 5);
const a = model(.2, 550e-9, .1, 1, 300), b = model(.2, 550e-9, .1, 1, 3000); P('convergence N 300 vs 3000', a.fwhm.toFixed(4), b.fwhm.toFixed(4), a.dip.toFixed(4), b.dip.toFixed(4));
for (const [D, r] of [[10, .1], [10, .05], [.02, .3], [1, .1]]) P('seeing FWHM vs .98λ/r0', D, r, model(D, 550e-9, r, 1).fwhm.toFixed(3), (.98 * 550e-9 / (r * 1.1 ** 1.2) * as).toFixed(3));
