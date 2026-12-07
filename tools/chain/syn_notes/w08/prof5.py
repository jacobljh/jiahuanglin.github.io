import sys, os, json, time
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, build_scene as B, bpy
descs = json.load(open('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/syn_notes/w08/scenes/smoke.json'))
S = B.settings(12, samples=16)
scn = B.Scene(S); sc = scn.sc; w = scn.sky.w
print('PROF world props', [p for p in dir(w) if 'sampl' in p or 'light' in p or 'cycles' in p or 'visib' in p], [p for p in dir(w.cycles) if not p.startswith('_') and p not in ('bl_rna','rna_type')] if hasattr(w, 'cycles') else None)
d = descs[1]; scn.load(d)
def timeit(label, n=4):
    ts = []
    for i in range(n):
        t = time.time(); scn.radiance('/tmp/w08prof/f', 2); ts.append(time.time() - t)
    print('PROF', label, [round(x, 3) for x in ts])
timeit('full')
for nm in ('sampling_method', 'sample_as_light', 'use_sample_as_light'):
    for obj in (w, w.cycles):
        if hasattr(obj, nm):
            try:
                cur = getattr(obj, nm); print('PROF has', nm, 'on', type(obj).__name__, 'value', cur)
            except Exception as e: print('PROF err', nm, e)
try:
    w.cycles.sampling_method = 'NONE'; timeit('sampling_method NONE')
except Exception as e: print('PROF set err', e)
try:
    w.cycles.sample_as_light = False; timeit('sample_as_light False')
except Exception as e: print('PROF set err2', e)
