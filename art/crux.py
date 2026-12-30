"""Slims the rigged guide for the web: fewer polygons, only the moves the page uses. Blender -b -P crux.py"""
import bpy, bmesh, os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from kit import GLB, srgb
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=GLB)
KEEP = {'idle', 'walk', 'wave', 'cheer', 'think', 'look_curious', 'look_guide', 'look_sad', 'look_confident', 'look_happy'}
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for t in list(rig.animation_data.nla_tracks):
    if t.name.split('.')[0] not in KEEP: rig.animation_data.nla_tracks.remove(t)
for a in list(bpy.data.actions):
    print('ACT', a.name, a.frame_range[:]); 
    if a.name not in KEEP: bpy.data.actions.remove(a)
for o in list(bpy.data.objects):
    if o.name.startswith(('Icosphere', 'Crux_Shades')): bpy.data.objects.remove(o); continue
    if o.type != 'MESH': continue
    n = len(o.data.polygons); want = {'Shoe': 200, 'Midsole': 160, 'Outsole': 120, 'Hand': 420, 'Cuff': 160, 'Eye': 260, 'Catch': 90, 'Shoulder': 160, 'Leg': 220, 'Arm': 240, 'Body': 1076, 'Seams': 500, 'Brow': 120}
    k = next((v for w, v in want.items() if w in o.name), n)
    if 'Lace' in o.name: k = 90
    if o.data.shape_keys: print('KEYS', o.name, n); continue
    if k < n: 
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = k / n; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_move_to_index(modifier='d', index=0); bpy.ops.object.modifier_apply(modifier='d')
# One even face: the bright seams that met in the middle of it go; the outline and the back keep theirs.
o = next(q for q in bpy.data.objects if 'Seams' in q.name); me = o.data; up = list(range(len(me.vertices))); at = {}
def top(k):
    while up[k] != k: k = up[k]
    return k
for v in me.vertices: q = tuple(round(c, 4) for c in v.co); up[top(v.index)] = top(at.setdefault(q, v.index))
for e in me.edges: up[top(e.vertices[0])] = top(e.vertices[1])
front = {top(v.index) for v in me.vertices if (o.matrix_world @ v.co).y < -.42}; bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[bm.verts[k] for k in range(len(up)) if top(k) in front], context='VERTS'); bm.to_mesh(me); bm.free(); print('FACE', len(front))
print('POLY', sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'), 'bones', len(rig.data.bones))
bpy.ops.export_scene.gltf(filepath=HERE + '/out/crux.glb', export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_texcoords=False, export_tangents=False, export_image_format='NONE', export_optimize_animation_size=True)
