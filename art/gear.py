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
    """A 14 inch MacBook Pro in silver, to its real proportions: 312.6 x 221.2 mm is 3.7 x 2.62 here. No maker's mark."""
    x, y = LAP; M = '#D4D5D8'; K = '#17181B'; c = y - .05
    slab('lap_base', 3.7, 2.62, .108, .14, (x, c, .028), M, .02, 5, 12)
    for i, (a, b) in enumerate(((-1.55, -1.05), (1.55, -1.05), (-1.55, 1.05), (1.55, 1.05))): lathe(f'lap_foot{i}', [(.12, 0), (.12, .034)], (x + a, c + b, 0), K, 24)
    slab('lap_well', 3.17, 1.375, .003, .05, (x, y + .352, .1345), '#0B0C0E', .001, 1, 6)
    slab('lap_padedge', 1.575, .955, .002, .062, (x, y - .84, .135), '#8B8D93', .0005, 1, 8); slab('lap_pad', 1.563, .943, .003, .056, (x, y - .84, .135), '#CDCED2', .001, 1, 8)
    slab('lap_port_scoop', .44, .02, .03, .009, (x, c - 1.304, .112), '#A6A8AE', .004, 1, 5)
    for i, k in enumerate(D['keys']):
        o = slab(f'lap_key{i}', k['w'] * .1, k['h'] * .1, .02, .026, (x - 1.55 + (k['x'] + k['w'] / 2) * .1, y + 1.012 - (k['y'] + k['h'] / 2) * .1, .137), K, .004, 2, 5)
        if 'uv' in k: art(o, k['uv'], 'z')
    v, f = [], []  # the speaker grilles: fine holes either side of the keys
    for s in (-1, 1):
        for i in range(5):
            for j in range(50):
                X, Y = x + s * (1.652 + i * .0265), y + 1.0 - j * .0264; n = len(v); v += [(X + .0075 * math.cos(a * math.pi / 3), Y + .0075 * math.sin(a * math.pi / 3), .1368) for a in range(6)]; f.append(tuple(range(n, n + 6)))
    mesh('lap_holes', v, f, '#3A3C42'); lathe('lap_hinge', [(.04, -1.5), (.04, 1.5)], (HINGE[0], HINGE[1] + .005, HINGE[2] - .014), '#101114', 20, (0, 90, 0))
    for i, (s, b, w, h) in enumerate(((1, .92, .17, .05), (1, .35, .1, .036), (1, 0, .28, .024), (-1, .95, .2, .045), (-1, .66, .1, .036), (-1, .44, .1, .036), (-1, .22, .045, .045))): slab(f'lap_port{i}', w, h, .003, min(w, h) * .48, (x + s * 1.8495, y + b, .085), '#0B0C0E', .0008, 1, 6, (0, s * 90, 90))
    # the lid is built open; the site closes it about the hinge. t: up along the lid, n: out of the screen
    r = math.radians(-OPEN); lift = lambda t, n: (HINGE[0], HINGE[1] + math.sin(r) * t - math.cos(r) * n, HINGE[2] + math.cos(r) * t + math.sin(r) * n); tip = (90 + OPEN, 0, 0)
    slab('lid_shell', 3.7, 2.54, .046, .14, lift(1.28, -.047), M, .014, 5, 12, tip); slab('lid_glass', 3.672, 2.512, .004, .126, lift(1.28, 0), '#060708', .0015, 1, 12, tip); lathe('lid_cam', [(.016, 0), (.016, .002)], lift(2.42, .004), '#26304F', 20, tip)

def screen():
    r = math.radians(-OPEN); f = lambda dx, t: [HINGE[0] + dx, HINGE[1] + math.sin(r) * t - math.cos(r) * .008, HINGE[2] + math.cos(r) * t + math.sin(r) * .008]
    return [f(-1.785, 2.485), f(1.785, 2.485), f(1.785, .165), f(-1.785, .165)]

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
