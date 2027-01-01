"""The Cruxion room: one long study desk at night or in the morning. 1 unit = 10 cm, desk top at z = 0, wall at y = 3.4.
Everything in the baked set is built here; moving things (Crux, number tiles, LED glow) live in the site."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import gear

WALL = ['#AFBDF6', '#A5B4F2', '#B9C5F9', '#9DADEE', '#AAB8F4']; WOOD = ['#B78559', '#AE7C51', '#BF8E62', '#A87649']
HUES = [('Python from zero', '#2A6147'), ('C from zero', '#0D6460'), ('DSA from zero', '#3146B4'), ('SQL from zero', '#7A3170'), ('DSA for interviews', '#5A4392'), ('System Design', '#235478'), ('AI Engineering', '#3A3B7A'),
        ('Arduino from zero', '#93500F'), ('Basic Electrical', '#8E303D'), ('Aptitude', '#47632A'), ('Interview questions', '#8A3F5C')]
CABLE = [(4.78, 1.05, .085), (4.98, 1.32, .07), (5.6, 1.62, .06), (6.7, 2.2, .06), (9.2, 2.45, .06), (12.2, 2.15, .06), (14.0, 1.5, .06), (14.15, .3, .07), (13.6, -.1, .16), (12.93, -.118, .285)]
BOOK = (6.95, -1.0); LEAF = .19  # the notebook: middle of its spine, height of its open pages
NIGHT = 1
WIRE = [(12.86, -2.06, .46), (13.02, -2.12, .74), (13.95, -2.3, .3), (15.2, -.9, .06), (15.1, 1.7, .06), (14.3, 3.1, .5), (13.35, 3.2, 3), (13.2, 3.15, 7.75), (10.4, 3.1, 7.65), (7.6, 3.1, 7.95), (5.0, 3.1, 7.6), (2.4, 3.1, 8.0), (-.4, 3.1, 7.7), (-3.4, 3.1, 8.1), (-6.6, 3.1, 8.75), (-9.6, 3.05, 7.9), (-10.4, 2.8, 6.9)]
WIN = (-16.6, 1.2, -10.8, 6.4)  # x0, z0, x1, z1

def desk():
    x0, x1 = -20, 16
    for j in range(5):  # planks
        n = 7; xs = [x0 + (x1 - x0) * k / n for k in range(n + 1)]
        for k in range(n): box(f'plank{j}{k}', (xs[1] - xs[0] - .02, 1.5, .34), ((xs[k] + xs[k + 1]) / 2 + (.8 if j % 2 else 0), -4.1 + j * 1.52, -.34), WOOD[(j * 2 + k * 3) % 4], bevel=.025)
    box('apron', (x1 - x0, .2, 1.1), (-2, -4.6, -1.45), '#8F6440', bevel=.03)

def wall():
    g = facets('wall_mid', 24.6, 16, 12, 8, WALL, (1.5, 3.4, -2), seed=5, depth=.09)       # x -7.6 .. 13.8
    facets('wall_right', 10, 16, 5, 8, WALL, (18.8, 3.4, -2), seed=8, depth=.09)
    facets('wall_left', 10, 16, 5, 8, WALL, (-21.6, 3.4, -2), seed=9, depth=.09)
    w = WIN[2] - WIN[0]; cx = (WIN[0] + WIN[2]) / 2
    facets('wall_low', w, 3.2, 3, 2, WALL, (cx, 3.4, -2), seed=11, depth=.05); facets('wall_top', w, 7.6, 3, 4, WALL, (cx, 3.4, WIN[3]), seed=12, depth=.05)

def window():
    x0, z0, x1, z1 = WIN; cx = (x0 + x1) / 2; h = z1 - z0; w = x1 - x0; F = '#F3F5FF'
    for x in (x0, cx, x1): box(f'wf{x}', (.2, .42, h), (x, 3.45, z0), F, bevel=.03)
    for z in (z0 - .1, z0 + h * .62, z1 - .1): box(f'wz{z}', (w + .2, .36, .2), (cx, 3.45, z), F, bevel=.03)
    box('sill', (w + 1, 1.5, .2), (cx, 2.9, z0 - .25), F, bevel=.04)
    for s, x in ((-1, x0 - .5), (1, x1 + .5)):  # curtains in soft folds, ending just above the sill
        v, n = [], 54
        for i in range(n + 1):
            for z in (z0 - .02, z1 + .2): v.append((x - .7 + 1.4 * i / n, 2.95 + .15 * math.sin(i / n * math.pi * 9), z))
        mesh(f'curtain{s}', v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], '#4152BA')
    tube('rail', [(x0 - 1.6, 2.95, z1 + .15), (cx, 2.95, z1 + .15), (x1 + 1.6, 2.95, z1 + .15)], .06, '#262B48')
    pot(x0 + 1.0, 2.75, z0 - .05, 1.0, 3)

def pot(x, y, z, s, seed):
    r = random.Random(seed); lathe(f'pot{seed}', [(.26 * s, 0), (.38 * s, .55 * s), (.42 * s, .55 * s), (.42 * s, .66 * s), (.34 * s, .66 * s)], (x, y, z), '#C97B4E', 8)
    for i in range(9):
        a = i * 2.4; L = (.8 + r.random() * .5) * s; o = .25 + r.random() * .45
        v, f, M = [], [], 9
        for j in range(M + 1):
            u = j / M; w = .17 * s * math.sin(math.pi * min(.98, u * .93 + .05)) ** .8; Y = L * o * u ** 1.5; Z = L * (u - .28 * o * u ** 3)
            v += [(-w, Y + w * .35, Z), (-w * .5, Y + w * .06, Z - .01), (0, Y - w * .1, Z - .02), (w * .5, Y + w * .06, Z - .01), (w, Y + w * .35, Z)]
        for j in range(M):
            for q in range(4): f.append((5 * j + q, 5 * j + q + 1, 5 * j + q + 6, 5 * j + q + 5))
        mesh(f'leaf{seed}{i}', v, f, '#3E8A62' if i % 3 else '#357A55', (x, y, z + .6 * s), (0, 0, math.degrees(a)))

def outside():
    """Seen through the window: the campus across the street, then hills. Built far behind the wall."""
    box('ground', (70, 60, .2), (-12, 36, -6.2), '#7E9A8E', bevel=0); r = random.Random(7)
    def block(n, x, y, w, d, h, c):
        x -= 3; F = '#EEF1FF'; f = y - d / 2; q = lambda k, size, at, c, e=0: box(f'{n}{k}', size, at, c, bevel=0, emit=e)
        q('b', (w, d, h), (x, y, -6), c); q('top', (w + .5, d + .5, .3), (x, y, -6 + h), F); q('lip', (w + .2, d + .2, .16), (x, y, -6.16 + h), '#A9B6F0'); N, M = int(w // 1.3), int(h // 1.5); x0 = x - (N - 1) * .625
        for a in range(N + 1): q(f'p{a}', (.14, .1, h - .16), (x0 - .625 + a * 1.25, f - .04, -6), '#A3B0EE')  # stone ribs between the windows
        for b in range(M):
            for a in range(N):  # a frame, a pane, two bars and a sill
                X, Z, lit = x0 + a * 1.25, -5.2 + b * 1.45, r.random() < .55; k = f'w{a}_{b}'
                q(k + 'f', (.78, .1, .98), (X, f - .05, Z), F); q(k + 'g', (.62, .04, .82), (X, f - .1, Z + .08), '#FFD48A' if lit else '#5C74CC', 1.6 if lit else 0)
                q(k + 'v', (.05, .05, .82), (X, f - .12, Z + .08), F); q(k + 'h', (.62, .05, .05), (X, f - .12, Z + .56), F); q(k + 's', (.92, .24, .07), (X, f - .1, Z - .07), F)
    block('campus', -13.5, 22, 13, 5, 9.5, '#8E9DE8'); block('campusR', -3.5, 24, 7, 5, 7, '#7F8FDF'); block('campusL', -25, 24, 9, 5, 6.5, '#7F8FDF')
    lathe('clock', [(1.5, 0), (1.5, 3.4), (1.9, 3.5), (0.05, 5.6)], (-18.3, 21, 3.2), '#93A2EA', 4, turn=.5); lathe('clockrim', [(.86, 0), (.86, .06)], (-18.3, 19.94, 4.55), '#EEF1FF', 48, (90, 0, 0)); lathe('face', [(.75, 0), (.75, .1)], (-18.3, 19.9, 4.55), '#FFF3DA', 40, (90, 0, 0))
    for n, L, w, a in (('h', .4, .11, 62), ('m', .6, .07, -30)): box('faceh' + n, (w, .04, L), (-18.3, 19.74, 4.55), '#33408F', (0, a, 0), 0)
    for i in range(12):
        x, y = -30 + i * 3.3 + r.random(), 14 + r.random() * 4; s = 1 + r.random() * .7
        lathe(f'tr{i}', [(.16, 0), (.12, 1.4)], (x, y, -6), '#6A4A33', 5); lathe(f'tt{i}', [(.3 * s, 0), (1.1 * s, .7 * s), (.8 * s, 1.9 * s), (.05, 2.7 * s)], (x, y, -4.8), ['#3E8A62', '#4C9B70', '#2F7552'], 6)
    for i, x in enumerate((-22, -10, 0)): lathe(f'hill{i}', [(20, 0), (11, 8 + i), (.1, 12 + i * 2)], (x, 62 + i * 5, -6), ['#7C8BDB', '#8796E3', '#7281D2'], 7, turn=i * .3)

def sky():
    box('skyplane', (260, .1, 90), (-12, 95, -14), '#8CA0F0' if not NIGHT else '#27306F', bevel=0, emit=.9 if not NIGHT else .5)
    lathe('moon', [(.05, 0), (1.5, 0), (1.55, .1)], (-9.5, 60, 13.5), '#FFF6E0', 40, (90, 0, 0), emit=1.1)
    for i, (x, z, k) in enumerate(((-33, 15, 1.1), (-21, 11.6, .8), (-14, 17, 1), (-3, 10.5, .9), (8, 15, 1.2), (20, 11, 1))):  # flat-bottomed clouds
        for j, (dx, r) in enumerate(((-2.3, .8), (-.9, 1.5), (.9, 1.15), (2.2, .7))): lathe(f'cl{i}{j}', [(r * k * math.cos(t * math.pi / 16), r * k * math.sin(t * math.pi / 16)) for t in range(8)], (x + dx * k, 56 + j * .3, z), '#FFFFFF', 28)

def books_flat():
    z = 0
    for i, (c, w, d, h, a) in enumerate([('#8E303D', 2.3, 1.7, .36, 4), ('#235478', 2.1, 1.6, .28, -6), ('#F0E4CC', 1.9, 1.5, .24, 9)]):
        book(f'bf{i}', w, d, h, c, (-8.6, 1.5, z), a); z += h
    pot(-8.6, 1.5, z, .8, 5)

def book(n, w, d, h, c, loc, a=0):
    """Lying flat: spine towards the reader."""
    for part, size, off, col in (('t', (w, d, .035), (0, 0, h - .035), c), ('b', (w, d, .035), (0, 0, 0), c), ('s', (w, .05, h), (0, -d / 2 + .02, 0), c), ('p', (w - .1, d - .1, h - .07), (0, .03, .035), '#FBF6EA')):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a)); box(n + part, size, (loc[0] + off[0] * ca - off[1] * sa, loc[1] + off[0] * sa + off[1] * ca, loc[2] + off[2]), col, (0, 0, a), .01)

def coffee(x, y):
    """A brass tumbler in its davara: filter coffee, as it should be."""
    S = '#D6A05A'
    lathe('davara', [(.42, 0), (.5, .1), (.62, .42), (.66, .44), (.6, .42), (.46, .1)], (x, y, 0), S, 14, cap=False); lathe('davfloor', [(.47, 0), (.47, .06)], (x, y, .03), '#B98445', 14)
    lathe('tumbler', [(.3, 0), (.36, .85), (.42, .88), (.42, .9), (.35, .87), (.33, .72)], (x, y, .1), S, 14, cap=False); lathe('brew', [(.335, 0), (.335, .02)], (x, y, .8), '#9A6236', 14)

def cup(x, y):
    lathe('cup', [(.36, 0), (.42, 1.0), (.38, 1.0), (.33, .1)], (x, y, 0), '#3D4FB5', 6, cap=False); lathe('cupf', [(.35, 0), (.35, .05)], (x, y, .02), '#262B48', 6)
    for i, (c, L) in enumerate((('#F5BE76', 1.75), ('#D94F4F', 1.6), ('#3D6FD0', 1.85), ('#4C9B70', 1.68))):  # each leans on its own side of the rim
        a = i * math.pi / 2 + .5; pencil(f'cup{i}', (x + .14 * math.cos(a), y + .14 * math.sin(a), .08), c, L, .055, (-7 * math.sin(a), 7 * math.cos(a), 0))

def lamp(x, y):
    G = '#F0B65C'; N = '#262B48'; lathe('lampb', [(.75, 0), (.75, .1), (.3, .2)], (x, y, 0), N, 10); a, b, c = (x, y, .2), (x + .95, y + .35, 2.5), (x - .55, y - .3, 4.35)
    tube('arm1', [a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), b], .06, N); tube('arm2', [b, ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2, (b[2] + c[2]) / 2), c], .06, N)
    lathe('joint', [(.13, -.1), (.13, .1)], b, G, 8, (90, 0, 0)); o = lathe('shade', [(.15, .32), (.28, .07), (.69, -.62), (.72, -.62), (.3, .1), (.17, .36)], c, G, 9, (0, 26, 0))
    lathe('bulb', [(.06, .2), (.2, .02), (.22, -.12), (.1, -.28)], c, '#FFF1CF', 8, (0, 26, 0), emit=3)
    return c

def notebook(x, y):
    """Open wire-bound notebook: two boards, two blocks of real sheets, twin loops through punched holes."""
    for s in (-1, 1):
        gear.slab(f'cover{s}', 2.16, 3.2, .05, .13, (x + s * 1.15, y, 0), '#3146B4', .014, 3, 8)
        for i in range(8):  # sheets show as fine lines along the edge; the last one lies flat for writing
            j = 0 if i == 7 else ((i * 37 % 5) - 2) * .004; gear.slab(f'page{s}{i}', 2.02, 3.02, .0168, .09, (x + s * 1.1 + j, y - j, .055 + i * .0172), '#FCFAF3' if i % 2 else '#E4DDCC', .003, 1, 6)
        for i in range(24): lathe(f'hole{s}{i}', [(.03, 0), (.03, .0015)], (x + s * .18, y - 1.32 + (i // 2) * .24 + (i % 2) * .07, LEAF), '#2A3156', 10)
    for i in range(24):
        v = -1.32 + (i // 2) * .24 + (i % 2) * .07; tube(f'ring{i}', [(.18 * math.cos(math.pi * k / 10), v, .15 + .22 * math.sin(math.pi * k / 10)) for k in range(11)], .015, '#C3CADF', 6, (x, y, 0), 1)
    pencil('pencil', (x - 1.25, y - 2.15, .075), '#F0B65C', 2.3, .075, (90, 0, 97))

def pencil(n, loc, c, L, r, rot):
    """Tip up along its own axis: rubber, band, six painted sides, cut wood, lead."""
    for part, prof, col, k in (('r', [(r * .86, 0), (r * .92, .03), (r * .92, .12)], '#E58A8A', 20), ('b', [(r * .98, .12), (r * .98, .26)], '#C3CADF', 20), ('s', [(r, .26), (r, L - .3)], c, 6), ('w', [(r * .97, L - .3), (r * .3, L - .08)], '#E9C79A', 20), ('l', [(r * .3, L - .08), (.004, L)], '#262B48', 20)): lathe('xxp' + n + part, prof, loc, col, k, rot)

def shelf():
    z, x0, x1 = 5.2, 5.6, 13.0; box('shelf', (x1 - x0, 1.35, .18), ((x0 + x1) / 2, 2.7, z), '#B78559', bevel=.03)
    for x in (x0 + .7, x1 - .7):
        B = '#46518F'; box(f'bra{x}', (.14, 1.05, .07), (x, 2.84, z - .07), B, bevel=.012); box(f'brl{x}', (.14, .07, .95), (x, 3.27, z - 1.0), B, bevel=.012); tube(f'brd{x}', [(x, 2.45, z - .08), (x, 2.8, z - .45), (x, 3.25, z - .85)], .04, B, 8, res=2)
    x = x0 + .35; r = random.Random(2)
    for i, (n, c) in enumerate(HUES):
        w, h = .42, 1.75 + r.random() * .4; tilt = 0; box(f'bk{i}', (w, 1.05, h), (x + w / 2, 2.62, z + .18), c, (0, tilt, 0), .03); box(f'bkp{i}', (w - .1, .96, .02), (x + w / 2, 2.67, z + .18 + h), '#FBF6EA', bevel=0); x += w + .035
    pot(x0 + 7.05, 2.7, z + .18, .75, 6)

def planner():
    x, z = .1, 4.5; box('board', (4.9, .1, 2.6), (x + 2.45, 3.22, z), '#C89A6B', bevel=.03)
    for a, b in (((5.1, .16, .12), (x + 2.45, 3.18, z - .06)), ((5.1, .6, .12), (x + 2.45, 2.98, z + 2.54))): box(f'bf{b[2]}', a, b, '#F3F5FF', bevel=.02)
    for a in (0, 4.9): box(f'bs{a}', (.12, .16, 2.6), (x + a, 3.18, z), '#F3F5FF', bevel=.02)
    for i in range(7):
        c, r = (i, 0) if i < 4 else (i - 4, 1); X, Z = x + .72 + c * 1.16 + r * .35, z + 1.4 - r * 1.2; box(f'day{i}', (.98, .02, 1.02), (X, 3.14, Z), ['#FFFFFF', '#FCEBD3', '#E1E7FF'][i % 3], (0, (i * 37 % 7) - 3, 0), 0); lathe(f'pin{i}', [(.06, 0), (.06, .06)], (X, 3.12, Z + .92), '#D94F4F' if i % 2 else '#3D6FD0', 8, (90, 0, 0))

def lights_string():
    """The wire that carries the light from the bench to the window."""
    pts = WIRE
    tube('fairy', pts, .025, '#262B48', 4, res=8)

def clutter():
    # headphones standing on their cups, front left, close to the camera
    x, y = -9.6, -2.2; N = '#262B48'
    for s in (-1, 1):
        lathe(f'ear{s}', [(.46, 0), (.52, .1), (.46, .3), (.26, .36)], (x + s * .72, y, .52), '#3D4FB5', 9, (0, s * 84, 0)); lathe(f'pad{s}', [(.36, -.16), (.46, -.08), (.44, .02)], (x + s * .72, y, .52), N, 9, (0, s * 84, 0))
    tube('band', [(x - .98, y, .7), (x - .9, y, 1.35), (x, y, 1.95), (x + .9, y, 1.35), (x + .98, y, .7)], .085, N, 8)
    # phone and a block of sticky notes
    box('phone', (.75, 1.5, .08), (-3.05, -2.9, 0), N, (0, 0, 14), .03); box('phones', (.67, 1.4, .006), (-3.05, -2.9, .081), '#8DA2F0', (0, 0, 14), 0)
    for i, c in enumerate(('#A9BAFF', '#FCEBD3', '#FFD27F')): box(f'sticky{i}', (.8, .8, .07), (8.35, 1.35, i * .07), c, (0, 0, -9), 0)

def build():
    desk(); wall(); window(); outside(); sky(); gear.laptop(); books_flat(); coffee(-4.3, .1); cup(-10.6, .9); c = lamp(5.6, 2.5); notebook(*BOOK); gear.bench(); box('plugB', (.075, .075, .19), (12.86, -2.06, .28), '#1F2330', bevel=.01); box('plugA', (.26, .13, .075), (4.67, 1.05, .05), '#262B48', bevel=.015); tube('usbcable', CABLE, .05, '#262B48', 6); shelf(); planner(); clutter(); lights_string(); return c

def lights(mood, c):
    if mood == 'night':
        world('#2A357F', .55); light('SPOT', (c[0], c[1], c[2] - .1), 1500, '#FFC67E', .25, (2.4, -1.2, 0), 118); light('POINT', (c[0] - .1, c[1] - .2, c[2] - .5), 60, '#FFC67E', .3)
        light('AREA', (-10.5, 7, 6), 700, '#9DB2FF', 5, (-8, -2, 0)); light('AREA', (2, -14, 10), 500, '#7F92FF', 9, (2, 2, 2)); light('AREA', (10.5, -4, 9), 260, '#FFC67E', 3, (10, 1, 1)); light('SUN', (0, 0, 20), .55, '#8FA4FF', .1, (6, 14, 0))
    else:
        world('#DCE6FF', .95); light('SUN', (-14, 16, 14), 4.2, '#FFE3B8', .03, (-2, 0, 0)); light('AREA', (-10.5, 5, 5), 900, '#FFF0D8', 5, (0, -2, 0)); light('AREA', (3, -14, 11), 1300, '#EAF0FF', 9, (3, 2, 2))

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; reset(); NIGHT = a[0] == 'night'; c = build(); lights(a[0], c)
    crux((.35, -1.35, 0), 1.75, -4, 'look_guide', 20)
    for i, n in enumerate((7, 1, 6, 8, 4, 5)): box(f'tile{i}', (.62, .62, .26), (-.35 + i * .74 + .6, -3.0, 0), '#FFFFFF', bevel=.05, seg=2)
    v = {'hero': ((-.7, -14.6, 4.3), (-.7, 0, 2.35), 30), 'wide': ((-1.5, -27, 6), (-1.5, 0, 4.2), 34), 'bench': ((10.2, -7, 5), (10.4, 0, .4), 30), 'window': ((-9.4, -9, 4), (-9.8, 3, 3.6), 34)}[a[1]]
    camera(*v); render(a[2], int(a[3]) if len(a) > 3 else 960, int(a[4]) if len(a) > 4 else 600, 24)
