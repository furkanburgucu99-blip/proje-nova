# Saha, Fabrika: eşyalar. Her biri kendi ortasında, tabanı y=0, önü −z. Ölçüler oyun.js'teki çarpışma kutularını doldurur.
from parca import *
BEYAZ, KREM, GRI, KOYU, MAVI, SARI, TURUNCU, KIRMIZI, YESIL, AHSAP = 0xe6e5df, 0xd9d5c8, 0xa7adb0, 0x2c3033, 0x5a7488, 0xcdb468, 0xc0785a, 0xa4473f, 0x3b7d5c, 0xc2ab86
GALV = 0xb4b9bb
E_ = {}   # etiket.png içindeki yerler; doku betiği doldurur
def minibus(renk=0xe9e9e6):
    B, W, T = 1.06, .98, 1.97
    #       z     üst   yarı en  çatı eni  taban
    ist = [(-2.40, .60, .66, .55, .34), (-2.37, .74, .80, .66, .27), (-2.28, .90, .90, .72, .24), (-2.08, 1.02, .955, .76, .23), (-1.80, 1.10, .975, .80, .23), (-1.62, 1.18, .98, .82, .23), (-1.22, 1.56, .98, .83, .23), (-.92, 1.82, .98, .83, .23), (-.70, 1.915, .98, .835, .23), (-.62, 1.93, .98, .84, .23), (.0, T, .98, .845, .23), (.52, T, .98, .845, .23), (.60, T, .98, .845, .23), (1.62, T, .98, .845, .23), (1.70, T - .01, .98, .845, .23), (2.12, T - .02, .978, .84, .23), (2.26, T - .06, .965, .83, .25), (2.36, T - .15, .93, .79, .28), (2.40, T - .24, .89, .74, .32)]
    def halka(s):
        z, t, w, c, b = s; k = min(B, t - .10); q = max(k + .01, t - .13); c2 = c if t > 1.3 else w - .06 - .1 * max(0, (1.25 - t)); g = lambda y: w if y <= k else w + (c2 - w) * ((y - k) / max(.02, q - k)) ** 1.15
        return [(0, b), (w - .10, b), (w - .015, b + .07), (w, .52 if t > .7 else (b + t) / 2), (w + .004, min(.74, k - .02)), (w, k), (g(q), q), (g(q) - .05, t - .045), (g(q) - .17, t - .006), (0, t + (.012 if t > 1.2 else .03))]
    CAM = (0x11181b, 'cam'); K = (renk, 'boya'); A = (0x24282a, 'boya')
    def rk(i, j, s):
        if i == -1: return A
        if i == -2: return K
        z = (s[i][0] + s[i + 1][0]) / 2
        if j <= 2: return A
        if j == 5 and (-1.62 < z < -.70 or -.62 < z < .52 or .60 < z < 1.62 or 1.70 < z < 2.12): return CAM
        if j == 8 and -1.62 < z < -.92: return CAM
        if j == 7 and -1.22 < z < -.92 : return K
        return K
    govde(ist, halka, rk, [(-1.52, .33, .40), (1.42, .33, .40)])
    for s in (-1, 1):
        for z in (-1.52, 1.42): teker(s * .87, .33, z, .33, .21); boru([(s * .985, .33 + .405 * math.sin(a), z + .405 * math.cos(a)) for a in np.linspace(.02, PI - .02, 12)], .02, 0x24282a, n=5)
        # kapı dikişleri, kulp, kayar kapı rayı, ayna
        for z in (-1.02, -.66, .56): boru([(s * .986, .36 if z > -1 else .74, z), (s * .988, .74, z), (s * .984, 1.05, z)], .005, 0x4a4d4e, n=4, kapak=False)
        kutu(s * .995, .90, -.78, .022, .03, .15, 0x2a2d2f, pah=.008); kutu(s * .995, .90, .43, .022, .03, .15, 0x2a2d2f, pah=.008); kutu(s * .985, 1.00, 1.35, .014, .022, 1.35, 0x5a5d5e, pah=.004)
        boru([(s * .95, 1.08, -1.32), (s * 1.06, 1.12, -1.33)], .025, 0x24282a, n=6); kutu(s * 1.10, 1.04, -1.33, .11, .24, .13, 0x24282a, pah=.03)
        # far ve stop
        ag([(s * .60, .66, -2.385), (s * .84, .68, -2.33), (s * .945, .74, -2.14), (s * .925, .90, -2.13), (s * .80, .87, -2.31), (s * .58, .80, -2.385)], [[0, 1, 2, 3, 4, 5] if s < 0 else [5, 4, 3, 2, 1, 0]], 0xdfe6ea, 'cam')
        kutu(s * .84, .82, 2.375, .13, .52, .05, 0x8e1f1c, 'cam', pah=.02); kutu(s * .62, .40, -2.40, .20, .10, .04, 0xdadfe2, 'cam', pah=.02)
    kutu(0, .42, -2.42, 1.0, .12, .03, 0x151819, pah=.01); kutu(0, .66, -2.41, .98, .10, .03, 0x151819, pah=.01); kutu(0, .75, -2.405, 1.0, .018, .03, 0xc9cdcf, 'metal', pah=.004)
    kutu(0, .30, 2.42, 1.76, .24, .07, 0x24282a, pah=.03); kutu(0, 1.10, 2.385, 1.36, .50, .02, 0x11181b, 'cam', pah=.008); kutu(0, 1.62, 2.40, .5, .04, .03, 0x8e1f1c, 'cam', pah=.01)
    for z, y in ((-2.437, .43), (2.41, .78)):
        with Yer(0, y, z, PI if z < 0 else 0): levha((-.26, 0, .008), (.52, 0, 0), (0, .115, 0), E_['plaka'])
    for z in (-1.75,): boru([(-.62, 1.16, z + .03), (.02, 1.19, z + .02)], .012, 0x1a1c1d, n=5); boru([(.05, 1.16, z + .03), (.66, 1.18, z + .03)], .012, 0x1a1c1d, n=5)
def otomobil(renk):
    ist = [(-2.28, .62, .70, .55, .3), (-2.22, .74, .82, .64, .24), (-2.0, .82, .88, .7, .22), (-1.3, .90, .90, .74, .2), (-.98, .92, .905, .74, .2), (-.45, 1.24, .905, .66, .2), (-.12, 1.39, .905, .62, .2), (.12, 1.43, .905, .61, .2), (.2, 1.435, .905, .61, .2), (.8, 1.41, .905, .61, .2), (1.25, 1.29, .905, .63, .2), (1.72, 1.05, .9, .68, .2), (2.05, 1.01, .88, .7, .22), (2.22, .95, .83, .68, .25), (2.28, .76, .74, .6, .32)]
    def halka(s):
        z, t, w, c, b = s; k = min(.9, t - .06); q = max(k + .01, t - .09); c2 = c if t > 1.1 else w - .08; return [(0, b), (w - .08, b), (w, b + .12), (w + .005, max(b + .13, k - .2)), (w - .01, k), (c2, q), (c2 - .1, t - .008), (0, t + .015)]
    def rk(i, j, s):
        if i < 0: return (renk, 'boya')
        z = (s[i][0] + s[i + 1][0]) / 2
        if j <= 1: return (0x222527, 'boya')
        if j == 4 and (-.9 < z < .12 or .2 < z < 1.6): return (0x11181b, 'cam')
        if j == 6 and (-.95 < z < -.15 or 1.2 < z < 1.7): return (0x11181b, 'cam')
        return (renk, 'boya')
    govde(ist, halka, rk, [(-1.38, .32, .37), (1.36, .32, .37)])
    for s in (-1, 1):
        for z in (-1.38, 1.36): teker(s * .8, .32, z, .32, .2, n=14)
        kutu(s * .66, .62, -2.18, .30, .10, .12, 0xdfe6ea, 'cam', pah=.03); kutu(s * .66, .78, 2.2, .3, .1, .1, 0x8e1f1c, 'cam', pah=.03); kutu(s * .97, .93, -.62, .14, .1, .1, renk, pah=.03)
    kutu(0, .42, -2.27, .9, .16, .04, 0x16191a, pah=.02)
def forklift():
    K = KIRMIZI
    profil([(-.42, .22), (-.42, .50), (-.10, .52), (.0, .72), (.25, .98), (.55, 1.06), (.86, 1.02), (.95, .84), (.95, .40), (.86, .24)], 1.02, K, pah=.07); profil([(-.72, .2), (-.72, .42), (-.35, .46), (-.35, .2)], .96, 0x2b2f31, pah=.03)
    kutu(0, .60, .97, .56, .20, .03, 0x23272a, pah=.01); [kutu(0, .64 + i * .06, .985, .5, .018, .02, 0x4b4f51, pah=.004) for i in range(3)]
    for s in (-1, 1): teker(s * .50, .33, -.42, .33, .24, 0xc9c4b4, 18, 0); teker(s * .47, .27, .62, .27, .2, 0xc9c4b4, 18, 0); boru([(s * .50, .33 + .39 * math.sin(a), -.42 + .39 * math.cos(a)) for a in np.linspace(.0, PI, 10)], .035, K, n=6)
    kutu(0, .98, .32, .50, .13, .50, 0x34383a, pah=.05); 
    with Yer(0, 1.08, .55, rx=.18): kutu(0, 0, 0, .48, .56, .11, 0x34383a, pah=.045)
    boru([(-.0, .80, -.32), (-.0, 1.18, -.16)], .025, 0x34383a); boru([(.0 + .15 * math.cos(a), 1.2 + .15 * math.sin(a) * .42, -.14 + .15 * math.sin(a) * .9) for a in np.linspace(0, 2 * PI, 13)[:-1]], .014, 0x1b1d1e, n=6, kapali=True)
    # koruma kafesi
    for s in (-1, 1): boru([(s * .47, .46, -.40), (s * .45, 1.55, -.30), (s * .42, 2.05, -.14), (s * .42, 2.10, .0)], .030, 0x34383a, n=6); boru([(s * .46, 1.02, .72), (s * .43, 1.75, .66), (s * .42, 2.06, .58), (s * .42, 2.10, .46)], .030, 0x34383a, n=6); kutu(s * .42, 2.08, .22, .05, .045, .62, 0x34383a, pah=.01)
    for i in range(6): kutu(0, 2.085, -.04 + i * .1, .84, .03, .025, 0x34383a, pah=.004)
    boru([(0, 2.12, .4), (0, 2.22, .4)], .045, TURUNCU, 'cam', n=10)
def direk():
    """Forkliftin kaldırma direği: z=0 direğin ortası, çatal −z yönünde"""
    for s in (-1, 1): kutu(s * .36, .08, .08, .09, 2.02, .12, 0x33383b, pah=.012); kutu(s * .27, .10, .06, .07, 1.9, .10, 0x565c60, pah=.01); boru([(s * .14, .15, .06), (s * .14, 2.0, .06)], .022, 0xc2c6c8, 'metal', n=8); kutu(s * .26, .06, -.20, .12, .045, .44, 0x3a3f42, pah=.012); kutu(s * .26, .06, -.0, .12, .62, .05, 0x3a3f42, pah=.012)
    for y in (.1, 1.05, 2.0): kutu(0, y, .09, .74, .09, .07, 0x33383b, pah=.012)
    for y in (.22, .56): kutu(0, y, .02, .98, .09, .05, 0x33383b, pah=.012)
    kutu(0, 1.22, .02, .98, .05, .04, 0x33383b, pah=.01); [kutu(-.46 + i * .184, .62, .02, .03, .62, .03, 0x33383b, pah=.006) for i in range(6)]
def pano(k=0, arka=False):
    """Orta gerilim hücresi: galvaniz gövde, beyaz ön yüz, sarı tekerlekli taşıma kızağı"""
    G = GALV
    for s in (-1, 1): kutu(s * .42, .07, 0, .10, .08, 1.26, SARI, pah=.012); [boru([(s * .40, .045, z), (s * .44, .045, z)], .045, 0x6f7475, n=8) for z in (-.5, .5)]
    kutu(0, .15, .03, .98, 2.13, 1.20, G, pah=.014, adim=.75); kutu(0, 2.24, .30, .74, .055, .5, 0x9aa0a3, pah=.02)
    kutu(0, 1.52, -.605, .985, .755, .07, BEYAZ, pah=.016); kutu(0, .90, -.605, .985, .60, .065, BEYAZ, pah=.016); kutu(0, .17, -.605, .985, .71, .065, BEYAZ, pah=.016)
    with Yer(0, 0, -.641, PI):
        levha((-.46, 1.55, 0), (.92, 0, 0), (0, .70, 0), E_['olcu%d' % (k % 2)]); levha((-.40, .97, 0), (.80, 0, 0), (0, .46, 0), E_['mimik']); levha((-.14, .56, 0), (.28, 0, 0), (0, .24, 0), E_['uyari'])
    boru([(.40, 1.00, -.645), (.40, 1.00, -.70), (.40, 1.36, -.70), (.40, 1.36, -.645)], .014, 0x34383a, n=6); boru([(.40, .32, -.645), (.40, .32, -.69), (.40, .62, -.69), (.40, .62, -.645)], .013, 0x34383a, n=6)
    # yan sac kuşakları
    for s in (-1, 1):
        for y in (.86, 1.50): kutu(s * .494, y, .03, .014, .05, 1.14, 0xa3a9ab, pah=.004)
        for z in (-.5, .56): kutu(s * .494, .2, z, .014, 2.03, .05, 0xa3a9ab, pah=.004)
def raf(L, H=2.1, d=.8, kat=4, renk=MAVI, k=0):
    """Dolu raf; L: x boyunca uzunluk. Arkası sac, kurşun da göz de geçmez"""
    n = max(1, round(L / 1.35)); q = random.Random(k + 3)
    for i in range(n + 1):
        x = -L / 2 + .035 + i * (L - .07) / n
        for z in (-1, 1): kutu(x, 0, z * (d / 2 - .035), .06, H, .06, renk, pah=.008, adim=.8)
    kutu(0, .06, .02, L - .08, H - .12, .03, 0x8f979b, pah=.004, adim=.8)
    for j in range(kat):
        y = .10 + j * (H - .18) / kat; kutu(0, y, 0, L - .02, .045, d - .03, 0x9aa1a4 if j else 0x8b9296, pah=.006); [kutu(0, y - .015, z * (d / 2 - .02), L - .06, .075, .03, SARI if renk != MAVI else 0x55748c, pah=.006) for z in (-1, 1)]
        h = (H - .18) / kat - .1
        for i in range(n):
            x0 = -L / 2 + .1 + i * (L - .07) / n; w = (L - .07) / n - .13; tip = q.random()
            for z in (-1, 1):
                if tip < .5:
                    m = 4; c = q.choice([0x5f7f96, 0x5f7f96, 0xb8bcbc, 0x9a5a4a])
                    for a in range(m): X = x0 + (a + .5) * w / m; hh = min(h, .2); kutu(X, y + .045, z * (d / 4), w / m - .025, hh, d / 2 - .07, c, pah=0); levha((X - z * w / m * .25, y + .045 + hh * .42, z * (d / 2 - .0325)), (z * w / m * .5, 0, 0), (0, .055, 0), E_['ak'], col=0xe4e2da)
                elif tip < .85:
                    m = q.choice([2, 3]); [kutu(x0 + (a + .5) * w / m, y + .045, z * (d / 4), w / m - .04, h * q.uniform(.6, .95), d / 2 - .06, q.choice([0xc4ab85, 0xcdb692, 0xbca27c]), pah=0) for a in range(m)]
                else: [kutu(x0 + (a + .5) * w / 5, y + .045, z * (d / 4), .05, h * .85, d / 2 - .06, 0xaeb4b6, 'metal', pah=.004) for a in range(4)]
def tezgah():
    """1 × 2.2 × .95: z boyunca çalışma masası"""
    kutu(0, .88, 0, 1.0, .06, 2.2, 0xb58f5f, pah=.012); 
    for s in (-1, 1): [kutu(s * .44, 0, z, .07, .88, .07, MAVI, pah=.01) for z in (-1.04, 1.04)]; kutu(s * .46, .78, 0, .04, .09, 2.0, MAVI, pah=.01)
    kutu(0, .08, -.52, .88, .70, .92, 0x8e979c, pah=.014); kutu(0, .08, .55, .88, .70, .90, 0x9da5a9, pah=.014)
    for s in (-1, 1): [(kutu(s * .447, .12 + i * .165, -.52, .02, .145, .84, 0xa9b0b3, pah=.008), kutu(s * .465, .2 + i * .165, -.52, .02, .02, .3, 0x3a3f42, pah=.004)) for i in range(4)]; kutu(s * .447, .12, .55, .02, .62, .82, 0xa9b0b3, pah=.008); kutu(s * .465, .4, .25, .02, .14, .02, 0x3a3f42, pah=.004)
    kutu(.18, .94, .7, .34, .10, .5, 0x5f7f96, pah=.015); kutu(-.15, .94, -.65, .28, .07, .42, 0x9a5a4a, pah=.015)
def araba():
    """1.1 × 2.4 × .95: sac levha taşıyan mavi sehpa"""
    for x in (-.5, .5): [kutu(x, .12, z, .06, .83, .06, MAVI, pah=.008) for z in (-1.15, 0, 1.15)]; kutu(x, .14, 0, .06, .06, 2.36, MAVI, pah=.008); kutu(x, .87, 0, .06, .06, 2.36, MAVI, pah=.008)
    for z in (-1.15, 1.15): kutu(0, .87, z, 1.0, .06, .06, MAVI, pah=.008); [boru([(x, .06, z), (x, .13, z)], .02, GRI, n=6) for x in (-.5, .5)]
    for x in (-.47, .47): [boru([(x - .025, .06, z), (x + .025, .06, z)], .06, 0x6f7475, n=8) for z in (-1.1, 1.1)]
    kutu(0, .16, 0, .92, .60, 2.24, 0xa6adb0, pah=.01, adim=.8); [kutu(0, .77 + i * .03, R.uniform(-.03, .03), .92 - i * .03, .024, 2.18 - i * .05, [0xc0c5c6, 0xb2b8ba][i % 2], 'metal', pah=.003) for i in range(5)]
def palet_alti(w, d):
    for z in (-1, 0, 1): kutu(0, 0, z * (d / 2 - .05), w, .025, .09, AHSAP, pah=.004); [kutu(x * (w / 2 - .07), .025, z * (d / 2 - .06), .13, .08, .1, 0xb09b77, pah=.004) for x in (-1, 0, 1)]
    n = round(w / .16); [kutu(-w / 2 + w * (i + .5) / n, .105, 0, w / n - .03, .024, d, AHSAP, pah=.004) for i in range(n)]
def palet():
    """1.5 × 1.1 × 1.15: koli dolu palet"""
    palet_alti(1.5, 1.1); q = random.Random(4)
    for j in range(3):
        for i in range(3):
            for k in range(2): kutu(-.48 + i * .48, .135 + j * .337, -.265 + k * .53, .47, .33, .515, q.choice([0xc4ab85, 0xcab28d, 0xbea57f]), pah=.01); s = -1 if k == 0 else 1; kutu(-.48 + i * .48, .135 + j * .337, s * .5225, .06, .33, .004, 0xd8c8a6, pah=.001)
def sandik(w, h, d, k=0):
    """Ahşap sevk sandığı: tahta kaplama, köşe çıtaları, palet ayaklar"""
    palet_alti(w, d); y = .13; H = h - y; c = [0xcab795, 0xc2ae8b, 0xd0be9e][k % 3]; n = max(3, round(H / .19))
    kutu(0, y, 0, w - .05, H - .01, d - .05, 0x9a8664, pah=.004)
    for i in range(n):
        yy = y + i * H / n; g = R.uniform(.93, 1.05); cc = tuple(min(1, x * g) for x in lin(c)); kutu(0, yy + .004, 0, w - .03, H / n - .012, d - .03, cc, pah=.005)
    for sx in (-1, 1):
        for sz in (-1, 1): kutu(sx * (w / 2 - .05), y, sz * (d / 2 - .008), .10, H, .03, 0xb7a27c, pah=.006); kutu(sx * (w / 2 - .008), y, sz * (d / 2 - .05), .03, H, .10, 0xb7a27c, pah=.006)
    for sz in (-1, 1): [kutu(0, y + a, sz * (d / 2 - .008), w - .18, .09, .026, 0xb7a27c, pah=.006) for a in (0, H - .09)]
    with Yer(0, 0, -d / 2 - .009, PI): levha((-w / 2 + .16, y + H * .52, 0), (.42, 0, 0), (0, .21, 0), E_['kirilir'])
    with Yer(0, 0, d / 2 + .009): levha((-w / 2 + .16, y + H * .52, 0), (.42, 0, 0), (0, .21, 0), E_['kirilir'])
def dolap(w=1.2, d=1.0, h=2.3):
    kutu(0, .08, 0, w, h - .08, d, 0xb7bdbe, pah=.014, adim=.8); kutu(0, 0, 0, w - .06, .09, d - .06, KOYU, pah=.006)
    for s in (-1, 1):
        for x in (-1, 1): kutu(x * w / 4, .13, s * (d / 2 + .004), w / 2 - .025, h - .20, .02, 0xc7ccca, pah=.008); kutu(x * .05, 1.05, s * (d / 2 + .02), .02, .2, .025, 0x3a3f42, pah=.005); [kutu(x * w / 4, 1.9 + i * .05, s * (d / 2 + .013), .3, .012, .01, 0x767c7e, pah=.002) for i in range(4)]
def platform():
    """3.2 × 4 × 1.2 merdiven sahanlığı; koyu basamaklar iki uçta"""
    kutu(0, 1.12, 0, 3.2, .08, 4.0, 0x4a4643, pah=.01); kutu(0, .0, 0, 3.14, 1.12, 3.94, 0xe9e7e1, pah=.01, adim=.7); kutu(0, .0, 0, 3.17, .10, 3.97, 0x2b2a2a, pah=.004, adim=1)
def basamak(i):
    h = .9 - .3 * i; kutu(0, h - .06, 0, 1.8, .06, .42, 0x4a4643, pah=.008); kutu(0, h - .004, -.17, 1.76, .008, .04, 0xc9c6bd, pah=.001); kutu(0, 0, .02, 1.72, h - .06, .36, 0x35322f, pah=.004); [kutu(s * .88, 0, 0, .05, h - .02, .42, 0xe9e7e1, pah=.006) for s in (-1, 1)]
def korkuluk():
    """z boyunca 2.6 cam korkuluk; çarpışması dolu olduğundan cam buzludur"""
    for z in (-1.27, 0, 1.27): kutu(0, 0, z, .05, .93, .04, 0xb9bec0, 'metal', pah=.006)
    boru([(0, .93, -1.3), (0, .93, 1.3)], .026, 0xc2c6c8, 'metal', n=8); [kutu(0, .06, z, .02, .82, 1.2, 0xbfd6cc, pah=.004) for z in (-.635, .635)]
# ---- Lobi ve yemekhane ----
KOYUAHS, HARDAL, KIREMIT = 0x3d322c, 0xc6973c, 0xb9694e
def sandalye(renk):
    """Yüzü −x yönünde, sırtı +x"""
    kutu(0, .40, 0, .44, .08, .46, renk, pah=.02); kutu(.19, .46, 0, .06, .38, .46, renk, pah=.02)
    for z in (-.2, .2): boru([(-.18, 0, z), (-.16, .40, z)], .018, KOYUAHS, n=5, kapak=False); boru([(.20, 0, z), (.17, .40, z)], .018, KOYUAHS, n=5, kapak=False); kutu(0, .60, z * 1.1, .36, .03, .035, KOYUAHS, pah=.005)
def masa():
    """1.7 × 2.4 × .86: ahşap masa, dört sandalye"""
    kutu(0, .71, 0, .86, .05, 2.3, 0xa9855c, pah=.012); [kutu(x, 0, z, .07, .71, .07, KOYUAHS, pah=.008) for x in (-.34, .34) for z in (-1.05, 1.05)]; kutu(0, .62, 0, .62, .08, 2.08, KOYUAHS, pah=.006)
    for z, c, k in ((-.62, KOYUAHS, HARDAL), (.62, KIREMIT, KOYUAHS)):
        with Yer(.62, 0, z): sandalye(c)
        with Yer(-.62, 0, z, PI): sandalye(k)
    for x, z in ((.12, -.5), (-.15, .45)): torna([(.03, .76), (.038, .85), (.032, .85), (.026, .78), (.001, .78)], 0xe9e7e1, n=8)
def noel():
    """Süslü yılbaşı ağacı: taban 1.3, boy 2.6"""
    torna([(.20, 0), (.26, .26), (.22, .26), (.001, .24)], 0x4f7d5a, n=14); boru([(0, .2, 0), (0, .5, 0)], .05, 0x5d4a38, n=6, kapak=False); q = random.Random(5)
    for i in range(7): t = i / 6; r = .62 * (1 - t) + .10; kume(0, .46 + 1.86 * t, 0, r, .24, r, int(58 * (1 - .72 * t)), .34 * (1 - .45 * t), 0x4a6b3f, (.5, 0, 1, 1), -.75, tuple(x * .5 for x in lin(0x3c5633)))
    for i in range(30):
        t = (i + .5) / 30; y = .42 + 1.95 * t; r = .66 * (1 - t) + .07; a = i * 2.4
        with Yer(math.cos(a) * r, y, math.sin(a) * r): kure(.055, .055, .055, [0xc02a2a, 0xb3242c, 0xd8b24a][i % 3] if i % 5 else 0xe6dcc0, n=6, m=4, gur=0)
    with Yer(0, 2.52, 0): kure(.07, .09, .07, 0xe0bd55, n=6, m=4, gur=0)
def bolme():
    """1 × 1.3 × 2.3: yeşil bölme, iki yüzünde siyah raf ve saksılar"""
    kutu(0, 0, 0, .12, 2.3, 1.3, 0x5b8f62, pah=.01, adim=.6)
    for s in (-1, 1):
        for z in (-.62, 0, .62): kutu(s * .46, 0, z, .035, 2.26, .035, 0x25282a, pah=0)
        for y in (.06, .62, 1.18, 1.74, 2.24): kutu(s * .28, y, 0, .40, .03, 1.27, 0x2b2e30, pah=.004)
        for k, (y, z) in enumerate(((.09, -.32), (.65, .3), (1.21, -.3), (1.77, .32))): torna_y = Yer(s * .28, y, z); torna_y.__enter__(); torna([(.09, 0), (.12, .17), (.10, .17), (.001, .15)], [0xe6e3da, 0x4f7d5a, 0xb9694e, 0xe6e3da][k], n=9); kume(0, .28, 0, .17, .14, .17, 16, .2, 0x6b8a4a, (0, 0, .5, 1), -.6); torna_y.__exit__()
        for y, z, n in ((.09, .3, 5), (.65, -.32, 6), (1.21, .32, 5), (1.77, -.3, 4)): [kutu(s * .28, y, z - .16 + i * .075, .26, .22 + .05 * ((i * 7 + n) % 3), .055, [0x7f9a86, 0xd8d3c5, 0xb9694e, 0x5b7488][(i + n) % 4], pah=.004) for i in range(n)]
def bufe(k=0):
    """.8 × 2.7 × 2.1; önü −x yönünde. k=0: kahve büfesi, k=1: içecek dolapları"""
    kutu(.36, 0, 0, .06, 2.1, 2.7, 0x3a332e, pah=.006, adim=.9)
    if k:
        for z, c, i in ((-.9, 0xb3282c, 0xe6e4de), (0, 0x2c5f9a, 0xe6e4de), (.9, 0xdedfdd, 0x3a3f42)):
            kutu(0, .06, z, .74, 2.0, .84, c, pah=.02, adim=.7); kutu(-.375, .30, z, .02, 1.42, .70, 0x26302f, 'cam', pah=.003); kutu(-.38, 1.78, z, .02, .20, .70, i, pah=.004); kutu(-.40, .85, z + .30, .03, .4, .03, 0xc2c6c8, 'metal', pah=.004); kutu(0, 0, z, .66, .07, .78, KOYU, pah=.004)
            for y in (.42, .76, 1.10, 1.44): [kutu(-.389, y, z - .24 + j * .12, .008, .20, .07, [0xc9803a, 0xb3282c, 0x6f9b4a, 0xd8d3c5, 0x3f6fa0][(j + int(y * 9)) % 5], pah=0) for j in range(5)]
    else:
        kutu(-.10, .06, 0, .56, .94, 2.66, 0xe6dfcf, pah=.01, adim=.9); kutu(-.12, 1.0, 0, .62, .05, 2.7, 0x4a3b30, pah=.01); kutu(-.10, 0, 0, .50, .07, 2.6, KOYU, pah=.004); [kutu(-.386, .12, z, .012, .80, .82, 0xd9cfb9, pah=.004) for z in (-.88, 0, .88)]
        for y in (1.32, 1.62, 1.92): kutu(.22, y, 0, .24, .03, 2.6, 0x8a6a48, pah=.004)
        for y in (1.35, 1.65): [kutu(.22, y, -1.2 + j * .16, .12, .14 + .05 * (j % 3), .10, [0x8a5a34, 0xd8b98a, 0x5b3b28, 0xe6dfcf, 0xb9694e][(j * 3 + int(y * 10)) % 5], pah=.006) for j in range(16)]
        kutu(-.10, 1.05, -.75, .42, .36, .56, 0xb9bec0, 'metal', pah=.02); kutu(-.32, 1.12, -.75, .02, .16, .42, 0x25282a, pah=.004); kutu(-.12, 1.05, .55, .44, .28, .9, 0xbfd6cc, 'cam', pah=.01); [torna_t(-.05, 1.05, .05 + i * .1) for i in range(2)]
    kutu(0, 2.04, 0, .78, .06, 2.7, 0x3a332e, pah=.006)
def torna_t(x, y, z):
    with Yer(x, y, z): torna([(.035, 0), (.045, .10), (.001, .10)], 0xf0eee8, n=8)
def ekran():
    """Yeşil yuvarlak çerçeveli ekran, yüzü −x; içeriği uydurma çubuklardır"""
    kutu(0, 0, 0, .10, 1.36, 2.3, 0x3f8a4c, pah=.03, adim=9); kutu(-.05, .08, 0, .03, 1.20, 2.14, 0xdfe8ee, 'isik', pah=.004, adim=9)
    for j, (z, w, y) in enumerate(((-.78, .3, .62), (-.45, .34, .56), (-.1, .32, .62), (.26, .36, .55), (.62, .3, .61), (-.3, .2, .76), (.42, .22, .42))): kutu(-.069, y, z, .008, .13, w, [0x57a35c, 0x8fb0cf][j > 4], 'isik', pah=0)
    kutu(-.069, 1.06, -.45, .008, .05, .9, 0xb9c4cc, 'isik', pah=0)
