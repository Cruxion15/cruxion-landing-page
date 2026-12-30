"""The Cruxion room: one long study desk at night or in the morning. 1 unit = 10 cm, desk top at z = 0, wall at y = 3.4.
Everything in the baked set is built here; moving things (Crux, number tiles, LED glow) live in the site."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *

WALL = ['#AFBDF6', '#A5B4F2', '#B9C5F9', '#9DADEE', '#AAB8F4']; WOOD = ['#B78559', '#AE7C51', '#BF8E62', '#A87649']
HUES = [('Python from zero', '#2A6147'), ('C from zero', '#0D6460'), ('DSA from zero', '#3146B4'), ('SQL from zero', '#7A3170'), ('DSA for interviews', '#5A4392'), ('System Design', '#235478'), ('AI Engineering', '#3A3B7A'),
        ('Arduino from zero', '#93500F'), ('Basic Electrical', '#8E303D'), ('Aptitude', '#47632A'), ('Interview questions', '#8A3F5C')]
CABLE = [(4.1, 1.0, .06), (4.6, 1.7, .06), (5.6, 2.35, .06), (7.0, 2.2, .06), (8.6, 1.5, .06), (9.15, .85, .1), (9.4, .42, .24)]
NIGHT = 1
WIRE = [(11.6, .67, .3), (13.0, 2.2, .45), (13.35, 3.2, 3), (13.2, 3.15, 7.75), (10.4, 3.1, 7.65), (7.6, 3.1, 7.95), (5.0, 3.1, 7.6), (2.4, 3.1, 8.0), (-.4, 3.1, 7.7), (-3.4, 3.1, 8.1), (-6.6, 3.1, 8.75), (-9.6, 3.05, 7.9), (-10.4, 2.8, 6.9)]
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
    for s, x in ((-1, x0 - .5), (1, x1 + .5)):  # curtains, folded
        v, f = [], []; n = 9
        for i in range(n + 1):
            for z in (0, h + .5): v.append((x - .7 + 1.4 * i / n, 2.95 + (.16 if i % 2 else -.16), z0 - .5 + z))
        f = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]; mesh(f'curtain{s}', v, f, ['#3D4FB5', '#4658C2'])
    tube('rail', [(x0 - 1.6, 2.95, z1 + .15), (cx, 2.95, z1 + .15), (x1 + 1.6, 2.95, z1 + .15)], .06, '#262B48')
    pot(x0 + 1.0, 2.75, z0 - .05, 1.0, 3)

def pot(x, y, z, s, seed):
    r = random.Random(seed); lathe(f'pot{seed}', [(.26 * s, 0), (.38 * s, .55 * s), (.42 * s, .55 * s), (.42 * s, .66 * s), (.34 * s, .66 * s)], (x, y, z), ['#D98A5B', '#CC7D4F', '#E0966A'], 8)
    for i in range(9):
        a = i * 2.4; L = (.8 + r.random() * .5) * s; o = .25 + r.random() * .45
        v = [(0, 0, 0), (.11 * s, L * .3 * o, L * .5), (0, L * o * .9, L), (-.11 * s, L * .3 * o, L * .5), (0, L * .3 * o + .06, L * .47)]
        mesh(f'leaf{seed}{i}', v, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], ['#3E8A62', '#4C9B70', '#2F7552'], (x, y, z + .6 * s), (0, 0, math.degrees(a)))

def outside():
    """Seen through the window: the campus across the street, then hills. Built far behind the wall."""
    box('ground', (70, 60, .2), (-12, 36, -6.2), '#6C7BC9', bevel=0); r = random.Random(7)
    def block(n, x, y, w, d, h, c):
        x -= 3
        box(n, (w, d, h), (x, y, -6), c, bevel=.06); box(n + 'top', (w + .4, d + .4, .35), (x, y, -6 + h), '#DCE3FF', bevel=.04)
        for a in range(int(w // 1.3)):
            for b in range(int(h // 1.5)):
                lit = r.random() < .55; box(f'{n}w{a}{b}', (.62, .08, .8), (x - w / 2 + .9 + a * 1.25, y - d / 2 - .02, -5.2 + b * 1.45), '#FFD48A' if lit else '#33408F', bevel=0, emit=NIGHT * 1.6 if lit else 0)
    block('campus', -13.5, 22, 13, 5, 9.5, '#8E9DE8'); block('campusR', -3.5, 24, 7, 5, 7, '#7F8FDF'); block('campusL', -25, 24, 9, 5, 6.5, '#7F8FDF')
    lathe('clock', [(1.5, 0), (1.5, 3.4), (1.9, 3.5), (0.05, 5.6)], (-16.5, 21, 3.2), '#A9B6F3', 4, turn=.5); lathe('face', [(.75, 0), (.75, .1)], (-16.5, 19.9, 5), '#FFF3DA', 12, (90, 0, 0))
    for i in range(12):
        x, y = -30 + i * 3.3 + r.random(), 14 + r.random() * 4; s = 1 + r.random() * .7
        lathe(f'tr{i}', [(.16, 0), (.12, 1.4)], (x, y, -6), '#6A4A33', 5); lathe(f'tt{i}', [(.3 * s, 0), (1.1 * s, .7 * s), (.8 * s, 1.9 * s), (.05, 2.7 * s)], (x, y, -4.8), ['#3E8A62', '#4C9B70', '#2F7552'], 6)
    for i, x in enumerate((-22, -10, 0)): lathe(f'hill{i}', [(20, 0), (11, 8 + i), (.1, 12 + i * 2)], (x, 62 + i * 5, -6), ['#7C8BDB', '#8796E3', '#7281D2'], 7, turn=i * .3)

def sky():
    box('skyplane', (260, .1, 90), (-12, 95, -14), '#8CA0F0' if not NIGHT else '#27306F', bevel=0, emit=.9 if not NIGHT else .5)
    lathe('moon', [(.1, 0), (1.9, .3), (2.5, 1.2)], (-20.5, 60, 13), ['#FFF3DA', '#F4E3C1', '#EBD7AE'], 9, (90, 0, 0), emit=1.1)
    r = random.Random(5)
    for i in range(6):
        for k in range(3): lathe(f'cl{i}{k}', [(.3, 0), (1.6 - k * .3, .5), (1.2 - k * .2, 1.3), (.2, 1.8)], (-44 + i * 11 + k * 1.7 + r.random() * 2, 56, 8 + r.random() * 9), ['#DCE3FF', '#E9EEFF', '#CFD8FF'] if not NIGHT else ['#3F4B9C', '#4754A8', '#384390'], 7)

def laptop():
    x, y = 2.7, .7; M = '#D9DEF0'
    box('lap_base', (3.7, 2.5, .13), (x, y, .03), M, bevel=.03, seg=2); box('lap_deck', (3.3, 1.15, .01), (x, y + .48, .155), '#B4BDDC', bevel=0)
    for r in range(4):
        for c in range(12): box(f'key{r}{c}', (.235, .225, .035), (x - 1.485 + c * .27, y + .88 - r * .27, .16), '#262B48', bevel=.012)
    box('pad', (1.15, .72, .008), (x, y - .72, .158), '#C2CAE4', bevel=0)
    box('lap_lid', (3.7, .1, 2.42), (x, y + 1.28, .14), M, (-11, 0, 0), .03, seg=2); box('lap_bezel', (3.58, .02, 2.3), (x, y + 1.225, .2), '#171B36', (-11, 0, 0), .01)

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
    """A steel tumbler in its davara: filter coffee, as it should be."""
    S = ['#C9D0E6', '#BAC3DE', '#D8DEF0']
    lathe('davara', [(.42, 0), (.5, .1), (.62, .42), (.66, .44), (.6, .42), (.46, .1)], (x, y, 0), S, 14, cap=False); lathe('davfloor', [(.47, 0), (.47, .06)], (x, y, .03), '#A9B3D2', 14)
    lathe('tumbler', [(.3, 0), (.36, .85), (.42, .88), (.42, .9), (.35, .87), (.33, .72)], (x, y, .1), S, 14, cap=False); lathe('brew', [(.335, 0), (.335, .02)], (x, y, .8), '#9A6236', 14)

def cup(x, y):
    lathe('cup', [(.36, 0), (.42, 1.0), (.38, 1.0), (.33, .1)], (x, y, 0), ['#3D4FB5', '#4658C2', '#3547A8'], 6, cap=False); lathe('cupf', [(.35, 0), (.35, .05)], (x, y, .02), '#262B48', 6)
    for i, (c, a, b) in enumerate((('#F5BE76', 9, 4), ('#D94F4F', -8, 7), ('#F3F5FF', 3, -10), ('#4C9B70', -12, -6))): lathe(f'pen{i}', [(.045, 0), (.045, 1.5), (.01, 1.68)], (x + .1 * math.sin(i * 1.7), y + .1 * math.cos(i * 1.7), .08), c, 6, (a, b, 0))

def lamp(x, y):
    G = '#F0B65C'; N = '#262B48'; lathe('lampb', [(.75, 0), (.75, .1), (.3, .2)], (x, y, 0), N, 10); a, b, c = (x, y, .2), (x + .95, y + .35, 2.5), (x - .55, y - .3, 4.35)
    tube('arm1', [a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), b], .06, N); tube('arm2', [b, ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2, (b[2] + c[2]) / 2), c], .06, N)
    lathe('joint', [(.13, -.1), (.13, .1)], b, G, 8, (90, 0, 0)); o = lathe('shade', [(.72, -.62), (.3, .1), (.17, .36)], c, [G, '#E8A84A', '#F6C473'], 9, (0, 26, 0), cap=False)
    lathe('bulb', [(.06, .2), (.2, .02), (.22, -.12), (.1, -.28)], c, '#FFF1CF', 8, (0, 26, 0), emit=3)
    return c

def notebook(x, y):
    """Open notebook; the right page is where the site writes."""
    a = 0
    for s in (-1, 1):
        v = []; n = 7  # pages curve up from the spine
        for i in range(n + 1):
            u = i / n; h = .06 + .13 * math.sin(math.pi * min(1, u * 1.15)) * (1 - u * .55)
            for yy in (-1.55, 1.55): v.append((s * u * 2.1, yy, h))
        f = [((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) if s > 0 else (2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i)) for i in range(n)]; mesh(f'page{s}', v, f, '#FCFAF3', (x, y, .03))
        box(f'cover{s}', (2.2, 3.26, .05), (x + s * 1.11, y, 0), '#3D4FB5', bevel=.015); box(f'under{s}', (2.08, 3.08, .05), (x + s * 1.05, y, .045), '#EFE9DA', bevel=.01)
    for i in range(11): v = -1.35 + i * .27; tube(f'ring{i}', [(-.1, v, .06), (0, v, .24), (.1, v, .06)], .018, '#8892B8', 4, (x, y, 0), 3)
    lathe('pencil', [(.0, 0), (.07, .2), (.07, 2.0), (.07, 2.12), (.07, 2.3)], (x - 1.9, y - 1.95, .08), '#F0B65C', 6, (90, 0, 78))

def bench(x, y):
    """Arduino, breadboard, LED, button. Pins are where they are on the real ones, near enough to recognise."""
    box('mat', (5.2, 3.3, .04), (x + .6, y, 0), '#2F6F5C', bevel=.03)
    box('uno', (1.55, 1.2, .07), (x - .9, y + .35, .12), '#2468B8', bevel=.015); box('usb', (.38, .34, .24), (x - 1.6, y + .6, .17), '#C9D0E6'); box('jack', (.4, .28, .24), (x - 1.55, y, .17), '#171B36'); box('chip', (.72, .17, .08), (x - .55, y + .13, .19), '#171B36')
    box('hdrT', (1.1, .1, .17), (x - .7, y + .87, .19), '#171B36'); box('hdrB', (.9, .1, .17), (x - .6, y - .16, .19), '#171B36'); lathe('xtal', [(.07, 0), (.07, .09)], (x - 1.1, y + .3, .19), '#C9D0E6', 8)
    bx, by = x + 1.75, y; box('bread', (2.5, 1.7, .2), (bx, by, .05), '#F6F7FC', bevel=.02); box('gutter', (2.3, .07, .01), (bx, by, .245), '#C6CCDF', bevel=0)
    for c, yy in (('#D94F4F', .77), ('#3D6FD0', .53), ('#D94F4F', -.53), ('#3D6FD0', -.77)): box(f'rail{yy}', (2.3, .018, .006), (bx, by + yy, .25), c, bevel=0)
    v, f = [], []
    for i in range(22):
        for yy in (.71, .6, .42, .34, .26, .18, .1, -.1, -.18, -.26, -.34, -.42, -.6, -.71):
            X, Y = bx - 1.1 + i * .105, by + yy; k = len(v); v += [(X - .018, Y - .018, 0), (X + .018, Y - .018, 0), (X + .018, Y + .018, 0), (X - .018, Y + .018, 0)]; f.append((k, k + 1, k + 2, k + 3))
    mesh('holes', v, f, '#8089A8', (0, 0, .2525))
    for i, (x0, c) in enumerate(((-.12, '#D9DEF0'), (.0, '#D9DEF0'))): tube(f'leg{i}', [(bx + .55 + x0, by + .3, .2), (bx + .55 + x0, by + .3, .5)], .014, c, 4)
    box('btn', (.34, .34, .14), (bx - .45, by - .02, .25), '#262B48', bevel=.02); lathe('btncap', [(.12, 0), (.12, .08)], (bx - .45, by - .02, .39), '#D94F4F', 10)
    tube('res', [(bx + .1, by + .3, .26), (bx + .13, by + .3, .36), (bx + .38, by + .3, .36), (bx + .41, by + .3, .26)], .012, '#C9D0E6', 4); lathe('resb', [(.045, 0), (.055, .04), (.04, .1), (.055, .16), (.045, .2)], (bx + .16, by + .3, .36), ['#E3C08F', '#93500F', '#D94F4F'], 8, (0, 90, 0))
    for n, c, a, b, h in (('j1', '#D94F4F', (x - .45, y + .87), (bx + .1, by + .42), .75), ('j2', '#262B48', (x - .75, y - .16), (bx + .55, by - .6), .6), ('j3', '#F0B65C', (x - .3, y + .87), (bx - .45, by + .26), .95)):
        tube(n, [(*a, .3), (a[0] + (b[0] - a[0]) * .25, a[1] + (b[1] - a[1]) * .25 + .1, h), (a[0] + (b[0] - a[0]) * .75, a[1] + (b[1] - a[1]) * .75, h * .95), (*b, .24)], .032, c, 6)
    tube('usbcable', CABLE, .05, '#262B48', 6)

def shelf():
    z, x0, x1 = 5.2, 5.6, 13.0; box('shelf', (x1 - x0, 1.35, .18), ((x0 + x1) / 2, 2.7, z), '#B78559', bevel=.03)
    for x in (x0 + .7, x1 - .7): mesh(f'br{x}', [(-.06, 0, 0), (.06, 0, 0), (.06, -1, 0), (-.06, -1, 0), (-.06, 0, -.8), (.06, 0, -.8)], [(0, 1, 2, 3), (0, 3, 4), (1, 5, 2), (3, 2, 5, 4), (0, 4, 5, 1)], '#262B48', (x, 3.35, z))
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

def certificate():
    x, z = -6.6, 5.8; box('cf', (3.1, .14, 2.3), (x, 3.2, z), '#262B48', bevel=.04); box('cp', (2.8, .02, 2.0), (x, 3.12, z + .15), '#FCFAF3', bevel=0)

def lights_string():
    """The wire that carries the light from the bench to the window."""
    pts = WIRE
    tube('fairy', pts, .025, '#262B48', 4, res=8)

def clutter():
    # headphones standing on their cups, front left, close to the camera
    x, y = -9.6, -2.2; N = '#262B48'
    for s in (-1, 1):
        lathe(f'ear{s}', [(.46, 0), (.52, .1), (.46, .3), (.26, .36)], (x + s * .72, y, .52), ['#3D4FB5', '#4658C2'], 9, (0, s * 84, 0)); lathe(f'pad{s}', [(.36, -.16), (.46, -.08), (.44, .02)], (x + s * .72, y, .52), N, 9, (0, s * 84, 0))
    tube('band', [(x - .98, y, .7), (x - .9, y, 1.35), (x, y, 1.95), (x + .9, y, 1.35), (x + .98, y, .7)], .085, N, 8)
    # phone, sticky notes, a college ID on its lanyard, two crumpled first tries
    box('phone', (.75, 1.5, .08), (-3.05, -2.9, 0), N, (0, 0, 14), .03); box('phones', (.67, 1.4, .006), (-3.05, -2.9, .081), '#8DA2F0', (0, 0, 14), 0)
    for i, c in enumerate(('#F9CF95', '#A9BAFF', '#FCEBD3')): box(f'sticky{i}', (.9, .9, .05), (4.9 + i * .05, -2.7 + i * .04, i * .05), c, (0, 0, 8 - i * 7), 0)
    box('id', (.85, 1.2, .03), (-1.2, 1.6, .01), '#FFFFFF', (0, 0, -24), .01); box('idh', (.85, .3, .004), (-1.02, 2.0, .041), '#3146B4', (0, 0, -24), 0); box('idp', (.34, .4, .004), (-1.2, 1.62, .041), '#A9BAFF', (0, 0, -24), 0)
    tube('lanyard', [(-.96, 2.15, .04), (-.5, 2.8, .05), (.4, 2.75, .04), (.55, 2.1, .04), (-.1, 1.9, .05), (-.94, 2.18, .06)], .035, '#D94F4F', 4)
    r = random.Random(3)
    for i, (x, y, q) in enumerate(((13.6, -2.6, .34), (14.4, -1.7, .28), (-12.4, -1.6, .3))):
        o = lathe(f'ball{i}', [(.1 * q, 0), (.8 * q, .35 * q), (q, .95 * q), (.75 * q, 1.6 * q), (.1 * q, 1.95 * q)], (x, y, 0), ['#FCFAF3', '#EDE8DA', '#F6F1E4'], 7)
        for v in o.data.vertices: v.co += Vector([(r.random() - .5) * .3 * q for _ in 'xyz']); v.co.z = max(0, v.co.z)

def build():
    desk(); wall(); window(); outside(); sky(); laptop(); books_flat(); coffee(-2.15, -.9); cup(-10.6, .9); c = lamp(5.15, 1.9); notebook(6.6, -1.0); bench(11.1, -.2); shelf(); planner(); certificate(); clutter(); lights_string(); return c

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
