'use strict';
// standalone for now: renders the 24 scenes (all set, entry build, noise and converged renders) and two scenes along the path k = 0..12
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const W8 = __dirname, CACHE = path.join(W8, 'cache'), SCEN = path.join(W8, 'scenes'), PY = path.join(ROOT, 'tools/syn_blender'), BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender', LOCK = path.join(W8, 'blender.lock');
function sleep(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function blender(args, tag) {
  for (let i = 0; ; i++) { try { fs.mkdirSync(LOCK); break; } catch (e) { sleep(1000); } }
  try { const r = spawnSync(BLENDER, ['--background', '--factory-startup', '--python', path.join(PY, 'render_frames.py'), '--'].concat(args), { encoding: 'utf8', maxBuffer: 1 << 28 });
    const bad = (r.stdout + r.stderr).split('\n').filter((l) => /Traceback|Error:|rror: /.test(l)).slice(0, 8).join('\n'); if (r.status !== 0 || bad) { console.error(tag, bad); if (r.status !== 0) process.exit(1); }
  } finally { fs.rmdirSync(LOCK); }
}
function batch(tag, descs, k, over, want) {
  const pre = path.join(CACHE, tag); if (fs.existsSync(pre + '.bin') && !process.argv.includes('--force')) return pre;
  const sf = path.join(SCEN, tag + '.json'); fs.writeFileSync(sf, JSON.stringify(descs));
  blender(['--desc', sf, '--out', pre, '--k', String(k), '--over', JSON.stringify(over), '--want', want], tag); return pre;
}
const seeds = Array.from({ length: 24 }, (_, i) => 18000000 + i), descs = seeds.map((s) => L.describe(s));
fs.writeFileSync(path.join(SCEN, 'frames24.json'), JSON.stringify(descs));
batch('cmp24_k12', descs, 12, {}, 'rad,cov,amod');
batch('cmp24_k2', descs, 2, {}, 'rad,cov');
batch('cmp24_k12b', descs, 12, { seed: 7 }, 'rad');            // another sample pattern: the noise of the renderer
batch('cmp24_k12hi', descs, 12, { samples: 1024 }, 'rad,cov');  // converged
// two scenes along the path: A a pedestrian in the open with a tree or pole, B a step-out from behind the van
const pick = (f) => descs.findIndex(f);
const a = pick((d) => d.ped && d.mode === 'open' && d.parts.some((p) => p.cls === 'tree' || p.cls === 'pole') && d.parts.find((p) => p.cls === 'ped').z < 17);
const b = pick((d) => d.ped && d.mode === 'emerge');
console.log('path scenes', a, b, a >= 0 && descs[a].parts.filter((p) => p.cls === 'ped').map((p) => p.z.toFixed(1)), b >= 0 && descs[b].parts.filter((p) => p.cls === 'ped').map((p) => p.z.toFixed(1)));
if (a < 0 || b < 0) process.exit(2);
const pd = [descs[a], descs[b]];
for (let k = 0; k <= 12; k++) batch('path_k' + k, pd, k, {}, 'rad,cov');
fs.writeFileSync(path.join(W8, 'jobs', 'path_pick.json'), JSON.stringify({ a: a, b: b, seeds: [seeds[a], seeds[b]] }));
console.log('frames job done');
