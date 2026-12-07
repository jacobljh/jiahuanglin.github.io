// prototype: how long do rendering, training and scoring take here?
const lab = require('../../verify/engine/syn_lab.js'); const SV = lab.SV;
const t = (s, f) => { const a = process.hrtime.bigint(); const r = f(); console.log(s, (Number(process.hrtime.bigint() - a) / 1e9).toFixed(2) + 's'); return r; };
const pipe = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'a', look: 'b', sensor: 'b', label: 'a' });
const tr = t('render 400 abba', () => SV.makeSet(pipe, 400, 20000000));
const m = t('train 400', () => SV.train(tr, { seed: 1 }));
const te = t('render 300 real', () => SV.real.test(300));
t('score 300', () => SV.scoreSet(m, te));
const w = tr.map((_, i) => i < 200 ? 1 : 3);
t('train 400 weighted', () => SV.train(tr, { seed: 1, weights: w }));
