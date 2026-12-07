import sys, os, json, time, math
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, build_scene as B
descs = json.load(open('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/syn_notes/w08/scenes/smoke.json'))
d = descs[3]
S = B.settings(12); scn = B.Scene(S)
ped = lambda p: p['cls'] == 'ped'
def row(a, v=13): return [round(float(x), 3) for x in a[v, 55:60]]
scn.load(d); print('P4 frame alpha  row13', row(scn.alpha('/tmp/w08prof/f', ped, d['seed'])), 'sum', round(float(scn.alpha('/tmp/w08prof/f', ped, d['seed']).sum()), 3))
print('P4 alone       row13', row(scn.alone('/tmp/w08prof/f', ped, d['seed'])))
d2 = dict(d); d2['parts'] = [p for p in d['parts'] if p['cls'] == 'ped']
scn.load(d2); print('P4 ped-only desc row13', row(scn.alpha('/tmp/w08prof/f', ped, d['seed'])))
d3 = dict(d); d3['parts'] = [p for p in d['parts'] if p['cls'] in ('ped', 'wall')]
scn.load(d3); print('P4 ped+wall      row13', row(scn.alpha('/tmp/w08prof/f', ped, d['seed'])))
d4 = dict(d); d4['parts'] = [p for p in d['parts'] if p['cls'] in ('ped', 'van')]
scn.load(d4); print('P4 ped+van       row13', row(scn.alpha('/tmp/w08prof/f', ped, d['seed'])))
for sd in (1, 2, 3):
    scn.load(d); print('P4 seed', sd, row(scn.alpha('/tmp/w08prof/f', ped, sd)))
print('P4 parts', [(p['cls'], p['role'], round(p['x'], 3), round(p['z'], 3), round(p.get('r', p.get('hx', 0)), 3), round(p['y0'], 3), round(p['y1'], 3)) for p in d['parts'] if p['cls'] == 'ped'])
