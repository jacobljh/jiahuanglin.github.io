import sys, os, json, time, math
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, build_scene as B
def desc(parts):
    return {'seed': 1, 'parts': parts, 'l': [0.3, 0.8, -0.5], 'amb': 1.0, 'lum': 1.0, 'ground': 0.0, 'skyH': [0, 0, 0], 'skyZ': [0, 0, 0], 'winPhase': 0.0, 'ped': True}
def cyl(x, z, r, y0=0, y1=3, cls='ped'):
    return {'pid': 0, 'id': 0, 'cls': cls, 'kind': 'cyl', 'x': x, 'z': z, 'r': r, 'y0': y0, 'y1': y1, 'col': [1, 1, 1], 'stripe': 0, 'ph': 0, 'win': 0}
f = 83.1
res = {}
for nv in (32, 128):
    for spp in (64, 512):
        S = B.settings(12, vertices=nv, samples=spp); scn = B.Scene(S)
        for (x, z, r) in [(0.0, 10.0, 1.0), (2.13, 18.4, 0.19), (2.13, 18.4, 0.5)]:
            scn.load(desc([cyl(x, z, r)]))
            a = scn.alpha('/tmp/w08prof/f', lambda p: True, 1)           # (H, W) top first
            row = a[12]                                                   # a row where the cylinder is (y 0..3 m: rows ~ 9-(3-1.4)*f/z.. 9+1.4*f/z)
            w = float(row.sum())
            d = math.hypot(x, z); ang = math.atan2(x, z); al = math.asin(r / d)
            exact = f * (math.tan(ang + al) - math.tan(ang - al))
            res['nv%d_spp%d_x%.2f_r%.2f' % (nv, spp, x, r)] = [round(w, 4), round(exact, 4), round(w / exact - 1, 4)]
print('P3', json.dumps(res))
