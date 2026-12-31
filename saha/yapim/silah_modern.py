"""Saha'nın modern silahları: karabina (0), sürgülü keskin nişancı (2), ateşleme iğneli tabanca (4). Marka ve logo yok.
Ölçüler gerçek sınıflarına yakın tasarımdır (belirli bir ürünün kopyası değil). Eksen oyunun ekseni: x sağ, y yukarı, namlu -z, metre.
Kullanım: python silah_modern.py saha/model   (bpy ister)  ->  <ad>.bin.gz ve <ad>-uzak.bin.gz
Parçalar: gövde, şarjör, hareketli (sürgü), tetik, kurma kolu, cam. Köşe verisi: malzeme, kenar aşınması, köşe gölgesi."""
import bpy, bmesh, sys, json, gzip, struct, math, random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HEDEF = sys.argv[1]
ALU, CELIK, POLIMER, TIRTIK, PIRINC, CAM, KAUCUK, TRITYUM, DUMAN, KUM = range(10)
UZAK = False


# ---- ilkel parçalar: her biri bir bmesh ----
def prizma(yz, en, x=0.0):
    """Yan profil (z, y) noktaları x boyunca en kadar uzatılır"""
    bm = bmesh.new()
    a = [bm.verts.new((x - en / 2, y, z)) for z, y in yz]
    b = [bm.verts.new((x + en / 2, y, z)) for z, y in yz]
    n = len(yz)
    bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(n):
        bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def kutu(x0, x1, y0, y1, z0, z1):
    return prizma([(z0, y0), (z1, y0), (z1, y1), (z0, y1)], x1 - x0, (x0 + x1) / 2)


def donel(profil, n=24, x=0.0, y=0.0, eksen='z'):
    """Dönel cisim: (konum, yarıçap) listesi eksen boyunca. Yarıçap 0 uçlar kapanır"""
    if UZAK:
        n = max(8, n // 3)
    bm = bmesh.new()
    halka = []
    for t, r in profil:
        l = []
        for k in range(n):
            a = 2 * math.pi * (k + .5) / n
            c, s = r * math.cos(a), r * math.sin(a)
            p = (x + c, y + s, t) if eksen == 'z' else (t, y + s, x + c) if eksen == 'x' else (x + c, t, y + s)
            l.append(bm.verts.new(p))
        halka.append(l)
    for i in range(len(halka) - 1):
        for k in range(n):
            bm.faces.new((halka[i][k], halka[i][(k + 1) % n], halka[i + 1][(k + 1) % n], halka[i + 1][k]))
    bm.faces.new(halka[0][::-1]); bm.faces.new(halka[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def silindir(z0, z1, r, n=24, x=0.0, y=0.0, eksen='z'):
    return donel([(z0, r), (z1, r)], n, x, y, eksen)


def nesne(bm, ad='n'):
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(ad, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def oy(bm, kesiciler):
    """Boole çıkarma: yuvalar, tırtıllar, pencereler"""
    if UZAK or not kesiciler:
        for k in kesiciler:
            k.free()
        return bm
    o = nesne(bm)
    silinecek = []
    for k in kesiciler:
        c = nesne(k, 'k'); silinecek.append(c)
        m = o.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    d = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(d))
    yeni = bmesh.new(); yeni.from_mesh(me)
    for q in [o, *silinecek]:
        bpy.data.objects.remove(q)
    bmesh.ops.remove_doubles(yeni, verts=yeni.verts, dist=1e-5)
    return yeni


class Silah:
    def __init__(self):
        self.p = [[] for _ in range(6)]   # her parça: (noktalar, üçgenler, köşe normalleri, malzeme, aşınma)

    def ekle(self, parca, bm, mal, pah=.0007):
        """Keskin kenarlar pahlanır (pah yüzeyleri aşınma alır), normaller alan ağırlıklı yumuşatılır"""
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        asin = bm.faces.layers.int.new('asin')
        if pah and not UZAK:
            kenar = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(38)]
            r = bmesh.ops.bevel(bm, geom=kenar, offset=pah, segments=1, profile=.5, affect='EDGES', clamp_overlap=True)
            for f in r['faces']:
                f[asin] = 1
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.normal_update(); bm.verts.index_update(); bm.faces.index_update()
        fn = [f.normal.copy() for f in bm.faces]
        fa = [f.calc_area() for f in bm.faces]
        P, N, W, I, yer = [], [], [], [], {}
        esik = math.cos(math.radians(50))
        for f in bm.faces:
            if fa[f.index] < 1e-12:
                continue
            for v in f.verts:
                n = Vector()
                for g in v.link_faces:
                    if fn[g.index].dot(fn[f.index]) > esik:
                        n += fn[g.index] * (fa[g.index] ** 2 if not g[asin] else fa[g.index] ** 2 * .05)
                n = n.normalized() if n.length > 1e-12 else fn[f.index]
                a = (round(v.co.x, 6), round(v.co.y, 6), round(v.co.z, 6), round(n.x, 3), round(n.y, 3), round(n.z, 3), f[asin])
                if a not in yer:
                    yer[a] = len(P); P.append(v.co[:]); N.append(n[:]); W.append(f[asin])
                I.append(yer[a])
        bm.free()
        if P:
            self.p[parca].append((np.array(P), np.array(I).reshape(-1, 3), np.array(N), np.full(len(P), mal), np.array(W)))

    def birlesik(self, i):
        if not self.p[i]:
            return None
        o, I = 0, []
        for q in self.p[i]:
            I.append(q[1] + o); o += len(q[0])
        return [np.concatenate([q[0] for q in self.p[i]]), np.concatenate(I), *[np.concatenate([q[k] for q in self.p[i]]) for k in (2, 3, 4)]]


GOVDE, SARJOR, HAREKET, TETIK, KOL, MERCEK = range(6)


def ray(s, z0, z1, y, en=.021, mal=ALU, parca=GOVDE):
    """Üst ray (Picatinny): 10 mm adımla dişler, 5,2 mm diş"""
    s.ekle(parca, prizma([(z0, y), (z1, y), (z1, y + .0035), (z0, y + .0035)], en * .72), mal, .0004)
    z = z0 + .001
    while z + .0052 <= z1:
        bm = bmesh.new()
        yz = [(-en / 2 + .003, y + .0035), (en / 2 - .003, y + .0035), (en / 2, y + .0055), (en / 2 - .0022, y + .0085), (-en / 2 + .0022, y + .0085), (-en / 2, y + .0055)]
        a = [bm.verts.new((px, py, z)) for px, py in yz]; b = [bm.verts.new((px, py, z + .0052)) for px, py in yz]
        bm.faces.new(a[::-1]); bm.faces.new(b)
        for i in range(6):
            bm.faces.new((a[i], a[(i + 1) % 6], b[(i + 1) % 6], b[i]))
        s.ekle(parca, bm, mal, .00045)
        z += .010


def pim(s, x, y, z, r=.0035, mal=CELIK, parca=GOVDE):
    for yon in (1, -1):
        s.ekle(parca, donel([(yon * x, r), (yon * (x + .0016), r * .9), (yon * (x + .0017), r * .45), (yon * (x + .0009), r * .42)], 14, z, y, 'x'), mal, 0)


def fisek(s, parca, x, y, z, boy, r):
    """Kovan (pirinç) ve mermi ucu, namlu -z yönünde"""
    s.ekle(parca, donel([(z, r * .86), (z - .002, r * .86), (z - .0022, r * .7), (z - .0036, r * .7), (z - .004, r), (z - boy * .62, r * .96), (z - boy * .7, r * .66), (z - boy * .76, r * .66)], 12, x, y), PIRINC, 0)
    s.ekle(parca, donel([(z - boy * .76, r * .62), (z - boy * .9, r * .45), (z - boy, r * .08)], 10, x, y), ALU if r > .0054 else PIRINC, 0)


def mlok(z0, z1, adim, y, r, yonler):
    """M-LOK benzeri uzun yuvalar için kesiciler (yön: 3, 6, 9 saat)"""
    l = []
    z = z0
    while z + .032 <= z1:
        for yon in yonler:
            if yon == 6:
                l.append(prizma([(z, y - r - .01), (z + .032, y - r - .01), (z + .032, y - r + .006), (z, y - r + .006)], .0075))
            else:
                sx = 1 if yon == 3 else -1
                l.append(kutu(*sorted((sx * (r - .006), sx * (r + .01))), y - .0036, y + .0036, z, z + .032))
        z += adim
    return l


def sekizgen(z0, z1, rx, ry, y, pah=.42):
    bm = bmesh.new()
    pts = [(-rx, -ry * pah), (-rx * pah, -ry), (rx * pah, -ry), (rx, -ry * pah), (rx, ry * pah), (rx * pah, ry), (-rx * pah, ry), (-rx, ry * pah)]
    a = [bm.verts.new((px, y + py, z0)) for px, py in pts]; b = [bm.verts.new((px, y + py, z1)) for px, py in pts]
    bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(8):
        bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def tetik_parca(s, y_ust, z, boy=.028):
    """Kavisli tetik ve dönme pimi"""
    yz = [(z - .003, y_ust), (z + .005, y_ust), (z + .0035, y_ust - boy * .35), (z + .001, y_ust - boy * .65), (z - .0035, y_ust - boy), (z - .0075, y_ust - boy * .94), (z - .0035, y_ust - boy * .6), (z - .0025, y_ust - boy * .3)]
    s.ekle(TETIK, prizma(yz, .0055), CELIK, .0008)


def korkuluk(s, z_on, z_arka, y_ust, y_alt, mal):
    yz = [(z_on - .004, y_ust), (z_on - .004, y_alt), (z_on + .006, y_alt - .006), (z_arka - .004, y_alt - .006), (z_arka + .004, y_alt + .002), (z_arka + .004, y_ust), (z_arka, y_ust), (z_arka - .001, y_alt + .002), (z_arka - .006, y_alt - .0025), (z_on + .007, y_alt - .0025), (z_on, y_alt + .001), (z_on, y_ust)]
    s.ekle(GOVDE, prizma(yz, .009), mal, .0006)


def mercek(s, x, y, z, w, h, yuvarlak=False):
    bm = bmesh.new()
    n = 32 if yuvarlak else 4
    if yuvarlak:
        v = [bm.verts.new((x + w * math.cos(2 * math.pi * k / n), y + w * math.sin(2 * math.pi * k / n), z)) for k in range(n)]
    else:
        v = [bm.verts.new(p) for p in ((x - w, y - h, z), (x + w, y - h, z), (x + w, y + h, z), (x - w, y + h, z))]
    f = bm.faces.new(v)
    if f.normal.z < 0:
        f.normal_flip()
    s.ekle(MERCEK, bm, CAM, 0)


# ============ karabina ============
def karabina():
    s = Silah(); B = .073   # namlu ekseni
    # üst gövde: sağda kovan atma penceresi
    ust = prizma([(-.150, .055), (.048, .055), (.052, .062), (.052, .090), (.040, .0975), (-.150, .0975)], .030)
    s.ekle(GOVDE, oy(ust, [kutu(.006, .03, .064, .084, -.102, -.038), kutu(-.008, .012, B - .0125, B + .0125, -.125, .06)]), ALU, .0009)
    # hazne iç yüzü ve namlu dibi (pencereden görünür)
    s.ekle(GOVDE, donel([(-.125, .0105), (-.101, .0105), (-.0995, .0075)], 16, 0, B), CELIK, 0)
    # toz kapağı (açık) ve kovan saptırıcı, ileri itme düğmesi
    s.ekle(GOVDE, prizma([(-.103, .050), (-.037, .050), (-.037, .062), (-.103, .062)], .003, .0165), ALU, .0006)
    s.ekle(GOVDE, prizma([(-.035, .064), (-.022, .064), (-.014, .082), (-.035, .082)], .007, .0172), ALU, .0012)
    s.ekle(GOVDE, donel([(-.004, .0062), (.022, .0062), (.026, .0075), (.034, .0075)], 16, .016, .074), CELIK, .0006)
    # alt gövde, şarjör yuvası, pimler, emniyet, şarjör düğmesi
    alt = prizma([(-.148, .014), (-.082, .010), (-.078, .030), (-.012, .030), (-.004, .018), (.014, .026), (.046, .030), (.048, .055), (-.150, .055)], .028)
    s.ekle(GOVDE, oy(alt, [kutu(-.0105, .0105, -.01, .05, -.141, -.090)]), ALU, .0011)
    for y, z in ((.047, -.122), (.047, -.004), (.036, .030)):
        pim(s, .0138, y, z, .0034)
    s.ekle(GOVDE, prizma([(-.006, .040), (.004, .042), (.022, .036), (.020, .031), (-.004, .034)], .004, -.0165), CELIK, .0008)
    s.ekle(GOVDE, donel([(.0135, .0055), (.0165, .0055), (.017, .004)], 16, -.077, .040, 'x'), CELIK, .0004)
    korkuluk(s, -.082, -.012, .030, .006, ALU)
    tetik_parca(s, .044, -.052, .030)
    # tabanca kabzası: eğik, tırtıklı, parmak çıkıntılı
    k = [(-.020, .030), (-.012, .012), (-.015, -.006), (-.006, -.018), (.000, -.072), (.010, -.078), (.040, -.074), (.043, -.066), (.026, -.008), (.022, .016), (.040, .024), (.044, .032), (.014, .034)]
    s.ekle(GOVDE, prizma(k, .029), TIRTIK, .0042)
    s.ekle(GOVDE, prizma([(.002, -.0735), (.040, -.0712), (.041, -.0765), (.009, -.0805)], .026), POLIMER, .0012)
    # dipçik borusu ve ayarlı dipçik
    s.ekle(GOVDE, donel([(.048, .0175), (.060, .0175), (.0605, .0145), (.205, .0145)], 24, 0, .068), ALU, .0006)
    s.ekle(GOVDE, donel([(.049, .019), (.056, .019)], 12, 0, .068), CELIK, .0008)
    dip = prizma([(.112, .052), (.118, .084), (.150, .0915), (.250, .0915), (.258, .085), (.262, -.014), (.246, -.020), (.222, -.012), (.180, .030), (.150, .048)], .036)
    s.ekle(GOVDE, oy(dip, [prizma([(.168, .045), (.232, .045), (.238, .016), (.222, .004)], .05), prizma([(.135, .060), (.225, .060), (.232, .067), (.142, .067)], .05)]), POLIMER, .0028)
    s.ekle(GOVDE, prizma([(.261, -.016), (.272, -.012), (.272, .088), (.259, .090)], .037), KAUCUK, .0035)
    # el kundağı: sekizgen, M-LOK yuvalı, üstte ray
    kundak = oy(sekizgen(-.430, -.150, .0225, .0245, B), [silindir(-.45, -.13, .0172, 16, 0, B), *mlok(-.420, -.155, .040, B, .0225, (3, 9, 6))])
    s.ekle(GOVDE, kundak, ALU, .0006)
    s.ekle(GOVDE, sekizgen(-.152, -.140, .023, .025, B), ALU, .0012)
    ray(s, -.428, .046, .0955)
    # namlu: oluklu, gaz bloğu, alev gizleyen (üç yarık)
    namlu = silindir(-.520, -.120, .0088, 24, 0, B)
    olukl = [silindir(-.405, -.19, .0022, 8, .0096 * math.cos(a), B + .0096 * math.sin(a)) for a in [i * math.pi / 3 for i in range(6)]]
    s.ekle(GOVDE, oy(namlu, olukl), CELIK, .0004)
    s.ekle(GOVDE, donel([(-.452, .0125), (-.428, .0125)], 16, 0, B), CELIK, .0012)
    gizle = donel([(-.575, .0112), (-.571, .012), (-.528, .012), (-.524, .0105), (-.516, .0105)], 24, 0, B)
    yarik = [kutu(-.002, .002, B - .016, B + .016, -.576, -.540), kutu(-.016, .016, B - .002, B + .002, -.576, -.540), silindir(-.6, -.545, .006, 16, 0, B)]
    s.ekle(GOVDE, oy(gizle, yarik), CELIK, .0007)
    # açılır yedek gez ve arpacık (yatık)
    for z in (-.405, .030):
        s.ekle(GOVDE, prizma([(z - .012, .104), (z + .014, .104), (z + .010, .110), (z - .010, .110)], .019), ALU, .001)
    # sürgü taşıyıcı: pencereden görünür, atışta geri kaçar
    s.ekle(HAREKET, donel([(-.098, .0075), (-.094, .0112), (-.030, .0112), (-.028, .0095), (.010, .0095)], 20, .0005, B), CELIK, .0006)
    for z in (-.072, -.064, -.056):
        s.ekle(HAREKET, kutu(.0105, .0128, B - .006, B + .006, z, z + .004), CELIK, .0005)
    # kurma kolu (T biçimi, arkada)
    s.ekle(KOL, prizma([(.044, .086), (.062, .086), (.062, .0945), (.044, .0945)], .012), ALU, .0008)
    s.ekle(KOL, prizma([(.054, .0855), (.064, .0855), (.066, .0950), (.056, .0950)], .048), ALU, .0016)
    # nokta nişangâhı (holografik): taban, pencereli davlumbaz, ayar düğmesi, cam
    s.ekle(GOVDE, prizma([(-.075, .104), (.000, .104), (.000, .116), (-.075, .116)], .032), ALU, .0022)
    s.ekle(GOVDE, prizma([(-.006, .116), (.000, .116), (.000, .121), (-.006, .121)], .030), POLIMER, .001)
    davlumbaz = prizma([(-.070, .116), (-.022, .116), (-.022, .162), (-.030, .168), (-.062, .168), (-.070, .160)], .040)
    s.ekle(GOVDE, oy(davlumbaz, [kutu(-.0155, .0155, .1215, .1615, -.09, .01)]), ALU, .0028)
    for z in (-.055, -.028):
        s.ekle(GOVDE, donel([(.0158, .0062), (.0215, .0062), (.022, .005)], 14, z, .1105, 'x'), CELIK, .0006)
    mercek(s, 0, .1415, -.046, .0158, .0202)
    # şarjör: 30'luk kavisli, yanları pencereli, içinde fişekler
    yz = [(-.139, .030), (-.092, .030), (-.090, -.020), (-.098, -.070), (-.114, -.118), (-.122, -.138), (-.172, -.118), (-.164, -.098), (-.150, -.052), (-.142, -.010)]
    govde = prizma(yz, .0205)
    arka = lambda y: float(np.interp(y, [-.118, -.070, -.020, .030], [-.114, -.098, -.090, -.092]))   # şarjörün arka kenarı: fişekler ona göre dizilir
    pencere = []
    for i in range(7):
        y = -.004 - i * .0155
        z = arka(y) - .040
        pencere.append(prizma([(z, y), (z + .030, y + .002), (z + .030, y + .0095), (z, y + .0075)], .04))
    s.ekle(SARJOR, oy(govde, pencere), DUMAN, .0012)
    s.ekle(SARJOR, prizma([(-.122, -.136), (-.172, -.117), (-.177, -.127), (-.125, -.148)], .025), POLIMER, .002)
    for i in range(7):
        y = -.0005 - i * .0155
        fisek(s, SARJOR, 0, y, arka(y) - .004, .045, .0047)
    fisek(s, SARJOR, .0022, .034, -.093, .052, .0047)
    return s, {TETIK: [0, .044, -.052]}


# ============ sürgülü keskin nişancı ============
def keskin():
    s = Silah(); B = .056
    # alüminyum şasi (kum rengi): ön kundak M-LOK'lu, orta gövde
    on = oy(sekizgen(-.440, -.155, .024, .027, .047), [silindir(-.47, -.12, .0175, 16, 0, B + .001), *mlok(-.428, -.165, .040, .047, .024, (3, 9, 6)), kutu(-.0145, .0145, B, B + .05, -.45, -.14)])
    s.ekle(GOVDE, on, KUM, .0009)
    orta = prizma([(-.160, .020), (-.128, .004), (-.066, .004), (-.060, .012), (-.008, .012), (.004, .022), (.060, .026), (.075, .046), (.072, .056), (-.160, .056)], .034)
    s.ekle(GOVDE, oy(orta, [kutu(-.0105, .0105, -.02, .045, -.137, -.072), silindir(-.2, .1, .0165, 20, 0, B)]), KUM, .0016)
    for z in (-.150, -.055, .045):
        pim(s, .0168, .033, z, .0036)
    korkuluk(s, -.066, -.008, .012, -.028, KUM)
    tetik_parca(s, .016, -.043, .030)
    # mekanizma yuvası (çelik), üstte pencere, üstünde ray
    yuva = donel([(-.165, .0145), (-.155, .0168), (.040, .0168), (.046, .0145)], 24, 0, B)
    s.ekle(GOVDE, oy(yuva, [kutu(.002, .03, B - .002, B + .018, -.115, -.035), silindir(-.2, .1, .0095, 20, 0, B)]), CELIK, .0007)
    ray(s, -.150, .040, .0702, .019, CELIK)
    # namlu: ağır, oluklu, iki odalı namlu ağzı freni
    namlu = donel([(-.730, .0098), (-.200, .0125), (-.165, .014)], 24, 0, B)
    olukl = [silindir(-.64, -.235, .0028, 8, .0128 * math.cos(a), B + .0128 * math.sin(a)) for a in [(i + .5) * math.pi / 3 for i in range(6)]]
    s.ekle(GOVDE, oy(namlu, olukl), CELIK, .0005)
    fren = sekizgen(-.792, -.728, .0165, .0135, B, .55)
    s.ekle(GOVDE, oy(fren, [kutu(-.03, .03, B - .0062, B + .0062, -.782, -.765), kutu(-.03, .03, B - .0062, B + .0062, -.756, -.739), silindir(-.82, -.7, .005, 12, 0, B)]), CELIK, .0011)
    # kabza (tırtıklı, dik)
    k = [(-.008, .016), (-.012, -.004), (-.006, -.072), (.004, -.080), (.032, -.078), (.036, -.070), (.028, -.010), (.026, .010), (.044, .024), (.040, .030), (.006, .022)]
    s.ekle(GOVDE, prizma(k, .030), TIRTIK, .0048)
    # dipçik: iskelet, ayarlı yanak yastığı, kauçuk taban
    dip = prizma([(.066, .026), (.072, .058), (.100, .064), (.335, .064), (.345, .056), (.348, -.040), (.318, -.048), (.262, -.036), (.150, .018), (.100, .024)], .031)
    s.ekle(GOVDE, oy(dip, [prizma([(.150, .042), (.300, .042), (.305, -.018), (.268, -.018)], .05), prizma([(.100, .046), (.132, .046), (.132, .036), (.100, .036)], .05)]), KUM, .0024)
    s.ekle(GOVDE, prizma([(.150, .075), (.165, .090), (.270, .092), (.282, .078), (.276, .070), (.158, .069)], .040), POLIMER, .0065)
    for z in (.178, .255):
        s.ekle(GOVDE, silindir(.058, .076, .0038, 10, 0, z, 'y'), CELIK, .0004)
        pim(s, .0155, .030 if z < .2 else .004, z + .03, .0042)
    s.ekle(GOVDE, prizma([(.346, -.044), (.366, -.038), (.366, .058), (.344, .064)], .033), KAUCUK, .005)
    # dürbün: 30 mm tüp, büyük objektif, göz merceği, kuleler, halkalar
    Y = .118
    dur = donel([(-.215, .0255), (-.212, .0272), (-.165, .0272), (-.125, .0152), (.035, .0152), (.052, .0200), (.060, .0215), (.098, .0215), (.104, .0198)], 32, 0, Y)
    s.ekle(GOVDE, oy(dur, [silindir(-.23, -.19, .0238, 32, 0, Y), silindir(.088, .12, .0180, 32, 0, Y)]), ALU, .0007)
    for z0 in (.062, .072, .082):
        s.ekle(GOVDE, donel([(z0, .0222), (z0 + .005, .0222)], 32, 0, Y), TIRTIK, .0005)
    s.ekle(GOVDE, kutu(-.0165, .0165, Y - .0165, Y + .0165, -.048, -.012), ALU, .0045)
    s.ekle(GOVDE, donel([(Y + .014, .0118), (Y + .030, .0118), (Y + .031, .0105)], 20, 0, -.030, 'y'), TIRTIK, .0008)
    s.ekle(GOVDE, donel([(.014, .0112), (.030, .0112), (.031, .010)], 20, -.030, Y, 'x'), TIRTIK, .0008)
    for z in (-.092, .012):
        s.ekle(GOVDE, donel([(z, .0185), (z + .017, .0185)], 24, 0, Y), ALU, .0012)
        s.ekle(GOVDE, prizma([(z, .0775), (z + .017, .0775), (z + .017, Y - .014), (z, Y - .014)], .022), ALU, .0016)
        pim(s, .012, .085, z + .0085, .0034)
    mercek(s, 0, Y, -.208, .0236, 0, True)
    mercek(s, 0, Y, .095, .0180, 0, True)
    # sürgü: gövde, sapı ve topuzu (eksen namlu ekseni)
    s.ekle(HAREKET, donel([(-.112, .0093), (.052, .0093), (.056, .0118), (.070, .0118), (.076, .0085), (.082, .0085)], 20, 0, B), CELIK, .0007)
    sap = bmesh.new()
    yol = [(.008, B - .001, .048), (.022, B - .008, .054), (.040, B - .024, .064), (.046, B - .030, .068)]
    halka = []
    for i, p in enumerate(yol):
        d = (Vector(yol[min(i + 1, 3)]) - Vector(yol[max(i - 1, 0)])).normalized()
        u = d.orthogonal().normalized(); v = d.cross(u)
        halka.append([sap.verts.new(Vector(p) + (u * math.cos(k * math.pi / 5) + v * math.sin(k * math.pi / 5)) * .0045) for k in range(10)])
    for i in range(3):
        for k in range(10):
            sap.faces.new((halka[i][k], halka[i][(k + 1) % 10], halka[i + 1][(k + 1) % 10], halka[i + 1][k]))
    sap.faces.new(halka[0][::-1]); sap.faces.new(halka[-1])
    s.ekle(HAREKET, sap, CELIK, 0)
    s.ekle(HAREKET, donel([(.040, .0045), (.044, .0095), (.052, .0108), (.062, .0095), (.066, .004)], 16, .069, B - .033, 'x'), TIRTIK, .0006)
    # kutu şarjör
    s.ekle(SARJOR, prizma([(-.136, .040), (-.073, .040), (-.075, -.050), (-.134, -.056)], .020), CELIK, .0018)
    s.ekle(SARJOR, prizma([(-.138, -.055), (-.071, -.049), (-.072, -.060), (-.137, -.066)], .024), POLIMER, .0022)
    for x in (-.0102, .0102):
        for z in (-.122, -.090):
            s.ekle(SARJOR, kutu(x - .0007, x + .0007, -.045, .000, z, z + .006), CELIK, .0006)
    fisek(s, SARJOR, 0, .042, -.074, .066, .0058)
    return s, {HAREKET: [0, B, .02], TETIK: [0, .016, -.043]}


# ============ tabanca ============
def tabanca():
    s = Silah(); B = .080
    # çerçeve (polimer): aksesuar raylı ön, korkuluk, tırtıklı kabza
    on = prizma([(-.152, .052), (-.066, .046), (-.060, .050), (.024, .056), (.040, .064), (.038, .067), (-.154, .067)], .027)
    s.ekle(GOVDE, oy(on, [kutu(-.02, .02, .045, .0555, z, z + .0048) for z in (-.138, -.123, -.108)]), POLIMER, .0013)
    korkuluk(s, -.070, -.012, .051, .020, POLIMER)
    k = [(-.014, .052), (-.016, .034), (-.012, .024), (-.016, .010), (-.010, -.004), (-.008, -.058), (-.002, -.070), (.046, -.064), (.046, -.052), (.030, .002), (.030, .030), (.040, .052), (.048, .064), (.030, .068), (.010, .060)]
    s.ekle(GOVDE, oy(prizma(k, .031), [prizma([(.004, -.09), (.034, -.09), (.020, .050), (-.006, .050)], .0215)]), TIRTIK, .0052)
    s.ekle(GOVDE, kutu(-.0158, .0158, .040, .0465, -.004, .010), POLIMER, .0016)          # şarjör düğmesi
    for x in (-.0148, .0148):
        s.ekle(GOVDE, prizma([(-.050, .058), (-.026, .058), (-.024, .0625), (-.050, .0625)], .0022, x), CELIK, .0006)   # sürgü tutucu
    pim(s, .0134, .057, -.060, .0026)
    pim(s, .0150, .050, .012, .0026)
    # namlu ve atım yatağı (sürgü geri gidince görünür)
    s.ekle(GOVDE, donel([(-.166, .0072), (-.070, .0072)], 20, 0, B), CELIK, .0006)
    s.ekle(GOVDE, oy(donel([(-.168, .0072), (-.162, .0072)], 20, 0, B), [silindir(-.18, -.15, .0047, 16, 0, B)]), CELIK, .0003)
    s.ekle(GOVDE, kutu(-.0085, .0085, .072, .0935, -.070, -.028), CELIK, .0016)
    s.ekle(GOVDE, kutu(-.0055, .0055, .064, .072, -.140, .010), CELIK, .0006)            # kızak
    # tetik: düz yüz, ortasında emniyet dili
    s.ekle(TETIK, prizma([(-.054, .056), (-.044, .056), (-.047, .042), (-.051, .030), (-.056, .028), (-.055, .040)], .0075), POLIMER, .001)
    s.ekle(TETIK, prizma([(-.0568, .049), (-.0535, .049), (-.0550, .031), (-.0578, .031)], .0022), CELIK, .0004)
    # sürgü: çelik, önde ve arkada tırtıl, atma penceresi, trityum nişangâhlar
    sur = prizma([(-.160, .068), (.038, .068), (.040, .074), (.040, .0925), (.032, .0965), (-.152, .0965), (-.161, .088)], .0285)
    kes = [kutu(-.0095, .0095, .0655, .0945, -.158, .030), kutu(-.0090, .02, .074, .11, -.072, -.028), silindir(-.19, -.14, .0078, 20, 0, B)]
    for sx in (-1, 1):
        for i in range(6):
            z = .000 + i * .0058
            kes.append(prizma([(z, .066), (z + .0026, .066), (z + .0076, .100), (z + .0050, .100)], .004, sx * .0147))
        for i in range(4):
            z = -.138 + i * .0058
            kes.append(prizma([(z, .070), (z + .0026, .070), (z + .0062, .094), (z + .0036, .094)], .004, sx * .0147))
    s.ekle(HAREKET, oy(sur, kes), CELIK, .0011)
    s.ekle(HAREKET, kutu(-.0095, .0095, .070, .090, .030, .0405), POLIMER, .001)          # arka kapak
    gez = prizma([(.012, .0962), (.030, .0962), (.028, .1058), (.020, .1058)], .022)
    s.ekle(HAREKET, oy(gez, [kutu(-.0021, .0021, .0992, .12, 0, .05)]), CELIK, .0008)
    s.ekle(HAREKET, prizma([(-.150, .0962), (-.138, .0962), (-.140, .1046), (-.146, .1046)], .0038), CELIK, .0005)
    for x, y, z, r in ((-.0062, .1022, .0303, .0016), (.0062, .1022, .0303, .0016), (0, .1024, -.1388, .0014)):
        s.ekle(HAREKET, donel([(z - .001, r), (z + .0004, r), (z + .0007, r * .5)], 10, x, y), TRITYUM, 0)
    # şarjör
    s.ekle(SARJOR, prizma([(.000, -.066), (.028, -.066), (.014, .052), (-.008, .052)], .019), CELIK, .0016)
    s.ekle(SARJOR, prizma([(-.008, -.071), (.047, -.065), (.048, -.077), (-.006, -.083)], .029), POLIMER, .0028)
    fisek(s, SARJOR, 0, .058, .008, .0295, .0049)
    return s, {TETIK: [0, .057, -.049]}


def kose_golgesi(parcalar):
    """Köşe başına 24 ışın: girintiler koyulaşır. Sabit parçalar birbirini gölgeler; hareketliler yalnız kendini"""
    rng = random.Random(3)
    yon = []
    while len(yon) < 24:
        v = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)))
        if .1 < v.length <= 1:
            yon.append(v.normalized())

    def agac(l):
        P, T, o = [], [], 0
        for q in l:
            P += [tuple(map(float, v)) for v in q[0]]; T += [tuple(int(i) + o for i in t) for t in q[1]]; o += len(q[0])
        return BVHTree.FromPolygons(P, T)

    sabit = agac([q for i, q in enumerate(parcalar) if q and i in (GOVDE, TETIK)])
    for i, q in enumerate(parcalar):
        if not q:
            continue
        B = sabit if i in (GOVDE, TETIK) else agac([q])
        ao = np.zeros(len(q[0]))
        for k in range(len(q[0])):
            n = Vector(q[2][k]); p = Vector(q[0][k]) + n * .0006
            top = 0.0
            for d in yon:
                r = (d + n * 1.05).normalized()
                m = B.ray_cast(p, r, .045)[3]
                if m is not None:
                    top += 1 - m / .045 * .6
            ao[k] = max(0.0, 1 - top / len(yon) * 1.15)
        q.append(ao)


def yaz(ad, s, yer, uzak):
    P = [s.birlesik(i) for i in range(6)]
    if uzak:   # uzakta tek gövde: sürgü ve kurma kolu gövdeye katılır, cam yok
        kat = [q for q in (P[GOVDE], P[HAREKET], P[KOL]) if q]
        o, I = 0, []
        for q in kat:
            I.append(q[1] + o); o += len(q[0])
        P = [[np.concatenate([q[0] for q in kat]), np.concatenate(I), *[np.concatenate([q[k] for q in kat]) for k in (2, 3, 4)]], P[SARJOR], None, P[TETIK], None, None]
        yer = {TETIK: yer[TETIK]}
    kose_golgesi(P)
    veri, boy = [], []
    for q in P:
        if not q:
            boy.append(None); continue
        p, I, n, mal, asin, ao = q
        if len(p) > 65535:
            raise SystemExit(f'{ad}: köşe çok {len(p)}')
        d = [np.round(p * 20000).astype('<i2'), np.round(n * 127).astype('i1'), np.stack([mal, asin * 255, np.round(ao * 255), np.zeros(len(p))], 1).astype('u1'), I.astype('<u2')]
        for a in d:
            b = a.tobytes(); veri.append(b + b'\0' * (-len(b) % 4))
        boy.append([len(p), len(I)])
    h = json.dumps(dict(yer={str(k): v for k, v in yer.items()}, parca=boy), separators=(',', ':')).encode()
    h += b' ' * (-len(h) % 4)
    c = gzip.compress(struct.pack('<I', len(h)) + h + b''.join(veri), 9, mtime=0)
    open(f'{HEDEF}/{ad}.bin.gz', 'wb').write(c)
    print(ad, [b[1] if b else 0 for b in boy], 'üçgen', len(c), 'bayt')


bpy.ops.wm.read_factory_settings(use_empty=True)
for ad, f in (('karabina', karabina), ('keskin', keskin), ('tabanca', tabanca)):
    for UZAK in (False, True):
        s, yer = f()
        yaz(ad + ('-uzak' if UZAK else ''), s, yer, UZAK)
