'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); const L = require(path.join(root, 'l11_episode.js'));
const world = L.programWorld('bbba'), sh = L.shuttle({ v0: 7 }), rows = [[], [], [], []];
for (let i = 0; i < 3000; i++) { const sit = L.situation(world, 23000000 + i, sh); rows[L.binOf(sit.z0)].push([sit.z0, L.fullArea(sit)]); }
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
rows.forEach((r, b) => console.log(b, 'n', r.length, 'z0 min/max', Math.min(...r.map((x) => x[0])).toFixed(1), Math.max(...r.map((x) => x[0])).toFixed(1), 'full area min/q10/med/q90/max', [0, .1, .5, .9, 1].map((p) => q(r.map((x) => x[1]), p).toFixed(1)).join(' / ')));
const all = [].concat(...rows); const z12 = all.filter((x) => x[0] > 11 && x[0] < 12); console.log('z0 in 11-12: area min/med', Math.min(...z12.map((x) => x[1])).toFixed(1), q(z12.map((x) => x[1]), .5).toFixed(1));
const near = all.filter((x) => x[0] < 12); console.log('z0<12 count', near.length, 'min area', Math.min(...near.map((x) => x[1])).toFixed(1));
