import sys, os, json, time
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, build_scene as B
descs = json.load(open('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/syn_notes/w08/scenes/smoke.json'))
args = B.script_args(); spp = int(args[0]) if args else 64
S = B.settings(12, samples=spp)
scn = B.Scene(S); tmp = '/tmp/w08prof/f'; os.makedirs('/tmp/w08prof', exist_ok=True)
ped = lambda p: p['cls'] == 'ped'
T = {'load': 0, 'rad': 0, 'alpha': 0, 'render': 0, 'read': 0}
orig_render, orig_read = scn._render, scn._read_image
def r2(p):
    t = time.time(); orig_render(p); T['render'] += time.time() - t
def rd(p, noncolor=False):
    t = time.time(); a = orig_read(p, noncolor); T['read'] += time.time() - t; return a
scn._render, scn._read_image = r2, rd
d0 = descs[0]
scn.load(d0); scn.radiance(tmp, 1)   # warm up
T = {k: 0 for k in T}; N = 0
t0 = time.time()
for rep in range(3):
    for d in descs:
        t = time.time(); scn.load(d); T['load'] += time.time() - t
        t = time.time(); scn.radiance(tmp, d['seed']); T['rad'] += time.time() - t
        if d['ped']:
            t = time.time(); scn.alpha(tmp, ped, d['seed']); T['alpha'] += time.time() - t
        N += 1
print('PROF spp', spp, 'frames', N, 'total %.2f' % (time.time() - t0), json.dumps({k: round(v / N, 4) for k, v in T.items()}))
