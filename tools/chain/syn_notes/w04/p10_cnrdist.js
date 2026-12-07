'use strict';
/* w04 prototype 10: is the exam price a matter of the distribution of the pedestrian's contrast-to-noise ratio? */
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const R = SV.REAL.look, S0 = SV.SIM0.look;
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
function dist(frames) { const c = frames.map((f) => L.cnr(f)); return { n: c.length, q: [.05, .1, .25, .5, .75].map((p) => q(c, p)), lmean: c.reduce((a, v) => a + Math.log10(v), 0) / c.length }; }
function prog(look, n0) { const pipe = L.program(look), out = []; for (let i = 0; out.length < n0 && i < 3 * n0; i++) { const f = L.relight(pipe, 900000 + i, 900000 + i, 900000 + i); if (f.y && f.area >= 6) out.push(f); } return out; }
const miss = (key) => { try { return (100 * JSON.parse(fs.readFileSync(path.join(__dirname, 'results', key + '.json'))).realMiss).toFixed(1); } catch (e) { return '-'; } };
const rows = [];
const street = []; SV.real.test(1800).forEach((f) => { if (f.y && f.area >= 6) street.push(f); });
rows.push(['street (exam peds)', dist(street.slice(0, 600)), '46.8 (bbba)']);
const mk = (o) => { const l = SV.clone(S0); for (const k of o) l[k] = SV.clone(R[k]); return l; };
const defs = [['aaba', [], '66.7'], ['sun', ['sunEl', 'sunAz'], miss('group-1000-1')], ['bright(lum,amb)', ['lum', 'amb'], miss('group-0100-1')], ['colour', ['pedPalette', 'vanPalette', 'sky', 'ground'], miss('group-0010-1')], ['texture', ['windows', 'stripe'], miss('group-0001-1')],
  ['lum', ['lum'], miss('one-add-lum-1')], ['amb', ['amb'], miss('one-add-amb-1')], ['pedPalette', ['pedPalette'], miss('one-add-pedPalette-1')], ['vanPalette', ['vanPalette'], miss('one-add-vanPalette-1')], ['abba', Object.keys(R), '62.1'], ['sun+colour', ['sunEl', 'sunAz', 'pedPalette', 'vanPalette', 'sky', 'ground'], miss('group-1010-1')], ['all but bright', ['sunEl', 'sunAz', 'pedPalette', 'vanPalette', 'sky', 'ground', 'windows', 'stripe'], miss('group-1011-1')]];
for (const [nm, ks, m] of defs) rows.push([nm, dist(prog(mk(ks), 400)), m]);
console.log('program'.padEnd(22), 'n    CNR q05  q10  q25  q50  q75   mean log10   exam miss (seed 1)');
for (const [nm, d, m] of rows) console.log(nm.padEnd(22), String(d.n).padEnd(4), d.q.map((v) => v.toFixed(1).padStart(5)).join(' '), d.lmean.toFixed(3).padStart(8), '   ', m);
