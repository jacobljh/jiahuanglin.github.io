# lead probe: what does Blender 5.2.2 do by default? run: Blender --background --factory-startup --python probe1.py -- OUT_DIR
import bpy, sys, os, math, time, json
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = argv[0] if argv else '/tmp'
os.makedirs(out, exist_ok=True)
info = {'version': bpy.app.version_string}
sc = bpy.context.scene
info['default_engine'] = sc.render.engine
info['engines'] = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
info['view_transform_default'] = sc.view_settings.view_transform
info['look_default'] = sc.view_settings.look
info['cycles_filter_default'] = (sc.cycles.pixel_filter_type, sc.cycles.filter_width)
info['cam_default'] = None
cam = bpy.data.objects.get('Camera')
if cam: info['cam_default'] = {'lens': cam.data.lens, 'sensor_width': cam.data.sensor_width, 'sensor_fit': cam.data.sensor_fit, 'shift': [cam.data.shift_x, cam.data.shift_y]}
info['unit'] = (sc.unit_settings.system, sc.unit_settings.scale_length)
info['res_default'] = (sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage)
info['color_depth_default'] = sc.render.image_settings.color_depth
info['eevee_filter'] = getattr(sc.eevee, 'filter_size', None) if hasattr(sc, 'eevee') else None
print('PROBE1', json.dumps(info))
