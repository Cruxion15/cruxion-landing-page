"""The last picture on the page: the campus on a clear morning, Crux waving from the path. Sky left empty so the page colour is the sky.
Blender -b -P footer.py -- <out.png> <width> <samples> [tall] [night]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
out, W, N = sys.argv[sys.argv.index('--') + 1:][:3]; TALL = 'tall' in sys.argv; DARK = 'night' in sys.argv; here = os.path.dirname(os.path.abspath(__file__))
reset(); R = random.Random(4); WALL, WING, TRIM, RIB, GLASS, ROOF = '#B4BEEE', '#A8B3E9', '#F3F2F4', '#C5CDF3', '#4C5FA8', '#5A69B4'

def window(n, x, y, z, w=.7, h=1.0, arch=False):
    box(n + 'f', (w + .2, .12, h + .18), (x, y - .04, z - .08), TRIM, bevel=.02); box(n + 'g', (w, .06, h), (x, y - .1, z), *(('#FFC978', (0, 0, 0), 0, 1.15) if DARK and R.random() < .62 else (GLASS, (0, 0, 0), 0)))
    box(n + 'v', (.05, .05, h), (x, y - .14, z), TRIM, bevel=0); box(n + 'h', (w, .05, .05), (x, y - .14, z + h * .55), TRIM, bevel=0); box(n + 's', (w + .36, .28, .09), (x, y - .12, z - .14), TRIM, bevel=.015)

def wing(n, x, y, w, d, floors, c, roof=1.1):
    h = floors * 1.75 + .5; f = y - d / 2; box(n, (w, d, h), (x, y, 0), c, bevel=.03); box(n + 'pl', (w + .2, d + .2, .4), (x, y, 0), '#909CD6', bevel=.03); k = max(2, round(w / 1.55)); st = w / k
    box(n + 'co', (w + .5, d + .5, .26), (x, y, h), TRIM, bevel=.04)
    if roof: v = [(-w / 2 - .3, -d / 2 - .3, 0), (w / 2 + .3, -d / 2 - .3, 0), (w / 2 + .3, d / 2 + .3, 0), (-w / 2 - .3, d / 2 + .3, 0), (-w / 2 + 1.3, 0, roof), (w / 2 - 1.3, 0, roof)]; mesh(n + 'r', v, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], ROOF, (x, y, h + .26), bevel=.03)
    for i in range(k + 1): box(f'{n}p{i}', (.18, .16, h - .4), (x - w / 2 + i * st, f - .03, .4), RIB, bevel=.02)
    for b in range(floors):
        if b: box(f'{n}b{b}', (w + .06, .1, .1), (x, f - .03, b * 1.75 + .32), RIB, bevel=.01)
        for i in range(k): window(f'{n}w{b}_{i}', x - w / 2 + (i + .5) * st, f, .82 + b * 1.75)
    return h

def tree(n, x, y, s=1, pal=0):
    lathe('tr' + n, [(.17 * s, 0), (.1 * s, 1.5 * s)], (x, y, 0), '#7A5A44', 8); G = (['#4F9A74', '#66AE84', '#3C8263'], ['#6FAE8B', '#86C09C', '#578F72'], ['#D9A05A', '#E8B874', '#BF8545'])[pal]
    for i in range(3): tube(f'trb{n}{i}', [(0, 0, 1.0 * s), ((i - 1) * .35 * s, -.05, 1.6 * s), ((i - 1) * .7 * s, 0, 2.1 * s)], .05 * s, '#7A5A44', 8, (x, y, 0))
    r = random.Random(n); K = 34
    for i in range(K):  # clumps spread evenly over an egg shape, darker low down, brighter where the sun lands
        u = 1 - 2 * (i + .5) / K; a = i * 2.39996; q = math.sqrt(1 - u * u); c = (x + 1.05 * s * q * math.cos(a), y + .95 * s * q * math.sin(a), (2.75 + 1.2 * u) * s)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=(.4 + r.random() * .2) * s, location=c); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + (r.random() - .5) * .1
        o.data.materials.append(mat(G[2] if u < -.2 else G[1] if u > .45 else G[0]))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0 * s, location=(x, y, 2.75 * s)); bpy.context.object.scale = (1, .9, 1.15); bpy.context.object.data.materials.append(mat(G[2]))

# ground: a gentle lawn, a path that widens towards us, low hedges
def h(x, y): return -.0045 * max(0, -y - 2) ** 2
gx, gy = 60, 26; v = [(-45 + 90 * i / gx, 12 - 30 * j / gy, h(0, 12 - 30 * j / gy)) for j in range(gy + 1) for i in range(gx + 1)]; f = [(j * (gx + 1) + i, (j + 1) * (gx + 1) + i, (j + 1) * (gx + 1) + i + 1, j * (gx + 1) + i + 1) for j in range(gy) for i in range(gx)]; mesh('lawn', v, f, '#9BCBA4')
def path(n, c, dz, wide):
    v, f = [], []; m = 40
    for j in range(m + 1): t = j / m; y = 2.6 - 20 * t; mid = 5.2 * t * t; w = wide + 2.6 * t; v += [(mid - w, y, h(0, y) + dz), (mid + w, y, h(0, y) + dz)]
    mesh(n, v, [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(m)], c)
path('edge', '#FFFFFF', .02, 1.42); path('path', '#EFE3D0', .035, 1.25)
wing('mid', 0, 6, 7.6, 4, 3, WALL, 1.5); wing('l1', -9, 6.6, 10, 3.6, 2, WING); wing('r1', 9, 6.6, 10, 3.6, 2, WING); wing('l2', -19.5, 7.4, 9.6, 4, 3, WALL); wing('r2', 19.5, 7.4, 9.6, 4, 3, WALL)
# the front: steps, columns, a pediment, and the clock tower over it
for i in range(4): box(f'st{i}', (5.2 - i * .3, 1.9 - i * .32, .14), (0, 3.2 + i * .1, i * .14), TRIM, bevel=.02)
for i in range(4): lathe(f'col{i}', [(.24, 0), (.24, .1), (.17, .16), (.15, 2.75), (.24, 2.86), (.24, 3)], (-1.8 + i * 1.2, 3.1, .5), TRIM, 32)
box('ent', (4.6, 1.5, .34), (0, 3.4, 3.5), TRIM, bevel=.03); mesh('ped', [(-2.45, -.8, 0), (2.45, -.8, 0), (0, -.8, 1.15), (-2.45, .8, 0), (2.45, .8, 0), (0, .8, 1.15)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], TRIM, (0, 3.45, 3.84), bevel=.03); lathe('pedd', [(.3, 0), (.3, .06)], (0, 2.66, 4.28), '#6E82DC', 40, (90, 0, 0))
box('door', (1.25, .12, 2.1), (0, 3.95, .56), '#3146B4', bevel=.02); box('doorl', (.05, .06, 2.1), (0, 3.87, .56), '#F6F7FF', bevel=0)
box('tw', (2.7, 2.7, 4.4), (0, 6, 6.2), WALL, bevel=.03); box('twc', (3.1, 3.1, .3), (0, 6, 10.5), TRIM, bevel=.04); box('twb', (3, 3, .22), (0, 6, 7.5), TRIM, bevel=.03); mesh('twr', [(-1.6, -1.6, 0), (1.6, -1.6, 0), (1.6, 1.6, 0), (-1.6, 1.6, 0), (0, 0, 2.7)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], ROOF, (0, 6, 10.8), bevel=.03)
lathe('ck1', [(1.02, 0), (1.02, .1)], (0, 4.66, 9.1), TRIM, 64, (90, 0, 0)); lathe('ck2', [(.86, 0), (.86, .05)], (0, 4.55, 9.1), '#FFF8E9', 64, (90, 0, 0), emit=.9 if DARK else 0); box('hh', (.12, .05, .48), (0, 4.46, 9.1), '#2B3A92', (0, -58, 0)); box('hm', (.08, .05, .7), (0, 4.43, 9.1), '#2B3A92', (0, 34, 0))
for i in range(12): a = math.radians(i * 30); box(f'tk{i}', (.045, .03, .12), (.7 * math.sin(a), 4.49, 9.1 + .7 * math.cos(a)), '#2B3A92', (0, i * 30, 0), 0)
for s in (-1, 1):  # hedges and lamps line the path
    for i in range(5): box(f'hd{s}{i}', (2.5, .7, .55), (s * (4.1 + i * 2.9), 2.9, 0), ['#4F9A74', '#589F7B'][i % 2], bevel=.16, seg=4)
    for i, (x, y) in enumerate(((2.6, 1.2), (5.6, -3.4))): X = s * x + (0 if y > 0 else 1); z = h(0, y); lathe(f'lp{s}{i}', [(.13, 0), (.13, .12), (.045, .2), (.04, 2.5), (.1, 2.55), (.1, 2.6)], (X, y, z), '#33459F', 24); lathe(f'lg{s}{i}', [(.12, 0), (.2, .34), (.02, .36)], (X, y, z + 2.6), '#FFE9B8' if not DARK else '#FFC46E', 24, emit=.5 if not DARK else 1.1); lathe(f'lt{s}{i}', [(.27, 0), (.03, .2)], (X, y, z + 2.95), '#33459F', 24)
if DARK:
    for s in (-1, 1):
        for x, y in ((2.6, 1.2), (5.6, -3.4)): L = bpy.data.objects.new('pt', bpy.data.lights.new('pt', 'POINT')); L.data.energy = 190; L.data.color = (1, .72, .38); L.data.shadow_soft_size = .25; L.location = (s * x + (0 if y > 0 else 1), y - .5, h(0, y) + 2.5); bpy.context.collection.objects.link(L)
def bench(n, x, y, a):
    z = h(0, y); ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a)); put = lambda k, s, dx, dy, dz, c: box(n + k, s, (x + dx * ca - dy * sa, y + dx * sa + dy * ca, z + dz), c, (0, 0, a), .02, seg=2)
    for i in range(3): put(f's{i}', (1.9, .16, .06), 0, -.2 + i * .19, .5, '#C98F55'); 
    for i in range(2): put(f'b{i}', (1.9, .06, .15), 0, .32, .72 + i * .2, '#C98F55')
    for i, dx in enumerate((-.75, .75)): put(f'l{i}', (.08, .5, .5), dx, 0, 0, '#33459F'); put(f'k{i}', (.08, .07, .6), dx, .36, .5, '#33459F')
bench('ba', -6.4, -1.4, -14); bench('bb', 9.6, -1.2, 14)
for i, (x, y, s, p) in enumerate(((-13.6, 2.6, 1.35, 0), (-16.8, 1.4, 1.1, 1), (-22, 2.2, 1.5, 0), (-25.5, .4, 1.25, 1), (-9.2, .8, 1.05, 2), (12.6, 1.8, 1.3, 1), (16.6, 2.4, 1.5, 0), (21, 1.2, 1.15, 2), (24.8, 2.2, 1.5, 0), (-4.6, 3.5, .8, 1), (5.2, 3.5, .8, 0), (-28.5, 2.5, 1.6, 0), (28.4, .6, 1.3, 1))): tree(str(i), x, y, s, p)
for i, (x, y) in enumerate(((-11, -3), (-17, -4.6), (-4, -4.4), (14, -3.6), (19, -5), (-23, -3))):  # flowers in the grass
    for j in range(9): a, q = R.random() * 6.3, R.random() * 1.5; X, Y = x + q * math.cos(a), y + q * .7 * math.sin(a); lathe(f'fs{i}{j}', [(.02, 0), (.02, .2)], (X, Y, h(0, Y)), '#4C9B70', 8); lathe(f'ff{i}{j}', [(.03, 0), (.12, .06), (.02, .1)], (X, Y, h(0, Y) + .2), ('#FFFFFF', '#F5BE76', '#F29C9C')[j % 3], 8)
for i, (x, H, c) in enumerate(((-30, 9, '#C3CCF6'), (-13, 7.6, '#CDD5F9'), (14, 8.6, '#C3CCF6'), (32, 10, '#CDD5F9'))): lathe(f'hill{i}', [(19, 0), (11, H * .62), (.1, H)], (x, 44 + i, 0), c if not DARK else '#6E7CC0', 64)
for i, (x, z, k) in enumerate(((-24, 12.4, .9), (-11, 14.2, .75), (11.5, 13.2, 1), (25, 13.6, .8))):
    for j, (dx, r) in enumerate(((-2.1, .8), (-.8, 1.4), (.9, 1.1), (2.1, .7))): lathe(f'cl{i}{j}', [(r * k * math.cos(t * math.pi / 24), r * k * math.sin(t * math.pi / 24)) for t in range(12)], (x + dx * k, 24 + j * .2, z), '#FFFFFF' if not DARK else '#5562A8', 40, emit=.7 if not DARK else .3)
# two near trees frame the view
if not TALL: tree('n1', -12.6, -9.5, 1.5, 0); tree('n2', 14.2, -8.5, 1.35, 1)
# Crux
old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=here + '/out/crux.glb'); new = [o for o in bpy.data.objects if o not in old]; print('ACTS', [a.name for a in bpy.data.actions], [(o.name, o.type) for o in new][:12], [m.name for o in new if o.type == 'MESH' for m in o.data.materials])
hold = bpy.data.objects.new('hold', None); bpy.context.collection.objects.link(hold)
for o in new:
    if not o.parent: o.parent = hold
    if o.type == 'ARMATURE':
        o.animation_data_create(); a = next((a for k in ('wave', 'cheer') for a in bpy.data.actions if k in a.name.lower()), None)
        for t in o.animation_data.nla_tracks: t.mute = True
        if a: o.animation_data.action = a; bpy.context.scene.frame_set(int(sum(a.frame_range) / 2)); print('USE', a.name, a.frame_range[:])
g = bpy.data.materials['Crux Gem']; T = g.node_tree; B = T.nodes['Principled BSDF']; tc = T.nodes.new('ShaderNodeTexCoord'); sx = T.nodes.new('ShaderNodeSeparateXYZ'); rp = T.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'EASE'  # blue at the top, gold at the bottom, as everywhere else
UP = max(range(3), key=lambda i: bpy.data.objects['Crux_Body'].dimensions[i]); [setattr(rp.color_ramp.elements[i], 'color', srgb(c)) for i, c in ((0, '#FFB856'), (1, '#8FA9FF'))]; rp.color_ramp.elements.new(.5).color = srgb('#EADAF0'); T.links.new(tc.outputs['Generated'], sx.inputs[0]); T.links.new(sx.outputs[UP], rp.inputs[0])
for l in list(B.inputs['Base Color'].links): T.links.remove(l)
T.links.new(rp.outputs[0], B.inputs['Base Color']); T.links.new(rp.outputs[0], B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value = .16 if not DARK else .3
CX = (2.5, -8.2) if not TALL else (2.4, -10); hold.location = (CX[0], CX[1], h(0, CX[1]) + .04); hold.scale = [1.2] * 3; hold.rotation_euler = (0, 0, math.radians(-6))
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.9; sun.data.angle = .03; sun.data.color = (1, .9, .76); sun.data.energy = 3.9 if not DARK else .85; sun.data.color = (1, .9, .76) if not DARK else (.72, .8, 1); sun.rotation_euler = (math.radians(58), 0, math.radians(-52)); bpy.context.collection.objects.link(sun)
w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('#C9D6FF' if not DARK else '#8C9CF0'); w.node_tree.nodes['Background'].inputs[1].default_value = .62 if not DARK else .3
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); s = bpy.context.scene; s.camera = cam; cam.location = (-1.0, -29, 3.9) if not TALL else (.6, -32, 4); cam.data.lens = 28.5 if not TALL else 54; cam.data.sensor_width = 36
to = Vector((0, 4, 5.0) if not TALL else (.7, 4, 4.9)); cam.rotation_euler = (to - cam.location).to_track_quat('-Z', 'Y').to_euler()
for o in bpy.data.objects:
    if o.type == 'MESH' and o.name.startswith(('col', 'lp', 'lg', 'lt', 'lawn')): [setattr(p, 'use_smooth', True) for p in o.data.polygons]
s.render.engine = 'CYCLES'; s.cycles.samples = int(N); s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.resolution_x = int(W); s.render.resolution_y = int(int(W) * (.4 if not TALL else .95)); s.render.filepath = out; s.render.image_settings.color_mode = 'RGBA'
try: p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; s.cycles.device = 'GPU'
except Exception as e: print('cpu', e)
bpy.ops.render.render(write_still=True)
