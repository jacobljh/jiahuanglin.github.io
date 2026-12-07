'use strict';
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const logs = SV.evidence.logs(1000), tr = SV.real.logs(1000), tab = L.skyTable();
const rows = [];
for (let i = 0; i < 1000; i++) { const p = L.probes(logs[i]), k = L.classify(p, tab); if (k < 0) continue; rows.push({ k, hat: p.level / tab[k].level, tru: tr[i].look.lum, gain: logs[i].gain, type: tr[i].look.skyH[0] }); }
const bins = [0.12, 0.3, 0.5, 0.7, 0.85, 1.01];
for (let b = 0; b + 1 < bins.length; b++) { const a = rows.filter((r) => r.tru >= bins[b] && r.tru < bins[b + 1]); const rat = a.map((r) => r.hat / r.tru).sort((x, y) => x - y); console.log('lum', bins[b], bins[b + 1], 'n', a.length, 'ratio q10/q50/q90', [0.1, 0.5, 0.9].map((p) => rat[Math.floor(p * (rat.length - 1))].toFixed(3)).join('/'), 'mean gain', (a.reduce((x, r) => x + r.gain, 0) / a.length).toFixed(2)); }
for (let k = 0; k < 3; k++) { const a = rows.filter((r) => r.k === k); const rat = a.map((r) => r.hat / r.tru).sort((x, y) => x - y); console.log('type', k, 'n', a.length, 'ratio q10/q50/q90', [0.1, 0.5, 0.9].map((p) => rat[Math.floor(p * (rat.length - 1))].toFixed(3)).join('/')); }
