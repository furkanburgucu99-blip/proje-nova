"""Birinci şahıs silahları: silah.bin'deki sade modelleri inceltir, silah2.bin yazar (Blender/bpy).
Kenarlar yuvarlanır, sekizgen boru ve kabzalar gerçekten yuvarlaklaşır, metal kenarlara aşınma rengi verilir.
Kullanım: python silah.py ../silah.bin ../silah2.bin   (askerlerin elindekiler silah.bin olarak kalır)"""
import sys, json, struct, math
import numpy as np, bpy, bmesh
from mathutils import Vector

b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n]); p = 4 + n
def cut(t, c):
    global p
    a = np.frombuffer(b, t, c, p); p += a.nbytes + (-a.nbytes % 4); return a
def mix(h, to, k): return sum(round((h >> s & 255) * (1 - k) + (to >> s & 255) * k) << s for s in (16, 8, 0))

def ince(P, M, I, renk, kucuk, once):
    nr = len(renk); bm = bmesh.new(); V = [bm.verts.new(Vector(x)) for x in P / 20000.]
    for a, c, d in I.reshape(-1, 3):
        try: f = bm.faces.new((V[a], V[c], V[d])); f.material_index = int(M[a]); f.smooth = True
        except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(2), verts=bm.verts, edges=bm.edges, delimit={'MATERIAL'})
    def sec(f): return [e for e in bm.edges if len(e.link_faces) == 2 and e.is_convex and e.calc_length() > .0025 and f(e, math.degrees(e.calc_face_angle(0)), [renk[x.material_index % nr][1] for x in e.link_faces])]
    def genis(e, w): return e.calc_length() > w * 3 and all(f.calc_area() / e.calc_length() > w * 2.4 for f in e.link_faces) and all(x.calc_length() > w * 2.2 for v in e.verts for x in v.link_edges)
    def yuv(l, w, s, asin, tur='OFFSET'):
        if tur == 'OFFSET': l = [e for e in l if genis(e, w)]   # tek kısa kenar bütün yuvarlamayı kısmasın
        if not l: return
        r = bmesh.ops.bevel(bm, geom=l, offset=w, offset_type=tur, segments=s, profile=.5, affect='EDGES', clamp_overlap=True, material=-1)
        if asin:
            for f in r['faces']: f.material_index = f.material_index % nr + nr
    asil = lambda: yuv(sec(lambda e, a, k: a >= 52 and min(k) == 0), .0015 * kucuk, 2, True)       # metal köşe: ince ve aşınmış
    boru = lambda: yuv(sec(lambda e, a, k: 20 < a < 50 and max(k) == 0 and all(f.material_index < nr for f in e.link_faces)), 40, 3, False, 'PERCENT') if kucuk == 1 else None   # çok kenarlı borular
    for f in ((boru, asil) if once else (asil, boru)): f()   # dürbünde önce boru yuvarlanır
    yuv(sec(lambda e, a, k: a > 14 and min(k) >= 1), .0055 * kucuk, 4, False)      # ahşap ve polimer: yumuşak
    yuv(sec(lambda e, a, k: a > 30 and min(k) >= 1), .0024 * kucuk, 3, False)
    bmesh.ops.triangulate(bm, faces=bm.faces); m = bpy.data.meshes.new('x'); bm.to_mesh(m); bm.free(); m.set_sharp_from_angle(angle=math.radians(44))
    o = bpy.data.objects.new('x', m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 80
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); N = m.corner_normals; S = {}; L = []; T = []
    for f in m.polygons:
        q = []
        for li in f.loop_indices:
            v = m.vertices[m.loops[li].vertex_index].co; k = (*(max(-32767, min(32767, round(x * 20000))) for x in v), *(round(x * 127) for x in N[li].vector), f.material_index)
            if k not in S: S[k] = len(L); L.append(k)
            q.append(S[k])
        if len(set(q)) == 3: T += q
    bpy.data.objects.remove(o); return np.array(L), np.array(T)

out = []; D = []; top = 0
for gi, g in enumerate(H):
    parca = []; renk = g['renk']; asin = [[mix(h, 0xb9bdc0, .62) if k == 0 else mix(h, 0xffffff, .12), k] for h, k in renk]
    for q in g['parca']:
        if not q: parca.append(None); continue
        c, t = q; P = cut('<i2', c * 3).reshape(-1, 3); cut('i1', c * 3); M = cut('u1', c); I = cut('<u2', t * 3)
        L, T = ince(P, M, I, renk, .6 if gi in (4, 5, 11) else 1, gi in (2, 9)); assert len(L) < 65536; parca.append([len(L), len(T) // 3]); top += len(T) // 3; print(gi, 'üçgen', t, '->', len(T) // 3, 'nokta', len(L))
        for a in (L[:, :3].astype('<i2'), L[:, 3:6].astype('i1'), L[:, 6].astype('u1'), T.astype('<u2')): x = a.tobytes(); D.append(x + b'\0' * (-len(x) % 4))
    out.append({**g, 'renk': renk + asin, 'parca': parca})
h = json.dumps(out, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(sys.argv[2], 'wb').write(struct.pack('<I', len(h)) + h + b''.join(D)); print('toplam', top)
