import sys, os, json, time
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, build_scene as B, bpy
descs = json.load(open('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/syn_notes/w08/scenes/smoke.json'))
S = B.settings(12, samples=32)
scn = B.Scene(S); sc = scn.sc; tmp = '/tmp/w08prof/'; os.makedirs(tmp, exist_ok=True)
mode = B.script_args()[0]
if mode == 'persist':
    sc.render.use_persistent_data = True
    scn.load(descs[0]); scn.radiance(tmp + 'f', 1)
    t0 = time.time(); N = 0
    for rep in range(3):
        for d in descs:
            scn.load(d); scn.radiance(tmp + 'f', d['seed']); N += 1
    print('PROF persist per-render s', round((time.time() - t0) / N, 4))
elif mode == 'anim':
    n = len(descs) * 3; seq = [descs[i % len(descs)] for i in range(n)]
    sc.frame_start = 1; sc.frame_end = n; sc.render.use_persistent_data = True
    def pre(scene, *a):
        scn.load(seq[scene.frame_current - 1])
    bpy.app.handlers.frame_change_pre.append(pre)
    sc.render.filepath = tmp + 'a_'
    t0 = time.time(); bpy.ops.render.render(animation=True); dt = time.time() - t0
    print('PROF anim per-frame s', round(dt / n, 4), sorted(os.listdir(tmp))[:3])
