"""AKM (OpenGameArt, "LonesomeDucky", CC0) → <çıktı>/akm.json (parçalar) ve saha/model/akm-*.webp.
Kullanım: python silah_akm.py akm54.blend çıktı_klasörü saha/model   (bpy, Pillow ister; dosyadaki betikler çalıştırılmaz)"""
import bpy, sys, json, io
from mathutils import Vector
from PIL import Image
KAYNAK, ARA, HEDEF = sys.argv[1:4]
bpy.ops.wm.open_mainfile(filepath=KAYNAK, load_ui=False, use_scripts=False)
o = bpy.data.objects['AKM']; me = o.data; M = o.matrix_world
me.calc_loop_triangles()
# kopuk adalar
kok = list(range(len(me.vertices)))
def bul(i):
    while kok[i] != i: kok[i] = kok[kok[i]]; i = kok[i]
    return i
for e in me.edges: kok[bul(e.vertices[0])] = bul(e.vertices[1])
W = [M @ v.co for v in me.vertices]; ada = {}
for i in range(len(me.vertices)): ada.setdefault(bul(i), []).append(i)
def kutu(l): return [min(W[i][k] for i in l) for k in range(3)], [max(W[i][k] for i in l) for k in range(3)]
parca = {}
for r, l in ada.items():
    a, b = kutu(l)   # dünya: x sağ, y ileri (namlu), z yukarı
    if a[2] < -.12 and a[1] > -.1 and b[1] < .11: p = 'sar'
    elif a[2] < -.19: p = 'sar'
    elif a[1] > -.16 and b[1] < -.11 and b[2] < -.02 and b[0] < .007: p = 'tetik'
    elif b[0] > .03 and a[2] > 0 and b[2] < .045: p = 'surgu'   # sürgü taşıyıcı: sağa kurma kolu çıkan ada
    else: p = 'govde'
    parca[r] = p
    if p != 'govde' or (a[1] > -.2 and b[1] < .1 and a[2] > -.03): print(p, len(l), [round(v, 3) for v in a], [round(v, 3) for v in b])
# oyun ekseni: x sağ, y yukarı, namlu -z. Gerçek AKM 880 mm; dosyadaki boy buna ölçeklenir
BOY = max(w.y for w in W) - min(w.y for w in W); K = .880 / BOY
tl = [i for i in range(len(me.vertices)) if parca[bul(i)] == 'tetik']; a, b = kutu(tl)
DY = .0285 - (a[2] + b[2]) / 2 * K; DZ = -.059 + (a[1] + b[1]) / 2 * K   # tetik eski modelin tetiğiyle aynı yere
nok = lambda w: (w.x * K, w.z * K + DY, -w.y * K + DZ)
N3 = M.to_3x3(); uv = me.uv_layers.active.data
cik = {p: dict(P=[], N=[], U=[], I=[]) for p in ('govde', 'sar', 'surgu', 'tetik')}; yer = {p: {} for p in cik}
for t in me.loop_triangles:
    p = parca[bul(t.vertices[0])]; q = cik[p]
    for li, vi, n in zip(t.loops, t.vertices, t.split_normals):
        w = (N3 @ Vector(n)).normalized(); d = (nok(W[vi]), (w.x, w.z, -w.y), (uv[li].uv.x, 1 - uv[li].uv.y))
        a_ = tuple(round(v, 5) for g in d for v in g)
        if a_ not in yer[p]: yer[p][a_] = len(q['P']) // 3; q['P'] += d[0]; q['N'] += d[1]; q['U'] += d[2]
        q['I'].append(yer[p][a_])
json.dump(cik, open(ARA + '/akm.json', 'w'))
for p, q in cik.items():
    l = q['P']; print(p, len(q['I']) // 3, [round(min(l[k::3]), 4) for k in range(3)], [round(max(l[k::3]), 4) for k in range(3)])
print('ölçek', round(K, 4), 'DY', round(DY, 4), 'DZ', round(DZ, 4))
r = lambda ad: Image.open(io.BytesIO(bpy.data.images['Material_' + ad + '.png'].packed_file.data)).convert('RGB').resize((1024, 1024), Image.LANCZOS)
r('BaseColor').save(HEDEF + '/akm-diff.webp', quality=86, method=6); r('Normal').save(HEDEF + '/akm-nor.webp', quality=92, method=6)
Image.merge('RGB', [r(a).getchannel(0) for a in ('AmbientOcclusion', 'Roughness', 'Metallic')]).save(HEDEF + '/akm-arm.webp', quality=86, method=6)
