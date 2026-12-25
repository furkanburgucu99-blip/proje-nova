# Saha, Fabrika haritası: Blender (bpy) ile kurulur, ışığı Cycles ile pişirilir.
#   python fabrika.py <doku klasörü> bak <resim> gx gy gz bx by bz [örnek]   deneme resmi
#   python fabrika.py <doku klasörü> pisir <çıktı.npz> <örnek>                 ışık
# Dış görünüş herkese açık karelerden esinlenir; marka, kişi ve gerçek üretim yerleşimi yoktur.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, json, time
bpy.ops.wm.read_factory_settings(use_empty=True)
import parca as K, esya as E
from parca import *
from esya import *
DOKU = sys.argv[1]; E_.update(json.load(open(DOKU + '/etiket.json'))); Y = Yer; ISIK = []; CIZ = []; UZAK = [None]; KOL = []
IKI = (1, -1); YB = 0x84a08f; CIT = 0x3f6b55; YOL = 0xf4e8d6; LOBI = 6.3; BEY = 0xffffff
iki = lambda f, x, z, r=0: [(Y(x, 0, s * z, r if s > 0 else PI - r)) for s in IKI]
def koy(f, x, z, r=0, cift=True):
    for s in (IKI if cift else (1,)):
        with Y(x, 0, s * z, r if s > 0 else PI - r): f()
def cizgi(x, z, w, d, col, y=.006): CIZ.append((x, z, w, d, lin(col), y))
def cali(cx, cz, w, d, h, renk=0x71823f, s=.42, sik=29, tip=0):
    uv = (0, 0, .5, 1) if tip == 0 else (.5, 0, 1, 1); n = int(sik * (w * d * 2 + (w + d) * h * 1.6)); kume(cx, h * .46, cz, w / 2, h * .54, d / 2, n, s, tuple(min(1, q * 1.35) for q in lin(renk)), uv, -.55, tuple(q * .95 for q in lin(renk)))
def agac(x, z, h=3.4, r=1.7, renk=0x72854a, n=250):
    q = R.random() * 6; boru([(x, 0, z), (x + .04, h * .5, z + .03), (x - .02, h, z), (x + .1, h + r * .8, z + .05)], .13, 0x7b6a55, n=8, r2=.05)
    for i in range(5): a = q + i * 1.256; boru([(x, h * (.72 + i * .05), z), (x + math.cos(a) * r * .35, h + r * .25, z + math.sin(a) * r * .35), (x + math.cos(a) * r * .7, h + r * .55, z + math.sin(a) * r * .7)], .05, 0x7b6a55, n=5, r2=.015, kapak=False)
    kume(x, h + r * .72, z, r * .9, r * .72, r * .9, int(n * .5), r * .42, renk, (0, 0, .5, 1), -.75)
    for i in range(5): a = q + i * 1.256; kume(x + math.cos(a) * r * .62, h + r * (.45 + .22 * (i % 2)), z + math.sin(a) * r * .62, r * .55, r * .46, r * .55, int(n * .13), r * .40, renk, (0, 0, .5, 1), -.8)
def servi(x, z, h=5, r=.7, renk=0x4f6440, sik=1):
    boru([(x, 0, z), (x, .5, z)], .09, 0x6d5d4a, n=6); m = 4
    for i in range(m): t = i / m; kume(x, h * (.16 + .75 * t), z, r * (1 - .72 * t), h * .2, r * (1 - .72 * t), int(34 * sik * (1.2 - t)), r * .95 * (1 - .45 * t), renk, (.5, 0, 1, 1), -.8, tuple(q * .85 for q in lin(renk)))
def cit(a, b, tel=True):
    """Alçak duvar üstünde yeşil panel çit; a, b: (x, z)"""
    (x0, z0), (x1, z1) = a, b; L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / 2.5)); dx, dz = (x1 - x0) / L, (z1 - z0) / L
    if tel: yuz((x0, .45, z0), (x1 - x0, 0, z1 - z0), (0, 2.1, 0), 'tel', ppm=3)
    for i in range(n + 1): kutu(x0 + dx * L * i / n, .4, z0 + dz * L * i / n, .06, 2.25, .06, CIT, pah=0)
def duvarlar():
    kut = json.load(open(DOKU + '/kutu.json'))
    for q in kut:
        a, b, g = q['a'], q['b'], q.get('g')
        if g == 'duvar':
            ic = a[0] > 3.8 and a[0] < 4.2
            if a[0] > 17: continue
            if ic and a[1] < 1: yon = 'xX' + ('zZ') + ('Y' if b[1] < 2 else '')
            elif ic: yon = 'X' + 'y'
            else: yon = 'z' if a[2] > 0 else 'Z'; a = [4.15, 0, a[2]]; b = [18, 7, b[2]]
            blok(a, b, 'siva', yon)
        elif g == 'bolum': a = [a[0] - .1 * (a[0] < 4.2), a[1], a[2]]; blok(a, (b[0] + .1 * (b[0] > 17.9), min(b[1], 7.05), b[2]), 'siva', 'zZ' + ('xX' if a[1] < 1 else 'y') + ('Y' if b[1] < 2 else ''), 0xf6f5f1, 12)
        elif g == 'kule':
            x0, x1 = a[0], b[0]; z0, z1 = a[2], b[2]; zc = (z0 + z1) / 2; blok((x0, 0, z0), (3.9, 7.9, z1), 'panel', 'xzZY', 0xa9b4be)
            with Y(x0, 5.05, zc, -PI / 2):
                with Y(rx=PI / 2): torna([(.80, 0), (.80, .10), (.70, .12), (.66, .02)], 0xa9b4bd, n=36); torna([(.66, .03), (.001, .03)], 0x3c6662, 'cam', n=36)
            for y in (3.55, 3.75, 6.35, 6.55): kutu(x0, y, zc, .05, .09, 1.7, 0x68737a, pah=0)
        elif g == 'bahceduvar': blok(a, (b[0], b[1] - .07, b[2]), 'siva', 'xXzZ', 0xe9e4d8); kbox((a[0] - .03, b[1] - .07, a[2] - .03), (b[0] + .03, b[1], b[2] + .03), 0xd6d0c2, pah=.01)
        elif g == 'kolon':
            blok(a, (b[0], 7, b[2]), 'siva', 'xXzZ', 0xf0eee6); x, z = (a[0] + b[0]) / 2, (a[2] + b[2]) / 2
            if z > -7: kutu(x, 0, z, b[0] - a[0] + .02, .12, b[2] - a[2] + .02, 0x2b2c2d, pah=.004); continue
            for sx in (-1, 1):
                for sz in (-1, 1): kutu(x + sx * .35, 0, z + sz * .35, .07, 1.2, .07, SARI, pah=.01)
def cephe(z0, z1, oyun):
    """Cephe şeridi: alt pencere, beyaz saçak kuşağı, yeşil cam, saçak, trapez parapet"""
    p = 12 if oyun else 3; kules = [(-11.7, -9.1), (-4.75, -2.15), (2.15, 4.75), (9.1, 11.7)] if oyun else [(z0 + 13, z0 + 15.6), (z0 + 29, z0 + 31.6)]; ar = []; c = z0
    for a, b in kules: ar.append((c, a)); c = b
    ar.append((c, z1))
    for a, b in ar:
        blok((3.35, 2.8, a), (3.85, 3.15, b), 'siva', 'xyY', ppm=p); yuz((3.80, 3.15, a), (0, 0, b - a), (0, 1.6, 0), 'cam', 0xe8f4ee, p); blok((2.75, 4.75, a), (3.85, 5.3, b), 'siva', 'xyYzZ', ppm=p)
        n = max(1, round((b - a) / 1.5))
        for i in range(n + 1): kutu(3.79, 3.15, a + (b - a) * i / n, .06, 1.6, .05, 0x5d8172, pah=0)
        kutu(3.79, 3.93, (a + b) / 2, .045, .045, b - a, 0x5d8172, pah=0)
        if not oyun: blok((3.85, 0, a), (3.9, 1.0, b), 'siva', 'x', ppm=p); yuz((3.86, 1, a), (0, 0, b - a), (0, 1.8, 0), 'cam', 0xcfe0d8, p)
    if not oyun:
        for a, b in kules: blok((3.15, 0, a), (3.9, 7.9, b), 'panel', 'xzZY', 0xa9b4be, ppm=p)
    yuz((3.62, 5.3, z0), (0, 0, z1 - z0), (0, 2.25, 0), 'sac', 0xc3d6cb, p); yuz((3.62, 7.55, z1), (14.6, 0, 0), (0, 0, z0 - z1), 'siva', 0xd8d2c0, 1); kutu(3.6, 7.5, (z0 + z1) / 2, .10, .12, z1 - z0, 0xdfe5df, pah=.01, adim=6)
def zemin():
    yuz((-9.425, 0, 24), (11.975, 0, 0), (0, 0, -48), 'yol', YOL, ppm=20); yuz((-18, 0, 24), (8.225, 0, 0), (0, 0, -48), 'cim', ppm=16); yuz((-9.775, 0, 24), (.35, 0, 0), (0, 0, -48), 'yol', 0xe8e4da, 10)
    [yuz((4, 0, a), (14.1, 0, 0), (0, 0, b - a), 'salon', c, 20) for a, b, c in ((24.1, 6.45, 0xddd5c8), (6.45, -6.45, 0xffffff), (-6.45, -24.1, 0xeadfca))]   # kenarlar duvarın içine girer; uç uca değerse arada nokta nokta boşluk görünür
    c = [(-24, -21.8, 1), (-21.8, -19.6, 0), (-19.6, -15.6, 1), (-15.6, -12.4, 0), (-12.4, -2.2, 1), (-2.2, 2.2, 0), (2.2, 12.4, 1), (12.4, 15.6, 0), (15.6, 19.6, 1), (19.6, 21.8, 0), (21.8, 24, 1)]
    for a, b, k in c:
        yuz((2.55, 0, b), (1.45, 0, 0), (0, 0, a - b), 'cim' if k else 'yol', BEY if k else YOL, ppm=20)
        if k: kutu(2.55, 0, (a + b) / 2, .10, .06, b - a, 0xd9d4c7, pah=.01, adim=3)
    # yol: ızgaralı su oluğu, sarı kenar çizgileri, yaya geçidi, park yeri
    cizgi(1.15, 0, .54, 47.9, 0x9a8f86); [cizgi(1.15 + s * .33, 0, .12, 47.9, 0xd9a52a) for s in IKI]
    for i in range(60): z = -23.6 + i * .8; cizgi(1.15, z, .54, .025, 0x5f5852, .009); [cizgi(1.15 + s * .13, z + .4, .05, .05, 0x3a3632, .009) for s in IKI]
    for s in IKI:
        for x in (-5.85, -3.35): cizgi(x, s * 12.2, .09, 5.4, 0xe9e6dc)
        cizgi(-4.6, s * 14.9, 2.59, .09, 0xe9e6dc)
    [cizgi(-8.9 + i * .9, 2.6 * s, .45, 2.0, 0xe6e3d8) for i in range(9) for s in (1,)]
    # üretim: sarı koridor çizgileri, çalışma alanı köşeleri, tehlike taraması
    SC = 0xe0b02c
    for x in (5.35, 7.9): cizgi(x, -15.0, .10, 16.4, SC)
    cizgi(12.7, -16.65, 9.5, .10, SC); cizgi(12.7, -19.1, 9.5, .10, SC); [cizgi(x, -9.9, .08, 5.0, SC) for x in (10.85, 12.95)]; [cizgi(11.9, z, 2.02, .08, SC) for z in (-7.36, -12.44)]
    for x, z in ((8.05, -13.35), (10.35, -13.35), (8.05, -15.45), (10.35, -15.45)): cizgi(x, z, .12, .45, 0xc23b2c); cizgi(x + (.16 if x < 9 else -.16), z, .22, .12, 0xc23b2c)
    for i in range(9): cizgi(8.3 + i * .24, -13.3, .12, .12, 0x26282a if i % 2 else SC)
    # yemekhane: geniş karo derzleri; lobi: beyaz karo, girişten bankoya siyah paspas
    for i in range(9): cizgi(4.9 + i * 1.55, 15.2, .010, 17.0, 0xb8ae9f, .004)
    for i in range(11): cizgi(11.1, 7.4 + i * 1.55, 13.6, .010, 0xb8ae9f, .004)
    for i in range(12):   # paspasın altına derz girmez: aynı yerde iki ince yüzey titreşir
        x = 4.9 + i * 1.15; u = .87 if 5.6 < x < 11 else 2.17 if x < 5.6 else 0; v = 4.48 if 16 < x < 18 else 6.25
        if u: [cizgi(x, s * (u + v) / 2, .014, v - u, 0xc9c7c0, .004) for s in IKI]
        else: cizgi(x, 0, .014, 2 * v, 0xc9c7c0, .004)
    for i in range(11):
        z = -5.75 + i * 1.15; p, q = (11.02 if abs(z) < .9 else 4.3), (16.02 if 4.4 < abs(z) < 5.6 else 17.9); cizgi((p + q) / 2, z, q - p, .014, 0xc9c7c0, .004)
    cizgi(8.3, 0, 5.4, 1.7, 0x2b2a2a, .009); [cizgi(5.0, s * 1.65, 1.5, 1.0, 0x2b2a2a, .009) for s in IKI]; [cizgi(17, s * 5.0, 1.9, 1.0, 0x2b2a2a, .009) for s in IKI]
def lamba(x, y, z, w, d, k=1.6, r=0xd9dad8):
    """Tavana gömülü kare ya da çizgi ışık"""
    ISIK.append(((x - w / 2, y - .026, z - d / 2), (w, 0, 0), (0, 0, d), k)); [kutu(x + a * (w / 2 + .02), y - .02, z, .04, .05, d + .08, r, pah=0) for a in IKI]; [kutu(x, y - .02, z + a * (d / 2 + .02), w, .05, .04, r, pah=0) for a in IKI]
def salon():
    yuz((4.05, 7, -24.1), (14.05, 0, 0), (0, 0, 48.2), 'sac', 0xd2c9b4, 8)
    dogu(); lobi(); yemekhane(); uretim()
    ikili(yesilrafC, lambda: modulpano(), 8.9, 9.35, PI / 2); ikili(lambda: otomat(0, 1.2), dolap, 4.75, 11.4); ikili(uzunmasa, konveyor, 11.9, 10.2); ikili(bufeC, lambda: raf(3.6, k=1, renk=UMAVI), 17.1, 9.9, 0, PI / 2); ikili(loca, isistasyonu, 14.9, 12.9)
    ikili(adabitki, robothucre, 9.2, 14.4); ikili(lambda: otomat(1, 1.0), lambda: pano(1), 13.1, 15.2, PI / 2); ikili(tepsiarabasi, pedalsepet, 6.9, 12.2)
    ikili(lambda: yesilraf(5.2, .9, 2.3, 1), lambda: raf(5.2, 2.3, .9, k=2, renk=UMAVI), 9.1, 17.8); ikili(lambda: yesilraf(3.8, .9, 2.3, 2), lambda: raf(3.8, 2.3, .9, k=5, renk=UMAVI), 15, 17.8)
yesilrafC = lambda: yesilraf(2.7, .98, 2.3, 3)
def bufeC():
    with Y(0, 0, -.45): bufe(0)
    with Y(0, 0, 1.36): otomat(1, .86)
def ikili(arti, eksi, x, z, r=0, r2=None):
    """Aynı çarpışma kutusunun iki görünüşü: +z yanında yemekhane, −z yanında üretim eşyası"""
    with Y(x, 0, z, r): arti()
    with Y(x, 0, -z, PI - (r if r2 is None else r2)): eksi()
def pencere(z0, z1, y0, y1, n, renk=0xd7dadb):
    """Doğu duvarında camlı açıklık: çerçeve ve dikmeler"""
    c, w = (z0 + z1) / 2, z1 - z0; [kutu(18.05, y, c, .14, .07, w, renk, pah=0, adim=3) for y in (y0 - .03, y1 - .04)]; [kutu(18.05, y0, z0 + w * i / n, .12, y1 - y0, .06, renk, pah=0, adim=9) for i in range(n + 1)]
def dogu():
    """Doğu duvarı: lobide gri ekran duvarı, yemekhanede bahçeye, üretimde büyük salona bakan camlar"""
    B = 0xf6f5f1; d = lambda z0, z1, y0, y1, c=B, p=12: blok((18, y0, z0), (18.2, y1, z1), 'siva', 'x', c, p)
    d(-LOBI, LOBI, 0, 3.4, 0x6d7177); d(-LOBI, LOBI, 3.4, 7)
    d(LOBI, 12.4, 0, 4.6); d(12.4, 23.4, 0, .8); d(12.4, 23.4, 3.3, 4.6); d(23.4, 24, 0, 4.6); pencere(12.4, 23.4, .8, 3.3, 7); blok((18, 3.3, 12.4), (18.2, 3.31, 23.4), 'siva', 'y', B, 6); kutu(17.98, .78, 17.9, .24, .05, 11, 0xe9e8e3, pah=.01, adim=2)
    d(-12.4, -LOBI, 0, 7, 0xeceae2); d(-23.4, -12.4, 0, .9, 0xc9cdc9); d(-23.4, -12.4, 4.6, 7, 0xeceae2); d(-24, -23.4, 0, 7, 0xeceae2); pencere(-23.4, -12.4, .9, 4.6, 6, USARI)
def lobi():
    """Galerili lobi: beyaz tavanda boydan ışıklık ve çizgi lambalar, cam korkuluklu galeri, saksılar, yılbaşı ağaçları"""
    T = 6.4; yuz((4.05, T, -6.4), (14.05, 0, 0), (0, 0, 12.8), 'siva', 0xf7f6f2, 8)
    lamba(9.0, T - .02, 0, 1.1, 11.6, 1.5, 0xe9e8e3); [kutu(9.0, T - .05, -5.2 + i * 1.3, 1.1, .05, .05, 0xe9e8e3, pah=0) for i in range(9)]
    for x in (6.2, 12.2, 15.0): [lamba(x, T - .02, z, .22, 2.6, 3.6, 0xb9bdbd) for z in (-3.6, 0, 3.6)]
    ortala = lambda f, x, z, r=0: koy(f, x, z, r)
    with Y(4, 0, 0): doner()
    with Y(11.9, 0, 0): banko()
    with Y(15.9, 0, 0): galeri()
    for s in IKI:
        with Y(17, 0, s * 1.8, 0 if s > 0 else PI): basamaklar() if s > 0 else basamaklar()
        with Y(14.95, 2.1, s * 1.76, PI / 2): camkorkuluk(2.1, 2)
        with Y(9, 0, s * 5.3): noel()
        with Y(6.7, 0, s * 3.5): sergi()
        # galeri üstünde duvara dayalı alçak saksı ve ekran
        with Y(17.985, 3.0, s * 1.0, -PI / 2): kutu(0, 0, 0, 1.5, .86, .05, 0x15181a, pah=.01); levha((-.70, .04, .028), (1.4, 0, 0), (0, .78, 0), E_['karsila' if s > 0 else 'andon'])
        with Y(17.985, 1.35, s * 4.9, -PI / 2): kutu(0, 0, 0, 1.4, .82, .05, 0x15181a, pah=.01); levha((-.66, .04, .028), (1.32, 0, 0), (0, .74, 0), E_['kurul'])
        # kapı üstü yön yazıları, çıkış levhası, yangın tüpü
        with Y(0, 0, s * (LOBI - .012), PI if s > 0 else 0):
            g = -s; levha((g * 6.7 - .95, 3.0, 0), (1.9, 0, 0), (0, .256, 0), E_['yemek' if s > 0 else 'uretim']); kutu(g * 15, 2.86, .03, .62, .26, .06, 0x2a2d2f, pah=.008); levha((g * 15 - .29, 2.885, .064), (.58, 0, 0), (0, .223, 0), E_['cikis'])
            levha((g * 12.6 - .15, 1.35, 0), (.30, 0, 0), (0, .33, 0), E_['yangin']); boru([(g * 12.6, .35, .10), (g * 12.6, .85, .10), (g * 12.6, .95, .10)], .085, KIRMIZI, n=12); kutu(g * 16.9, 1.3, 0, .9, 1.25, .04, 0x1d2022, pah=.008); kutu(g * 16.9, 1.36, .02, .82, 1.13, .01, 0x8fa79b, pah=0)
        for a, b in ((5.4, 8), (14, 16)):   # kapı kasaları
            for x in (a + .03, b - .03): kutu(x, 0, s * 6.45, .07, 2.8, .36, (0x6f9a74 if s > 0 else 0xcfa648), pah=.008)
            kutu((a + b) / 2, 2.74, s * 6.45, b - a, .07, .36, (0x6f9a74 if s > 0 else 0xcfa648), pah=.008)
        for x in (9.73, 11.87): kutu(x, 1.1, s * 6.45, .06, 1.7, .36, 0xd7dadb, pah=.006)
        kutu(10.8, 1.08, s * 6.45, 2.2, .05, .44, 0xe9e8e3, pah=.01); kutu(10.8, 2.76, s * 6.45, 2.2, .05, .36, 0xd7dadb, pah=.006)
        kutu(9.0, 0, s * 6.29, 1.6, .10, .03, 0x2b2c2d, pah=0); kutu(12.95, 0, s * 6.29, 2.1, .10, .03, 0x2b2c2d, pah=0)
        boru([(10.6, 6.0, s * 5.95), (17.8, 6.0, s * 5.95)], .06, 0xd7dadb, n=6, kapak=False)
    with Y(13.87, 2.1, 0): camkorkuluk(3.6, 3)
    with Y(9.4, 0, 2.7): saksi()
    with Y(9.4, 0, -2.7, PI): kaide()
def yemekhane():
    """Koyu tavan, kare ışıklar, yeşil duvar, asılı bitkiler, bahçe camı"""
    T = 4.6; yuz((4.05, T, 6.5), (14.05, 0, 0), (0, 0, 17.6), 'siva', 0x26282d, 8)
    for x in (5.9, 8.9, 11.9, 15.4):
        for z in (8.4, 11.6, 14.8, 18.0, 21.4): lamba(x, T - .03, z, .95, .95, 1.75)
    for z in (10.0, 16.4, 19.9): boru([(4.3, 4.36, z), (17.8, 4.36, z)], .10, 0x34373c, n=8, kapak=False)
    for x in (7.4, 13.6): boru([(x, 4.44, 6.8), (x, 4.44, 23.8)], .05, 0x3a3e44, n=6, kapak=False)
    for x, z in ((7.4, 9.9), (13.6, 16.3), (10.4, 19.8), (13.6, 9.6)): kume(x, 4.05, z, .20, .42, .20, 22, .22, 0x86a348, (0, 0, .5, 1), -.9)
    # duvarlar: yeşil panel ve yazılar, süpürgelik, asılı ekran
    with Y(11, 0, 23.985, PI):
        kutu(0, 0, 0, 5.2, 4.55, .03, 0x7fa673, pah=0, adim=.9); levha((-1.75, 3.2, .02), (3.5, 0, 0), (0, .47, 0), E_['yemek']); kutu(-4.6, 1.1, 0, 1.7, 1.12, .04, 0x1d2022, pah=.01); levha((-5.4, 1.14, .024), (1.6, 0, 0), (0, 1.04, 0), E_['menu']); levha((3.6, 1.2, .01), (2.2, 0, 0), (0, 1.04, 0), E_['kurul'], bol=(2, 1)); kutu(0, 0, .02, 13.8, .10, .03, 0x2b2c2d, pah=0, adim=3)
    with Y(17.985, 0, 9.45, -PI / 2): kutu(0, 2.45, 0, 2.7, .42, .05, 0x2b2320, pah=.01); levha((-1.3, 2.47, .028), (2.6, 0, 0), (0, .378, 0), E_['kahve'])
    with Y(10.8, 0, 6.612): levha((-1.0, 3.1, 0), (2.0, 0, 0), (0, .30, 0), E_['yemek']); kutu(3.0, 1.35, 0, 1.1, .74, .05, 0x1d2022, pah=.01); levha((2.48, 1.37, .028), (1.04, 0, 0), (0, .68, 0), E_['menu'])
    with Y(4.16, 0, 20.7, PI / 2): levha((-.55, 2.86, .01), (1.1, 0, 0), (0, .273, 0), E_['acil'])
    with Y(4.16, 0, 14, PI / 2): kutu(0, 2.86, 0, .72, .30, .06, 0x2a2d2f, pah=.008); levha((-.33, 2.885, .034), (.66, 0, 0), (0, .254, 0), E_['cikis'])
def uretim():
    """Üretim: çelik çatı, sarı vinç yolları, mavi askı rayları, hava kanalı, andon ekranı"""
    for z in (-8.1, -13.5, -18.9, -22.6):
        X = lambda j: 4.15 + 13.85 * j / 7
        for y in (6.15, 6.85): kutu(11.08, y, z, 13.85, .09, .09, 0xdcd9cf, pah=0, adim=3)
        for j in range(7): boru([(X(j), 6.2, z), (X(j + .5), 6.88, z), (X(j + 1), 6.2, z)], .028, 0xd3d0c6, n=4, kapak=False)
    for x in (6.2, 8.6, 11.1, 13.6, 16.0): kutu(x, 6.92, -15.3, .08, .07, 17.2, 0xd3cfc2, pah=0, adim=4)
    for x in (7.4, 14.8):
        for z in (-10.8, -16.2, -21.0): lamba(x, 6.96, z, 1.1, 2.2, 1.35, 0xe6e4da)
    for x in (6.2, 11.1, 16.0):
        for z in (-9.6, -12.2, -14.8, -17.6, -20.8): kutu(x, 5.70, z, .22, .07, 1.5, 0xd7dadb, pah=.01); ISIK.append(((x - .09, 5.695, z - .7), (.18, 0, 0), (0, 0, 1.4), 2.6)); [boru([(x, 5.77, z + a), (x, 6.2, z + a)], .008, 0x6a6e70, n=3, kapak=False) for a in (-.6, .6)]
    # sarı vinç yolu ve köprüsü
    for x in (5.0, 10.4): [kutu(x, y, -15.3, w, h, 17.2, USARI, pah=.004, adim=3) for y, w, h in ((4.9, .22, .05), (5.18, .22, .05), (4.95, .05, .23))]
    for z in (-10.4, -19.4): kutu(7.7, 5.24, z, 5.8, .28, .24, USARI, pah=.012); kutu(8.4, 4.80, z, .46, .38, .36, UTUR, pah=.05); boru([(8.4, 4.8, z), (8.4, 3.05, z)], .010, 0x33383b, n=5); kutu(8.4, 2.86, z, .11, .20, .08, UTUR, pah=.02); boru([(8.8, 4.9, z), (8.8, 3.0, z)], .008, 0x33383b, n=4); kutu(8.8, 2.8, z, .06, .20, .05, 0xe0b02c, pah=.012)
    # mavi askı rayları, turuncu enerji rayı
    for z in (-7.6, -12.0, -16.4): kutu(14.2, 3.62, z, 6.6, .10, .10, UMAVI, pah=.008, adim=2)
    for x in (11.9, 14.9): kutu(x, 3.50, -12.0, .09, .10, 9.4, UMAVI, pah=.008, adim=2); kutu(x, 3.30, -9.6 if x < 13 else -13, .26, .20, .22, UTUR, pah=.03); boru([(x, 3.3, -9.6 if x < 13 else -13), (x, 2.5, -9.6 if x < 13 else -13)], .009, 0x33383b, n=4)
    for x in (11.0, 17.4): [boru([(x, 3.7, z), (x, 6.2, z)], .025, UMAVI, n=5, kapak=False) for z in (-7.6, -12.0, -16.4)]
    kutu(13.4, 4.25, -15.3, .10, .12, 17.0, UTUR, pah=.004, adim=3)
    for z in (-9.0, -11.6, -14.2): kutu(12.2, 4.06, z, .05, .16, .04, 0x33383b, pah=0)
    # galvaniz hava kanalı, kablo tavası, basınçlı hava
    boru([(16.9, 5.35, -6.7), (16.9, 5.35, -23.9)], .30, 0xb9bec0, 'metal', n=14, kapak=False); [torna_halka(16.9, 5.35, -8 - i * 2.2) for i in range(8)]; [kutu(16.55, 5.05, -9.5 - i * 4.2, .34, .10, .5, 0x9da3a3, pah=.01) for i in range(4)]
    KOL.append(len(K.P['f']))
    with Y(9.2, .60, -14.4, PI, k=.78): robotkol()
    KOL.append(len(K.P['f'])); kutu(4.55, 4.35, -15.3, .40, .08, 17.0, 0xaab0b2, pah=0, adim=3); [boru([(4.45 + i * .08, 4.45, -6.8), (4.45 + i * .08, 4.45, -23.8)], .025, c, n=4, kapak=False) for i, c in enumerate((0x26282a, UTUR, 0x26282a))]; boru([(17.9, 3.0, -6.7), (17.9, 3.0, -12.2)], .035, UMAVI, n=6)
    with Y(17.95, 0, -12.0): vinckol(0, 0, 4.2, 3.4, PI - .5)
    # uç duvar: kepenk, bölge harfi, panolar
    with Y(11, 0, -23.985):
        levha((-.9, 4.3, 0), (1.8, 0, 0), (0, 1.4, 0), E_['B1'], bol=(2, 2)); kutu(0, 0, 0, 4.4, 3.6, .05, 0x8d979b, pah=.01, adim=1); [kutu(0, .3 + i * .3, .03, 4.3, .02, .02, 0x737d81, pah=0) for i in range(11)]; [kutu(a * 2.25, 0, .04, .12, 3.7, .10, USARI, pah=.01) for a in IKI]
        levha((-6.2, 1.15, 0), (2.2, 0, 0), (0, 1.04, 0), E_['kurul'], bol=(2, 1)); levha((3.5, 1.2, 0), (2.2, 0, 0), (0, 2.2 * 146 / 250, 0), E_['kazasiz'], bol=(2, 1))
    with Y(10.8, 0, -6.612, PI): levha((-1.1, 3.05, 0), (2.2, 0, 0), (0, .44, 0), E_['uretim'])
    with Y(4.16, 0, -20.7, PI / 2): levha((-.55, 2.86, .01), (1.1, 0, 0), (0, .273, 0), E_['acil'])
    with Y(4.16, 0, -14, PI / 2): levha((-1.1, 2.95, .01), (2.2, 0, 0), (0, .44, 0), E_['sevk'])
    # hattın üstünde andon ekranı ve yeşil askı tabelası
    for z, r in ((-11.2, 0), (-11.26, PI)):
        with Y(11.9, 2.75, z, r): kutu(0, 0, -.02, 1.32, .74, .05, 0x15181a, pah=.01) if r == 0 else None; levha((-.62, .04, .008), (1.24, 0, 0), (0, .67, 0), E_['andon'])
    [boru([(11.9 + a, 3.5, -11.23), (11.9 + a, 4.2, -11.23)], .010, 0x33383b, n=4, kapak=False) for a in (-.5, .5)]
    with Y(11.6, 3.3, -14.4):
        for a in IKI: levha((a * -.33, 0, a * .352), (.66 * a, 0, 0), (0, .52, 0), E_['B2'])
def torna_halka(x, y, z):
    with Y(x, y, z, rx=PI / 2): torna([(.30, -.03), (.325, -.02), (.325, .02), (.30, .03)], 0xa3a9ab, 'metal', n=14)
def buyuksalon():
    """Camın ardında uzayan üretim salonu: oyun alanı dışı, yalnız derinlik verir. Işığı içeriden alır, güneş değmez"""
    X0, X1, Z0, Z1, H = 18.35, 46, -24, -6.7, 7; B = 0xeceae2
    for i in range(7):
        for j in range(5): x, z = X0 + (X1 - X0) * (i + .5) / 7, Z0 + (Z1 - Z0) * (j + .5) / 5; kutu(x, -.06, z, (X1 - X0) / 7, .06, (Z1 - Z0) / 5, 0xd9ceb8, pah=0, adim=2)
    kutu((X0 + X1) / 2, H, (Z0 + Z1) / 2, X1 - X0, .1, Z1 - Z0, 0xd2c9b4, pah=0, adim=3); kutu(X1, 0, (Z0 + Z1) / 2, .1, H, Z1 - Z0, B, pah=0, adim=3); [kutu((X0 + X1) / 2, 0, z, X1 - X0, H, .1, B, pah=0, adim=3) for z in (Z0, Z1)]
    for x in (24, 30, 36, 42): [kutu(x, 0, z, .5, H, .5, 0xf0eee6, pah=0, adim=3) for z in (-19, -11.5)]; [kutu(x, 0, z, .56, 1.2, .56, USARI, pah=0) for z in (-19, -11.5)]; kutu(x, 6.3, (Z0 + Z1) / 2, .12, .5, Z1 - Z0, 0xdcd9cf, pah=0, adim=4)
    for z in (-20.5, -15.3, -10): kutu((X0 + X1) / 2, 5.0, z, X1 - X0, .3, .16, USARI if z != -15.3 else UMAVI, pah=0, adim=4)
    for x in (22.5, 33.5): kutu(x, 5.3, -15.3, .3, .3, 10.4, USARI, pah=0, adim=4); kutu(x, 4.7, -14, .5, .5, .4, UTUR, pah=0); boru([(x, 4.7, -14), (x, 3.0, -14)], .015, 0x33383b, n=3)
    for x in (21, 26.5, 32, 37.5, 43):
        for z in (-21.5, -17.2, -13.4, -9): ISIK.append(((x - .9, 6.2, z - .15), (1.8, 0, 0), (0, 0, .3), 1.9))
    q = random.Random(8)
    for x in (20.8, 22.0, 23.2, 26.4, 27.6, 28.8, 32.4, 33.6, 34.8, 38.4, 39.6):   # sıra sıra hücreler
        for z, r in ((-21.3, 0), (-9.4, PI)):
            with Y(x, 0, z, r): kutu(0, .12, 0, .98, 2.15, 1.2, GALV, pah=0); kutu(0, .15, .61, .96, 2.05, .03, 0xe6e5df, pah=0); kutu(0, 1.6, .63, .7, .45, .02, 0x3a4246, pah=0); kutu(0, 1.0, .63, .5, .28, .02, 0x2a2f32, pah=0); kutu(0, 0, 0, .98, .12, 1.2, USARI, pah=0)
    for x in (21.6, 25.2, 28.8, 32.4, 36.0, 39.6):   # mavi raflı orta sıra
        for z in (-16.4, -14.2): kutu(x, 0, z, .06, 2.2, .06, UMAVI, pah=0); kutu(x + 2.4, 0, z, .06, 2.2, .06, UMAVI, pah=0)
        for y in (.15, .8, 1.45, 2.1): kutu(x + 1.2, y, -15.3, 2.4, .05, 1.9, 0x9aa1a4, pah=0); [kutu(x + .3 + i * .6, y + .05, -14.6, .5, q.uniform(.2, .45), .5, q.choice([UMAVI, 0xc4ab85, UTUR, 0xb8bcbc, USARI]), pah=0) for i in range(4) if y < 2]
def arkabahce():
    """Yemekhane camının ardındaki bahçe"""
    kutu(24.5, -.05, 15.3, 12.4, .06, 18, 0x9aae6a, pah=0, adim=2); kutu(30.8, 0, 15.3, .3, 1.9, 18, 0xe9e4d8, pah=0, adim=4); kutu(18.35, 7.05, 0, .3, .5, 48, 0xd7dadb, pah=0, adim=9)
    for i in range(9): servi(30.0, 7.4 + i * 2.0, 5.2 + (i % 3) * .6, .8, 0x6f8a55, 1.4)
    agac(24.6, 13.6, 2.8, 2.0, 0x7d9550, 120); agac(26.2, 20.4, 2.6, 1.9, 0x8a9a52, 120); agac(23.4, 9.0, 2.7, 1.8, 0x72854a, 100)
    for i in range(7): cali(20.2 + (i % 2) * .5, 9.4 + i * 2.1, 1.6, 1.5, 1.0, (0x71823f, 0x86984c, 0x667b45)[i % 3], .42, 16)
def yol():
    with Y(-3.8, 0, 0): sandik(1.6, 1.15, 2.6, 1)
    with Y(-3.8, 1.15, 0): sandik(1.6, 1.15, 2.6, 2)
    for s in IKI:
        with Y(-6.6, 0, s * 4.9, 0 if s > 0 else PI): forklift()
        with Y(-6.6, 0, s * 3.75, 0 if s > 0 else PI): direk()
        with Y(-4.6, 0, s * 12.2, 0 if s > 0 else PI): minibus(0xe9e9e6 if s > 0 else 0xc9ced1)
        with Y(-1.4, 0, s * 6.8, 0 if s > 0 else PI): sandik(1.5, 1.15, 1.2, 0)
        for y in (0, 1.15):   # yolun ortasını bölen sevk sandıkları
            with Y(-.5, y, s * 3.3, 0 if s > 0 else PI): sandik(2.6, 1.15, 1.6, 1 if y else 2)
        for i in range(3):
            with Y(-3.25 + i * 1.95, 0, s * 18.4): sandik(1.88, 1.15, 1.3, i)
            with Y(-3.25 + i * 1.95, 1.15, s * 18.4): sandik(1.88, 1.15, 1.3, i + 1)
        # güvenlik kulübesi
        z0, z1 = s * 18.4 - 1.3, s * 18.4 + 1.3; blok((-10.5, 0, z0), (-5.5, 2.8, z1), 'siva', 'xXzZ', 0xf2f0e8); blok((-10.9, 2.8, z0 - .4), (-5.1, 3.05, z1 + .4), 'siva', 'xXyYzZ')
        yuz((-10.0, 1.0, z1 + .012), (3.0, 0, 0), (0, 1.15, 0), 'cam', 0xdfeae4, 10); yuz((-6.0, 1.0, z0 - .012), (-4.0, 0, 0), (0, 1.15, 0), 'cam', 0xdfeae4, 10); yuz((-5.488, 1.0, z1 - .3), (0, 0, -2.0), (0, 1.15, 0), 'cam', 0xdfeae4, 10); yuz((-10.512, 1.0, z0 + .3), (0, 0, 2.0), (0, 1.15, 0), 'cam', 0xdfeae4, 10)
        kutu(-6.35, 0, z1 + .01, .95, 2.15, .04, 0x5d8172, pah=.01); kutu(-6.35, 1.0, z1 + .03, .7, 1.0, .03, 0x1f3634, 'cam', pah=0)
        for x, w in ((-8.5, 3.1), ): [kutu(x, y, z1 + .015, w, .06, .05, 0x5d8172, pah=0) for y in (.96, 2.12)]; [kutu(x + a * 1.03 - .0, 1.0, z1 + .015, .05, 1.15, .05, 0x5d8172, pah=0) for a in (-1.45, -.5, .5, 1.45)]
        [kutu(-8, y, z0 - .015, 4.1, .06, .05, 0x5d8172, pah=0) for y in (.96, 2.12)]; [kutu(-8 + a, 1.0, z0 - .015, .05, 1.15, .05, 0x5d8172, pah=0) for a in (-2, -.67, .67, 2)]
        with Y(-8.6, 2.3, (z0 - .02) if s > 0 else (z1 + .02), PI if s > 0 else 0): levha((-.9, 0, 0), (1.8, 0, 0), (0, .36, 0), E_['guvenlik'])
    # cephe dibi: bodur çalılar, sivri iğneliler
    for s in IKI:
        cali(3.05, s * 3.0, 1.0, 1.0, .9, 0x6f8243); cali(3.05, s * 4.0, 1.0, 1.05, .82, 0x5f7747); [cali(3.05, s * z, 1.0, 1.05, h, c) for z, h, c in ((9.4, .86, 0x5f7747), (10.4, .92, 0x748443), (11.4, .82, 0x667b45))]
        servi(3.13, s * 16.62, 2.35, .5, 0x86a05e, 2.6); servi(3.13, s * 17.4, 2.1, .48, 0x8ca562, 2.6)
        with Y(3.33, 0, s * 14, -PI / 2): levha((-1.1, 2.82, 0), (2.2, 0, 0), (0, .3, 0), E_['sevk'])
        for a, b in ((12.4, 15.6), (19.6, 21.8)): [kutu(3.86, 0, s * z, .12, 2.8, .10, 0x6f8a7f, pah=.01) for z in (a + .05, b - .05)]; kutu(3.86, 2.62, s * (a + b) / 2, .3, .2, b - a, 0x9aa5a3, pah=.02)
        for z in (12.15, 15.85): boru([(3.0, 0, s * z), (3.0, 1.0, s * z), (3.0, 1.06, s * z)], .055, SARI, n=10)
        # pencere çerçevesi
        for x in (3.85, 4.15): kutu(x, 1.06, s * 7.9, .06, .06, 2.5, 0x5d8172, pah=0); kutu(x, 2.75, s * 7.9, .06, .06, 2.5, 0x5d8172, pah=0); [kutu(x, 1.1, s * z, .06, 1.7, .06, 0x5d8172, pah=0) for z in (6.73, 9.07)]
        # toplanma tabelaları, yol lambası
    # ana giriş saçağı ve kapı çerçevesi
    kutu(3.0, 2.66, 0, 1.75, .10, 5.0, 0xdfe5e4, pah=.02); [boru([(2.3, 2.74, s * 2.1), (3.2, 3.9, s * 2.1)], .018, 0xb9bec2, 'metal', n=6) for s in IKI]; [kutu(3.95, 0, s * 2.16, .16, 2.66, .08, 0x5d8172, pah=.01) for s in IKI]
    with Y(2.115, 0, 0, -PI / 2): kutu(0, 2.62, .0, 2.2, .32, .04, 0xe6e5df, pah=.008); levha((-1.03, 2.64, .022), (2.06, 0, 0), (0, .277, 0), E_['hos'])
def bahce():
    # kamelya
    T1, T2 = 0x7a5233, 0xe2e1da
    with Y(-13.6, 0, 0):
        for x in (-2.1, 2.1):
            for z in (-2.1, 2.1): kutu(x, 0, z, .18, 2.62, .18, T1, pah=.02); [boru([(x, 2.0, z), (x - math.copysign(.55, x) * a, 2.58, z - math.copysign(.55, z) * (1 - a))], .045, T1, n=4) for a in (0, 1)]
        def korkul(a, b, L):
            with Y(*a, b):
                for y in (.12, .86): kutu(0, y, 0, L, .08, .08, T2, pah=.01)
                n = round(L / .17); [kutu(-L / 2 + L * (i + .5) / n, .2, 0, .085, .66, .035, T2, pah=.0) for i in range(n)]
        for x in (-2.1, 2.1): korkul((x, 0, 0), PI / 2, 4.0)
        for z in (-2.1, 2.1): [korkul((x, 0, z), 0, 1.4) for x in (-1.3, 1.3)]
        kutu(0, 2.6, 2.1, 4.5, .14, .12, T1, pah=.01); kutu(0, 2.6, -2.1, 4.5, .14, .12, T1, pah=.01); kutu(2.1, 2.6, 0, .12, .14, 4.3, T1, pah=.01); kutu(-2.1, 2.6, 0, .12, .14, 4.3, T1, pah=.01)
        N = 7; v, f, c = [], [], []
        for i in range(N):
            a, b = 2.65 * (1 - i / N) + .06, 2.65 * (1 - (i + 1) / N) + .06; y0, y1 = 2.62 + i * .19, 2.62 + (i + 1) * .19 + .0
            for k in range(4):
                q = lambda r, y, k: ((r if k in (0, 3) else -r), y, (r if k in (0, 1) else -r)); m = len(v); v += [q(a, y0, k), q(a, y0, (k + 1) % 4), q(a, y0 + .035, (k + 1) % 4), q(a, y0 + .035, k), q(b, y1, k), q(b, y1, (k + 1) % 4)]; f += [[m + 1, m, m + 3, m + 2], [m + 2, m + 3, m + 4, m + 5]]; g = lin(0x6b4a38 if i % 2 else 0x745240); c += [g, g]
        f = [t if (Vector(v[t[1]]) - Vector(v[t[0]])).cross(Vector(v[t[2]]) - Vector(v[t[0]])).dot(Vector((v[t[0]][0], 1.5, v[t[0]][2]))) > 0 else t[::-1] for t in f]; ag(v, f, c, cosu=.9); m = [(2.7, 2.66, 2.7), (-2.7, 2.66, 2.7), (-2.7, 2.66, -2.7), (2.7, 2.66, -2.7)]; ag(m, [[0, 1, 2, 3]], 0x9a7450)
        kutu(0, .70, 0, 1.5, .06, .8, 0x8a6040, pah=.012); [kutu(x, 0, 0, .10, .70, .62, T1, pah=.01) for x in (-.55, .55)]; kutu(0, .05, 0, 1.0, .62, .12, T1, pah=.01)
    # beton taban
    for s in IKI:
        # yer adı: beyaz kaide üstünde ayaklı harfler; iki yüzü de okunur
        z = s * 8; teras(s)
        if s < 0:
            blok((-16.6, 0, z - .3), (-12.2, .28, z + .3), 'siva', 'xXzZY', 0xe9e4d8); kutu(-14.4, .28, z, 4.3, 1.04, .16, 0x4d6b58, pah=.02)
            for r in (0, PI):
                with Y(-14.4, .36, z, r): harf('MANİSA', .86, .08, .22)
        # ağaçlar, budanmış çitler
        agac(-11.4, s * 13.6, 3.3, 1.7, 0x6b7d45)
        for cx, cz, w in ((-15.3, 18.4, 5.4), (-12.4, 15.4, 4.0)):
            blok((cx - w / 2 + .05, 0, s * cz - .5), (cx + w / 2 - .05, 2.14, s * cz + .5), 'cit', 'xXzZY', ppm=9); yaprakkutu(cx, s * cz, w, 1.06, 2.2, 0x7f9052)
        for x, z, h in ((-17.4, 13.2, .7), (-16.9, 15.2, .6), (-11, 2.9, .5), (-17.2, 3.4, .6)): cali(x, s * z, h * 1.5, h * 1.5, h, R.choice([0x71823f, 0x7d8a45, 0x66793f]), .28)
        for x, z, h in ((-10.4, 13.0, 1.35), (-17.4, 14.4, 1.6)): servi(x, s * z, h, .46, 0x6f8a55, 2)
        # toplanma tabelası
        boru([(-10.3, 0, s * 5.6), (-10.3, 2.5, s * 5.6)], .035, 0x2c3033, n=8)
        for r in (0, PI):
            with Y(-10.3, 1.75, s * 5.6, PI / 2 + r): kutu(0, 0, .008, .62, .78, .014, 0x2f7a57, pah=0); levha((-.30, .01, .036), (.60, 0, 0), (0, .75, 0), E_['toplan'])
        # yürüyüş taşları
        for i in range(7): kutu(-10.1 - i * .75 if 0 else -12.0 + .0 * i, 0, s * (2.9 + i * .72), .8, .035, .5, 0xcfc9bb, pah=.012)
def teras(s):
    """+z: yemekhanenin ahşap tavanlı terası; −z: çardak. Çarpışması aynıdır"""
    BZ = 0xeeede8 if s > 0 else 0x7a5233; X = (-17.2, -11.2); Z = (s * 5.6, s * 11.6); c = s * 8.6
    for x in X: [kutu(x, 0, z, .14, 3.0, .14, BZ, pah=.012) for z in Z]
    if s > 0:
        kutu(-14.2, 3.06, c, 6.4, .08, 6.6, 0xe3e5e3, pah=.01, adim=2); [kutu(-14.2, 3.03, c - 3.1 + i * .345, 6.3, .03, .32, (0xa9683c, 0xb5733f, 0x9f6037)[i % 3], pah=0, adim=2) for i in range(19)]; [kutu(-14.2, 2.93, z, 6.4, .10, .10, BZ, pah=.008) for z in (*Z, c)]; [kutu(x, 2.93, c, .10, .10, 6.6, BZ, pah=.008) for x in (*X, -14.2)]
        kutu(-14.2, 0, c, 6.3, .02, 6.5, 0xc9c2b4, pah=0, adim=1.2)
        # geri dönüşüm kutuları ve saksı seti
        for i, r in enumerate((0x3a6fb0, 0xd9a92c, 0x4c9a52, 0x6b6f72)): kutu(-16.35 + i * .56, .0, s * 8, .52, 1.12, .56, r, pah=.03); kutu(-16.35 + i * .56, 1.12, s * 8, .54, .20, .58, 0x2b2e30, pah=.03); kutu(-16.35 + i * .56, 1.17, s * 8 - .292, .26, .08, .01, 0x0e1011, pah=0); kutu(-16.35 + i * .56, 1.17, s * 8 + .292, .26, .08, .01, 0x0e1011, pah=0)
        kutu(-13.25, 0, s * 8, 2.1, .62, .58, 0xeeede8, pah=.02); cali(-13.25, s * 8, 2.0, .55, 1.36, 0x6f8a45, .3, 20)
        with Y(-13.4, 0, s * 10.4): terasmasa()
    else:
        for i in range(15): kutu(-14.2, 3.02, c - 3.15 + i * .45, 6.4, .12, .06, BZ, pah=.006, adim=2)
        for x in (*X, -14.2): kutu(x, 2.90, c, .10, .13, 6.6, BZ, pah=.008)
        for i in range(5): kume(-16.6 + i * 1.25, 3.18, c + (i % 2 - .5) * 3, .9, .16, 1.5, 26, .42, 0x7d8f48, (0, 0, .5, 1), -.4)
        with Y(-13.4, 0, s * 10.4): kutu(0, .72, 0, 1.7, .05, .62, 0x9c7748, pah=.01); [kutu(0, .40, z, 1.7, .05, .16, 0x9c7748, pah=.01) for z in (-.37, .37)]; [kutu(x, 0, 0, .08, .72, .5, 0x7a5233, pah=.01) for x in (-.6, .6)]; [kutu(x, .33, 0, .06, .07, .85, 0x7a5233, pah=.006) for x in (-.6, .6)]
def terasmasa():
    kutu(0, .72, 0, .95, .05, .85, 0xeeede8, pah=.012); kutu(0, .05, 0, .07, .68, .07, 0xb9bec0, pah=.006); kutu(0, 0, 0, .55, .05, .55, 0xb9bec0, pah=.01)
    for s in (0, PI):
        with Y(math.cos(s) * .60, 0, 0, s, k=.9): koltuk(0x35383b)
def yaprakkutu(cx, cz, w, d, h, renk):
    n = int((w * h * 2 + d * h * 2 + w * d) * 7)
    for i in range(n):
        r = R.random() * (w * h * 2 + d * h * 2 + w * d); a, b = R.random(), R.random()
        if r < w * h * 2: s = 1 if r < w * h else -1; p = Vector((cx + (a - .5) * w, b * h, cz + s * d * .47)); no = Vector((0, .25, s))
        elif r < w * h * 2 + d * h * 2: s = 1 if r < w * h * 2 + d * h else -1; p = Vector((cx + s * w * .49, b * h, cz + (a - .5) * d)); no = Vector((s, .25, 0))
        else: p = Vector((cx + (a - .5) * w, h * .97, cz + (b - .5) * d)); no = Vector((0, 1, 0))
        no.normalize(); yan = (no + Vector((R.uniform(-.35, .35), R.uniform(-.3, .3), R.uniform(-.35, .35)))).normalized(); t = Matrix.Rotation(R.random() * 6.28, 3, yan) @ yan.orthogonal().normalized(); q = yan.cross(t); z = .26 * R.uniform(.8, 1.2) / 2; g = .8 + .16 * (p.y / h) + R.random() * .14; col = tuple(x * g for x in lin(renk)); ekle([p - t * z - q * z, p + t * z - q * z, p + t * z + q * z, p - t * z + q * z], [no] * 4, [[0, 1, 2, 3]], [col] * 4, 'yaprak', [(0, 1), (.5, 1), (.5, 0), (0, 0)])
def harf(t, h, z, der):
    c = bpy.data.curves.new('h', 'FONT'); c.body = t; c.font = bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', check_existing=True); c.size = h * 1.37; c.align_x = 'CENTER'; c.extrude = der / 2; c.bevel_depth = .012; c.bevel_resolution = 0; c.resolution_u = 4; o = bpy.data.objects.new('h', c); bpy.context.collection.objects.link(o); m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ag([(v.co.x * 1.12, v.co.y, v.co.z + z + der / 2) for v in m.vertices], [list(p.vertices) for p in m.polygons], 0xe3e4e1, cosu=.8); bpy.data.objects.remove(o)
def alinlik(c):
    """Üçgen alınlıklı camlı giriş"""
    BZ = 0xe9e7e0; UC, SA, EN = 9.9, 5.3, 4.9
    with Y(1.7, 0, c): profil([(-EN, SA), (0, UC), (EN, SA), (EN, SA - .55), (0, UC - .62), (-EN, SA - .55)], 4.4, BZ, pah=.03)
    ag([(.9, 0, c - 4.2), (.9, 0, c + 4.2), (.9, SA + .1, c + 4.2), (.9, UC - .7, c), (.9, SA + .1, c - 4.2)], [[0, 1, 2, 3, 4]], 0x2f5a54, 'cam')
    for i in range(7): z = -4.2 + i * 1.4; kutu(.86, 0, c + z, .08, SA + .05 + (UC - SA - .8) * (1 - abs(z) / 4.2), .06, 0x5d8172, pah=0, adim=9)
    for y in (2.5, 5.2): kutu(.86, y, c, .08, .07, 8.4, 0x5d8172, pah=0, adim=9)
    kutu(.62, 0, c + 3.0, .5, 5.2, 2.4, BZ, pah=.02, adim=3)
    with Y(.36, 3.1, c + 3.0, 0, 0, PI / 2): torna([(.86, 0), (.86, .05), (.76, .06), (.001, .03)], 0x2f5a54, 'cam', n=24)
    for y in (2.75, 3.25): kutu(.33, y, c + 3.0, .06, .14, 1.9, BZ, pah=0)
def sacak(c):
    """Yolun üstünde sütunlu karşılama saçağı: düz beyaz tabla, üstünde eğik koyu çatı; önünde kırmızı yavaşlatma şeritleri"""
    s = 1 if c > 0 else -1; kutu(-4.2, 3.7, c, 10.4, .38, 6.4, 0xe6e6e2, pah=.03, adim=4)
    for x in (-9.0, -4.2, .6):
        for z in (-2.6, 2.6): kutu(x, 0, c + z, .42, 3.72, .42, 0xc3cacd, pah=.02)
    v = [(-9.6, 6.9, c - 3.4), (-9.6, 6.9, c + 3.4), (1.2, 4.6, c + 3.4), (1.2, 4.6, c - 3.4)]; v += [(x, y + .2, z) for x, y, z in v]; ag(v, [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], [0x3d4648, 0xdfe2e0, 0xe6e6e2, 0xe6e6e2, 0xe6e6e2, 0xe6e6e2])
    for z in (-2.8, 0, 2.8): [boru([(x, 4.05, c + z), (x - .9, y, c + z)], .05, 0xb4babd, n=5, kapak=False) for x, y in ((-8.0, 6.7), (-5.2, 6.15), (-2.4, 5.55))]
    kutu(-4.2, -.03, c - s * 6.2, 7.5, .06, 4.6, 0xa8655c, pah=0)
    for i in range(4): [kutu(-7.8 + j * .4, .03, c - s * (4.3 + i * 1.25), .4, .03, .16, 0xd9a52a if j % 2 else 0x26282a, pah=0) for j in range(19)]
def cevre():
    cit((-18, -24), (-18, 24)); [cit((-18, s * 24), (3.8, s * 24)) for s in IKI]
    blok((-18.2, 0, -24), (-18, .45, 24), 'siva', 'XY', 0xe9e4d8, 8); blok((-18, 0, 24), (3.8, .45, 24.2), 'siva', 'zY', 0xe9e4d8, 8); blok((-18, 0, -24.2), (3.8, .45, -24), 'siva', 'ZY', 0xe9e4d8, 8)
    UZAK[0] = (len(K.P['p']), len(K.P['f']))
    for s in IKI: alinlik(s * 30.5); sacak(s * 36)
    buyuksalon(); arkabahce()
    for x, z in ((-2.2, 31), (-7.4, 31), (-2.2, -31), (-7.4, -31), (-2.2, 29), (-7.4, -29)):
        with Y(x, 0, z): huni()
    for s in IKI: cephe(24 if s > 0 else -72, 72 if s > 0 else -24, False)
    # dış zemin
    yuz((-120, -.03, 140), (110.5, 0, 0), (0, 0, -280), 'cim', 0xdfe0d0, .5); yuz((-9.5, -.02, 140), (14, 0, 0), (0, 0, -115.8), 'yol', ppm=2); yuz((-9.5, -.02, -24.2), (14, 0, 0), (0, 0, -115.8), 'yol', ppm=2); yuz((4.5, -.03, 140), (120, 0, 0), (0, 0, -280), 'yol', 0xd8d4c8, .3); yuz((-31, -.01, 90), (8.5, 0, 0), (0, 0, -180), 'yol', 0xb9b6ae, 1)
    q = random.Random(9)
    for i in range(12): z = -46 + i * 8.4 + q.uniform(-1.5, 1.5); (agac(-20.6 + q.uniform(-.5, .5), z, 2.6, 1.8 + q.random() * .5, q.choice([0x72854a, 0x687b46, 0x7c8b4e]), 110) if i % 3 else servi(-20.6, z, 6.5 + q.random(), 1.3, 0x66804e, 2.2))
    for s in IKI:
        for i in range(5): servi(-11.3 - i * 1.7, s * 27.5, 4.6 + q.random(), .75)
        for z in (30, 38, 47): cali(2.7, s * z, 1.5, 3, 1.2, 0x647a46, .6, 9)
        agac(-13, s * 35, 3, 2.3, 0x72854a, 110)
        for x, z in ((-11.4, 31), (-13.2, 32.2), (3.4, 27)): servi(x, s * z, 1.9, .7, 0x6f8a55, 1.6)
    for i, (z, c) in enumerate([(-12.6, 0xe4e3de), (-9.4, 0x6d7478), (3.5, 0xdcdcd7), (12.2, 0xaeb4b8)]):
        with Y(-24.6, 0, z, -PI / 2): otomobil(c)
    # sokak lambaları, bayrak direği
    for z in (-34, -12, 12, 34): boru([(-32, 0, z), (-32, 7.4, z), (-31.4, 8, z), (-29.8, 8.1, z)], .09, 0x9aa2a6, n=6); kutu(-29.6, 8.0, z, .9, .1, .28, 0xb4babd, pah=.03)
    for s in IKI:
        boru([(-8.2, 0, s * 27.2), (-8.2, 9, s * 27.2)], .07, 0xd5d8d9, 'metal', n=8, r2=.04); N = 12
        v = []; u = []; b = E_['bayrak']
        for j in (0, 1):
            for i in range(N + 1): t = i / N; v.append((-8.14 - t * 2.62, 8.8 - 1.75 * (1 - j) - .22 * t, s * 27.2 + math.sin(t * 8) * .16 * t ** .5)); u.append((b[0] + (b[2] - b[0]) * t, b[1] + (b[3] - b[1]) * (1 - j)))
        ekle(v, [(0, 1, 0)] * len(v), [q for i in range(N) for q in ([i, i + 1, N + 2 + i, N + 1 + i], [i, N + 1 + i, N + 2 + i, i + 1])], BEY, 'etiket', u)
    # silolar, komşu yapılar, dağlar
    for x, z in ((.2, -50), (2.6, -50), (.2, -53)):
        with Y(x, 0, z): torna([(1.0, 1.2), (1.05, 1.3), (1.05, 8.2), (.5, 8.9), (.001, 9)], 0xb9bec0, 'metal', n=18); [torna([(1.055, y), (1.08, y + .04), (1.055, y + .08)], 0x9da4a7, 'metal', n=18) for y in (3, 5, 7)]; [kutu(math.cos(a) * .85, 0, math.sin(a) * .85, .12, 1.3, .12, 0x8a9194, pah=0) for a in (0, 1.57, 3.14, 4.71)]
    for x, z, w, d, h, c in ((-62, -20, 24, 46, 8, 0xe2e0d8), (-66, 38, 28, 40, 7, 0xd6d8d4), (-30, 98, 50, 24, 8, 0xdedbd1), (-34, -100, 46, 24, 9, 0xd9d9d2), (30, 110, 60, 20, 9, 0xd5d3ca), (24, -112, 60, 20, 8, 0xdcd9d0)): kutu(x, 0, z, w, h, d, c, pah=0, adim=99); kutu(x, h * .42, z, w + .1, h * .2, d + .1, 0x4f6e6c, pah=0, adim=99); kutu(x, h, z, w + .8, .5, d + .8, 0xb9cbbf, pah=0, adim=99)
    N = 72
    for r, h, c, k in ((165, 13, 0x8a9a8c, 3), (182, 24, 0x9fb0b8, 5)):
        v = []; f = []; f1, f2, f3 = [q.random() * 6 for _ in range(3)]
        for i in range(N): a = 2 * PI * i / N; y = h * (.55 + .28 * math.sin(a * k + f1) + .16 * math.sin(a * (2 * k + 1) + f2) + .07 * math.sin(a * 17 + f3)); v += [(math.sin(a) * r, -1, math.cos(a) * r), (math.sin(a) * r, y, math.cos(a) * r)]
        ekle(v, [(0, 1, 0)] * len(v), [[2 * i, 2 * i + 1, (2 * i + 3) % (2 * N), (2 * i + 2) % (2 * N)] for i in range(N)], c, 'yaprak', [(.0, .0)] * len(v)); [K.P['m'].__setitem__(-1 - i, MAT.index('isik')) for i in range(2 * N)]
if os.path.exists(DOKU + '/kutu.json'):
    t0 = [0]
    def say(ad): print(ad, len(K.P['f']) - t0[0], flush=True); t0[0] = len(K.P['f'])
    zemin(); duvarlar(); cephe(-24, 24, True); say('cephe'); salon(); say('salon'); yol(); say('yol'); bahce(); say('bahce'); cevre(); say('cevre'); print('köşe', len(K.P['p']), 'düz', len(D), 'alan', round(sum(np.linalg.norm(np.cross(q['u'], q['v'])) for q in D if q['k'] > 2)))
# ---- Blender nesneleri ----
SEK = 1.65; GUNES = (2.75, 2.34, 1.8); BOY = 2048
DUZEY = [.02, .05, .12, .25]
def paketle():
    """Düz yüzeyleri ışık dokusuna raf raf dizer"""
    for q in D: q['w'] = max(3, math.ceil(np.linalg.norm(q['u']) * q['k'])); q['h'] = max(3, math.ceil(np.linalg.norm(q['v']) * q['k'])); q['c90'] = False
    x = y = raf = 0
    for q in sorted(D, key=lambda q: -max(q['h'], 0)):
        if q['w'] > BOY - 4: q['w'] = BOY - 4
        if x + q['w'] + 4 > BOY: x = 0; y += raf + 4; raf = 0
        q['x'], q['y'] = x + 2, y + 2; x += q['w'] + 4; raf = max(raf, q['h'])
    print('ışık dokusu yüksekliği', y + raf + 4, flush=True); assert y + raf + 4 <= BOY
gb = lambda a: np.asarray(a, float)[..., [0, 2, 1]] * [1, -1, 1]
PISIR = False
def malzeme(ad, doku=None, isi=0, saydam=0, pur=.6, metal=0, vurgu=False):
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; L = t.links.new; a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; c = a.outputs[0]; b.inputs['Roughness'].default_value = pur; b.inputs['Metallic'].default_value = metal
    if doku:
        i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.abspath(f'{DOKU}/f_{doku}.webp'), check_existing=True); u = t.nodes.new('ShaderNodeUVMap'); u.uv_map = 'uv'; L(u.outputs[0], i.inputs[0]); x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L(c, x.inputs[6]); L(i.outputs[0], x.inputs[7]); c = x.outputs[2]
    if vurgu or not PISIR: L(c, b.inputs['Base Color']); d = b
    else: d = t.nodes.new('ShaderNodeBsdfDiffuse'); L(c, d.inputs[0])
    if isi: e = t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = isi; L(c, e.inputs[0]); d = e
    if saydam:
        s = t.nodes.new('ShaderNodeBsdfTransparent'); x = t.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = 1 - saydam
        if doku in ('yaprak', 'tel') and not PISIR: L(i.outputs[1], x.inputs[0])
        L(s.outputs[0], x.inputs[1]); L(d.outputs[0], x.inputs[2]); d = x
    L(d.outputs[0], t.nodes['Material Output'].inputs[0]); return m
def nesneP():
    me = bpy.data.meshes.new('P'); me.from_pydata(gb(K.P['p']).tolist(), [], K.P['f']); p = dict(boya=dict(), metal=dict(pur=.35, metal=.5), cam=dict(pur=.05), yaprak=dict(doku='yaprak', saydam=.5), etiket=dict(doku='etiket'), isik=dict())
    for n in MAT: me.materials.append(malzeme('p' + n, **p[n]))
    me.polygons.foreach_set('material_index', K.P['m']); me.polygons.foreach_set('use_smooth', [True] * len(K.P['f'])); c = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[np.array(K.P['c']), np.ones(len(K.P['c']))].ravel()); ix = np.array(K.P['f']).ravel(); u = me.uv_layers.new(name='uv'); q = np.array(K.P['u'], float)[ix]; q[:, 1] = 1 - q[:, 1]; u.data.foreach_set('uv', q.ravel()); me.normals_split_custom_set_from_vertices(gb(K.P['n']).tolist()); o = bpy.data.objects.new('P', me); bpy.context.collection.objects.link(o); return o
TILE = dict(yol=4, salon=4, cim=3, siva=3, sac=1, panel=1.2, cakil=1.2, cam=4, tel=1, cit=1.2)
def dokuuv(q):
    """Metreye göre döşeme; cam boyuna sığdırılır"""
    n = np.cross(q['u'], q['v']); a = int(np.argmax(np.abs(n))); t = TILE[q['t']]; o = []
    for s, r in ((0, 0), (1, 0), (1, 1), (0, 1)):
        p = q['o'] + q['u'] * s + q['v'] * r; U = p[0] if a != 0 else p[2]; V = p[1] if a != 1 else -p[2]
        if q['t'] == 'cam': V = r * t * .98 + .01 * t
        o.append((U / t, V / t))
    return o
def nesneD():
    v, f, u, l, c, m = [], [], [], [], [], []; ad = list(TILE)
    for q in D:
        b = len(v); o, U, V = q['o'], q['u'], q['v']; v += [o, o + U, o + U + V, o + V]; f.append([b, b + 1, b + 2, b + 3]); u += dokuuv(q); X, Z, w, h = q['x'], q['y'], q['w'], q['h']; l += [(X / BOY, Z / BOY), ((X + w) / BOY, Z / BOY), ((X + w) / BOY, (Z + h) / BOY), (X / BOY, (Z + h) / BOY)]; c += [q['c']] * 4; m.append(ad.index(q['t']))
    me = bpy.data.meshes.new('D'); me.from_pydata(gb(v).tolist(), [], f)
    for n in ad: me.materials.append(malzeme('d' + n, n, saydam=.75 if n == 'tel' else 0, pur=.08 if n == 'cam' else .35 if n == 'salon' else .8))
    me.polygons.foreach_set('material_index', m); k = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); k.data.foreach_set('color', np.c_[np.array(c), np.ones(len(c))].ravel()); a = me.uv_layers.new(name='uv'); a.data.foreach_set('uv', np.array(u, float).ravel()); b = me.uv_layers.new(name='isik'); b.data.foreach_set('uv', np.array(l, float).ravel()); o = bpy.data.objects.new('D', me); bpy.context.collection.objects.link(o); return o
def isiklar(guc):
    for i, (o, u, v, k) in enumerate(ISIK):
        if k > 2: continue   # küçük lambalar yalnız görünür; ışığı ışıklıklar verir, yüzeyde kum kalmaz
        o, u, v = map(np.array, (o, u, v)); me = bpy.data.meshes.new('L'); me.from_pydata(gb([o, o + u, o + u + v, o + v]).tolist(), [], [[0, 1, 2, 3]]); c = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', [1, .96, .89, 1] * 4); me.materials.append(malzeme('L', isi=guc * k)); ob = bpy.data.objects.new('L', me); bpy.context.collection.objects.link(ob)
def dunya(ornek):
    S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = ornek; S.cycles.max_bounces = 6; S.cycles.diffuse_bounces = 5; S.cycles.sample_clamp_indirect = 12; W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.70, .82, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = 1.05
    l = bpy.data.lights.new('G', 'SUN'); l.energy = math.pi * GUNES[0]; l.color = [x / GUNES[0] for x in GUNES]; l.angle = .012; o = bpy.data.objects.new('G', l); o.rotation_euler = (-Vector((-22, -18, 28))).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o); return S, o
if len(sys.argv) > 2 and sys.argv[2] == 'yaz': paketle()
if len(sys.argv) > 2 and sys.argv[2] != 'yaz':
    PISIR = sys.argv[2] == 'pisir'
    if not PISIR:
        for x, z, w, d, c, y in CIZ: K.kutu(x, y - .004, z, w, .004, d, c, pah=0, adim=99)
    paketle(); oP, oD = nesneP(), nesneD(); isiklar(31); S, gun = dunya(int(sys.argv[4]) if PISIR else int(sys.argv[10]) if len(sys.argv) > 10 else 24)
    if not PISIR:
        g = lambda p: Vector((p[0], -p[2], p[1])); goz, bak = [list(map(float, sys.argv[i:i + 3])) for i in (4, 7)]; c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(60); co = bpy.data.objects.new('c', c); co.location = g(goz); co.rotation_euler = (g(bak) - g(goz)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(co); S.camera = co; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 960, 540; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = -.6; S.render.filepath = os.path.abspath(sys.argv[3]); bpy.ops.render.render(write_still=True)

def suz(a, m):
    """Işık lekelerini kenarı koruyarak yumuşatır (iki geçiş, köşegenli)"""
    L = a.mean(-1)
    for sig in (.30, .20, .14):
        t = np.zeros_like(a); w = np.zeros(L.shape); l = np.log(L + .03)
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                b = np.roll(a, (dy, dx), (0, 1)); k = np.roll(m, (dy, dx), (0, 1)) * np.exp(-(dx * dx + dy * dy) / 7 - ((np.roll(l, (dy, dx), (0, 1)) - l) / sig) ** 2 / 2); t += b * k[..., None]; w += k
        a = np.where((w > 0)[..., None], t / np.maximum(w, 1e-9)[..., None], a); L = a.mean(-1)
    return a
if len(sys.argv) > 2 and sys.argv[2] == 'pisir':
    T0 = time.time(); im = bpy.data.images.new('isik', BOY, BOY, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; B = S.render.bake; B.use_pass_color = False; B.margin = 2; B.margin_type = 'EXTEND'
    for m in oD.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    oD.data.uv_layers.active = oD.data.uv_layers['isik']; oD.data.uv_layers['isik'].active_render = True
    # ölçüm ağı: her üçgen kendi içine %24 çekilir, yüzeyden 2 mm kalkar; başka parçanın altında kalan köşe böylece karanlık ölçülmez. Işınlara görünmez
    F = np.array(K.P['f']); ix = F.ravel(); pp = np.array(K.P['p'])[F]; nn = np.array(K.P['n'])[F]; pp = pp + (pp.mean(1, keepdims=True) - pp) * .24 + nn * .002
    me = bpy.data.meshes.new('O'); me.from_pydata(gb(pp.reshape(-1, 3)).tolist(), [], np.arange(len(ix)).reshape(-1, 3).tolist()); me.materials.append(malzeme('olcu')); c = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.full(len(ix) * 4, .5)); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.normals_split_custom_set_from_vertices(gb(nn.reshape(-1, 3)).tolist()); oO = bpy.data.objects.new('O', me); bpy.context.collection.objects.link(oO); [setattr(oO, 'visible_' + q, False) for q in ('camera', 'diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow')]
    kose = me.color_attributes.new('isi', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = kose; alan = np.repeat(np.linalg.norm(np.cross(np.array(K.P['p'])[F[:, 1]] - np.array(K.P['p'])[F[:, 0]], np.array(K.P['p'])[F[:, 2]] - np.array(K.P['p'])[F[:, 0]]), axis=1), 3) + 1e-9; say_ = np.bincount(ix, alan, minlength=len(K.P['p']))
    def pis(o, gecis, hedef):
        [q.select_set(q == o) for q in bpy.data.objects]; bpy.context.view_layer.objects.active = o; print(bpy.ops.object.bake(type='DIFFUSE', pass_filter=gecis, target=hedef, use_clear=True, margin=2), o.name, gecis, round(time.time() - T0), flush=True)
    def D_(g): pis(oD, g, 'IMAGE_TEXTURES'); a = np.empty(BOY * BOY * 4, 'f4'); im.pixels.foreach_get(a); return a.reshape(BOY, BOY, 4)[..., :3].astype(float)
    def P_(g): pis(oO, g, 'VERTEX_COLORS'); a = np.empty(len(ix) * 4, 'f4'); kose.data.foreach_get('color', a); a = a.reshape(-1, 4)[:, :3]; return np.stack([np.bincount(ix, a[:, k] * alan, len(say_)) / np.maximum(say_, 1e-12) for k in range(3)], 1)
    hep, dog = {'DIRECT', 'INDIRECT'}, {'DIRECT'}; N1 = S.cycles.samples; Dh, Ph = D_(hep), P_(hep); [setattr(o, 'hide_render', True) for o in bpy.data.objects if o.name.startswith('L')]; S.world.node_tree.nodes['Background'].inputs[1].default_value = 0; S.cycles.samples = 24; Dg, Pg = D_(dog), P_(dog)
    np.savez_compressed(sys.argv[3], Dh=Dh.astype('f4'), Dg=Dg.astype('f4'), Ph=Ph.astype('f4'), Pg=Pg.astype('f4')); print('bitti', round(time.time() - T0))
if len(sys.argv) > 2 and sys.argv[2] == 'yaz':   # python fabrika.py <doku> yaz <pisir.npz> <çıktı klasörü>
    import struct, gzip; Z = np.load(sys.argv[3]); cik = sys.argv[4]; gun = np.array((-22, 28, 18), float); gun /= np.linalg.norm(gun); G = np.array(GUNES); ton = lambda a: 2.1 * a / (1 + .60 * a.mean(-1, keepdims=True)) + .05; kok = lambda a: np.clip(np.sqrt(ton(np.clip(a, 0, None)) / (2 * SEK)), 0, 1)   # gölge açılır, parlaklık sıkışır: göz yormaz, rakip karanlıkta kaybolmaz
    # düz yüzeylerin ışığı
    m = np.zeros((BOY, BOY)); 
    for q in D: m[q['y'] - 1:q['y'] + q['h'] + 1, q['x'] - 1:q['x'] + q['w'] + 1] = 1
    Dh, Dg = Z['Dh'].astype(float), Z['Dg'].astype(float); yan = suz(np.clip(Dh - Dg, 0, None), m); mas = np.zeros((BOY, BOY)); son = max(q['y'] + q['h'] for q in D) + 4; YK = next(k for k in (1024, 1280, 1536, 2048) if k >= son)
    for q in D:
        n = np.cross(q['u'], q['v']); c = max(0, n @ gun / np.linalg.norm(n)); y0, y1, x0, x1 = q['y'] - 2, q['y'] + q['h'] + 2, q['x'] - 2, q['x'] + q['w'] + 2
        if c > .02: mas[y0:y1, x0:x1] = np.clip(Dg[y0:y1, x0:x1, 0] / (G[0] * c), 0, 1)
    for q in D:   # kenar sırası komşu yüzeye değer, lekeli olur: bir içeridekinden alınır
        y0, y1, x0, x1 = q['y'], q['y'] + q['h'], q['x'], q['x'] + q['w']
        for a in (yan, mas):
            if q['h'] > 6: a[y0 - 2:y0 + 1] [:, x0 - 2:x1 + 2] = a[y0 + 1, x0 - 2:x1 + 2]; a[y1 - 1:y1 + 2][:, x0 - 2:x1 + 2] = a[y1 - 2, x0 - 2:x1 + 2]
            if q['w'] > 6: a[y0 - 2:y1 + 2, x0 - 2:x0 + 1] = a[y0 - 2:y1 + 2, x0 + 1:x0 + 2]; a[y0 - 2:y1 + 2, x1 - 1:x1 + 2] = a[y0 - 2:y1 + 2, x1 - 2:x1 - 1]
    # parçaların arasındaki boş noktalar en yakın parçadan dolar; kenar yumuşatma oraya taşınca siyah nokta çıkmaz
    dolu = np.zeros((BOY, BOY), bool)
    for q in D: dolu[q['y']:q['y'] + q['h'], q['x']:q['x'] + q['w']] = 1
    for _ in range(14):
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            kom = np.roll(dolu, (dy, dx), (0, 1)) & ~dolu
            for a in (yan, mas): a[kom] = np.roll(a, (dy, dx), (0, 1))[kom]
            dolu |= kom
    np.save(cik + '/isik.npy', (kok(yan[:YK][::-1]) * 255 + .5).astype('u1')); np.save(cik + '/gunes.npy', (mas[:YK][::-1] * 255 + .5).astype('u1'))
    # eşyaların ışığı; gövde içinde kalan karanlık köşeler komşusundan alır
    p, nr, c, u, f, mt = (np.array(K.P[k], float) if k != 'f' and k != 'm' else np.array(K.P[k]) for k in ('p', 'n', 'c', 'u', 'f', 'm')); Ph, Pg = Z['Ph'].astype(float), Z['Pg'].astype(float); assert len(Ph) == len(p), 'sahne pişirmeden sonra değişmiş'
    yan = np.clip(Ph - Pg, 0, None); e = np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]
    for _ in range(3):
        L = yan.mean(1); t = np.zeros_like(yan); w = np.zeros(len(p))
        for a, b in ((0, 1), (1, 0)): iyi = L[e[:, b]] > .02; np.add.at(t, e[iyi, a], yan[e[iyi, b]]); np.add.at(w, e[iyi, a], 1)
        ort = t / np.maximum(w, 1)[:, None]; kotu = (L < .32 * ort.mean(1)) & (w > 0); yan[kotu] = ort[kotu] * .75
    cs = np.clip(nr @ gun, 0, None); mk = np.where(cs > .03, np.clip(Pg[:, 0] / (G[0] * np.maximum(cs, .03)), 0, 1), 0); isi = np.c_[kok(yan), mk]; PUR = np.array([.55, .30, .08, .9, .6, 1.0]); vm = np.zeros(len(p), int); vm[f.ravel()] = np.repeat(mt, 3); uz = np.arange(len(p)) >= UZAK[0][0]
    sab = (vm == MAT.index('isik')) | (uz & (vm == MAT.index('etiket'))); isi[sab] = [.62, .62, .62, 0]; nr[sab] = [0, -1, 0]; ics = uz & (p[:, 0] > 18.3) & (p[:, 2] < -6.6) & (p[:, 2] > -24.2) & (p[:, 1] < 7.2); nr[ics] = [0, -1, 0]; isi[ics, 3] = 0; isi[vm == MAT.index('yaprak'), :3] = np.maximum(isi[vm == MAT.index('yaprak'), :3], .42); yes = (c[:, 1] > c[:, 0] * 1.12) & (c[:, 1] > c[:, 2] * 1.5) & (vm == MAT.index('boya')) & (c.max(1) < .4); isi[yes, :3] = np.maximum(isi[yes, :3], .45); print('bitki içi', yes.sum()); ak = E_['ak'][:2]; u[(vm != MAT.index('etiket')) & (vm != MAT.index('yaprak'))] = ak
    # bitişik sandıklar: tahta uçları komşunun karanlığında ölçülür, yüzün en aydınlık köşesine yaklaştırılır
    yk = np.where((np.abs(np.abs(p[:, 2]) - 18.4) < .72) & (p[:, 0] > -4.4) & (p[:, 0] < 1.8) & (p[:, 1] < 2.4) & (vm == MAT.index('boya')) & (~uz))[0]; an = np.c_[np.sign(p[yk, 2]), nr[yk].round()]; _, kr = np.unique(an, axis=0, return_inverse=True); kr = kr.ravel()
    for kan in range(4): tep = np.zeros(kr.max() + 1); tep[:] = [np.percentile(isi[yk, kan][kr == i], 80) for i in range(len(tep))]; isi[yk, kan] = np.maximum(isi[yk, kan], tep[kr] * (.92 if kan < 3 else 1))
    # bölümler: salon ve bahçe altışar dilim, çevre iki dilim. Her dilimde uzaklık için sadeleşen DUZEY kadar üçgen listesi vardır, köşeler ortaktır
    _, kn = np.unique(p.round(3), axis=0, return_inverse=True); kn = kn.ravel(); g = kn[f]; et = np.arange(kn.max() + 1)
    while True:
        y_ = et.copy(); np.minimum.at(y_, g.ravel(), np.repeat(et[g].min(1), 3)); y_ = y_[y_]
        if (y_ == et).all(): break
        et = y_
    _, et = np.unique(et, return_inverse=True); et = et.ravel(); vk = et[kn]; alt = np.full((et.max() + 1, 3), 1e9); ust = -alt; np.minimum.at(alt, vk, p); np.maximum.at(ust, vk, p); by = np.sort(ust - alt, 1); boy = np.sqrt(by[:, 1] * by[:, 2])
    fk = vk[f[:, 0]]; mz = np.where(by[fk, 2] > 6, p[f][:, :, 2].mean(1), ((alt + ust) / 2)[fk, 2]); uzak = np.arange(len(f)) >= UZAK[0][1]; dil = np.clip((mz + 24) // 8, 0, 5).astype(int)
    bol = np.where(uzak, 12 + (mz > 0), np.where(p[f][:, :, 0].mean(1) > 3.95, 0, 6) + dil); bol[KOL[0]:KOL[1]] = 14; yp = mt == MAT.index('yaprak'); par = []; veri = []
    def sade(s, h):
        """Bir üçgen listesini h metrelik karelere oturtur; yeni köşe açmaz, küçük parçaları atar"""
        s = s[boy[vk[s[:, 0]]] > 1.6 * h]
        if not len(s): return s
        v = np.unique(s); w = vk[v]; ince = ust[w] - alt[w] < 3 * h; an = np.c_[w, np.where(ince, p[v] > (alt[w] + ust[w]) / 2, np.floor(p[v] / h + .5))].astype(int); _, kr = np.unique(an, axis=0, return_inverse=True); kr = kr.ravel(); es = {}; mr = np.zeros((kr.max() + 1, 3)); np.add.at(mr, kr, p[v]); mr /= np.bincount(kr)[:, None]
        uzk = np.linalg.norm(p[v] - mr[kr], axis=1); sr = np.lexsort((uzk, kr)); ilk = sr[np.r_[True, np.diff(kr[sr]) > 0]]; sec = kn[v[ilk]]; ortak = {}
        for i, k in zip(v, kn[v]): ortak.setdefault((vk[i], k), []).append(i)
        for i, k in zip(v, kr): a = np.array(ortak[vk[i], sec[k]]); es[i] = a[np.argmax(nr[a] @ nr[i] - 3 * np.abs(isi[a] - isi[i]).sum(1) - 4 * np.abs(c[a] - c[i]).sum(1) - 9 * (vm[a] != vm[i]) - 9 * np.abs(u[a] - u[i]).sum(1) * (vm[i] == MAT.index('etiket')))]
        t = np.vectorize(es.get)(s); q = kn[t]; t = t[(q[:, 0] != q[:, 1]) & (q[:, 1] != q[:, 2]) & (q[:, 0] != q[:, 2])]; d = t.argmin(1)[:, None]; _, tek = np.unique(np.take_along_axis(t, (d + [[0, 1, 2]]) % 3, 1), axis=0, return_index=True); return t[np.sort(tek)]
    def koy_(a): b = a.tobytes(); veri.append(b + b'\0' * (-len(b) & 3))
    for b in range(15):
        for y in (0, 1):
            s = f[(bol == b) & (yp == bool(y))]
            if not len(s): continue
            if y: s = s.reshape(-1, 2, 3)[np.random.default_rng(b).permutation(len(s) // 2)].reshape(-1, 3)   # yapraklar karışık durur; uzakta listenin başı yeter
            k, ters = np.unique(s.ravel(), return_inverse=True); ters = ters.ravel()
            # köşe önbelleği ve küçük dosya için sıra ilk kullanıma göre
            ilk = np.full(len(k), 1 << 30); np.minimum.at(ilk, ters, np.arange(len(ters))); sr = np.argsort(ilk); yeni = np.empty(len(k), int); yeni[sr] = np.arange(len(k)); k = k[sr]; ters = yeni[ters]; P_k = p[k]; o = ((P_k.min(0) + P_k.max(0)) / 2).round(1) if b < 14 else np.array([9.2, .6, -14.4]); ol = np.abs(P_k - o).max() / 32700
            don = np.full(len(p), -1); don[k] = np.arange(len(k)); lst = [ters] + ([] if y else [don[sade(s, h)].ravel() for h in DUZEY]); assert all((a >= 0).all() for a in lst)
            par.append(dict(n=len(k), t=[len(a) for a in lst], o=o.tolist(), k=float(ol), y=y, u=int(b in (12, 13)), don=int(b == 14), kutu=[P_k.min(0).round(2).tolist(), P_k.max(0).round(2).tolist()]))
            koy_(np.c_[((P_k - o) / ol).round(), np.zeros(len(k))].astype('<i2')); koy_(np.c_[(nr[k] * 127).round(), np.zeros(len(k))].astype('i1')); koy_((np.c_[u[k, 0], 1 - u[k, 1]].clip(0, 1) * 65535).round().astype('<u2')); koy_((np.c_[np.sqrt(c[k].clip(0, 1)), PUR[vm[k]]] * 255).round().astype('u1')); koy_((isi[k] * 255).round().astype('u1')); koy_(np.concatenate(lst).astype('<u2' if len(k) < 65536 else '<u4'))
    # düz yüzeyler: yer, normal, doku, ışık yeri, renk
    duz = []
    for q in D:
        n = np.cross(q['u'], q['v']); n /= np.linalg.norm(n); w, h = q['w'], q['h']; o, U, V = q['o'], q['u'], q['v']; e = V / np.linalg.norm(V) * (.006 if abs(n[1]) < .1 and q['t'] in ('siva', 'panel') else 0); o = o - e; V = V + 2 * e; e = U / np.linalg.norm(U) * (.006 if abs(n[1]) < .1 and q['t'] in ('siva', 'panel') else 0); o = o - e; U = U + 2 * e;
        if n[1] < -.9 and q['t'] == 'siva': eu, ev = [.015 * x / np.linalg.norm(x) for x in (U, V)]; o = o + eu + ev; U = U - 2 * eu; V = V - 2 * ev   # alt yüzün karanlığı duvar kenarından sızmasın
        L = [((q['x'] + a * w + (.5 - a)) / BOY, (q['y'] + b * h + (.5 - b)) / YK) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))]; duz.append((q['t'], [o, o + U, o + U + V, o + V], n, dokuuv(q), L, q['c']))
    zem = [q for q in D if abs(q['o'][1]) < 1e-6 and q['u'][1] == 0 and q['v'][1] == 0 and q['k'] > 2]
    for x, z, w, d, cc, y in CIZ:
        q = next((q for q in zem if q['o'][0] - .01 <= x <= q['o'][0] + q['u'][0] + .01 and q['o'][2] + q['v'][2] - .01 <= z <= q['o'][2] + .01), None); assert q is not None, (x, z); kk = [(x - w / 2, y, z + d / 2), (x + w / 2, y, z + d / 2), (x + w / 2, y, z - d / 2), (x - w / 2, y, z - d / 2)]
        L = [((q['x'] + np.clip((a[0] - q['o'][0]) / q['u'][0], 0, 1) * (q['w'] - 1) + .5) / BOY, (q['y'] + np.clip((a[2] - q['o'][2]) / q['v'][2], 0, 1) * (q['h'] - 1) + .5) / YK) for a in kk]; duz.append(('cizgi', kk, (0, 1, 0), [(0, 0)] * 4, L, cc))
    for (o, U, V, kg) in ISIK: o, U, V = map(np.array, (o, U, V)); n = np.cross(U, V); n = n / np.linalg.norm(n); duz.append(('isik', [o, o + U, o + U + V, o + V], n, [(0, 0)] * 4, [(0, 0)] * 4, (1, .97, .92) if kg > .8 else (.82, .90, .96)))
    dp = []
    for ad in [*TILE, 'cizgi', 'isik']:
        s = [q for q in duz if q[0] == ad]; dp.append([ad, len(s)]); koy_(np.array([[*map(float, a), *q[2], *b, *l, *q[5]] for q in s for a, b, l in zip(q[1], q[3], q[4])], '<f4'))
    bas = json.dumps(dict(par=par, duz=dp, sade=DUZEY)).encode(); bas += b' ' * (-len(bas) & 3); ham = struct.pack('<I', len(bas)) + bas + b''.join(veri); open(cik + '/fabrika.bin', 'wb').write(ham); open(cik + '/fabrika.bin.gz', 'wb').write(gzip.compress(ham, 9, mtime=0)); print(np.sum([(q['t'] + q['t'][-1:] * 4)[:5] for q in par], 0) // 3, len(ham), os.path.getsize(cik + '/fabrika.bin.gz'), 'yükseklik', YK)
