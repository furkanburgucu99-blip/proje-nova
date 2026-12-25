"""Dört asker: kırışan üniforma, dört yüz, dört teçhizat takımı -> kisi.bin.  Kaynak beden: MakeHuman (CC0).
Çalıştırma: Blender'ın bpy'si ile, içinde kay/ (base.obj, *.target, default.mhskel, default_weights.mhw) olan klasörde: python kisi.py çıktı.bin"""
import bpy, bmesh, sys, os, json, struct, random
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ortak.py')).read())
rs = np.random.RandomState(7)
KE = ['kalca', 'bel', 'sirt', 'gogus', 'boyun', 'bas'] + [x + d for d in 'LR' for x in ('omuz', 'kol', 'on', 'el', 'but', 'kaval', 'ayak', 'parmak')]; ix = KE.index
def kem(n):
    d = 'L' if n.endswith('.L') else 'R'; b = n.split('.')[0]
    for a, k in (('root', 'kalca'), ('pelvis', 'kalca'), ('spine05', 'bel'), ('spine04', 'bel'), ('spine03', 'sirt'), ('spine0', 'gogus'), ('breast', 'gogus'), ('neck', 'boyun')):
        if b.startswith(a): return k
    for a, k in (('clavicle', 'omuz'), ('shoulder', 'omuz'), ('upperarm', 'kol'), ('lowerarm', 'on'), ('wrist', 'el'), ('finger', 'el'), ('metacarpal', 'el'), ('upperleg', 'but'), ('lowerleg', 'kaval'), ('foot', 'ayak'), ('toe', 'parmak')):
        if b.startswith(a): return k + d
    return 'bas'
head = {'kalca': 'root', 'bel': 'spine05', 'sirt': 'spine03', 'gogus': 'spine02', 'boyun': 'neck01', 'bas': 'head', 'omuz': 'clavicle', 'kol': 'upperarm01', 'on': 'lowerarm01', 'el': 'wrist', 'but': 'upperleg01', 'kaval': 'lowerleg01', 'ayak': 'foot', 'parmak': 'toe2-1'}
V0 = yukle(YUZ['genc']); P = np.array([J(V0, head[k] if k in head else head[k[:-1]] + '.' + k[-1]) for k in KE])
W = np.zeros((len(V0), len(KE))); YW = {}
for b, l in json.load(open(K + 'default_weights.mhw'))['weights'].items():
    for v, w in l: W[int(v), ix(kem(b))] += w
    YW[b] = {int(v): w for v, w in l}
W /= W.sum(1, keepdims=True) + 1e-9

# ---- ağ yardımcıları ---- her parça: (v, n, t, renk, takım, kumaş)
def normal(v, t):
    n = np.zeros_like(v); c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for k in range(3): np.add.at(n, t[:, k], c)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def al(bm):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.index_update()
    v = np.array([x.co[:] for x in bm.verts]); t = np.array([[a.index for a in f.verts] for f in bm.faces]); bm.free(); return v, t
def ver(v, f):
    bm = bmesh.new(); q = [bm.verts.new(x) for x in v]
    for a in f:
        try: bm.faces.new([q[i] for i in a])
        except ValueError: pass
    return bm
def kutu(w, h, d, r=.008, s=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts); bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=min(r, .49 * min(w, h, d)), segments=s, profile=.6, affect='EDGES'); return al(bm)
def silin(r, h, k=14, r2=None, pah=.15):
    r2 = r if r2 is None else r2; Y = [-h / 2, -h / 2 + r * pah, h / 2 - r2 * pah, h / 2]; R = [r * (1 - pah), r, r2, r2 * (1 - pah)]; v = [(q * np.cos(2 * np.pi * i / k), y, q * np.sin(2 * np.pi * i / k)) for y, q in zip(Y, R) for i in range(k)]
    f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(3) for i in range(k)] + [tuple(range(k)), tuple(range(3 * k, 4 * k))]; return al(ver(v, f))
def boru(pts, r, k=8):   # noktalar boyunca boru (kablo, kayış kenarı, atkı)
    p = np.array(pts, float); R = np.broadcast_to(r, len(p)); v = []; u = np.array([.13, .97, .2])
    for i in range(len(p)):
        d = p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, u); a /= np.linalg.norm(a); b = np.cross(d, a); v += [p[i] + R[i] * (a * np.cos(q) + b * np.sin(q)) for q in np.arange(k) * 2 * np.pi / k]
    f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(p) - 1) for i in range(k)] + [tuple(range(k)), tuple(range((len(p) - 1) * k, len(p) * k))]; return al(ver(v, f))
def kabuk(v, f, kal, hedef=0, yum=0, sub=0):   # açık yüzeye kalınlık verir
    me = bpy.data.meshes.new('k'); me.from_pydata([tuple(x) for x in v], [], [tuple(int(i) for i in a) for a in f]); me.validate(); o = bpy.data.objects.new('k', me); bpy.context.collection.objects.link(o)
    if sub: m = o.modifiers.new('u', 'SUBSURF'); m.levels = sub
    if yum: m = o.modifiers.new('s', 'SMOOTH'); m.iterations = yum
    if kal: m = o.modifiers.new('k', 'SOLIDIFY'); m.thickness = kal; m.offset = 1
    if hedef: m = o.modifiers.new('d', 'DECIMATE'); bpy.context.view_layer.update(); n = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); n.calc_loop_triangles(); m.ratio = min(1, hedef / max(1, len(n.loop_triangles)))
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); x = e.to_mesh(); x.calc_loop_triangles(); r = np.array([q.co[:] for q in x.vertices]), np.array([q.vertices[:] for q in x.loop_triangles]); bpy.data.objects.remove(o); return r
def hex3(h): return np.array([h >> 16, h >> 8 & 255, h & 255]) / 255
def koy(L, vt, renk, takim=0, kumas=1, yer=None, don=None, olc=None, n=None):
    v, t = vt; v = np.array(v, float)
    if olc is not None: v = v * olc
    if don is not None: v = v @ np.array(don.to_matrix() if hasattr(don, 'to_matrix') else don).T
    if yer is not None: v = v + np.array(yer)
    nn = normal(v, t) if n is None else n; c = renk if isinstance(renk, np.ndarray) and renk.ndim == 2 else np.tile(hex3(renk), (len(v), 1)); L.append((v, nn, np.array(t), c, np.full(len(v), takim, float) if np.isscalar(takim) else takim, np.full(len(v), kumas, float))); return v
def topla(L):
    o = 0; T = []
    for x in L: T.append(x[2] + o); o += len(x[0])
    return [np.concatenate([x[i] for x in L]) if i != 2 else np.concatenate(T) for i in range(6)]
def golge(v, n, t, dunya, uz=.22, N=48):   # köşe başına kapanma: ışın atıp boşluğu sayar
    B = BVHTree.FromPolygons([tuple(x) for x in dunya[0]], [tuple(int(i) for i in f) for f in dunya[1]]); r = np.random.RandomState(3); u = r.normal(size=(N, 3)); u /= np.linalg.norm(u, axis=1, keepdims=True); o = np.zeros(len(v))
    for i in range(len(v)):
        d = u + n[i] * 1.02; d /= np.linalg.norm(d, axis=1, keepdims=True); b = Vector(v[i] + n[i] * .0025); s = 0
        for q in d:
            h = B.ray_cast(b, Vector(q), uz)[3]
            if h is not None: s += 1 - h / uz * .6
        o[i] = 1 - s / N
    return o

# ---- üniforma ----
def uniforma():
    F = [f for f in G['helper-tights'] if W[f][:, [ix('elL'), ix('elR')]].sum() / len(f) < .35 and V0[f][:, 1].mean() < 1.56]; ids = np.unique(np.concatenate(F)); mp = {a: i for i, a in enumerate(ids)}
    me = bpy.data.meshes.new('u'); me.from_pydata(V0[ids].tolist(), [], [[mp[a] for a in f] for f in F]); o = bpy.data.objects.new('u', me); bpy.context.collection.objects.link(o)
    for k in KE: o.vertex_groups.new(name=k)
    for a, i in mp.items():
        for k in np.nonzero(W[a])[0]: o.vertex_groups[int(k)].add([i], float(W[a, k]), 'REPLACE')
    m = o.modifiers.new('u', 'SUBSURF'); m.levels = 2; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); x = e.to_mesh(); x.calc_loop_triangles(); v = np.array([q.co[:] for q in x.vertices]); w = np.zeros((len(v), len(KE))); T = np.array([q.vertices[:] for q in x.loop_triangles])
    for q in x.vertices:
        for g in q.groups: w[q.index, g.group] = g.weight
    bpy.data.objects.remove(o); w /= w.sum(1, keepdims=True) + 1e-9; E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
    def yumusat(a, k, m=None, f=.5):
        for _ in range(k):
            s = np.zeros_like(a); c = np.zeros(len(a)); np.add.at(s, E[:, 0], a[E[:, 1]]); np.add.at(s, E[:, 1], a[E[:, 0]]); np.add.at(c, E[:, 0], 1); np.add.at(c, E[:, 1], 1); b = a + (s / c[:, None] - a) * f; a = b if m is None else np.where(m[:, None], b, a)
        return a
    y = v[:, 1]; sd = np.where(v[:, 0] > 0, 0, 1); bacak = w[:, [ix(a + d) for a in ('but', 'kaval', 'ayak', 'parmak') for d in 'LR']].sum(1) + (y < .97) * .5 > .5; kol = w[:, [ix(a + d) for a in ('kol', 'on') for d in 'LR']].sum(1) > .5; bot = bacak & (y < .2)
    v = yumusat(v, 14, ~bot); v = yumusat(v, 8, bot & (y < .13)); renk = np.zeros((len(v), 3)); kumas = np.ones(len(v)); out = v.copy()
    kesit = lambda y, l: np.interp(y, *zip(*sorted(l))); PACA = [(.95, .118), (.8, .108), (.62, .094), (.52, .088), (.42, .09), (.3, .087), (.235, .092), (.2, .074), (.16, .06), (.1, .056)]
    for d, D in enumerate('LR'):
        # bacak: eksenden en az paça yarıçapı kadar uzak, diz ve bilekte kırışık
        A, B2, C = P[ix('but' + D)], P[ix('kaval' + D)], P[ix('ayak' + D)]; s = bacak & (sd == d) & (y > .075) & (y < .93); q = v[s]; up = q[:, 1] > B2[1]; t = np.where(up, (A[1] - q[:, 1]) / (A[1] - B2[1]), (B2[1] - q[:, 1]) / (B2[1] - C[1])); t = np.clip(t, 0, 1)[:, None]; ek = np.where(up[:, None], A + (B2 - A) * t, B2 + (C - B2) * t); r = q - ek; r[:, 1] = 0; R = np.linalg.norm(r, axis=1); h = q[:, 1]; fi = np.arctan2(r[:, 2], r[:, 0] * (1 if d == 0 else -1))
        diz = np.exp(-((h - .5) / .085) ** 2); bil = np.exp(-((h - .25) / .05) ** 2); kas = np.exp(-((h - .86) / .07) ** 2); arka = .55 - .45 * np.sin(fi)
        kir = .0062 * diz * arka * np.sin(h * 150 + 1.6 * np.sin(fi * 2 + d)) + .0075 * bil * np.sin(h * 165 + 2 * np.sin(fi + 1 + d)) + .0055 * kas * np.sin(h * 95 + 2.6 * np.cos(fi)) + .0028 * np.sin(h * 46 + 3 * np.sin(fi * 2 + 2 * d) + 2 * np.cos(h * 17)); kir *= (h > .2)
        w0 = kesit(h, PACA); yr = np.maximum(R + .008, w0) if True else R; yr = np.where(h < .76, w0 * .72 + yr * .28, yr) + kir; k = yr / np.maximum(R, .004); ic = np.clip((.93 - h) / .1, 0, 1); k = 1 + (k - 1) * ic; out[s] = np.column_stack([ek[:, 0] + r[:, 0] * k, h, ek[:, 2] + r[:, 2] * k])
        # ayak: bot; taban düz, burun kalkık
        s = bacak & (sd == d) & (y <= .105); q = v[s]; c = np.array([C[0], 0, C[2] + .035]); z = q - c; g = np.where(q[:, 1] < .028, 1.2, 1.13); out[s] = np.column_stack([c[0] + z[:, 0] * g, np.where(q[:, 1] < .024, 0, q[:, 1] * 1.08 + .012), c[2] + z[:, 2] * np.where(z[:, 2] > 0, 1.08, 1.12)])
        # kol: dirsekte kırışık, bilekte manşet
        A, B2, C = P[ix('kol' + D)], P[ix('on' + D)], P[ix('el' + D)]; s = kol & (sd == d); q = v[s]; L1, L2 = B2 - A, C - B2; t1 = (q - A) @ L1 / (L1 @ L1); t2 = (q - B2) @ L2 / (L2 @ L2); alt = (t2 > 0) & (w[s][:, ix('on' + D)] > .45); ek = np.where(alt[:, None], B2 + L2 * np.clip(t2, 0, 1)[:, None], A + L1 * np.clip(t1, 0, 1)[:, None]); r = q - ek; R = np.linalg.norm(r, axis=1); g = np.where(alt, 1 + t2, t1); fi = np.arctan2(r[:, 2], r[:, 1])
        dir_ = np.exp(-((g - 1) / .3) ** 2); w0 = np.interp(g, [0, .3, .9, 1.1, 1.8, 1.92, 2.1], [.05, .059, .054, .053, .045, .038, .039]); kir = .0052 * dir_ * np.sin(g * 36 + 1.7 * np.sin(fi * 2)) + .003 * np.sin(g * 15 + 2.4 * np.sin(fi + d)) * (g < 1.85); yr = np.maximum(R + .006, w0) + kir; ic = np.clip((g - .12) / .3, 0, 1)[:, None]; out[s] = q + r / np.maximum(R, .004)[:, None] * ((yr - R)[:, None] * ic)
    g = ~bacak & ~kol; q = normal(v, T); out[g] = v[g] + q[g] * .011; h = out[g][:, 1]; out[g] += q[g] * (.004 * np.sin(h * 85 + 2.5 * np.sin(out[g][:, 0] * 18)) * (h < 1.2))[:, None]
    out = yumusat(out, 2); n = normal(out, T); by = out[:, 1]; bm = bot & (by < .195); renk[:] = 1; renk[bm] = hex3(0x2f261e); renk[bm & (by < .03)] = hex3(0x131110); kumas[bm] = 0; bag = bm & (by > .07) & (by < .185) & (np.sin(by * 330) > .55) & (n[:, 2] > .55); renk[bag] = hex3(0x5a5148); return out, n, T, renk, kumas, w
def azalt(v, n, T, w, hedef):   # sık ağın ışığını koruyarak üçgen azaltır
    a, t = kabuk(v, T, 0, hedef); kd = KDTree(len(v)); [kd.insert(x, i) for i, x in enumerate(v)]; kd.balance(); j = np.array([kd.find(x)[1] for x in a]); return a, n[j], t, j
uv_, un, uT, ur, uk, uw = uniforma(); gv, gn, gt, gj = azalt(uv_, un, uT, uw, 5600); gao = golge(gv, gn, gt, (uv_[:], uT)); gc = np.clip(ur[gj] * (.42 + .58 * gao)[:, None], 0, 1); gk = uk[gj]; gw = uw[gj]
# dizlik ve bacak kılıfı bedene bağlı
for d, D in enumerate('LR'):
    L = []; k = P[ix('kaval' + D)]; sx = 1 if d == 0 else -1; v, t = kutu(.12, .165, .05, .022, 3); v[:, 2] -= 6 * v[:, 0] ** 2; koy(L, (v, t), 0x2c2f31, 0, 0, k + [0, -.01, .078]); v, t = kutu(.09, .07, .024, .011, 2); v[:, 2] -= 6 * v[:, 0] ** 2; koy(L, (v, t), 0x45494b, 0, 0, k + [0, .01, .104])
    for y in (.045, -.06): koy(L, boru([k + [np.cos(a) * (.083 if y > 0 else .08), y, np.sin(a) * .082 + .012] for a in np.linspace(0, 2 * np.pi, 17)], .009, 5), 0x1e2022, 0, 0, None, None, None)
    if d == 1: b = P[ix('but' + D)]; koy(L, kutu(.05, .15, .085, .014), 0x24272a, 0, 0, b + [-.118, -.2, .015]); koy(L, kutu(.032, .07, .05, .01), 0x15171a, 0, 0, b + [-.118, -.105, .02], Euler((.25, 0, 0)))
    for x in L: gt = np.concatenate([gt, x[2] + len(gv)]); q = np.zeros((len(x[0]), len(KE))); q[:, ix(('but' if x[0][:, 1].mean() > .62 else 'kaval') + D)] = 1; gv = np.concatenate([gv, x[0]]); gn = np.concatenate([gn, x[1]]); gc = np.concatenate([gc, x[3]]); gk = np.concatenate([gk, x[5]]); gw = np.concatenate([gw, q])
print('uniforma', len(gv), len(gt))

# ---- yüzler ----
def yuz(ad, ten, sac, sakal=0, maske=0, kel=0):
    V = yukle(YUZ[ad]); H = P[ix('bas')]; V = V - J(V, 'head') + H; F = [f for f in G['body'] if W[f][:, [ix('bas'), ix('boyun')]].sum() / len(f) > .55 and V[f][:, 1].mean() > 1.5]; e = [V[np.unique(np.concatenate(G[f'helper-{s}-eye']))].mean(0) for s in 'lr']; ids = np.unique(np.concatenate(F)); mp = {a: i for i, a in enumerate(ids)}
    v = V[ids]; f = [[mp[a] for a in q] for q in F]; t = np.array([[q[0], q[k], q[k + 1]] for q in f for k in range(1, len(q) - 1)]); ag = lambda *b: np.array([sum(YW.get(k, {}).get(int(a), 0) for k in b) for a in ids])
    dud = ag('oris01', 'oris02', 'oris05', 'oris06', 'oris03.L', 'oris03.R', 'oris04.L', 'oris04.R', 'oris06.L', 'oris06.R', 'oris07.L', 'oris07.R'); n = normal(v, t); ao = golge(v, n, t, (v, t), .1, 40); gor = ao > .1
    c = np.tile(hex3(ten), (len(v), 1)); x, y, z = v.T; ex, ey, ez = abs(e[0][0]), e[0][1], e[0][2]; gz = lambda ax, ay, az, r: np.exp(-(((abs(x) - ax) / r) ** 2 + ((y - ay) / r) ** 2 + ((z - az) / (2 * r)) ** 2)); K2 = lambda h, a: c * (1 - a[:, None]) + hex3(h) * a[:, None]
    zm = z.max(); on = z > ez - .045; kizil = hex3(ten) * [1.02, .74, .66]; c = c * (1 - (.5 * gz(ex + .012, ey - .042, ez, .02) + .45 * gz(0, ey - .042, zm, .018))[:, None]) + kizil * (.5 * gz(ex + .012, ey - .042, ez, .02) + .45 * gz(0, ey - .042, zm, .018))[:, None]
    # göz çevresi, kaş, dudak
    c = K2(0x4a2f25, np.clip(.5 * np.exp(-(((abs(x) - ex) / .021) ** 2 + ((y - ey) / .0095) ** 2)) * on, 0, 1)); kasy = ey + .0205 + .0045 * np.clip((abs(x) - ex) / .02, -1, .6) - .16 * np.maximum(0, abs(x) - ex - .012); kas = np.clip(1.5 - abs(y - kasy) / .005, 0, 1) * (abs(x) > .0125) * (abs(x) < ex + .027) * on; c = K2(sac, .72 * kas)
    agz = v[(dud > .55) & gor]; my = np.median(agz[:, 1]) if len(agz) else ey - .07; dd = np.exp(-(np.maximum(0, abs(x) - .017) / .007) ** 2 - ((y - my) / .0075) ** 2) * (z > ez - .012); lip = hex3(ten) * [.82, .56, .52]; c = c * (1 - .8 * dd[:, None]) + lip * .8 * dd[:, None]
    if sakal: s = np.clip((my + .016 - y) / .012, 0, 1) * np.clip((y - (my - .062)) / .015, 0, 1) * (z > .045) * (1 - dd); c = K2(sac, sakal * s * (.75 + .25 * rs.rand(len(v)))); s = np.exp(-((y - my - .0125) / .0055) ** 2) * (abs(x) < .029) * on; c = K2(sac, min(1, sakal * 1.25) * s)
    kulak = (abs(x) > .066) & (abs(y - ey + .008) < .036) & (z < ez - .055) & (z > ez - .13); cizgi = ey + .068 - .035 * np.clip((abs(x) - .045) / .03, 0, 1); sc = ((y > cizgi) & (z > ez - .06)) | ((z <= ez - .06) & (y > ey - .005 + .05 * np.clip((z - ez + .1) / .04, 0, 1))) | ((z < ez - .135) & (y > ey - .055)); sc &= ~kulak; sw = sc.astype(float); v = v + n * (sw * .0015 * (.75 + .5 * rs.rand(len(v))))[:, None]; c = np.where(sc[:, None], hex3(sac) * (.8 + .4 * rs.rand(len(v)))[:, None], c)
    if maske: s = ~((abs(y - ey - .002) < .021) & (z > ez - .034)); c[s] = hex3(0x26292c); v = v + n * (s * .0045)[:, None]
    L = []; kal = gor[t].any(1) & ~((v[t][:, :, 1].min(1) > ey + .088) | ((v[t][:, :, 1].min(1) > ey + .07) & (v[t][:, :, 2].max(1) < ez - .05))); t = t[kal]; u = np.unique(t); m2 = -np.ones(len(v), int); m2[u] = np.arange(len(u)); v0, n0 = v[u], normal(v, t)[u]; a, tt, = kabuk(v0, m2[t], 0, 3400); kd = KDTree(len(v0)); [kd.insert(q, i) for i, q in enumerate(v0)]; kd.balance(); j = np.array([kd.find(q)[1] for q in a]); koy(L, (a, tt), (c[u] * (.5 + .5 * np.clip(ao[u] * 1.15, 0, 1))[:, None])[j], 0, 0, n=n0[j])
    for s, q in zip('lr', e):   # göz yuvarı: ak, iris, bebek; kapaklar yüzün kendisinden gelir
        fs = G[f'helper-{s}-eye']; i2 = np.unique(np.concatenate(fs)); r = np.linalg.norm(V[i2] - q, axis=1).mean(); k = 14; Y = [0, .16, .2, .36, .42, .75, 1.15]; vv = [q + [0, 0, r]]; cc = [hex3(0x0b0b0c)]; ff = []
        for ti, th in enumerate(Y[1:]):
            for a2 in range(k): p = 2 * np.pi * a2 / k; vv.append(q + r * np.array([np.sin(th) * np.cos(p), np.sin(th) * np.sin(p), np.cos(th)])); cc.append(hex3([0x0b0b0c, 0x5a4028, 0x3d2a1a, 0xd9d3ca, 0xd2cac0, 0xc0b0a6][ti]))
        ff = [[0, 1 + a2, 1 + (a2 + 1) % k] for a2 in range(k)] + [x2 for ti in range(len(Y) - 2) for a2 in range(k) for x2 in ([1 + ti * k + a2, 1 + (ti + 1) * k + a2, 1 + (ti + 1) * k + (a2 + 1) % k], [1 + ti * k + a2, 1 + (ti + 1) * k + (a2 + 1) % k, 1 + ti * k + (a2 + 1) % k])]; koy(L, (np.array(vv), np.array(ff)), np.array(cc) * .82, 0, 0)
    return L, dict(v=v, ex=ex, ey=ey, ez=ez, my=my, x=abs(v[~kulak & (abs(v[:, 1] - ey) < .06), 0]).max(), on=z.max(), arka=z.min(), tepe=y.max())

# ---- teçhizat ----
TEN, KOYU, BEJ, GRI, SIYAH = 0xe6e6e6, 0x2b2e31, 0x8a7d62, 0x55595d, 0x17191b
def migfer(L, o, r=.017, agir=0):
    cx = np.array([0, o['ey'] + .012, (o['ez'] + o['arka']) / 2 - .004]); a = o['x'] + r; b = o['tepe'] - cx[1] + r; c = (o['ez'] + .02 - o['arka']) / 2 + r; nu, nv = 36, 14; v = []; f = []
    for j in range(nv + 1):
        for i in range(nu):
            p = 2 * np.pi * i / nu; on = np.sin(p); yan = abs(np.cos(p)); alt = .16 if on > .55 else .16 - (.16 + (.1 if not agir else .55)) * min(1, (.55 - on) / .35) if on > .2 else (-.1 if not agir else -.55) - (.45 if on < -.25 else .45 * max(0, (.2 - on) / .45)); th = (np.pi / 2 - np.arcsin(np.clip(alt, -.99, .99))) * j / nv
            e = 1 + .035 * np.exp(-((th - 1.45) / .16) ** 2); v.append(cx + [a * np.sin(th) * np.cos(p) * e, b * np.cos(th), c * np.sin(th) * np.sin(p) * e])
    f = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(1, nv) for i in range(nu)] + [tuple(nu + i for i in range(nu))]; koy(L, kabuk(v, f, .008, 0), TEN, 1, 1)
    for s in (-1, 1): koy(L, kutu(.008, .022, .1, .003), KOYU, 0, 0, cx + [s * (a * .955 + .008), .035, .01]); koy(L, kutu(.011, .012, .03, .003), GRI, 0, 0, cx + [s * (a * .955 + .012), .035, .025])
    koy(L, kutu(.042, .05, .014, .004), KOYU, 0, 0, cx + [0, b * .52, c * .87 + .006], Euler((-.55, 0, 0))); koy(L, kutu(.022, .026, .018, .003), GRI, 0, 0, cx + [0, b * .54, c * .87 + .016], Euler((-.55, 0, 0)))
    for x in (-.055, 0, .055): koy(L, kutu(.028, .005, .05, .002, 1), 0xb4b4b4, 1, 1, cx + [x, b * (1 - (x / a) ** 2) ** .5 + .008, -.004], Euler((0, 0, -np.arctan(b * x / a ** 2 / (1 - (x / a) ** 2) ** .5))))
    koy(L, kutu(.075, .038, .012, .004), 0xbdbdbd, 1, 1, cx + [0, .02, -c - .009], Euler((.12, 0, 0)))   # arka cep
    return cx, a, b, c
def kayis(L, o):   # çene kayışı
    y0 = o['ey'] + .01; ce = [[s * (o['x'] + .004) * k, y0 - d, o['ez'] - z] for s, k, d, z in ((1, 1, 0, .06), (1, .98, .04, .05), (1, .8, .085, .03), (1, .4, .112, .012), (-1, .4, .112, .012), (-1, .8, .085, .03), (-1, .98, .04, .05), (-1, 1, 0, .06))]; koy(L, boru(ce, .0052, 6), SIYAH, 0, 0)
def kulaklik(L, o, mikr=1, bant=1):
    for s in (-1, 1): v, t = silin(.034, .032, 18, .03, .25); koy(L, (v, t), GRI, 0, 0, [s * (o['x'] + .016), o['ey'] - .008, o['ez'] - .092], Euler((0, 0, -s * np.pi / 2)), [1, 1, 1.0]); v, t = silin(.037, .012, 18, .037, .3); koy(L, (v, t), SIYAH, 0, 0, [s * (o['x'] + .001), o['ey'] - .008, o['ez'] - .092], Euler((0, 0, -s * np.pi / 2)))
    if bant: q = np.linspace(0, np.pi, 15); R = o['x'] + .016; koy(L, boru([[R * np.cos(a), o['ey'] + .015 + (o['tepe'] - o['ey'] + .004) * np.sin(a), o['ez'] - .092] for a in q], .0075, 7), SIYAH, 0, 0)
    if mikr: koy(L, boru([[-o['x'] - .02, o['ey'] - .02, o['ez'] - .08], [-o['x'] - .012, o['ey'] - .055, o['ez'] - .035], [-.045, o['my'] - .004, o['ez'] + .012], [-.026, o['my'] - .006, o['ez'] + .03]], [.0028, .0028, .0028, .0028], 6), SIYAH, 0, 0); koy(L, kutu(.017, .011, .011, .004), SIYAH, 0, 0, [-.022, o['my'] - .006, o['ez'] + .031])
def bere(L, o):
    cx = np.array([0, o['ey'] + .063, (o['ez'] + o['arka']) / 2]); a, c = o['x'] + .008, (o['ez'] + .026 - o['arka']) / 2 + .004; nu, v = 32, []; H = [(0, 1.0, 0), (.022, 1.03, 0), (.036, 1.2, .012), (.056, 1.24, .022), (.072, 1.05, .024), (.081, .6, .02), (.084, .02, .014)]
    for y, k, sx in H:
        for i in range(nu): p = 2 * np.pi * i / nu; e = 1 + .02 * np.sin(p * 5 + y * 60) * (k > 1.05); v.append(cx + [a * k * e * np.cos(p) - sx * 1.6, y - max(0, -np.cos(p)) * .035 * (k > 1.1) + .014 * (y > .03) * np.sin(p), c * k * e * np.sin(p) + np.sin(p) * .0])
    f = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(len(H) - 1) for i in range(nu)]; koy(L, kabuk(v, f, .004), TEN, 1, 1); koy(L, boru([cx + [a * 1.015 * np.cos(p), .008, c * 1.015 * np.sin(p)] for p in np.linspace(0, 2 * np.pi, 33)], .008, 6), SIYAH, 0, 1); koy(L, kutu(.03, .036, .008, .003), 0xb79a55, 0, 0, cx + [.045, .042, c * 1.12], Euler((-.15, .35, 0)))
def kep(L, o):
    cx = np.array([0, o['ey'] + .042, (o['ez'] + o['arka']) / 2]); a, b, c = o['x'] + .013, o['tepe'] - cx[1] + .014, (o['ez'] + .026 - o['arka']) / 2 + .01; nu, nv = 32, 9; v = []
    for j in range(nv + 1):
        th = np.pi / 2 * j / nv
        for i in range(nu): p = 2 * np.pi * i / nu; v.append(cx + [a * np.sin(th) ** .8 * np.cos(p) if th else 0, b * np.cos(th) ** .85, c * np.sin(th) ** .8 * np.sin(p) if th else 0])
    f = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(1, nv) for i in range(nu)] + [tuple(nu + i for i in range(nu))]; koy(L, kabuk(v, f, .004), TEN, 1, 1); q = []; m = 14   # siperlik
    for j in range(5):
        for i in range(m + 1): p = np.pi * (.17 + .66 * i / m); r = j / 4; q.append(cx + [a * np.cos(p) * (1 + .02 * r), -.002 - .02 * r + .012 * np.sin(p) - .09 * (a * np.cos(p)) ** 2 * 8 * (.3 + r), c * np.sin(p) + .072 * r * np.sin(p) ** .7])
    koy(L, kabuk(q, [(j * (m + 1) + i, j * (m + 1) + i + 1, (j + 1) * (m + 1) + i + 1, (j + 1) * (m + 1) + i) for j in range(4) for i in range(m)], .005), 0xc4c4c4, 1, 1); koy(L, silin(.009, .008, 10), TEN, 1, 1, cx + [0, b + .004, 0]); koy(L, kutu(.05, .03, .005, .002), KOYU, 0, 1, cx + [0, .045, c * .97 + .004], Euler((-.35, 0, 0)))
OMUZ = BVHTree.FromPolygons([tuple(a) for a in gv], [tuple(int(i) for i in a) for a in gt])
# gövde yüzeyi: parçaların yerini ışınla bulur
TI = [f for f in G['helper-tights'] if W[f][:, [ix(a + d) for a in ('kol', 'on', 'el', 'but', 'kaval') for d in 'LR']].sum() / len(f) < .42 and 1.03 < V0[f][:, 1].mean() < 1.5]
def govde(kalin, y0=1.04, y1=1.475, xm=.185):
    F = [f for f in TI if y0 < V0[f][:, 1].mean() < y1 and abs(V0[f][:, 0].mean()) < xm]; ids = np.unique(np.concatenate(F)); mp = {a: i for i, a in enumerate(ids)}; q = V0[ids]; f = [[mp[a] for a in x] for x in F]; t = np.array([[a[0], a[1], a[2]] for a in f]); n = normal(q, t); q = q + n * kalin; q[:, 2] = np.where(q[:, 2] > 0, q[:, 2] + .004, q[:, 2]); return kabuk(q, f, .012, 1100, 10, 1)
class Yer:
    def __init__(s, vt): s.B = BVHTree.FromPolygons([tuple(a) for a in vt[0]], [tuple(int(i) for i in a) for a in vt[1]])
    def __call__(s, x, y, yon=1, it=0, yan=0):   # önden (1), arkadan (-1) ya da yandan yüzeye oturan yer ve dönüş
        o, d = (Vector((yan * .6, y, x)), Vector((-yan, 0, 0))) if yan else (Vector((x, y, yon * .6)), Vector((0, 0, -yon))); h, n = s.B.ray_cast(o, d)[:2]
        if h is None: h, n = Vector((x, y, yon * .13)), Vector((0, 0, yon))
        n = Vector((n.x, n.y * .5, n.z)).normalized(); r = Vector((0, 1, 0)).cross(n).normalized(); u = n.cross(r); return np.array(h) + np.array(n) * it, Matrix((r, u, n)).transposed()
def parca(L, Y, x, y, w, h, d, renk, takim=0, yon=1, yan=0, r=.009, kapak=0, s=2, kumas=1):
    p, R = Y(x, y, yon, d / 2 - .004, yan); v = kutu(w, h, d, r, s); v[0][:, 2] += (v[0][:, 2] > 0) * .12 * d * np.cos(v[0][:, 0] / w * np.pi) * (w > .05); koy(L, v, renk, takim, kumas, p, R)
    if kapak: q, R = Y(x, y, yon, d / 2, yan); q = q + np.array(R) @ [0, h * .33, .003]; c = renk if isinstance(renk, int) else renk; k = [min(255, int((c >> z & 255) * .82)) for z in (16, 8, 0)]; koy(L, kutu(w + .006, h * .36, d + .006, .006, 1), k[0] << 16 | k[1] << 8 | k[2], takim, kumas, q, R); koy(L, kutu(.016, .022, .006, .002, 1), SIYAH, 0, 0, q + np.array(R) @ [0, -h * .16, d / 2 + .003], R)
def serit(L, Y, y, xs, renk=0x9b9b9b, takim=1, yon=1):   # dikişli dokuma şeritler
    for a, b in zip(xs[:-1], xs[1:]): p, R = Y((a + b) / 2, y, yon, .003); koy(L, kutu(abs(b - a) + .004, .02, .006, .002, 1), renk, takim, 1, p, R)
def kemer(L, y=.985, renk=KOYU):
    F = [f for f in G['helper-tights'] if .93 < V0[f][:, 1].mean() < 1.03 and abs(V0[f][:, 0].mean()) < .2]; q = V0[np.unique(np.concatenate(F))]; c = (q.max(0) + q.min(0)) / 2; a, b = (q[:, 0].max() - q[:, 0].min()) / 2 + .012, (q[:, 2].max() - q[:, 2].min()) / 2 + .012; nu = 36; v = [[c[0] + a * np.sign(np.cos(p)) * abs(np.cos(p)) ** .85, y + h, c[2] + b * np.sign(np.sin(p)) * abs(np.sin(p)) ** .85] for h in (-.026, .026) for p in np.arange(nu) * 2 * np.pi / nu]; koy(L, kabuk(v, [(i, (i + 1) % nu, nu + (i + 1) % nu, nu + i) for i in range(nu)], .008), renk, 0, 1); koy(L, kutu(.05, .042, .014, .004), GRI, 0, 0, [0, y, c[2] + b + .008])
    return lambda p, w, h, d, renk, r=.01: koy(L, kutu(w, h, d, r), renk, 0, 1, [c[0] + (a + d / 2) * np.cos(p), y - .02, c[2] + (b + d / 2) * np.sin(p)], Euler((0, np.pi / 2 - p, 0)))
def askı(L, Y, renk=0x8f8f8f):   # omuz askıları
    for s in (-1, 1):
        q = []
        for y, yon in ((1.33, 1), (1.4, 1), (1.45, 1)): q.append(Y(s * .098, y, yon, .008)[0])
        [q.append(np.array(OMUZ.ray_cast(Vector((s * .1, 1.9, z)), Vector((0, -1, 0)))[0]) + [0, .008, 0]) for z in (.055, .015, -.03)]
        for y in (1.44, 1.36): q.append(Y(s * .098, y, -1, .008)[0])
        q = np.array(q); v = []; [v.extend([p + [-.027, 0, 0], p + [.027, 0, 0]]) for p in q]; koy(L, kabuk(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(q) - 1)], .012, 0, 0, 0), renk, 1, 1)
def atki(L, r=.105, y=1.505, renk=TEN):   # boyna dolanan bez: dalgalı üç halka
    for k in range(3): q = np.linspace(0, 2 * np.pi, 33); koy(L, boru([[(r - .012 * k) * np.cos(p) * 1.0, y + .02 * k + .012 * np.sin(p * 2 + k * 2) - .03 * max(0, np.sin(p)) * (1 - k * .35), .012 + (r - .008 * k) * np.sin(p) * .98] for p in q], [.026 + .006 * np.sin(p * 4 + k * 1.3) for p in q], 10), renk if k != 1 else 0xc6c6c6, 1, 1)
def canta(L, Y, w, h, d, y, renk=TEN):
    p, _ = Y(0, y, -1, d / 2); p[0] = 0; v, t = kutu(w, h, d, .035, 4); v[:, 2] -= (v[:, 2] < 0) * .02 * np.cos(v[:, 1] / h * np.pi); koy(L, (v, t), renk, 1, 1, p); z = p[2] - d / 2
    koy(L, kutu(w * .74, h * .42, .05, .018, 3), 0xc2c2c2, 1, 1, [0, p[1] - h * .2, z - .022]); koy(L, kutu(w * .8, .012, .012, .004, 1), SIYAH, 0, 0, [0, p[1] - h * .02, z - .043])
    for s in (-1, 1): koy(L, kutu(.02, h * .96, .008, .003, 1), GRI, 0, 1, [s * w * .3, p[1], z - .012]); koy(L, kutu(.03, .024, .012, .003, 1), SIYAH, 0, 0, [s * w * .3, p[1] + h * .2, z - .016]); koy(L, kutu(.04, h * .55, d * .6, .012), 0xb0b0b0, 1, 1, [s * (w / 2 + .012), p[1] - h * .12, p[2]])
    koy(L, boru([[-.03, p[1] + h / 2, p[2]], [-.028, p[1] + h / 2 + .025, p[2]], [.028, p[1] + h / 2 + .025, p[2]], [.03, p[1] + h / 2, p[2]]], .007, 6), SIYAH, 0, 1); return p
def takim(no):
    L = []; ka = kemer(L)
    if no == 0:   # Piyade: plaka yelek, üç şarjörlük, orta boy çanta
        g = govde(.016); koy(L, g, TEN, 1, 1); Y = Yer(g); parca(L, Y, 0, 1.3, .235, .23, .03, 0xd8d8d8, 1, r=.03, s=3); askı(L, Y); g2 = Yer(topla(L)[0:3:2]); [parca(L, g2, x, 1.13, .078, .125, .042, BEJ, 0, kapak=1) for x in (-.085, 0, .085)]; [serit(L, g2, y, np.linspace(-.1, .1, 6)) for y in (1.235, 1.27, 1.345)]; parca(L, g2, .055, 1.375, .09, .035, .01, KOYU, 0, s=1); parca(L, g2, -.075, 1.305, .05, .11, .034, KOYU, 0, kumas=0); koy(L, boru([[-.082, 1.36, .19], [-.088, 1.42, .17], [-.1, 1.5, .13]], .004, 6), SIYAH, 0, 0); canta(L, Y, .27, .32, .11, 1.29); [ka(p, .075, .1, .05, BEJ) for p in (.35, 2.6)]; ka(-1.57, .13, .09, .055, KOYU)
    if no == 1:   # Keşif: hafif askı, dört cep, atkı, bele bağlı rulo
        g = govde(.008, 1.1, 1.42, .17); koy(L, g, 0xcfcfcf, 1, 1); Y = Yer(g); askı(L, Y, 0x4a4f45); [parca(L, Y, x, 1.17, .066, .14, .036, 0x6b6a50, 0, kapak=1) for x in (-.112, -.038, .038, .112)]; parca(L, Y, .07, 1.31, .075, .06, .028, 0x6b6a50, 0, kapak=1); parca(L, Y, -.075, 1.32, .035, .1, .03, KOYU, 0, kumas=0); atki(L); v, t = silin(.062, .36, 18, None, .3); koy(L, (v, t), TEN, 1, 1, [0, 1.09, -.185], Euler((0, 0, np.pi / 2))); [koy(L, boru([[x, 1.09 + .066 * np.cos(p), -.185 + .066 * np.sin(p)] for p in np.linspace(0, 2 * np.pi, 19)], .006, 5), SIYAH, 0, 1) for x in (-.1, .1)]; parca(L, Y, 0, 1.29, .19, .2, .05, 0xdedede, 1, -1, r=.022, s=3); [ka(p, .07, .11, .05, 0x6b6a50) for p in (.1, 3.0, -.9)]
    if no == 2:   # Teknisyen: büyük telsiz çantası, uzun anten, tablet
        g = govde(.012); koy(L, g, TEN, 1, 1); Y = Yer(g); askı(L, Y); g2 = Yer(topla(L)[0:3:2]); parca(L, g2, 0, 1.32, .15, .11, .016, SIYAH, 0, r=.008, kumas=0); parca(L, g2, 0, 1.32, .126, .086, .019, 0x3f6d78, 0, r=.004, s=1, kumas=0); [parca(L, g2, x, 1.15, .08, .11, .04, GRI, 0, kapak=1) for x in (-.09, .09)]; parca(L, g2, 0, 1.15, .07, .13, .034, KOYU, 0, kapak=1); p = canta(L, Y, .31, .4, .14, 1.3); koy(L, kutu(.1, .07, .08, .008), KOYU, 0, 0, [.07, p[1] + .225, p[2]]); koy(L, boru([[.105, p[1] + .25, p[2]], [.112, p[1] + .42, p[2] - .015], [.13, p[1] + .6, p[2] - .05]], [.006, .0045, .003], 6), SIYAH, 0, 0); koy(L, silin(.012, .05, 10), GRI, 0, 0, [.105, p[1] + .28, p[2]]); koy(L, boru([[-.06, p[1] + .2, p[2]], [-.12, 1.5, -.08], [-.125, 1.49, .06], [-.11, 1.38, .15]], .005, 6), SIYAH, 0, 0); [ka(q, .08, .12, .05, GRI) for q in (.2, 2.9)]; ka(-2.3, .05, .16, .04, 0xb5562a)
    if no == 3:   # Zırhlı: kalın plaka, boyunluk, omuzluk, kasık levhası
        g = govde(.028, 1.03, 1.49, .19); koy(L, g, TEN, 1, 1); Y = Yer(g); parca(L, Y, 0, 1.3, .26, .27, .045, 0xdadada, 1, r=.035, s=3); parca(L, Y, 0, 1.3, .24, .28, .05, 0xd2d2d2, 1, -1, r=.035, s=3); askı(L, Y); g2 = Yer(topla(L)[0:3:2]); [serit(L, g2, y, np.linspace(-.11, .11, 6)) for y in (1.4, 1.36, 1.32, 1.28)]; [parca(L, g2, x, 1.17, .11, .12, .055, KOYU, 0, kapak=1) for x in (-.066, .066)]; [serit(L, g2, y, np.linspace(-.1, .1, 6), yon=-1) for y in (1.38, 1.33, 1.28)]; parca(L, g2, 0, 1.17, .2, .1, .06, 0xb4b4b4, 1, -1, r=.02)
        q = np.linspace(-.35, np.pi + .35, 25); v = [[(.118 + e) * np.cos(-p + np.pi), y, .01 - (.112 + e) * np.sin(p)] for y, e in ((1.475, .012), (1.53, 0), (1.585, .006)) for p in q]; koy(L, kabuk(v, [(j * 25 + i, j * 25 + i + 1, (j + 1) * 25 + i + 1, (j + 1) * 25 + i) for j in range(2) for i in range(24)], .016), 0xdedede, 1, 1)
        for s in (-1, 1): v, t = kutu(.1, .13, .15, .03, 3); v[:, 0] += .35 * v[:, 1] ** 2 * -s * 4; koy(L, (v, t), 0xe2e2e2, 1, 1, [s * .215, 1.445, .012], Euler((0, 0, s * .62))); v, t = kutu(.02, .08, .11, .008, 2); koy(L, (v, t), 0xaaaaaa, 1, 1, [s * .27, 1.43, .012], Euler((0, 0, s * .62)))
        v, t = kutu(.2, .15, .035, .02, 3); v[:, 0] *= 1 + v[:, 1] * 1.6; koy(L, (v, t), 0xc8c8c8, 1, 1, [0, .905, .165], Euler((.1, 0, 0))); [ka(p, .085, .12, .06, KOYU) for p in (.15, 2.99, -1.57)]
    return L
def bas(no):
    if no == 0: L, o = yuz('genc', 0xc79a78, 0x33241a, .32); migfer(L, o); kayis(L, o); kulaklik(L, o, 1, 0)
    if no == 1: L, o = yuz('afrika', 0x74503a, 0x15110f, .55); bere(L, o); kulaklik(L, o, 1, 0)
    if no == 2: L, o = yuz('kadin', 0xd3a688, 0x3a2418); kep(L, o); kulaklik(L, o, 1, 0); koy(L, boru([[0, o['ey'] + .03, o['arka'] - .01], [0, o['ey'] + .025, o['arka'] - .035], [.004, o['ey'] - .02, o['arka'] - .052], [.006, o['ey'] - .075, o['arka'] - .042], [.004, o['ey'] - .11, o['arka'] - .03]], [.012, .02, .024, .018, .005], 10), 0x3a2418, 0, 0)
    if no == 3: L, o = yuz('yasli', 0xbd8f6f, 0x4a4541, 0, 1); cx, a, b, c = migfer(L, o, .024, 1); v, t = kutu(.135, .075, .05, .02, 3); v[:, 2] -= 9 * v[:, 0] ** 2; koy(L, (v, t), KOYU, 0, 0, [0, o['my'] + .002, o['ez'] + .03]); [koy(L, kutu(.03, .007, .012, .002, 1), GRI, 0, 0, [x, o['my'] + y, o['ez'] + .056 - 9 * x * x]) for x in (-.034, .034) for y in (.016, 0, -.016)]; v, t = kutu(.012, .05, .07, .005); [koy(L, (v, t), KOYU, 0, 0, [s * (o['x'] + .012), o['my'] + .02, o['ez'] - .035], Euler((0, s * .25, 0))) for s in (-1, 1)]
    return L
# ---- yaz ----
B = b''; H = {'kemik': KE, 'yer': P.round(4).tolist(), 'olcek': 2.2, 'govde': None, 'yuz': [], 'sirt': []}
def yaz(a):
    global B; a = a.tobytes(); B += a + b'\0' * (-len(a) % 4)
def parcayaz(v, n, t, c, tk, ku, w=None):
    yaz(np.round(np.clip(v / 2.2, -1, 1) * 32767).astype('<i2')); yaz(np.round(n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9) * 127).astype('i1')); yaz(np.column_stack([np.round(np.clip(c, 0, 1) * 255), (tk > .5) * 1 + (ku > .5) * 2]).astype('u1'))
    if w is not None: a = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, a, 1); q /= q.sum(1, keepdims=True); q = np.round(q * 255).astype(int); q[:, 0] += 255 - q.sum(1); yaz(a.astype('u1')); yaz(q.astype('u1'))
    assert len(v) < 65536; yaz(t.astype('<u2')); return [len(v), len(t)]
def uzak(v, n, t, c, tk, ku, hedef, w=None):   # on dört metreden sonra çizilen seyrek hali
    a, q = kabuk(v, t, 0, hedef); kd = KDTree(len(v)); [kd.insert(x, i) for i, x in enumerate(v)]; kd.balance(); j = np.array([kd.find(x)[1] for x in a]); return parcayaz(a, n[j], q, c[j], tk[j], ku[j], None if w is None else w[j])
H['govde'] = parcayaz(gv, gn, gt, gc, np.zeros(len(gv)), gk, gw); H['govde2'] = uzak(gv, gn, gt, gc, np.zeros(len(gv)), gk, 2300, gw); H['yuz2'] = []; H['sirt2'] = []
for no in range(4):
    Lb, Lt = bas(no), takim(no); A, C = topla(Lb), topla(Lt); D = (np.concatenate([A[0], C[0], gv]), np.concatenate([A[2], C[2] + len(A[0]), gt + len(A[0]) + len(C[0])]))
    for X, ad, o in ((A, 'yuz', P[ix('bas')]), (C, 'sirt', np.array([0, .95, 0]))): ao = golge(X[0], X[1], X[2], D, .16, 40); r = X[3] * (.4 + .6 * ao)[:, None]; H[ad].append(parcayaz(X[0] - o, X[1], X[2], r, X[4], X[5])); H[ad + '2'].append(uzak(X[0] - o, X[1], X[2], r, X[4], X[5], 1500 if ad == 'yuz' else 1500))
    print(no, 'yuz', H['yuz'][-1], 'sirt', H['sirt'][-1], flush=True)
h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(sys.argv[1], 'wb').write(struct.pack('<I', len(h)) + h + B); print(len(h) + len(B))
