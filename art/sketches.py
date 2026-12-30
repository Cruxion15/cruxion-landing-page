"""Quick direction stills A (street) and B (climb). C is room.py. Blender -b -P sketches.py -- A out.png"""
import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
which, out = sys.argv[sys.argv.index('--') + 1:][:2]; reset(); R = random.Random(4)
if which == 'A':  # the sign-in street in 3D: everything in town runs on something you learn
    box('road', (60, 60, .1), (0, 0, -.1), '#2A3170', bevel=0); box('walk', (60, 5, .25), (0, 3.5, 0), '#55609F')
    for i in range(9):
        w, h, x = 3 + R.random() * 1.6, 4 + R.random() * 5, -16 + i * 4.3
        box(f'b{i}', (w, 4, h), (x, 8, 0), R.choice(['#3B468F', '#4A57A8', '#5F6DBE', '#2F3876']), bevel=.08)
        for a in range(2):
            for b in range(int(h // 1.5)): box(f'w{i}{a}{b}', (.7, .1, .8), (x - .8 + a * 1.6, 5.98, .9 + b * 1.4), '#FFD48A' if R.random() < .35 else '#1C2354', emit=2 if R.random() < .3 else 0)
    for i in range(5):
        x = -12 + i * 6; lathe(f'p{i}', [(.12, 0), (.07, 3.6)], (x, 1.6, .2), '#171B36', 6); lathe(f'l{i}', [(.1, 0), (.4, .3), (.25, .7)], (x, 1.6, 3.7), '#FFD48A', 6, emit=6); light('POINT', (x, 1.3, 3.8), 160, '#FFC878', .3)
    lathe('hill', [(26, 0), (12, 9), (0.1, 14)], (6, 40, 0), ['#37448E', '#303C82'], 7)
    crux((1.6, -1, 0), 2.2, -12, 'walk', 8); world('#27306F', .7); light('SUN', (0, 0, 9), 1.1, '#A9BAFF', .2, (4, 9, 0)); camera((-1.5, -13, 3.4), (-1.2, 2, 3), 34)
else:  # floating steps: learning as a climb
    for i in range(12):
        a = i * .55; x, y, z = 5 * math.cos(a) + 2, 5 * math.sin(a) + 6, i * .75 - 2
        lathe(f's{i}', [(.2, -1.6), (.9, -.5), (1.2, 0)], (x, y, z), ['#A9BAFF', '#8DA2F0', '#C7D3FF'], 6, turn=R.random()); box(f't{i}', (.9, .9, .25), (x, y, z), '#F5BE76' if i == 11 else '#FFFFFF')
    crux((2 + 5 * math.cos(-.0), 6 + 0, -1.75), 1.9, -10, 'cheer', 14); world('#C7D3FF', .9); light('SUN', (-6, -9, 12), 3, '#FFE9C8', .15, (2, 6, 0)); camera((-.5, -12, 3), (0, 6, 2), 36)
render(out, 960, 600, 20)
