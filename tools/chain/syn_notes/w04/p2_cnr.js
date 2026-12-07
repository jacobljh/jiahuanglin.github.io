'use strict';
/* w04 prototype 2: the contrast-to-noise ratio of the pedestrians of the program at several widths, and how it relates to what a detector finds */
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const widths = (process.argv[2] || '0,0.5,1,1.5,2,3').split(',').map(Number);
const n = +process.argv[3] || 300;
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
const t0 = Date.now();
for (const s of widths) {
  const look = L.scaleLook(SV.REAL.look, s), pipe = L.program(look);
  const c = [], area = [];
  for (let i = 0; i < n; i++) {
    const f = L.relight(pipe, 1600 * 7919 + i, 1600 * 7919 + i, 1600 * 7919 + i, { ped: true });
    if (f.y && f.area >= 6) { c.push(L.cnr(f)); area.push(f.area); }
  }
  const un = c.filter((v) => v < L.Z).length / c.length, floor = c.reduce((a, v) => a + L.missFloor(v), 0) / c.length;
  console.log('s', s, 'n', c.length, 'CNR q05/q25/q50/q75', [.05, .25, .5, .75].map((p) => q(c, p).toFixed(1)).join('/'), 'share CNR<z', (100 * un).toFixed(1) + '%', 'floor miss', (100 * floor).toFixed(1) + '%');
}
console.log('ms', Date.now() - t0);
