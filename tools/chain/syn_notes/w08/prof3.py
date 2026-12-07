import sys, os, json, time
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, build_scene as B, bpy
descs = json.load(open('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/syn_notes/w08/scenes/smoke.json'))
S = B.settings(12, samples=16)
scn = B.Scene(S); sc = scn.sc
scn.load(descs[0]); scn.radiance('/tmp/w08prof/f', 1)
scn.load(descs[1]); t = time.time(); scn.radiance('/tmp/w08prof/f', 2); print('PROF second render', round(time.time() - t, 3))
scn.load(descs[1]); t = time.time(); scn.radiance('/tmp/w08prof/f', 2); print('PROF same scene again', round(time.time() - t, 3))
# simplest scene: only ground, no parts
d = dict(descs[1]); d['parts'] = []
scn.load(d); t = time.time(); scn.radiance('/tmp/w08prof/f', 3); print('PROF ground only', round(time.time() - t, 3))
sc.cycles.samples = 1
t = time.time(); scn.radiance('/tmp/w08prof/f', 3); print('PROF ground only 1spp', round(time.time() - t, 3))
