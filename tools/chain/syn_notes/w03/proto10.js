const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); const L = require(path.join(root, 'l03_camera.js'));
const cam = L.exactCam(), pipe = SV.hybrid(SV.SIM0, SV.REAL, {});
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const logs = SV.evidence.logs(1000);
const gs = logs.map(f => f.gain);
console.log('street 1000 logs: min', Math.min(...gs).toFixed(2), 'q05', q(gs, .05).toFixed(2), 'median', q(gs, .5).toFixed(2), 'q95', q(gs, .95).toFixed(2), 'cap share', gs.filter(g => g > 7.999).length / 1000);
// program frames: SIM0 scene + look (ped 50% as in training sets) through the calibrated-style camera (exact)
const gp = []; const lvP = [];
for (let i = 0; i < 1000; i++) { const s = 13900000 + i, rs = SV.stream(s, 'scene'), rl = SV.stream(s, 'look'); const sc = SV.drawScene(pipe.scene, rs), lk = SV.drawLook(pipe.look, sc, rl); const ren = SV.render(sc, lk, { maps: false }); gp.push(L.gainOf(ren.rad, cam)); let m = 0; for (let j = 0; j < ren.rad.length; j++) m += ren.rad[j]; lvP.push(0.15 * m / ren.rad.length); }
console.log('program 1000 frames: min', Math.min(...gp).toFixed(2), 'q05', q(gp, .05).toFixed(2), 'median', q(gp, .5).toFixed(2), 'q95', q(gp, .95).toFixed(2), 'max', Math.max(...gp).toFixed(2), 'share at gain 1', gp.filter(g => g <= 1.0000001).length / 1000, 'cap share', gp.filter(g => g > 7.999).length / 1000);
console.log('program mean level (kappa*mean rad) quantiles', [0, .05, .5, .95, 1].map(p => q(lvP, p).toFixed(4)).join(' '));
const lvS = logs.map(f => { let s = 0; for (let i = 0; i < f.x.length; i++) s += Math.pow(f.x[i], 2.2); return s / f.x.length / f.gain; });
console.log('street level quantiles', [0, .05, .5, .95, 1].map(p => q(lvS, p).toFixed(4)).join(' '));
console.log('share of street frames darker than the program\'s darkest 1%:', lvS.filter(v => v < q(lvP, 0.01)).length / 1000, ' than its median', lvS.filter(v => v < q(lvP, 0.5)).length / 1000);
