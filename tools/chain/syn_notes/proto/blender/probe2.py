# lead probe 2: can we render in --background with CYCLES and EEVEE; which passes exist; how long does it take?
import bpy, sys, os, math, time, json
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = argv[0] if argv else '/tmp/blender_probe'
engine = argv[1] if len(argv) > 1 else 'CYCLES'
os.makedirs(out, exist_ok=True)
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc.render.engine = engine
info = {'engine_set': sc.render.engine}
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 96, 24, 100
sc.render.film_transparent = False
sc.view_settings.view_transform = 'Standard'
# camera: look along +Y (Street +z), height 1.4, f = 83.1 px at 96 px => lens = 83.1*36/96 mm
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.sensor_width = 36.0; cam_d.sensor_fit = 'HORIZONTAL'; cam_d.lens = 83.1 * 36.0 / 96.0
cam.location = (0, 0, 1.4); cam.rotation_euler = (math.pi / 2, 0, 0)
# horizon on row 9 of 24 (principal point 3 px above the image centre): try shift_y
cam_d.shift_y = float(argv[2]) if len(argv) > 2 else 0.0
# ground plane and one box, emission shaders
def emis(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (rgb[0], rgb[1], rgb[2], 1); e.inputs['Strength'].default_value = 1.0
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs['Emission'], o.inputs['Surface']); return m
bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 100, 0)); g = bpy.context.object; g.data.materials.append(emis('ground', (0.3, 0.3, 0.3)))
bpy.ops.mesh.primitive_cube_add(size=1, location=(2.8, 10, 1.0)); b = bpy.context.object; b.scale = (1.0, 2.3, 1.0); b.data.materials.append(emis('van', (0.8, 0.8, 0.8)))
w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes.get('Background'); bg.inputs['Color'].default_value = (0.25, 0.45, 0.9, 1); bg.inputs['Strength'].default_value = 1.0
if engine == 'CYCLES':
    sc.cycles.device = 'CPU'; sc.cycles.samples = 64; sc.cycles.use_denoising = False
    sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 1.0
    vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_object_index = True
    b.pass_index = 7
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
sc.render.filepath = os.path.join(out, 'probe_' + engine)
t0 = time.time()
try:
    bpy.ops.render.render(write_still=True)
    info['render_sec'] = round(time.time() - t0, 2)
except Exception as ex:
    info['error'] = str(ex)
# read back the pixels
img = bpy.data.images.load(sc.render.filepath + '.exr') if os.path.exists(sc.render.filepath + '.exr') else None
if img:
    px = list(img.pixels); W, H = img.size
    info['size'] = [W, H]; info['channels'] = img.channels
    def at(u, v):  # v = row from the TOP of the image
        row = H - 1 - v; i = (row * W + u) * 4; return [round(x, 4) for x in px[i:i + 4]]
    info['px_top_left'] = at(0, 0); info['px_row8'] = at(48, 8); info['px_row9'] = at(48, 9); info['px_row10'] = at(48, 10); info['px_row23'] = at(48, 23)
    # first row from the top where the sky stops (blue -> grey ground)
    col = [at(48, v) for v in range(H)]
    info['first_ground_row_top_origin'] = next((v for v in range(H) if col[v][2] < 0.5), None)
    info['column'] = [c[2] for c in col]
print('PROBE2', json.dumps(info))
