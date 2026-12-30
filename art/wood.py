"""Draws the desk's wood: rings cut along the grain, pores and a slow colour drift. Seamless. Blender -b -P wood.py"""
import numpy as np, os, bpy
N = 1024; r = np.random.default_rng(4); fx = np.fft.fftfreq(N)[None, :] * N; fy = np.fft.fftfreq(N)[:, None] * N
def noise(sx, sy, power=1.6):  # sx, sy: how many features across each way
    f = np.sqrt((fx / sx) ** 2 + (fy / sy) ** 2); a = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) / (1 + f ** 2) ** power).real; a -= a.mean(); return a / a.std()
y = np.arange(N)[:, None] / N; warp = noise(1.2, 3) * .055 + noise(3, 9) * .012; u = (y + warp) * 15
ring = u % 1; ring = np.where(ring < .82, (ring / .82) ** 2.2, 1 - (ring - .82) / .18); fibre = noise(5, 210, 1.2); pore = np.clip(noise(16, 330, 1.1) - 1.55, 0, 1.2); drift = noise(1.5, 2)
v = .80 - .17 * ring + .035 * fibre + .035 * drift - .16 * pore; v = np.clip(v, 0, 1)[..., None]
dark, light = np.array([.40, .235, .135]), np.array([.80, .575, .385]); t = np.clip((v - .42) / .5, 0, 1); c = dark + (light - dark) * t
o = np.ones((N, N, 4), np.float32); o[..., :3] = c; i = bpy.data.images.new('w', N, N); i.pixels.foreach_set(o.ravel()); i.filepath_raw = os.path.dirname(os.path.abspath(__file__)) + '/out/wood.png'; i.file_format = 'PNG'; i.save()
