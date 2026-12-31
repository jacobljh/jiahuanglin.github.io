// w22.js — prototype + prose/self-check arithmetic for 22_invisible_light（给望远镜降温）. Run: node tools/phys_qa/proto/w22.js
// 链条（每一节被上一节逼出）
//  一 因为第 21 课只剩波长能动，所以必须问：一样东西凭什么发光、发什么光？→ 有温度＝电荷在抖＝在发电磁波
//  二 因为手也在发光却看不见，所以必须问：温度怎样决定波长？→ 预算 kT 对价格 hf，付不起的被冻住：截止在 λ ~ hc/kT；再给维恩的数、T⁴
//  三 因为有了 λT = 常数，所以能把温度翻译成波长：太阳、你、微波背景各在哪里
//  四 因为温度从几开到千万开都有，所以换一个波长就换一片天；但不是所有光都由温度摇出来（央斯基）
//  五 因为要用这些波长去看，所以必须问：它们到得了地面吗？→ 同一本 hf 的账决定空气挡谁
//  六 因为搬到大气外也还隔着望远镜自己，所以必须问：镜子发的光有多亮？→ 4.5×10¹¹；能减平均，减不掉涨落 → 冻冷
//  七 动手：目标温度、镜子温度、波长三者对着看
//  八 因为 λT = 常数可以倒着读，所以颜色就是温度计；可摊开的彩带上有暗线 → 23
'use strict';
const h = 6.62607015e-34, c = 299792458, k = 1.380649e-23, e = 1.602176634e-19, sig = 5.670374419e-8, W = 2897.771955, P = (...a) => console.log(...a);
const A = h * c / k * 1e6; // µm·K
P('hc/k µm·K', A.toFixed(0), '; hf/kT at Wien peak', (A / W).toFixed(3), '; hf=kT at 300 K µm', (A / 300).toFixed(0), 'kT(300) eV', (k * 300 / e).toFixed(4), 'kT(306)', (k * 306 / e).toFixed(4), 'E(550nm)', (1.23984 / .55).toFixed(2));
P('average energy share x/(e^x−1)', [.1, 1, 3, 5, 10, 20].map(x => x + ':' + (x / (Math.exp(x) - 1)).toPrecision(3)).join(' '));
P('hand visible: x', (A / .55 / 306).toFixed(1), '10^', (-A / .55 / 306 / Math.LN10).toFixed(1));
for (const [n, T] of [['CMB', 2.725], ['30 K dust', 30], ['JWST', 40], ['100 K dust', 100], ['280', 280], ['room', 293], ['skin', 306], ['Sun', 5772], ['1e7', 1e7], ['1e4', 1e4]]) P(n, T, 'peak µm', (W / T).toPrecision(4), 'σT⁴', (sig * T ** 4).toPrecision(4));
P('person 1.7 m²: gross', (1.7 * sig * 306 ** 4).toFixed(0), 'in', (1.7 * sig * 293 ** 4).toFixed(0), 'net', (1.7 * sig * (306 ** 4 - 293 ** 4)).toFixed(0));
P('Jansky 14.6 m as a thermal peak K', (W / 14.6e6).toExponential(2), 'photon eV', (1.23984e-6 / 14.6).toExponential(2));
P('eV: 300 nm', (1239.84 / 300).toFixed(2), '10 µm', (1.23984 / 10).toFixed(3), '1 nm', 1239.84, '1 cm', (1.23984 / 1e4).toExponential(2));
P('六: x280', (A / 10 / 280).toFixed(2), 'x45', (A / 10 / 45).toFixed(2), 'diff', (A / 10 / 45 - A / 10 / 280).toFixed(2), 'ratio', (Math.expm1(A / 10 / 45) / Math.expm1(A / 10 / 280)).toExponential(2), 'e^diff', Math.exp(A / 10 / 45 - A / 10 / 280).toExponential(2));
P('total power 280 vs 45', ((280 / 45) ** 4).toFixed(0), '; 28.5 µm: x45', (A / 28.5 / 45).toFixed(1), 'x6.4', (A / 28.5 / 6.4).toFixed(1), 'ratio 45/6.4', (Math.expm1(A / 28.5 / 6.4) / Math.expm1(A / 28.5 / 45)).toExponential(1));
P('visible .55 µm 280 K: 10^', (-A / .55 / 280 / Math.LN10).toFixed(0));
P('自测: 290 nm → T', (W / .29).toFixed(0), 'power vs Sun', ((W / .29 / 5772) ** 4).toFixed(1), '; 300→600 K total', 2 ** 4, ' at 2 µm ×', (Math.expm1(A / 2 / 300) / Math.expm1(A / 2 / 600)).toExponential(2), 'x', (A / 2 / 300).toFixed(1), (A / 2 / 600).toFixed(1), 'peaks', (W / 300).toFixed(1), (W / 600).toFixed(1));
// widget
const EPS = .05, FILL = 1e-3, LN10 = Math.LN10;
const lnem1 = x => x > 30 ? x : Math.log(Math.expm1(x)); // ln(e^x − 1)
const lgRatio = (l, Tt, T) => (Math.log(EPS / FILL) + lnem1(A / l / T) - lnem1(A / l / Tt)) / LN10; // telescope / target
const need = (l, T) => A / l / (() => { const y = lnem1(A / l / T) + Math.log(EPS / FILL / .01); return y > 30 ? y : Math.log1p(Math.exp(y)); })();
for (const [n, T, Tt, l] of [['太阳', 5772, 280, .5], ['你', 306, 280, 9.5], ['280 K 看冷尘埃', 100, 280, 25], ['韦布', 100, 45, 25], ['3 K @1mm', 2.725, 280, 1060], ['100 K @10µm 280', 100, 280, 10]]) { const r = lgRatio(l, Tt, T); P(n, 'peak', (W / T).toPrecision(3), 'lg ratio', r.toFixed(2), '×', Math.pow(10, r).toPrecision(3), '45 K →', Math.pow(10, lgRatio(l, 45, T)).toPrecision(3), 'need K for 1%', need(l, T).toFixed(1)); }
P('extremes', lgRatio(.1, 6, 3).toFixed(0), lgRatio(.1, 300, 3).toFixed(0), lgRatio(1e4, 6, 3e4).toFixed(2), need(.1, 3), need(1e4, 3e4), need(1e4, 3));
