"""The precise things on the desk: the laptop, and the lesson circuit built from the app's own part drawings (parts.cjs)."""
import json, os; from kit import *
D = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/out/parts.json'))
K = .027; OX, OY = 10.79, 1.07                                       # room units in one lesson millimetre, and where the lesson's origin sits on the desk
at = lambda p, z=.045: (OX + p[0] * K, OY - p[1] * K, z + p[2] * K)
LAP = (2.7, .7); HINGE = (LAP[0], LAP[1] + 1.21, .15); OPEN = -11   # the lid leans back 11 degrees when open

def plain(o):
    l = o.data.uv_layers.get('Art')
    if not l:
        l = o.data.uv_layers.new(name='Art')
        for d in l.data: d.uv = (.99, .01)   # a white corner of the sheet
    return l

def art(o, uv, top, bottom=None):
    """Print a rectangle of the sheet on every face that looks along `top`; uv = left, top, right, bottom of the sheet."""
    me = o.data; l = plain(o); xs = [v.co for v in me.vertices]; ax = {'z': (0, 1, 2, 1, -1), 'x-': (1, 2, 0, -1, -1), 'x+': (1, 2, 0, 1, -1), 'y-': (0, 2, 1, 1, -1)}[top]
    a, b, n, fu, fv = ax; lo = lambda i: min(v[i] for v in xs); hi = lambda i: max(v[i] for v in xs); s = -1 if top.endswith('-') else 1
    for f in me.polygons:
        if f.normal[n] * s < .9: continue
        for i in f.loop_indices:
            c = me.vertices[me.loops[i].vertex_index].co; u = (c[a] - lo(a)) / (hi(a) - lo(a)); v = (c[b] - lo(b)) / (hi(b) - lo(b)); u = u if fu > 0 else 1 - u; v = 1 - v
            l.data[i].uv = (uv[0] + (uv[2] - uv[0]) * u, 1 - uv[1] - (uv[3] - uv[1]) * v)

def slab(name, w, d, h, r, loc, col, bevel=.02, seg=3, corner=8, rot=(0, 0, 0)):
    """A slab with truly round corners. loc is the centre of its base."""
    p = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        for i in range(corner + 1): a = math.radians(a0 + 90 * i / corner); p.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    n = len(p); v = [(*q, 0) for q in p] + [(*q, h) for q in p]; f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return mesh(name, v, f, col, loc, rot, bevel, seg=seg)

def laptop():
    x, y = LAP; M = '#AEB6CC'
    slab('lap_base', 3.7, 2.52, .1, .17, (x, y, .035), M, .022, 4, 10)
    for i, (a, b) in enumerate(((-1.6, -1), (1.6, -1), (-1.6, 1), (1.6, 1))): lathe(f'lap_foot{i}', [(.09, 0), (.09, .04)], (x + a, y + b, 0), '#1B1E2A', 16)
    slab('lap_well', 3.2, 1.36, .004, .06, (x, y + .36, .134), '#11131C', .001, 1, 5)
    slab('lap_pad', 1.36, .8, .004, .06, (x, y - .78, .134), '#A2ABC4', .002, 1, 6); slab('lap_padedge', 1.385, .825, .003, .07, (x, y - .78, .134), '#596079', .001, 1, 6)
    for i, k in enumerate(D['keys']):
        o = slab(f'lap_key{i}', k['w'] * .1, k['h'] * .1, .026, .022, (x - 1.55 + (k['x'] + k['w'] / 2) * .1, y + 1.0 - (k['y'] + k['h'] / 2) * .1, .137), '#1B1E2A', .007, 2, 3)
        if 'uv' in k: art(o, k['uv'], 'z')
    v, f = [], []  # speaker holes either side of the keys
    for s in (-1, 1):
        for i in range(3):
            for j in range(30):
                X, Y = x + s * (1.67 + i * .035), y + .98 - j * .042; n = len(v); v += [(X + .009 * math.cos(a * math.pi / 3), Y + .009 * math.sin(a * math.pi / 3), .1362) for a in range(6)]; f.append(tuple(range(n, n + 6)))
    mesh('lap_holes', v, f, '#1B1E2A'); lathe('lap_hinge', [(.045, -1.45), (.045, 1.45)], (HINGE[0], HINGE[1] + .005, HINGE[2] - .012), '#1B1E2A', 16, (0, 90, 0))
    for i, z in enumerate((.6, .35)): slab(f'lap_port{i}', .1, .035, .004, .016, (x + 1.852, y + z, .085), '#11131C', .001, 1, 5, (0, 90, 90))
    # the lid is built open; the site closes it about the hinge. t: up along the lid, n: out of the screen
    r = math.radians(-OPEN); lift = lambda t, n: (HINGE[0], HINGE[1] + math.sin(r) * t - math.cos(r) * n, HINGE[2] + math.cos(r) * t + math.sin(r) * n); tip = (90 + OPEN, 0, 0)
    slab('lid_shell', 3.7, 2.42, .055, .17, lift(1.23, -.056), M, .018, 4, 10, tip); slab('lid_glass', 3.62, 2.34, .005, .13, lift(1.23, 0), '#0B0D16', .002, 1, 10, tip); lathe('lid_cam', [(.02, 0), (.02, .002)], lift(2.34, .005), '#2B3560', 16, tip)

def screen():
    r = math.radians(-OPEN); f = lambda dx, t: [HINGE[0] + dx, HINGE[1] + math.sin(r) * t - math.cos(r) * .008, HINGE[2] + math.cos(r) * t + math.sin(r) * .008]
    return [f(-1.72, 2.29), f(1.72, 2.29), f(1.72, .14), f(-1.72, .14)]

GLOSS = {'#2557c9': (.38, 0), '#191c27': (.42, 0), '#c6cedd': (.28, 1), '#d8b25a': (.25, 1), '#c9d1e0': (.25, 1), '#b8c2d6': (.3, 1), '#e3c48e': (.4, 0), '#eef1f7': (.42, 0)}
def build(prefix, shapes, loc=at, scale=K):
    out = []
    for i, s in enumerate(shapes):
        n = f'{prefix}{i}'
        if s['k'] == 'box':
            w, d, h = [q * scale for q in s['s']]; small = min(w, d, h); o = slab(n, w, d, h, .028, (0, 0, 0), s['color'], .006, 2, 4) if s['s'][0] > 60 else box(n, (w, d, h), (0, 0, 0), s['color'], bevel=min(.008, small * .16), seg=2)
            if 'uv' in s: art(o, s['uv'], 'z')
            if 'uvL' in s: art(o, s['uvL'], 'x-')
            if 'uvF' in s: art(o, s['uvF'], 'y-')
            o.location = loc(s['c']); o.rotation_euler = (0, 0, -math.radians(s['r']))
        elif s['k'] == 'cyl':
            d = s['d']; o = lathe(n, [(s['rad'] * scale * .93, 0), (s['rad'] * scale, s['rad'] * scale * .07), (s['rad'] * scale, s['len'] * scale - s['rad'] * scale * .08), (s['rad'] * scale * .92, s['len'] * scale)], (0, 0, 0), s['color'], 28)
            if 'uv' in s: art(o, s['uv'], 'z')
            o.location = loc(s['c']); o.rotation_euler = Vector((d[0], -d[1], d[2])).to_track_quat('Z', 'Y').to_euler()
        elif s['k'] == 'dome': r = s['rad'] * scale; o = lathe(n, [(r * math.cos(a * math.pi / 20), r * 1.12 * math.sin(a * math.pi / 20)) for a in range(10)] + [(.0004, r * 1.12)], loc(s['c']), s['color'], 28, cap=False)
        else:
            a, b = Vector(loc(s['a'])), Vector(loc(s['b'])); o = lathe(n, [(.34 * scale, 0), (.34 * scale, (b - a).length)], a, s['color'], 10); o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
        o['fin'] = GLOSS.get(s['color'], (.4, 0)); out.append(o)
    return out

def bench():
    m = slab('kit_mat', 172 * K, 146 * K, .04, .05, (OX + 41 * K, OY - 61 * K, 0), '#0f1a3a', .012, 2, 6); art(m, D['mat']['uv'], 'z')
    build('kit_uno', D['parts']['uno']); build('kit_bread', D['parts']['bb'])

def loose():
    """The parts the site moves: built around their own middle."""
    A = {}
    for n in ('r1', 'led1'):
        S = D['parts'][n]; c = {'r1': [33.0 - 5.6, 102.14, 8.5], 'led1': [33.71, 97.06, 8.5]}[n]
        pts = [q for s in S for q in ([s['a'], s['b']] if s['k'] == 'leg' else [s['c']])]; c = [(min(q[i] for q in pts) + max(q[i] for q in pts)) / 2 for i in (0, 1)] + [8.5]
        A[n] = list(at(c)); build('move_' + n + '_', S, lambda p: tuple((a - b) * K * k for a, b, k in zip(p, c, (1, -1, 1))))
    return A
