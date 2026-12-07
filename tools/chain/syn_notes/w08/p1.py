# p1: API unknowns: Attribute node (object custom prop), world direction coords, Render Result pixels, EXR read, timing
import bpy, sys, os, math, time, json
import numpy as np
out = '/tmp/w08p1'; os.makedirs(out, exist_ok=True)
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 1.0
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 96, 24, 100
sc.view_settings.view_transform = 'Standard'
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.sensor_fit = 'HORIZONTAL'; cam_d.lens = 83.1 * 36 / 96; cam_d.shift_y = -3 / 96
cam.location = (0, 0, 1.4); cam.rotation_euler = (math.pi / 2, 0, 0)
# material: emission colour = ObjectInfo.Color * attr('k') ; to test Attribute node on a custom property
m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
oi = nt.nodes.new('ShaderNodeObjectInfo'); at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_type = 'OBJECT'; at.attribute_name = 'k'
vm = nt.nodes.new('ShaderNodeVectorMath'); vm.operation = 'SCALE'
em = nt.nodes.new('ShaderNodeEmission'); ou = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(oi.outputs['Color'], vm.inputs[0]); nt.links.new(at.outputs['Fac'], vm.inputs[3]); nt.links.new(vm.outputs[0], em.inputs['Color']); nt.links.new(em.outputs['Emission'], ou.inputs['Surface'])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 10, 1.4)); p = bpy.context.object; p.rotation_euler = (math.pi / 2, 0, 0); p.scale = (4, 4, 1); p.data.materials.append(m)
p.color = (0.8, 0.4, 0.2, 1.0); p['k'] = 0.5
# world: colour from the direction: R = clamp(6*dz/dy,0,1), G = dx, B = 0.2 (to see which coordinate is the direction)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wt = w.node_tree; wt.nodes.clear()
tc = wt.nodes.new('ShaderNodeTexCoord'); sx = wt.nodes.new('ShaderNodeSeparateXYZ'); bg = wt.nodes.new('ShaderNodeBackground'); wo = wt.nodes.new('ShaderNodeOutputWorld')
cm = wt.nodes.new('ShaderNodeCombineXYZ')
wt.links.new(tc.outputs['Generated'], sx.inputs[0])
# colour = (Generated.x, Generated.y, Generated.z) abs, directly, so we can read the direction
wt.links.new(sx.outputs[0], cm.inputs[0]); wt.links.new(sx.outputs[1], cm.inputs[1]); wt.links.new(sx.outputs[2], cm.inputs[2])
wt.links.new(cm.outputs[0], bg.inputs['Color']); wt.links.new(bg.outputs[0], wo.inputs[0])

sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.render.image_settings.color_mode = 'RGBA'
def rend(name):
    sc.render.filepath = os.path.join(out, name)
    t0 = time.time(); bpy.ops.render.render(write_still=True); t1 = time.time()
    img = bpy.data.images.load(sc.render.filepath + '.exr', check_existing=False)
    a = np.empty(img.size[0] * img.size[1] * img.channels, dtype=np.float32); img.pixels.foreach_get(a); a = a.reshape(img.size[1], img.size[0], img.channels)
    bpy.data.images.remove(img)
    return a, round(t1 - t0, 3)
info = {}
a, dt = rend('plane')
info['plane_center'] = [round(float(x), 4) for x in a[12, 48]]; info['render_s'] = dt
p.hide_render = True
a, dt = rend('sky')
info['sky_buf_row23_col48'] = [round(float(x), 4) for x in a[23, 48, :3]]; info['sky_buf_row23_col0'] = [round(float(x), 4) for x in a[23, 0, :3]]; info['sky_buf_row0_col48'] = [round(float(x), 4) for x in a[0, 48, :3]]
# horizon check: direction z component (3rd) should be 0 at the principal row (image row 9 -> buffer row 24-1-9=14 boundary); print the B channel down the column
info['colB_col48_buffer_rows_0_to_23'] = [round(float(x), 3) for x in a[:, 48, 2]]
info['colG_col48'] = [round(float(x), 3) for x in a[:, 48, 1]][:4]
print('P1', json.dumps(info))
