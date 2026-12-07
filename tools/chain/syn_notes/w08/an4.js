'use strict';
const fs = require('fs'), path = require('path'); const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const HW = 2304, C = path.join(__dirname, 'cache');
const descs = JSON.parse(fs.readFileSync(path.join(__dirname, 'scenes/frames24.json'), 'utf8')), pp = JSON.parse(fs.readFileSync(path.join(__dirname, 'jobs/path_pick.json'), 'utf8'));
const S16 = [pp.a, pp.b].map((i) => L.streetRender(descs[i], 16));
let prev = [null, null];
for (let k = 0; k <= 12; k++) { const B = L.readBin(path.join(C, 'path_k' + k)); const row = [0, 1].map((j) => { const f = B.rad.data.subarray(j * 3 * HW, (j + 1) * 3 * HW); const st = L.stats([L.errMap(f, S16[j].rad)]); const ch = prev[j] ? L.changed(f, prev[j]) : null; prev[j] = f.slice(); return 'mean ' + (100 * st.mean).toFixed(3) + '% p99 ' + (100 * st.p99).toFixed(2) + '% over1 ' + (100 * st.over).toFixed(1) + '% changed ' + (ch === null ? '-' : (100 * ch).toFixed(1) + '%'); }); console.log('k', String(k).padStart(2), row.join('   |   ')); }
