#!/usr/bin/env node
'use strict';
/* fill.js — turn page.tpl.html (prose with [[key|decimals|flags]] markers) into the lesson page, taking every number from the oracle's facts (w03/facts.json).
 *   node fill.js            reads facts.json, writes all_lessons/synthetic_vision_new/03_the_camera_is_a_measurement.html
 *   node fill.js --facts    first runs the oracle (slow) and saves its last line as facts.json
 * flags: "," thousands separator.  A missing key prints a warning and leaves "??". */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const here = __dirname, repo = path.resolve(here, '../../../..');
const page = path.join(repo, 'all_lessons/synthetic_vision_new/03_the_camera_is_a_measurement.html');
const oracle = path.join(repo, 'tools/chain/verify/syn_03_the_camera_is_a_measurement.js');
if (process.argv[2] === '--facts') {
  const r = cp.spawnSync(process.execPath, [oracle], { cwd: path.join(repo, 'tools/chain/verify'), encoding: 'utf8', maxBuffer: 1 << 26 });
  process.stderr.write(r.stderr.split('\n').slice(-12).join('\n'));
  const line = r.stdout.trim().split('\n').filter((l) => l.startsWith('{')).pop();
  if (!line) { console.error('oracle printed no facts'); process.exit(1); }
  fs.writeFileSync(path.join(here, 'facts.json'), line);
}
const F = JSON.parse(fs.readFileSync(path.join(here, 'facts.json'), 'utf8')).facts;
let tpl = fs.readFileSync(path.join(here, 'page.tpl.html'), 'utf8'), miss = [];
const fmt = (v, d, flags) => { let s = Math.abs(v).toFixed(d); if (flags.indexOf(',') >= 0) { const p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); s = p.join('.'); } return (v < 0 && +s !== 0 ? '−' : '') + s; };
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
if (fs.existsSync(path.join(here, 'script.js'))) tpl = tpl.replace('SCRIPT', () => fs.readFileSync(path.join(here, 'script.js'), 'utf8').replace(/\s+$/, ''));
if (fs.existsSync(path.join(here, 'core.txt'))) tpl = tpl.replace('CORE', () => esc(fs.readFileSync(path.join(here, 'core.txt'), 'utf8').replace(/\s+$/, '')));
/* the baton sentences come from the baton file, the single source (the same text sync_batons.py writes) */
const batons = JSON.parse(fs.readFileSync(path.join(repo, 'tools/chain/batons_syn.json'), 'utf8')).batons;
tpl = tpl.replace(/(<span class="baton" data-seam="(S\d\d-\d\d)">)([\s\S]*?)(<\/span>)/g, (m, a, seam, body, z) => (batons[seam] ? a + esc(batons[seam]) + z : m));
tpl = tpl.replace(/\[\[([A-Za-z0-9_]+)(?:\|(\d+))?(?:\|([^\]]*))?\]\]/g, (m, key, d, flags) => {
  if (!(key in F)) { miss.push(key); return '<span data-n="' + key + '">??</span>'; }
  return '<span data-n="' + key + '">' + fmt(F[key], d === undefined ? 1 : +d, flags || '') + '</span>';
});
fs.writeFileSync(page, tpl);
console.log('wrote ' + page + ' (' + fs.statSync(page).size + ' bytes); keys used: ' + (tpl.match(/data-n="/g) || []).length + (miss.length ? '; MISSING: ' + miss.join(' ') : ''));
