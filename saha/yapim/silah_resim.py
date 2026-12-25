"""Silah kartlarının resimleri: silah2.bin'den yandan görünüm. Kullanım: python silah_resim.py ../silah2.bin ../doku"""
import sys, json, struct
import numpy as np
from PIL import Image
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n]); p = 4 + n; W, Y, K = 1440, 480, 1500
def al(t, k):
    global p
    r = np.frombuffer(b, t, k, p); p += r.nbytes + (-r.nbytes % 4); return r
for gi, g in enumerate(H):
    im = np.zeros((Y, W, 4), np.float32); dz = np.full((Y, W), -9.); P = []
    for q in g['parca']:
        if q: v, nn, m, t = al('<i2', q[0] * 3).reshape(-1, 3) / 20000, al('i1', q[0] * 3).reshape(-1, 3) / 127, al('u1', q[0]), al('<u2', q[1] * 3).reshape(-1, 3); P.append((v, nn, m, t))
    if gi in (5, 6, 7, 8): continue
    A = np.concatenate([x[0] for x in P]); lo, hi = A.min(0), A.max(0); k = min((W - 40) / (hi[2] - lo[2]), (Y - 40) / (hi[1] - lo[1]), K * (1.45 if gi in (4, 11) else 1)); ox, oy = W / 2 + (lo[2] + hi[2]) / 2 * k, Y / 2 + (lo[1] + hi[1]) / 2 * k
    for v, nn, m, t in P:
        for a in t:
            x, y = ox - v[a, 2] * k, oy - v[a, 1] * k; x0, x1, y0, y1 = int(max(x.min(), 0)), int(min(x.max() + 1, W - 1)), int(max(y.min(), 0)), int(min(y.max() + 1, Y - 1)); D = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
            if abs(D) < 1e-9: continue
            X, Z = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); a0 = ((y[1] - y[2]) * (X - x[2]) + (x[2] - x[1]) * (Z - y[2])) / D; a1 = ((y[2] - y[0]) * (X - x[2]) + (x[0] - x[2]) * (Z - y[2])) / D; a2 = 1 - a0 - a1; s = (a0 >= -.001) & (a1 >= -.001) & (a2 >= -.001); d = a0 * v[a[0], 0] + a1 * v[a[1], 0] + a2 * v[a[2], 0]; s &= d > dz[Z, X]
            if not s.any(): continue
            N = a0[..., None] * nn[a[0]] + a1[..., None] * nn[a[1]] + a2[..., None] * nn[a[2]]; N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-6; L = .55 + .75 * np.clip(N @ np.array([.55, .78, .3]), 0, 1) + .5 * np.clip(N @ np.array([.45, .85, -.2]), 0, 1) ** 12
            h = g['renk'][m[a[0]]][0]; c = np.array([h >> 16, h >> 8 & 255, h & 255]) * .85 + 34; dz[Z[s], X[s]] = d[s]; im[Z[s], X[s], :3] = np.clip(c * L[s][:, None], 0, 255); im[Z[s], X[s], 3] = 255
    w = gi if gi < 6 else gi - 2; im[..., :3] *= im[..., 3:] / 255; r = Image.fromarray(im.astype('u1'), 'RGBa').resize((W // 4, Y // 4), Image.LANCZOS).convert('RGBA'); r.save(f'{sys.argv[2]}/s{w}.webp', quality=82)
