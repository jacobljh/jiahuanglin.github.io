const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); const L = require(path.join(root, 'l03_camera.js'));
// 1. bit-exactness of L.sense against SV.sense on program frames
const aaba = SV.hybrid(SV.SIM0, SV.REAL, { sensor: 'b' }), aaaa = SV.hybrid(SV.SIM0, SV.REAL, {});
const cam = L.exactCam(); let bad = 0, nz = 0;
for (let s = 1; s <= 60; s++) { const a = SV.sample(aaba, s * 7919), b = L.sample(aaaa, cam, { noise: true, blur: true, ae: true }, s * 7919); for (let i = 0; i < a.x.length; i++) if (a.x[i] !== b.x[i]) bad++; nz += a.x.length; if (a.y !== b.y || a.area !== b.area) bad++; }
console.log('aaba vs L.sample(all on): differing values', bad, 'of', nz);
const ideal = SV.hybrid(SV.SIM0, SV.REAL, {}); let bad2 = 0;
for (let s = 1; s <= 30; s++) { const a = SV.sample(ideal, s * 31), b = L.sample(aaaa, cam, { noise: false, blur: false, ae: false }, s * 31); for (let i = 0; i < a.x.length; i++) if (a.x[i] !== b.x[i]) bad2++; }
console.log('aaaa vs L.sample(all off): differing values', bad2);
// 2. calibration at kit sizes, error bars
const ms = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; const s = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return [m, s]; };
const R = +process.argv[2] || 12;
for (const k of [1, 4, 16]) {
  const t0 = Date.now(), rec = { gamma: [], kappa: [], fw: [], read: [], blur: [], target: [], maxGain: [] };
  for (let r = 0; r < R; r++) { const kit = L.kit(k, 100 + r), e = L.calibrate(kit.flats, kit.edges, kit.logs); for (const key of Object.keys(rec)) rec[key].push(e[key]); }
  console.log('k=' + k, Object.keys(rec).map(key => { const [m, s] = ms(rec[key]); return key + ' ' + m.toPrecision(5) + ' ±' + s.toPrecision(2); }).join(' | '), 'sec/rep', ((Date.now() - t0) / 1000 / R).toFixed(2));
}
