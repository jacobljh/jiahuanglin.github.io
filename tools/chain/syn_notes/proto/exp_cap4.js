const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const src = require('fs').readFileSync('./exp_cap3.js','utf8');
// reuse run() from exp_cap3 by evaluating its prelude
const prelude = src.split("function mk(f)")[0];
eval(prelude.replace("const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');","").replace("const B = require('./exp_bank2.js');","const B = require('./exp_bank2.js');"));
function mk(f){ const p=SV.clone(SV.REAL); f(p); return p; }
const easy = p=>{ p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; p.look.sky='blue'; p.look.windows=0; p.scene.clutter=0; p.scene.z=[8,16]; p.scene.r=[0.23,0.27]; p.scene.h=[1.7,1.8]; };
// monkeypatch drawScene to restrict clutter kind
const orig = SV.drawScene;
function withKinds(kind){ SV.drawScene=function(cfg,rng,want){ const sc=orig(cfg,rng,want); return sc; }; }
const dials = {
  'clutter 2.4 (poles+trees, 25% red)': p=>{ easy(p); p.scene.clutter=2.4; },
  'clutter 2.4, pRed 0': p=>{ easy(p); p.scene.clutter=2.4; p.scene.pRed=0; },
  'clutter 1.0, pRed 0': p=>{ easy(p); p.scene.clutter=1.0; p.scene.pRed=0; },
  'clutter 2.4, palette bright': p=>{ easy(p); p.scene.clutter=2.4; p.look.pedPalette='bright'; },
};
for (const [name,f] of Object.entries(dials)) { const r=run(mk(f)); console.log(name.padEnd(36), r.auc.toFixed(3), '  ', r.r1, r.r2, r.r3, r.r4); }
