// prototype: compose the estimators of lessons 3-5 and time them
const path = require('path'); const D = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(D + '/street.js'); require(D + '/evidence.js');
const L3 = require(D + '/l03_camera.js'), L4 = require(D + '/l04_light.js'), L5 = require(D + '/l05_cases.js'); require(D + '/l05_data.js');
const t = (s, f) => { const a = process.hrtime.bigint(); const r = f(); console.log(s, (Number(process.hrtime.bigint() - a) / 1e9).toFixed(2) + 's'); return r; };
const kit = t('kit(1)', () => L3.kit(1, 40));
const est = t('calibrate', () => L3.calibrate(kit.flats, kit.edges, kit.logs));
console.log(JSON.stringify(['gamma','kappa','fw','read','blur','target','maxGain'].map(k => [k, +est[k].toFixed(4)])));
const logs = t('logs 1000', () => SV.evidence.logs(1000, 20100000));
const le = t('l04 estimate', () => L4.estimate(logs));
console.log('lum', le.lum, 'G', le.G, 'sky', le.sky.map(x => +x.toFixed(2)), 'used', le.used);
const cb = SV.L05.calib;
for (const M of [25, 50, 200, 800]) {
  const fr = t('labeled ' + M, () => SV.real.labeled(M, 20200000)); const rs = L5.rulers(fr); const e = L5.estimate(rs, { bias: cb.bias, kappa: cb.kappa });
  console.log(M, 'n', e.n, 'zlo', e.zlo.toFixed(2), 'zhi', e.zhi.toFixed(2), 'pE', e.pEmerge.toFixed(3), 'nStep', e.nStep);
}
