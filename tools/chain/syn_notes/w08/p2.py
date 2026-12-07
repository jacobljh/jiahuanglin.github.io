# p2: multilayer EXR: which parts exist, and does the reader decode Depth / Object Index / Mist / Cryptomatte
import bpy, sys, os, math, time, json
sys.path.insert(0, '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/syn_blender')
import numpy as np, exrio
out = '/tmp/w08p2'; os.makedirs(out, exist_ok=True)
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 1.0
sc.render.resolution_x, sc.render.resolution_y = 96, 24
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.sensor_fit = 'HORIZONTAL'; cam_d.lens = 83.1 * 36 / 96; cam_d.shift_y = -3 / 96
cam.location = (0, 0, 1.4); cam.rotation_euler = (math.pi / 2, 0, 0)
def emis(name, c):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (c, c, c, 1); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
bpy.ops.mesh.primitive_plane_add(size=1e5, location=(0, 0, 0)); g = bpy.context.object; g.data.materials.append(emis('g', 0.3)); g.pass_index = 1
bpy.ops.mesh.primitive_cube_add(size=1, location=(2.0, 10, 1.5)); b = bpy.context.object; b.scale = (0.3, 0.3, 3.0); b.data.materials.append(emis('b', 1.0)); b.pass_index = 7
sc.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; sc.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; sc.render.image_settings.color_depth = '32'; sc.render.image_settings.exr_codec = 'NONE'
vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_object_index = True; vl.use_pass_mist = True; vl.use_pass_cryptomatte_object = True
sc.render.filepath = os.path.join(out, 'ml')
t0 = time.time(); bpy.ops.render.render(write_still=True); dt = time.time() - t0
r = exrio.read_exr(sc.render.filepath + '.exr')
info = {'render_s': round(dt, 3), 'parts': {k: sorted(v.keys()) for k, v in r['parts'].items()}}
print('P2parts', json.dumps(info['parts']))
zp = [k for k in r['parts'] if 'Depth' in k][0]; z = list(r['parts'][zp].values())[0]; ip = [k for k in r['parts'] if 'Index' in k]; ix = list(r['parts'][ip[0]].values())[0] if ip else None
info['Z_top_left'] = float(z[0, 0]); info['Z_bottom_left'] = float(z[23, 0]); info['Z_post'] = float(z[10, 64])
# ground law at the bottom row: z = f*hc/(v+0.5-V0), v=23 -> 83.1*1.4/(14.5) = 8.0227
info['ground_row23_expected'] = 83.1 * 1.4 / (23.5 - 9)
info['meta_keys'] = [str(k) for k in r['meta'].keys()][:6]
if ix is not None: info['idx_vals'] = sorted(set(float(x) for x in ix.flatten()))
print('P2', json.dumps(info))
f, V0, hc = 83.1, 9.0, 1.4
rows = []
for v in [10, 12, 16, 20, 23]:
    for u in [0, 48, 95]:
        rows.append([v, u, round(float(z[v, u]), 5), round(f * hc / (v + 0.5 - V0), 5)])
print('P2z', json.dumps(rows))
# post edge: Z over row 10 near the post: columns 60..68
print('P2zpost', json.dumps([round(float(x), 3) for x in z[10, 60:70]]), json.dumps([float(x) for x in ix[10, 60:70]]))
