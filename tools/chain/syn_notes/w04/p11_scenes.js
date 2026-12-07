'use strict';
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const pipe = L.program(SV.clone(SV.SIM0.look));
const out = [];
for (let seed = 1; seed <= 60; seed++) {
  const f = L.relight(pipe, seed, seed, seed, { ped: true }); const p = f.scene.ped.parts[1];
  const nTree = f.scene.insts.filter((i) => i.cls === 'tree').length, nPole = f.scene.insts.filter((i) => i.cls === 'pole').length;
  out.push({ seed, z: p.z.toFixed(1), x: p.x.toFixed(1), area: f.area.toFixed(0), van: f.scene.van ? 1 : 0, tree: nTree, pole: nPole });
}
console.log(out.map((o) => JSON.stringify(o)).join('\n'));
