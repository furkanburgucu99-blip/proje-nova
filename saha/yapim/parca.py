# Saha, Fabrika: yapı taşları. Oyun koordinatı kullanılır (x, y yukarı, z). İki yığın vardır:
#  P: eşyalar; ışığı köşelere işlenir.  D: büyük düz yüzeyler; ışığı dokuya işlenir.
import math, random
import numpy as np
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon
PI = math.pi; R = random.Random(7)
P = dict(p=[], n=[], c=[], u=[], m=[], f=[]); D = []
MAT = ['boya', 'metal', 'cam', 'yaprak', 'etiket', 'isik']          # P malzemeleri
def lin(h):
    if isinstance(h, tuple): return h
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f((h >> s & 255) / 255) for s in (16, 8, 0))
class Yer:
    """with Yer(x, y, z, ry): içindeki parçalar taşınır"""
    yigin = [Matrix.Identity(4)]
    def __init__(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, k=1): s.m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(k, 4)
    def __enter__(s): Yer.yigin.append(Yer.yigin[-1] @ s.m)
    def __exit__(s, *a): Yer.yigin.pop()
def ekle(v, n, f, col, mat='boya', uv=None):
    M = Yer.yigin[-1]; N = M.to_3x3().inverted().transposed(); b = len(P['p']); c = lin(col) if not isinstance(col, list) else None
    for i, (a, q) in enumerate(zip(v, n)):
        P['p'].append(tuple(M @ Vector(a))); q = N @ Vector(q); q = q.normalized() if q.length > 1e-9 else Vector((0, 1, 0)); P['n'].append(tuple(q)); P['c'].append(c or lin(col[i])); P['u'].append(uv[i] if uv else (0, 0))
    for t in f:
        for k in range(1, len(t) - 1): P['f'].append((b + t[0], b + t[k], b + t[k + 1])); P['m'].append(MAT.index(mat))
def kutu(x, y, z, w, h, d, col, mat='boya', pah=.012, alt=True, adim=1.4):
    """Pahlı kutu: x, z ortası, y tabanı. Pah, yüz normallerini paylaşır; kenarda ışık yumuşak döner"""
    s = (w, h, d); e = min(pah, min(s) * .3) if min(s) > .032 else 0; L = max(range(3), key=lambda i: s[i]); k = max(1, round(s[L] / adim)); c = (x, y + h / 2, z); v, n, f = [], [], []; ix = {}
    for a in range(3):
        for g in (-1, 1):
            if a == 1 and g < 0 and not alt: pass
            b1, b2 = [i for i in range(3) if i != a]; n1 = k if b1 == L else 1; n2 = k if b2 == L else 1
            for i in range(n1 + 1):
                for j in range(n2 + 1):
                    q = [0, 0, 0]; q[a] = g * s[a] / 2; q[b1] = (i / n1 * 2 - 1) * (s[b1] / 2 - e); q[b2] = (j / n2 * 2 - 1) * (s[b2] / 2 - e); ix[a, g, i, j] = len(v); v.append([c[t] + q[t] for t in range(3)]); m = [0, 0, 0]; m[a] = g; n.append(m)
            for i in range(n1):
                for j in range(n2):
                    t = [ix[a, g, i, j], ix[a, g, i + 1, j], ix[a, g, i + 1, j + 1], ix[a, g, i, j + 1]]
                    if a == 1 and g < 0 and not alt: continue
                    f.append(t)
    def uc(a, g, yon): # a yüzünde, yon: {eksen: ±1} köşesine en yakın nokta
        b1, b2 = [i for i in range(3) if i != a]; n1 = k if b1 == L else 1; n2 = k if b2 == L else 1; return ix[a, g, n1 if yon[b1] > 0 else 0, n2 if yon[b2] > 0 else 0]
    if e > .002:
        for a in range(3):
            for b in range(a + 1, 3):
                o = 3 - a - b; n0 = k if o == L else 1
                for ga in (-1, 1):
                    for gb in (-1, 1):
                        def nk(A, gA, B, gB, i): b1, b2 = [q for q in range(3) if q != A]; r = {B: (k if B == L else 1) if gB > 0 else 0, o: i}; return ix[A, gA, r[b1], r[b2]]
                        for i in range(n0): f.append([nk(a, ga, b, gb, i), nk(a, ga, b, gb, i + 1), nk(b, gb, a, ga, i + 1), nk(b, gb, a, ga, i)])
        for gx in (-1, 1):
            for gy in (-1, 1):
                for gz in (-1, 1): y_ = {0: gx, 1: gy, 2: gz}; f.append([uc(0, gx, y_), uc(1, gy, y_), uc(2, gz, y_)])
    ekle(v, n, yonlendir(v, n, f), col, mat)
def yonlendir(v, n, f):
    o = []
    for t in f:
        a, b, c = [Vector(v[i]) for i in t[:3]]; g = (b - a).cross(c - a)
        if len(t) > 3 and g.length < 1e-9: g = (c - a).cross(Vector(v[t[3]]) - a)
        m = sum((Vector(n[i]) for i in t), Vector()); o.append(list(t) if g.dot(m) >= 0 else list(t)[::-1])
    return o
def kbox(a, b, col, **k): kutu((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, b[0] - a[0], b[1] - a[1], b[2] - a[2], col, **k)
def boru(yol, r, col, mat='boya', n=8, kapak=True, r2=None, kapali=False):
    """Yol boyunca yuvarlak boru; r2 verilirse uca doğru incelir"""
    q = [Vector(p) for p in yol]; v, nn, f = [], [], []; N = len(q); t0 = (q[1] - q[0]).normalized(); u = t0.orthogonal().normalized()
    for i, p in enumerate(q):
        t = ((q[(i + 1) % N] - q[i - 1]) if kapali or 0 < i < N - 1 else (q[1] - q[0]) if i == 0 else (q[-1] - q[-2])).normalized(); u = (u - t * u.dot(t)).normalized(); w = t.cross(u); rr = r if r2 is None else r + (r2 - r) * i / (N - 1)
        for k in range(n): a = 2 * PI * (k + .5) / n; d = u * math.cos(a) + w * math.sin(a); v.append(p + d * rr); nn.append(d)
    for i in range(N if kapali else N - 1):
        for k in range(n): f.append([i * n + k, i * n + (k + 1) % n, (i + 1) % N * n + (k + 1) % n, (i + 1) % N * n + k])
    if kapak and not kapali:
        for i, s in ((0, -1), (N - 1, 1)):
            b = len(v); t = (q[1] - q[0]).normalized() * -1 if i == 0 else (q[-1] - q[-2]).normalized()
            for k in range(n): v.append(v[i * n + k]); nn.append(t)
            f.append([b + k for k in range(n)])
    ekle(v, nn, yonlendir(v, nn, f), col, mat)
def torna(prof, col, mat='boya', n=20, keskin=.6):
    """y ekseni çevresinde döner yüzey; prof: (r, y) aşağıdan yukarı"""
    v, nn, f = [], [], []
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        b = len(v); d = Vector((y1 - y0, r0 - r1)); d = d.normalized() if d.length else d
        for r, y in ((r0, y0), (r1, y1)):
            for k in range(n): a = 2 * PI * k / n; v.append((r * math.cos(a), y, r * math.sin(a))); nn.append((d.x * math.cos(a), d.y, d.x * math.sin(a)))
        f += [[b + k, b + (k + 1) % n, b + n + (k + 1) % n, b + n + k] for k in range(n)]
    # yumuşat: aynı yerdeki yakın normaller ortalanır
    yumusat(v, nn, keskin); ekle(v, nn, yonlendir(v, nn, f), col, mat)
def yumusat(v, n, cosu):
    g = {}
    for i, p in enumerate(v): g.setdefault(tuple(round(x, 4) for x in p), []).append(i)
    e = [Vector(x) for x in n]
    for l in g.values():
        for i in l:
            s = Vector()
            for j in l:
                if e[i].dot(e[j]) > cosu: s += e[j]
            n[i] = s.normalized() if s.length > 1e-6 else e[i]
def ag(v, f, col, mat='boya', cosu=.75):
    """Serbest ağ: f çokgenler; col ve mat yüz başına liste olabilir"""
    pv, pn, pc = [], [], []; gr = {}
    for i, t in enumerate(f):
        q = [Vector(v[k]) for k in t]; m = Vector()
        for a in range(len(q)): m += q[a].cross(q[(a + 1) % len(q)])
        if m.length < 1e-9: continue
        m.normalize(); c = col[i] if isinstance(col, list) else col; mt = mat[i] if isinstance(mat, list) else mat; b = len(pv)
        for k in q: pv.append(k); pn.append(m); pc.append(c)
        gr.setdefault(mt, []).append(list(range(b, b + len(q))))
    yumusat(pv, pn, cosu)
    for mt, l in gr.items():
        ix = {}; vv, nn, cc, ff = [], [], [], []
        for t in l:
            z = []
            for i in t:
                key = (tuple(round(x, 4) for x in pv[i]), tuple(round(x, 2) for x in pn[i]), pc[i])
                if key not in ix: ix[key] = len(vv); vv.append(pv[i]); nn.append(pn[i]); cc.append(pc[i])
                z.append(ix[key])
            ff.append(z)
        ekle(vv, nn, ff, cc, mt)
def profil(pts, w, col, mat='boya', pah=.03):
    """(z, y) çokgenini x boyunca w genişliğinde çeker, kenarları pahlar"""
    n = len(pts); q = [Vector(p) for p in pts]; al = sum(q[i].x * q[(i + 1) % n].y - q[(i + 1) % n].x * q[i].y for i in range(n))
    if al < 0: q = q[::-1]
    ic = []
    for i in range(n):
        a = (q[i] - q[i - 1]).normalized(); b = (q[(i + 1) % n] - q[i]).normalized(); na = Vector((-a.y, a.x)); nb = Vector((-b.y, b.x)); m = na + nb; ic.append(q[i] + m * (pah / max(.35, m.dot(na))))
    v = [(s * w / 2, p.y, p.x) for s, l in ((-1, ic), (-1, None), (1, None), (1, ic)) for p in (l or q)]
    v = [(x + (pah if r == 1 else -pah if r == 2 else 0), y, z) for r in range(4) for (x, y, z) in v[r * n:r * n + n]]; f = []
    for r in range(3):
        for i in range(n): f.append([r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i])
    for r in (0, 3): f += [[r * n + k for k in (t if r else t[::-1])] for t in tessellate_polygon([[Vector((p.x, p.y, 0)) for p in ic]])]
    mer = Vector((0, sum(p.y for p in q) / n, sum(p.x for p in q) / n)); o = []
    for t in f:   # dışa çevir
        a = [Vector(v[i]) for i in t]; g = (a[1] - a[0]).cross(a[2] - a[0]); r = set(i // n for i in t)
        if len(r) == 1: ok = g.x * (1 if r == {3} else -1) > 0
        else: i = t[0] % n; e = q[(i + 1) % n] - q[i]; ok = g.dot(Vector((0, -e.x, e.y))) > 0 or (g.length < 1e-12)
        o.append(t if ok else t[::-1])
    ag(v, o, col, mat, .8)
def levha(o, u, v, uv, mat='etiket', col=0xffffff, bol=(1, 1)):
    """Resimli dikdörtgen; uv: (x0, y0, x1, y1), y aşağı"""
    o, u, v = Vector(o), Vector(u), Vector(v); n = u.cross(v).normalized(); a, b = bol; V, U, F = [], [], []
    for j in range(b + 1):
        for i in range(a + 1): V.append(o + u * (i / a) + v * (j / b)); U.append((uv[0] + (uv[2] - uv[0]) * i / a, uv[3] + (uv[1] - uv[3]) * j / b))
    for j in range(b):
        for i in range(a): k = j * (a + 1) + i; F.append([k, k + 1, k + a + 2, k + a + 1])
    ekle(V, [n] * len(V), F, col, mat, U)
def govde(ist, halka, renk, kemer=(), ek=()):
    """Araç gövdesi: istasyonlar boyunca kesit örülür. halka(ist) sağ yarının noktaları; renk(i, j, ist) -> (renk, malzeme). kemer: (z, y, r) çamurluk oyukları"""
    import bpy, bmesh
    half = [halka(s) for s in ist]; m = len(half[0]); v = []; f = []; rk = []
    for s, h in zip(ist, half): v += [(x, y, s[0]) for x, y in h] + [(-x, y, s[0]) for x, y in h[1:-1][::-1]]
    n = 2 * m - 2
    for i in range(len(ist) - 1):
        for j in range(n): f.append([i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n]); rk.append(renk(i, j if j < m - 1 else n - 1 - j, ist))
    for i in (0, len(ist) - 1): t = [i * n + j for j in range(n)]; f.append(t if i == 0 else t[::-1]); rk.append(renk(-1 if i == 0 else -2, 0, ist))
    me = bpy.data.meshes.new('g'); me.from_pydata(v, [], f); pal = sorted(set(rk) | {(0x141617, 'boya')}); [me.materials.append(bpy.data.materials.new(str(k))) for k in pal]
    for q, r in zip(me.polygons, rk): q.material_index = pal.index(r)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('g', me); bpy.context.collection.objects.link(o); kes = []
    for z, y, r in kemer:
        N = 18; cv = [(sx, y + math.sin(2 * PI * k / N) * r, z + math.cos(2 * PI * k / N) * r) for sx in (-3, 3) for k in range(N)]; cf = [[k, (k + 1) % N, N + (k + 1) % N, N + k] for k in range(N)] + [list(range(N))[::-1], [N + k for k in range(N)]]
        for side in (-1, 1):
            X = [side * (.62 if (x > 0) == (side < 0) else 3) for x, *_ in cv]; c2 = [(xx, y_, z_) for xx, (_, y_, z_) in zip(X, cv)]
            cm = bpy.data.meshes.new('k'); cm.from_pydata(c2, [], cf); [cm.materials.append(q) for q in me.materials]
            for q in cm.polygons: q.material_index = pal.index((0x141617, 'boya'))
            bm = bmesh.new(); bm.from_mesh(cm); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(cm); bm.free(); co = bpy.data.objects.new('k', cm); bpy.context.collection.objects.link(co); kes.append(co); b = o.modifiers.new('b', 'BOOLEAN'); b.object = co; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = [tuple(q.co) for q in e.vertices]; F = [list(q.vertices) for q in e.polygons]; K = [pal[q.material_index] for q in e.polygons]
    ag(V, F, [k[0] for k in K], [k[1] for k in K], .72)
    for q in [o, *kes]: bpy.data.objects.remove(q)
def teker(x, y, z, r, w, jant=0xb9bec2, n=22, kol=5):
    """Dış yüzü +x yönüne bakan tekerlek (x<0 için döner)"""
    with Yer(x, y, z, 0 if x > 0 else PI):
        with Yer(rz=-PI / 2):
            torna([(r * .6, -w / 2), (r * .93, -w / 2), (r, -w * .32), (r, w * .32), (r * .93, w / 2), (r * .66, w / 2)], 0x1b1d1e, n=n); torna([(r * .66, w / 2), (r * .62, w * .28)], jant, 'metal', n=n); torna([(r * .62, w * .28), (0.001, w * .2)], 0x2a2d2f, n=n); torna([(r * .17, w * .2), (r * .17, w * .44), (.001, w * .46)], jant, 'metal', n=10)
            for k in range(kol):
                with Yer(ry=2 * PI * k / kol): kutu(0, w * .26, r * .38, r * .17, w * .14, r * .52, jant, 'metal', pah=.01)
def kume(cx, cy, cz, rx, ry, rz, n, s, renk, uv=(0, 0, 1, 1), alt=-.35, ic=None):
    """Yaprak kümesi: koyu iç gövde, üstünde dışa bakan yaprak kartları"""
    if ic: 
        with Yer(cx, cy, cz): kure(rx * .8, ry * .8, rz * .8, ic)
    for i in range(n):
        u = alt + (1 - alt) * (i + .5) / n; a = i * 2.39996 + R.random() * .5; q = math.sqrt(max(0, 1 - u * u)); d = Vector((q * math.cos(a), u, q * math.sin(a))); k = .8 + R.random() * .22; p = Vector((cx + d.x * rx * k, cy + d.y * ry * k, cz + d.z * rz * k)); no = Vector((d.x / rx, d.y / ry, d.z / rz)).normalized()
        yan = (no + Vector((R.uniform(-.7, .7), R.uniform(-.5, .5), R.uniform(-.7, .7)))).normalized(); t = yan.orthogonal().normalized(); t = Matrix.Rotation(R.random() * 6.28, 3, yan) @ t; b = yan.cross(t); z = s * (.8 + R.random() * .45) / 2; c = lin(renk); g = .74 + .3 * (u * .5 + .5) + R.random() * .16; col = tuple(min(1, x * g) for x in c)
        ekle([p - t * z - b * z, p + t * z - b * z, p + t * z + b * z, p - t * z + b * z], [no] * 4, [[0, 1, 2, 3]], [col] * 4, 'yaprak', [(uv[0], uv[3]), (uv[2], uv[3]), (uv[2], uv[1]), (uv[0], uv[1])])
def kure(rx, ry, rz, col, mat='boya', n=10, m=6, gur=.06):
    v = [(math.sin(PI * j / m) * math.cos(2 * PI * i / n) * rx * (1 + R.uniform(-gur, gur)), math.cos(PI * j / m) * ry, math.sin(PI * j / m) * math.sin(2 * PI * i / n) * rz * (1 + R.uniform(-gur, gur))) for j in range(m + 1) for i in range(n)]; f = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(m) for i in range(n)]
    nn = [Vector((x / rx, y / ry, z / rz)).normalized() for x, y, z in v]; ekle(v, nn, yonlendir(v, nn, f), col, mat)
# ---- Düz yüzeyler ----
def yuz(o, u, v, doku, col=0xffffff, ppm=16, kay=(0, 0)):
    """o köşesinden u, v kenarlı dikdörtgen; normal u×v. ppm: ışık dokusunda metre başına nokta"""
    M = Yer.yigin[-1]; Q = M.to_3x3(); D.append(dict(o=np.array(M @ Vector(o)), u=np.array(Q @ Vector(u)), v=np.array(Q @ Vector(v)), t=doku, c=lin(col), k=ppm, s=kay))
def blok(a, b, doku, yon='xXYzZ', col=0xffffff, ppm=16):
    (x0, y0, z0), (x1, y1, z1) = a, b; w, h, d = x1 - x0, y1 - y0, z1 - z0
    for k in yon:
        o, u, v = {'x': ((x0, y0, z0), (0, 0, d), (0, h, 0)), 'X': ((x1, y0, z1), (0, 0, -d), (0, h, 0)), 'z': ((x1, y0, z0), (-w, 0, 0), (0, h, 0)), 'Z': ((x0, y0, z1), (w, 0, 0), (0, h, 0)), 'Y': ((x0, y1, z1), (w, 0, 0), (0, 0, -d)), 'y': ((x0, y0, z0), (w, 0, 0), (0, 0, d))}[k]; yuz(o, u, v, doku, col, ppm)
