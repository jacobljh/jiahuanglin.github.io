import sys, os, json, time
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, build_scene as B, bpy
descs = json.load(open('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/syn_notes/w08/scenes/smoke.json'))
S = B.settings(12, samples=16)
scn = B.Scene(S); sc = scn.sc
d = descs[1]
def timeit(label, n=4):
    ts = []
    for i in range(n):
        t = time.time(); scn.radiance('/tmp/w08prof/f', 2); ts.append(time.time() - t)
    print('PROF', label, [round(x, 3) for x in ts])
scn.load(d); timeit('full')
# A: trivial material for everything
triv = bpy.data.materials.new('triv'); triv.use_nodes = True; nt = triv.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
objs = [scn.ground] + [o for pl in scn.pool.values() for o in pl]
for me in (scn.mesh_box, scn.mesh_cyl, scn.mesh_ground):
    if len(me.materials): me.materials[0] = triv
timeit('trivial material, my sky')
# B: default world too
w = bpy.data.worlds.new('plain'); sc.world = w
timeit('trivial material, plain world')
# C: no objects at all
for ob in objs: ob.hide_render = True
timeit('nothing visible')
