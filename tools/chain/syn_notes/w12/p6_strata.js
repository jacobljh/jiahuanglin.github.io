'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); const L = require(path.join(root, 'l11_episode.js')); require(path.join(root, 'l12_data.js'));
const D = SV.L12, SYS = D.systems;
console.log('pbin (1e6 draws)', D.pbin);
function binStats(id, p, code) { const w = D.data[id], j = SYS.indexOf(code), cnt = [0, 0, 0, 0], k = [0, 0, 0, 0]; for (let i = 0; i < w.n; i++) { const b = +w.bin[i]; cnt[b]++; k[b] += +w.col[p][j][i]; } return { cnt, k, p: k.map((x, b) => x / cnt[b]), share: cnt.map((c) => c / w.n) }; }
for (const code of ['bbba', 'baba', 'aaaa']) { const s = binStats('street', 'S', code), g = binStats('bbba', 'S', code); console.log(code, 'street p_h', s.p.map((x) => (100 * x).toFixed(1)).join(' '), ' shares', s.share.map((x) => (100 * x).toFixed(1)).join(' '), '| bbba-world p_h', g.p.map((x) => (100 * x).toFixed(1)).join(' '), 'shares', g.share.map((x) => (100 * x).toFixed(1)).join(' ')); }
const P = D.pbin, prog = binStats('bbba', 'S', 'bbba').p, str = binStats('street', 'S', 'bbba').p;
const pt = P.reduce((a, x, h) => a + x * str[h], 0), ps = P.reduce((a, x, h) => a + x * prog[h], 0);
console.log('overall street', pt.toFixed(4), 'program', ps.toFixed(4));
const v = (p) => p * (1 - p);
const varSRS = pt * (1 - pt), varProp = P.reduce((a, x, h) => a + x * v(str[h]), 0);
const sNey = prog.map((p) => Math.sqrt(v(p))), den = P.reduce((a, x, h) => a + x * sNey[h], 0);
const wNey = P.map((x, h) => x * sNey[h] / den);          // allocation shares by the program's risk
const varNeyProg = P.reduce((a, x, h) => a + x * x * v(str[h]) / wNey[h], 0);
const sTrue = str.map((p) => Math.sqrt(v(p))), denT = P.reduce((a, x, h) => a + x * sTrue[h], 0);
console.log('n*Var: SRS', varSRS.toFixed(4), 'proportional', varProp.toFixed(4), 'Neyman(true p_h)', (denT * denT).toFixed(4), 'Neyman by program (floor none)', varNeyProg.toFixed(4), 'wNey', wNey.map((x) => x.toFixed(3)).join(' '));
// with floor: mixture 0.8 Neyman + 0.2 proportional
for (const lam of [0, 0.1, 0.2, 0.3, 0.5]) { const w = P.map((x, h) => (1 - lam) * wNey[h] + lam * x); const vr = P.reduce((a, x, h) => a + x * x * v(str[h]) / w[h], 0); console.log('mixture lam', lam, 'n*Var', vr.toFixed(4), 'ratio SRS/', (varSRS / vr).toFixed(2)); }
// failures found per 100 trials: natural = pt*100, stratified by w
console.log('failures per 100 trials: natural', (100 * pt).toFixed(1), ' neyman-by-program', (100 * wNey.reduce((a, x, h) => a + x * str[h], 0)).toFixed(1), ' sampled uniformly over strata', (100 * str.reduce((a, x) => a + x / 4, 0)).toFixed(1));
