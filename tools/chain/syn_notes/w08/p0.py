import bpy, sys, json, time
try:
    import numpy as np
    npv = np.__version__
except Exception as e:
    npv = 'no numpy: %s' % e
info = {'blender': bpy.app.version_string, 'python': sys.version.split()[0], 'numpy': npv}
sc = bpy.context.scene
info['engines'] = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
info['cycles_props'] = [p for p in dir(sc.cycles) if p in ('samples','use_adaptive_sampling','use_denoising','denoiser','seed','sampling_pattern','pixel_filter_type','filter_width','device','adaptive_threshold','adaptive_min_samples','use_animated_seed','denoising_prefilter','denoising_input_passes','preview_samples','use_auto_tile','tile_size')]
info['denoisers'] = [e.identifier for e in sc.cycles.bl_rna.properties['denoiser'].enum_items]
info['patterns'] = [e.identifier for e in sc.cycles.bl_rna.properties['sampling_pattern'].enum_items]
info['render_threads_mode'] = sc.render.threads_mode
info['threads'] = sc.render.threads
info['ops'] = [e.identifier for e in bpy.types.ShaderNodeMath.bl_rna.properties['operation'].enum_items]
info['vops'] = [e.identifier for e in bpy.types.ShaderNodeVectorMath.bl_rna.properties['operation'].enum_items][:12]
print('P0', json.dumps(info))
