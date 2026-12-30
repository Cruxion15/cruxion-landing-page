"""Bakes the room's light into two textures per mood and exports the geometry.
Blender -b -P bake.py -- geo            -> out/room.blend, out/room.glb, out/anchors.json
Blender -b out/room.blend -P bake.py -- night|day   -> out/<group>-<mood>.png"""
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kit import *; import room, addon_utils
OUT = HERE + '/out/'; os.makedirs(OUT, exist_ok=True); mode = sys.argv[sys.argv.index('--') + 1]
BIG = ('plank', 'apron', 'wall', 'wf', 'wz', 'sill', 'curtain', 'board', 'shelf', 'rail'); FAR = ('ground', 'campus', 'clock', 'face', 'tr', 'tt', 'hill', 'sky', 'moon', 'cl')
SIZE = {'big': 2048, 'props': 2048, 'far': 1024}
def group(n):
    if n.startswith(('ring', 'rail') ) and n[4:5] in '-.0123456789' and n != 'rail': return 'props'
    if any(n.startswith(k) for k in ('trayx',)): return 'props'
    if n.startswith(BIG): return 'big'
    if n.startswith(FAR) : return 'far'
    return 'props'

if mode == 'geo':
    reset(); room.NIGHT = 1; lampc = room.build(); dg = bpy.context.evaluated_depsgraph_get(); parts = {k: [] for k in SIZE}
    for n in ('fairy', 'usbcable'): bpy.data.objects.remove(bpy.data.objects[n])  # drawn live, light runs along them
    for o in list(bpy.data.objects):
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); n = o.name
        q = bpy.data.objects.new(n + '_', me); bpy.context.collection.objects.link(q); bpy.data.objects.remove(o); parts[group(n)].append(q)
        import bmesh; bm = bmesh.new(); bm.from_mesh(me)   # faces no camera can see only cost pixels
        # surface colour lives in the corners as its square root (alpha holds glow / 4); only light is baked
        lay = bm.loops.layers.color.new('Color')
        for f in bm.faces:
            b = me.materials[f.material_index].node_tree.nodes['Principled BSDF']; c = b.inputs['Base Color'].default_value; e = b.inputs['Emission Strength'].default_value
            for l in f.loops: l[lay] = (*[x ** (1 / 4.4) for x in c[:3]], min(1, e / 4))
        dead = [f for f in bm.faces if (f.normal.y > .85 and not n.startswith(('lap_lid', 'sky', 'day', 'c'))) or (f.normal.z < -.85 and not n.startswith(('shelf', 'shade', 'br', 'bulb', 'bf', 'wz', 'sky')))]
        bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(me); bm.free()
    for g, obs in parts.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = g
        for l in list(o.data.uv_layers): o.data.uv_layers.remove(l)
        o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=.0012, area_weight=0, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=.0015, shape_method='CONVEX'); bpy.ops.object.mode_set(mode='OBJECT')
        print('GROUP', g, len(o.data.vertices), len(o.data.polygons))
    lid = math.radians(-11); hx, hy, hz = 2.7, .7 + 1.225, .2; up = lambda t: (0, math.sin(-lid) * t, math.cos(lid) * t)
    def scr(dx, t): u = up(t); return [hx + dx, hy - .012 + u[1], hz + u[2]]
    nx, ny = 6.6, -1.0; pages = lambda s: [[nx + s * (.2 if s > 0 else 2.0), ny + 1.45, .23], [nx + s * (2.0 if s > 0 else .2), ny + 1.45, .23], [nx + s * (2.0 if s > 0 else .2), ny - 1.45, .23], [nx + s * (.2 if s > 0 else 2.0), ny - 1.45, .23]]
    A = {'screen': [scr(-1.7, 2.2), scr(1.7, 2.2), scr(1.7, .1), scr(-1.7, .1)], 'page': pages(1), 'pageL': pages(-1), 'books': [], 'days': [], 'lamp': list(lampc), 'cable': room.CABLE, 'wire': room.WIRE,
         'cert': [[-7.95, 3.1, 7.9], [-5.25, 3.1, 7.9], [-5.25, 3.1, 6.0], [-7.95, 3.1, 6.0]], 'led': [11.1 + 1.75 + .55 - .06, -.2 + .3, .5], 'btn': [11.1 + 1.75 - .45, -.22, .47], 'hues': room.HUES}
    r = random.Random(2); x = 5.95
    for i in range(11):
        h = 1.75 + r.random() * .4; A['books'].append([[x, 2.09, 5.38 + h], [x + .42, 2.09, 5.38 + h], [x + .42, 2.09, 5.38], [x, 2.09, 5.38]]); x += .455
    for i in range(7):
        c, k = (i, 0) if i < 4 else (i - 4, 1); X, Z = .1 + .72 + c * 1.16 + k * .35, 4.5 + 1.4 - k * 1.2; a = math.radians((i * 37 % 7) - 3); rot = lambda dx, dz: [X + dx * math.cos(a) + dz * math.sin(a), 3.12, Z - dx * math.sin(a) + dz * math.cos(a)]
        A['days'].append([rot(-.45, .86), rot(.45, .86), rot(.45, .05), rot(-.45, .05)])
    json.dump(A, open(OUT + 'anchors.json', 'w')); bpy.ops.wm.save_as_mainfile(filepath=OUT + 'room.blend')
    plain = bpy.data.materials.new('room')
    for o in bpy.data.objects:
        o.data.materials.clear(); o.data.materials.append(plain); o.data.color_attributes.active_color_index = 0; o.data.color_attributes.render_color_index = 0
    bpy.ops.export_scene.gltf(filepath=OUT + 'room.glb', export_format='GLB', export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=False, export_animations=False)
else:
    night = mode == 'night'; A = json.load(open(OUT + 'anchors.json')); s = bpy.context.scene
    addon_utils.enable('cycles', default_set=True); s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    s.cycles.device = 'GPU'; s.cycles.samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 96; s.cycles.use_denoising = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .15 if night else .3
    # materials were saved for night; morning only changes what glows and the sky
    if not night:
        for m in bpy.data.materials:
            b = m.node_tree.nodes['Principled BSDF']; h = m.name.split('_')[0]
            if '_1.6' in m.name or m.name.endswith('_3'): b.inputs['Emission Strength'].default_value = 0 if '_1.6' in m.name else 1
            for a, c in (('#27306F', '#A9BDFA'), ('#3F4B9C', '#F4F7FF'), ('#4754A8', '#FFFFFF'), ('#384390', '#E4EAFF')):
                if h == a: b.inputs['Base Color'].default_value = srgb(c); b.inputs['Emission Color'].default_value = srgb(c); b.inputs['Emission Strength'].default_value = .55 if a == '#27306F' else .15
    room.lights(mode, A['lamp'])
    for g, size in SIZE.items():
        o = bpy.data.objects[g]; img = bpy.data.images.new(g, size, size, float_buffer=True)
        for m in o.data.materials:
            t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        s.render.image_settings.file_format = 'PNG'
        if g == 'far': bpy.ops.object.bake(type='COMBINED', margin=6, use_clear=True); img.save_render(OUT + f'{g}-{mode}.png', scene=s)
        else:  # light only, stored as sqrt(light / 4) so eight bits are enough
            import numpy as np; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, use_clear=True); a = np.empty(size * size * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(-1, 4); print('MAX', g, np.percentile(a[:, :3], 99.5)); a[:, :3] = np.sqrt(np.clip(a[:, :3] / 4, 0, 1)); a[:, 3] = 1
            q = bpy.data.images.new(g + 'q', size, size, float_buffer=False); q.colorspace_settings.name = 'Non-Color'; q.pixels.foreach_set(a.ravel()); q.filepath_raw = OUT + f'{g}-{mode}.png'; q.file_format = 'PNG'; q.save()
        print('BAKED', g, mode, flush=True)
