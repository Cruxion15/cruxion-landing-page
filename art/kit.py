"""Low-poly modelling kit for the Cruxion room. Run inside Blender: Blender -b -P <script>.py"""
import bpy, math, random
from mathutils import Vector

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

_m = {}
def mat(hexc, emit=0, rough=.7):
    k = (hexc, emit, rough)
    if k in _m and _m[k].name in bpy.data.materials: return _m[k]
    m = bpy.data.materials.new(f'{hexc}_{emit}'); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(hexc); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = srgb(hexc); b.inputs['Emission Strength'].default_value = emit
    _m[k] = m; return m

def mesh(name, verts, faces, col, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0, emit=0, seg=1):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(r) for r in rot]
    cols = col if isinstance(col, list) else [col]
    for c in cols: me.materials.append(mat(c, emit))
    if len(cols) > 1:
        r = random.Random(name)
        for p in me.polygons: p.material_index = r.randrange(len(cols))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    return o

def box(name, size, loc, col, rot=(0, 0, 0), bevel=.012, emit=0, seg=1):
    """loc is the centre of the base."""
    x, y, z = size[0] / 2, size[1] / 2, size[2]
    v = [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return mesh(name, v, f, col, loc, rot, bevel, emit, seg)

SIDES = 40; COARSE = ('tr', 'tt', 'hill', 'cl', 'moon', 'ball', 'lap_foot', 'kit_', 'led', 'res', 'xx')
def lathe(name, prof, loc, col, n=10, rot=(0, 0, 0), bevel=0, emit=0, cap=True, turn=0):
    """prof: [(radius, height)] from the bottom up."""
    v, f = [], []; n = max(n, SIDES) if not name.startswith(COARSE) else n
    for r, z in prof:
        for i in range(n): a = 2 * math.pi * (i + turn) / n; v.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(prof) - 1):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; f.append((a, b, b + n, a + n))
    if cap: f.append(tuple(reversed(range(n)))); f.append(tuple(range((len(prof) - 1) * n, len(prof) * n)))
    return mesh(name, v, f, col, loc, rot, bevel, emit)

def tube(name, pts, r, col, n=6, loc=(0, 0, 0), res=5):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = max(3, n // 4); cu.resolution_u = res
    s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o); o.location = loc; cu.materials.append(mat(col)); return o

def facets(name, w, h, nx, ny, cols, loc, rot=(0, 0, 0), depth=.05, seed=3, hole=None):
    """A crumpled low-poly sheet in its own XZ plane, facing -Y. hole: (x0,z0,x1,z1) grid cells left open."""
    r = random.Random(seed); v, f = [], []
    for i in range(nx + 1):
        for j in range(ny + 1):
            ex, ey = i in (0, nx), j in (0, ny)
            v.append((w * i / nx - w / 2 + (0 if ex else (r.random() - .5) * .6 * w / nx), (0 if ex or ey else (r.random() - .5) * 2 * depth), h * j / ny + (0 if ey else (r.random() - .5) * .6 * h / ny)))
    q = lambda i, j: i * (ny + 1) + j
    for i in range(nx):
        for j in range(ny):
            if hole and hole[0] <= i < hole[2] and hole[1] <= j < hole[3]: continue
            a, b, c, d = q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)
            f += [(a, b, c), (a, c, d)] if r.random() < .5 else [(a, b, d), (b, c, d)]
    return mesh(name, v, f, cols, loc, rot)

def light(kind, loc, power, col='#FFFFFF', size=1, to=None, spot=60):
    l = bpy.data.lights.new('L', kind); l.energy = power; l.color = srgb(col)[:3]
    if kind == 'AREA': l.size = size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    if kind == 'SPOT': l.spot_size = math.radians(spot); l.spot_blend = .6
    o = bpy.data.objects.new('L', l); bpy.context.collection.objects.link(o); o.location = loc
    if to is not None: o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

def camera(loc, to, fov=35):
    c = bpy.data.cameras.new('C'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(fov); o = bpy.data.objects.new('C', c); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o

def world(col, strength=1):
    w = bpy.data.worlds.new('W'); bpy.context.scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = srgb(col); w.node_tree.nodes['Background'].inputs[1].default_value = strength

GLB = '/Users/harshabr/cruxion landing page/public/crux/crux.glb'
def crux(loc, size, rot=0, act='look_happy', frame=1):
    """The rigged guide. size is its height."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=GLB)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
    rig = next(o for o in bpy.data.objects if o not in before and o.type == 'ARMATURE')
    a = bpy.data.actions.get(act); rig.animation_data_create()
    for t in rig.animation_data.nla_tracks: t.mute = True
    rig.animation_data.action = a
    if a and len(a.slots): rig.animation_data.action_slot = a.slots[0]
    e = bpy.data.objects.new('cruxroot', None); bpy.context.collection.objects.link(e); rig.parent = e
    e.location = loc; e.scale = [size / 2.0] * 3; e.rotation_euler = (0, 0, math.radians(rot)); bpy.context.scene.frame_set(frame); return e

def render(path, w=1440, h=900, samples=48, cycles=True):
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h; s.render.filepath = path; s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except TypeError: pass
    if cycles:
        import addon_utils; addon_utils.enable('cycles', default_set=True); s.render.engine = 'CYCLES'
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
        for d in p.devices: d.use = d.type == 'METAL'
        s.cycles.device = 'GPU'; s.cycles.samples = samples; s.cycles.use_denoising = True
    bpy.ops.render.render(write_still=True)
