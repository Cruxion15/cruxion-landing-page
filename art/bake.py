"""Bakes the room's light into two textures per mood and exports the geometry.
Blender -b -P bake.py -- geo            -> out/room.blend, out/room.glb, out/anchors.json
Blender -b out/room.blend -P bake.py -- night|day   -> out/<group>-<mood>.png"""
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kit import *; import room, gear, addon_utils
OUT = HERE + '/out/'; os.makedirs(OUT, exist_ok=True); mode = sys.argv[sys.argv.index('--') + 1]
BIG = ('plank', 'apron', 'wall', 'wf', 'wz', 'sill', 'curtain', 'board', 'shelf', 'rail'); FAR = ('ground', 'campus', 'clock', 'face', 'tr', 'tt', 'hill', 'sky', 'moon', 'cl')
SIZE = {'big': 2048, 'props': 2048, 'gear': 2048, 'lid': 256, 'far': 2048}; MOVE = ('r1', 'led1')
FLAT = ('wall', 'campus', 'clock', 'face', 'tr', 'tt', 'hill', 'ball', 'day', 'sticky')  # these keep their facets
FIN = {'plank': (.5, .5), 'apron': (.55, .5), 'shelf': (.5, .5), 'board': (.9, 0), 'lap_base': (.34, 1), 'lap_key': (.5, 0), 'lap_well': (.6, 0), 'lap_padedge': (.6, 0), 'lap_pad': (.3, 1), 'lap_h': (.6, 0), 'lap_f': (.7, 0), 'lap_port': (.6, 0), 'lid_shell': (.34, 1), 'lid_glass': (.06, 0), 'lid_cam': (.1, 0),
       'dav': (.2, 1), 'tumbler': (.16, 1), 'brew': (.12, 0), 'arm': (.35, 0), 'lampb': (.32, 0), 'joint': (.25, 1), 'shade': (.3, 0), 'ring': (.25, 1), 'cup': (.18, 0), 'pen': (.35, 0), 'ear': (.35, 0), 'pad': (.8, 0), 'band': (.45, 0), 'phones': (.08, 0), 'phone': (.3, 1), 'pot': (.6, 0), 'leaf': (.4, 0), 'bk': (.55, 0), 'wf': (.4, 0), 'wz': (.4, 0), 'sill': (.35, 0), 'kit_mat': (.62, 0), 'br': (.4, 0), 'pin': (.25, 0), 'xxp': (.4, 0), 'page': (.99, 0), 'day': (.99, 0), 'sticky': (.99, 0), 'cover': (.45, 0), 'hole': (.8, 0), 'plug': (.4, 0)}  # .99 marks paper, which the site shows a little brighter
def finish(n, o):
    f = o.get('fin'); return tuple(f) if f else next((FIN[k] for k in sorted(FIN, key=len, reverse=True) if n.startswith(k)), (.85, 0))
def group(n):
    if n.startswith('move_'): return n.split('_')[1]
    if n.startswith(('lap_', 'kit_')): return 'gear'
    if n.startswith('lid_'): return 'lid'
    if n.startswith(('ring', 'rail') ) and n[4:5] in '-.0123456789' and n != 'rail': return 'props'
    if any(n.startswith(k) for k in ('trayx',)): return 'props'
    if n.startswith(BIG): return 'big'
    if n.startswith(FAR) : return 'far'
    return 'props'

if mode == 'geo':
    reset(); room.NIGHT = 1; lampc = room.build(); spots = gear.loose(); dg = bpy.context.evaluated_depsgraph_get(); parts = {k: [] for k in (*SIZE, *MOVE)}
    for n in ('fairy', 'usbcable'): bpy.data.objects.remove(bpy.data.objects[n])  # drawn live, light runs along them
    for o in list(bpy.data.objects):
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); n = o.name; rough, kind = finish(n, o)
        q = bpy.data.objects.new(n + '_', me); bpy.context.collection.objects.link(q); bpy.data.objects.remove(o); parts[group(n)].append(q)
        import bmesh; bm = bmesh.new(); bm.from_mesh(me)   # faces no camera can see only cost pixels
        # surface colour lives in the corners as its square root (alpha holds glow / 4); only light is baked
        lay = bm.loops.layers.color.new('Color'); art = bm.loops.layers.uv.get('Art') or bm.loops.layers.uv.new('Art'); had = 'Art' in me.uv_layers; fin = bm.loops.layers.uv.new('Fin')
        if not n.startswith(FLAT):
            for f in bm.faces: f.smooth = True
            for e in bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < math.radians(38)
        for f in bm.faces:
            b = me.materials[min(f.material_index, len(me.materials) - 1)].node_tree.nodes['Principled BSDF']; c = b.inputs['Base Color'].default_value; e = b.inputs['Emission Strength'].default_value
            for l in f.loops:
                if not had: l[art].uv = (.99, .01)
                printed = abs(l[art].uv.x - .99) > .001 or abs(l[art].uv.y - .01) > .001; l[fin].uv = (rough, 1 - kind)
                l[lay] = (*([1, 1, 1] if printed else [x ** (1 / 4.4) for x in c[:3]]), min(1, e / 4))
        dead = [f for f in bm.faces if (f.normal.y > .85 and not n.startswith(('lap_lid', 'sky', 'day', 'c', 'lap_', 'lid_', 'move_', 'shade', 'bulb', 'xxp'))) or (f.normal.z < -.85 and not n.startswith(('campus', 'block', 'xxp', 'shelf', 'shade', 'br', 'bulb', 'bf', 'wz', 'sky', 'lid_', 'move_')))]
        bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(me); bm.free()
    for g, obs in parts.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = g
        for l in list(o.data.uv_layers):
            if l.name not in ('Art', 'Fin'): o.data.uv_layers.remove(l)
        if g in MOVE: print('MOVE', g, len(o.data.vertices)); continue
        l = o.data.uv_layers.new(name='UVMap'); o.data.uv_layers.active = l; l.active_render = True; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0012, area_weight=0, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=.0015, shape_method='CONVEX'); bpy.ops.object.mode_set(mode='OBJECT')
        print('GROUP', g, len(o.data.vertices), len(o.data.polygons))
    nx, ny = room.BOOK; pages = lambda s: [[nx + X, ny + Y, room.LEAF + .002] for X, Y in ((s * 1.2 - .9, 1.5), (s * 1.2 + .9, 1.5), (s * 1.2 + .9, -1.5), (s * 1.2 - .9, -1.5))]
    A = {'screen': gear.screen(), 'hinge': gear.HINGE, 'page': pages(1), 'pageL': pages(-1), 'books': [], 'days': [], 'lamp': list(lampc), 'cable': room.CABLE, 'wire': room.WIRE,
         'spots': spots, 'wires': [{'id': w['id'], 'c': w['color'], 'a': gear.at(w['a']), 'b': gear.at(w['b'])} for w in gear.D['wires']], 'a12': gear.at(gear.D['a12']), 'hues': room.HUES}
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
    bpy.ops.export_scene.gltf(filepath=OUT + 'room.glb', export_format='GLB', export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=True, export_animations=False)
else:
    night = mode == 'night'; A = json.load(open(OUT + 'anchors.json')); s = bpy.context.scene
    addon_utils.enable('cycles', default_set=True); s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    s.cycles.device = 'GPU'; s.cycles.samples = next((int(a) for a in sys.argv if a.isdigit()), 96); s.cycles.use_denoising = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .15 if night else .3
    # materials were saved for night; morning only changes what glows and the sky
    if not night:
        for m in bpy.data.materials:
            b = m.node_tree.nodes['Principled BSDF']; h = m.name.split('_')[0]
            if '_1.6' in m.name or m.name.endswith('_3'): b.inputs['Emission Strength'].default_value = 0 if '_1.6' in m.name else 1
            for a, c in (('#27306F', '#A9BDFA'), ('#3F4B9C', '#F4F7FF'), ('#4754A8', '#FFFFFF'), ('#384390', '#E4EAFF')):
                if h == a: b.inputs['Base Color'].default_value = srgb(c); b.inputs['Emission Color'].default_value = srgb(c); b.inputs['Emission Strength'].default_value = .55 if a == '#27306F' else .15
    room.lights(mode, A['lamp'])
    for g in MOVE: bpy.data.objects[g].hide_render = True
    if 'env' in sys.argv:  # what shiny things see: the room from the middle of the desk, plus two soft boxes, stored as sqrt(light / 8)
        import numpy as np; box('softA', (5.5, .05, 2.6), (-5, -9, 4.5), '#FFFFFF' if not night else '#C9D4FF', emit=5 if night else 7); box('softB', (1.2, .05, 5), (9, -8, 1.5), '#FFD9A6', emit=5); box('softC', (9, 3, .05), (3, -2.5, 9.5), '#E6ECFF', emit=2.2 if night else 5)
        c = bpy.data.cameras.new('E'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; q = bpy.data.objects.new('E', c); bpy.context.collection.objects.link(q); q.location = (3.5, -3.2, 1.7); q.rotation_euler = (math.radians(90), 0, 0); s.camera = q
        s.cycles.samples = 256; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 512, 256; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.filepath = OUT + f'env-{mode}.exr'; bpy.ops.render.render(write_still=True)
        i = bpy.data.images.load(OUT + f'env-{mode}.exr'); a = np.empty(512 * 256 * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(-1, 4); a[:, :3] = np.sqrt(np.clip(a[:, :3] / 8, 0, 1)); a[:, 3] = 1
        q = bpy.data.images.new('e', 512, 256); q.colorspace_settings.name = 'Non-Color'; q.pixels.foreach_set(a.ravel()); q.filepath_raw = OUT + f'env-{mode}.png'; q.file_format = 'PNG'; q.save(); print('ENV', mode); sys.exit()
    base = s.cycles.samples
    for g, size in SIZE.items():
        s.cycles.samples = base * {'far': 4, 'props': 12}.get(g, 1)
        o = bpy.data.objects[g]; img = bpy.data.images.new(g, size, size, float_buffer=True)
        for m in o.data.materials:
            t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        s.render.image_settings.file_format = 'PNG'
        if g == 'far': bpy.ops.object.bake(type='COMBINED', margin=6, margin_type='EXTEND', use_clear=True); img.save_render(OUT + f'{g}-{mode}.png', scene=s)
        else:  # light only, stored as sqrt(light / 4) so eight bits are enough
            import numpy as np; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, margin_type='EXTEND', use_clear=True); a = np.empty(size * size * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(-1, 4); print('MAX', g, np.percentile(a[:, :3], 99.5)); a[:, :3] = np.sqrt(np.clip(a[:, :3] / 4, 0, 1)); a[:, 3] = 1
            q = bpy.data.images.new(g + 'q', size, size, float_buffer=False); q.colorspace_settings.name = 'Non-Color'; q.pixels.foreach_set(a.ravel()); q.filepath_raw = OUT + f'{g}-{mode}.png'; q.file_format = 'PNG'; q.save()
        print('BAKED', g, mode, flush=True)
