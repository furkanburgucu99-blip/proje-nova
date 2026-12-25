"""silah.bin'e üç silah ekler: 9 Menzilli, 10 Ağır, 11 Magnum. Kaynak: Quaternius Ultimate Guns (CC0) glb dosyaları.
Kullanım: python silah_ek.py ../silah.bin <glb klasörü> <glb okuyucu klasörü>.  Şarjörler burada üretilir. Sonra silah.py çalıştırılır."""
import sys, json, struct
import numpy as np
sys.path.insert(0, sys.argv[3]); from glb import load
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n])[:9]; p = 4 + n
for g in H:
    for q in g['parca']:
        if q:
            for s in (q[0] * 6, q[0] * 3, q[0], q[1] * 6): p += s + (-s % 4)
blob = b[4 + n:p]; D = sys.argv[2]
def kutu(x0, x1, y0, y1, w, egim=0):   # oyun ekseninde kutu: z boyunca x0..x1, y0..y1
    v, nn, t = [], [], []
    for a in range(3):
        for s in (-1, 1):
            o = len(v)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                c = [0, 0, 0]; c[a] = s; c[(a + 1) % 3] = i; c[(a + 2) % 3] = j; y = y0 + (y1 - y0) * (c[1] + 1) / 2
                v.append([c[0] * w / 2, y, x0 + (x1 - x0) * (c[2] + 1) / 2 + (y - y1) * egim]); q = [0, 0, 0]; q[a] = s; nn.append(q)
            t += [[o, o + 1, o + 2], [o, o + 2, o + 3]] if s > 0 else [[o, o + 2, o + 1], [o, o + 3, o + 2]]
    return np.array(v, float), np.array(nn, float), np.array(t)
def silindir(z, y, r, w, k=16):   # tambur: ekseni x
    v, nn, t = [], [], []
    for i in range(k):
        a, c = 2 * np.pi * i / k, 2 * np.pi * (i + 1) / k; P = [[s * w / 2, y + r * np.sin(q), z + r * np.cos(q)] for s, q in ((-1, a), (1, a), (1, c), (-1, c))]; o = len(v); m = (a + c) / 2
        v += P; nn += [[0, np.sin(m), np.cos(m)]] * 4; t += [[o, o + 2, o + 1], [o, o + 3, o + 2]]
        for s in (-1, 1): o = len(v); v += [[s * w / 2, y, z], [s * w / 2, y + r * np.sin(a), z + r * np.cos(a)], [s * w / 2, y + r * np.sin(c), z + r * np.cos(c)]]; nn += [[s, 0, 0]] * 3; t += [[o, o + 1, o + 2] if s < 0 else [o, o + 2, o + 1]]
    return np.array(v, float), np.array(nn, float), np.array(t)
S = [('sniperrifle-3', .15, -.2, -.12, {0: (0x3a3e43, 0), 1: (0x33373c, 0), 2: (0x3f444a, 0), 3: (0x22252a, 3), 4: (0x8c7a58, 3)}, None, [(1, *kutu(-.235, -.165, -.115, .03, .03, .12), 0), (1, *kutu(-.24, -.16, -.123, -.112, .036), 0)]),
     ('assaultrifle-5', .165, .02, .1, {0: (0x3b4045, 0), 1: (0x474c52, 0), 2: (0x4d5a41, 3)}, lambda m, q: m == 2 and q[0].min() > .7 and q[1].min() < 0, [(1, *silindir(-.19, -.075, .072, .075), 0), (1, *kutu(-.225, -.165, -.05, .03, .034), 0), (0, *kutu(-.5, -.485, -.1, .055, .012, -.35), 1), (0, *kutu(-.53, -.36, .035, .075, .05), 0), (0, *kutu(-.69, -.6, .066, .09, .024), 1)]),
     ('pistol-6', .118, .02, .12, {0: (0x9aa1a7, 0), 1: (0x202326, 3), 2: (0x787f86, 0)}, None, [])]
for f, k, gx, gy, col, at, ek in S:
    P = [[[], [], [], [], 0] for _ in range(3)]
    def koy(o, v, nn, t, m): o[0].append(v); o[1].append(nn); o[2].append(np.full(len(v), m)); o[3].append(np.asarray(t).reshape(-1, 3) + o[4]); o[4] += len(v)
    for m, (v, nn, ix, _) in enumerate(load(f'{D}/{f}.glb')):
        ix = np.asarray(ix).reshape(-1, 3); par = np.arange(len(v)); K = {}; R = np.array([K.setdefault(tuple(x), i) for i, x in enumerate(np.round(v, 4))])
        def kok(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        for a, c, d in R[ix]: par[kok(a)] = kok(c); par[kok(c)] = kok(d)
        kk = np.array([kok(R[i]) for i in range(len(v))])
        for r in np.unique(kk):
            s = np.where(kk == r)[0]
            if at and at(m, v[s].T): continue
            y = {o: i for i, o in enumerate(s)}; t = [[y[j] for j in q] for q in ix if kk[q[0]] == r]; q, w = v[s], nn[s]
            koy(P[0], np.stack([q[:, 2] * k, (q[:, 1] - gy) * k, -(q[:, 0] - gx) * k], 1), np.stack([w[:, 2], w[:, 1], -w[:, 0]], 1), t, m)
    for part, v, nn, t, m in ek: koy(P[part], v, nn, t, m)
    h = {'renk': [col.get(i, (0x3a3e43, 0)) for i in range(max(max(int(x.max()) for x in o[2]) for o in P if o[4]) + 1)], 'parca': []}
    for o in P:
        if not o[4]: h['parca'].append(None); continue
        v, nn, m, t = (np.concatenate(x) for x in o[:4]); h['parca'].append([len(v), len(t)]); print(f, len(v), len(t), v.min(0).round(3), v.max(0).round(3))
        for x in (np.round(v * 20000).astype('<i2'), np.round(nn * 127).astype('i1'), m.astype('u1'), t.astype('<u2')): x = x.tobytes(); blob += x + b'\0' * (-len(x) % 4)
    H.append(h)
h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(sys.argv[1], 'wb').write(struct.pack('<I', len(h)) + h + blob)
