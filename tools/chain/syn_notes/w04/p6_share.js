'use strict';
/* w04 prototype 6: share of the program's pedestrians (area >= 6) with CNR below c, by width, 600 frames each; compare with the measured own miss */
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const own = { 0: 5.5, 0.5: 5.7, 1: 6.3, 1.5: 18.2, 2: 18.1, 3: 13.5 };
const cs = [8, 12, 16, 20, 30];
console.log('s   n   ' + cs.map((c) => 'share<' + c).join('  ') + '   own miss (seed 1)');
for (const s of [0, 0.5, 1, 1.5, 2, 3]) {
  const pipe = L.program(L.scaleLook(SV.REAL.look, s)), c = [];
  for (let i = 0; i < 1800 && c.length < 600; i++) { const f = L.relight(pipe, SV.SEEDS.train + 100000 + i, SV.SEEDS.train + 100000 + i, SV.SEEDS.train + 100000 + i); if (f.y && f.area >= 6) c.push(L.cnr(f)); }
  console.log(String(s).padEnd(4), String(c.length).padEnd(4), cs.map((x) => (100 * c.filter((v) => v < x).length / c.length).toFixed(1).padStart(8)).join('  '), '  ', own[s]);
}
