"""Silah, kumaş ve patlama dokuları. Taramalar ambientCG (CC0): Metal009, Metal046B, Metal049A, Wood066, Plastic013A, Leather026, Fabric030.
python yuzey.py <mal klasörü> <saha/doku>
silah.webp / silah-n.webp / silah-o.webp: üç kuşak (alttan: çelik, ceviz, polimer), 2048x768. kumas.webp: dokuma, köşe rengiyle çarpılır.
patlama.webp: hacim çizimiyle hesaplanmış 16 karelik ateş topu; duman.webp: ışık almış dört duman yumağı."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter as bul
M, D = sys.argv[1:3]; rs = np.random.RandomState(5)
def ac(a, k, w, h, gri=False): q = np.asarray(Image.open(f'{M}/{a}/{k}.jpg').convert('L' if gri else 'RGB').resize((w, h), Image.LANCZOS)).astype(float) / 255; return q
def dose(q, w, h): return np.tile(q, (h // q.shape[0] + 1, w // q.shape[1] + 1) + (1,) * (q.ndim - 2))[:h, :w]
def esit(q, m, s): return np.clip(m + (q - q.mean()) / (q.std() + 1e-6) * s, 0, 1)
W, H = 2048, 256; nd = lambda a, n: dose(ac(a, 'NormalGL', n, n), W, H); gr = lambda a, k, n: dose(ac(a, k, n, n, True), W, H)
leke = esit(bul(rs.normal(size=(H, W)), (22, 46), mode='wrap'), .5, .22); cizik = np.zeros((H, W))
for _ in range(210):   # tutma ve sürtme çizikleri: çoğu namlu boyunca
    x, y, L, e = rs.uniform(0, W), rs.uniform(0, H), rs.uniform(8, 90), rs.normal(0, .16); t = np.arange(int(L)); cizik[((y + t * e) % H).astype(int), ((x + t) % W).astype(int)] = rs.uniform(.25, 1)
cizik = np.clip(bul(cizik, .55) * 1.7, 0, 1); firca = esit(gr('Metal009', 'Color', 512), .5, .16); benek = esit(gr('Metal046B', 'Color', 768), .5, .2)
celik = np.clip(.98 + .16 * (firca - .5) + .34 * (benek - .5) - .12 * (leke - .5) + .5 * cizik, 0, 1.2) / 1.2; rm = np.clip(.36 + .34 * (benek - .5) + .3 * (leke - .5) - .14 * cizik + .12 * (firca - .5), .2, .75)
ahs = dose(ac('Wood066', 'Color', 1024, 512), W, H); g = ahs.mean(2, keepdims=True); ahs = g + (ahs - g) * .35; ahs = np.clip(.84 + (ahs - ahs.mean((0, 1))) * 1.5, .25, 1) * (1 - .22 * np.clip(leke - .55, 0, 1))[..., None]; ra = np.clip(.42 + .3 * (gr('Wood066', 'Roughness', 512) - gr('Wood066', 'Roughness', 512).mean()) + .16 * (leke - .5), .25, .7)
pol = np.clip(.9 + .16 * (esit(gr('Plastic013A', 'Color', 512), .5, .16) - .5) + .12 * (leke - .5) + .22 * cizik, 0, 1); rp = np.clip(.62 - .22 * (leke - .5) - .15 * cizik, .4, .8)
ust = lambda a, b, c: np.concatenate([c, b, a])   # resmin altı v=0
Image.fromarray((ust(np.repeat(celik[..., None], 3, 2) * [.985, 1, 1.02], ahs, np.repeat(pol[..., None], 3, 2)).clip(0, 1) * 255).astype('uint8')).save(D + '/silah.webp', quality=80, method=6)
kis = lambda n, k: np.dstack([.5 + (n[..., 0] - .5) * k, .5 + (n[..., 1] - .5) * k, np.ones((H, W))]); Image.fromarray((ust(kis(nd('Metal046B', 512), 4), kis(nd('Wood066', 512), 3.5), kis(nd('Leather026', 256), 2.4)).clip(0, 1) * 255).astype('uint8')).save(D + '/silah-n.webp', quality=78, method=6)
z = np.zeros((H, W)); Image.fromarray((ust(np.dstack([z, rm, z + .38]), np.dstack([z, ra, z]), np.dstack([z, rp, z + .03])) * 255).astype('uint8')).resize((1024, 384), Image.LANCZOS).save(D + '/silah-o.webp', quality=78, method=6)
k = ac('Fabric030', 'Color', 512, 512, True); y = esit(bul(rs.normal(size=(512, 512)), 34, mode='wrap'), .5, .2); k = esit(k, .84, .075) - .2 * np.clip(y - .5, 0, 1); k[-7:, :7] = .97   # köşe: yüz ve sert parçalar bu noktayı okur
Image.fromarray((k.clip(0, 1) * 255).astype('uint8')).save(D + '/kumas.webp', quality=52, method=6)

# ---- Ateş topu: gürültüyle yontulmuş küre, soğudukça kararan duman; ışın yürütme ----
N = 96
def gurultu(b, t=N):
    o = np.zeros((t,) * 3); a = 1
    for s in b: q = bul(rs.normal(size=(t,) * 3), s, mode='wrap'); o += a * q / q.std(); a *= .56
    return o / o.std()
def kabarik(b):   # karnabahar: her katın mutlak değeri, vadiler keskin tepeler yuvarlak
    o = np.zeros((N,) * 3); a = 1
    for s in b: q = bul(rs.normal(size=(N,) * 3), s, mode='wrap'); o += a * np.abs(q / q.std()); a *= .58
    return (o - o.mean()) / o.std()
G1, G2 = kabarik((8, 4, 2, 1.1)), gurultu((7, 3.5, 1.8)); al = lambda V, p: map_coordinates(V, [(p[i] * 30 + s) % (N - 1) for i, s in enumerate((11, 40, 71))], order=1, mode='wrap')
S, K = 192, 56; yy, xx = np.mgrid[0:S, 0:S]; xx = (xx + .5) / S * 2 - 1; yy = 1 - (yy + .5) / S * 2; ISIK = np.array([-.5, .75, .43]); ISIK /= np.linalg.norm(ISIK)
def kara(T):   # sıcaklık 0..1 → akkor renk
    return np.stack([np.clip(T * 3.1, 0, 1.0), np.clip((T - .2) * 1.75, 0, 1), np.clip((T - .56) * 2.1, 0, .92)], -1)
def ciz(yog, isi, adim=K):
    C = np.zeros((S, S, 3)); A = np.zeros((S, S)); d = 2 / adim
    for i in range(adim):
        zz = 1 - (i + .5) * d; p = [xx, yy, np.full_like(xx, zz)]; r = yog(p) * d; a = 1 - np.exp(-r); T = isi(p); gol = yog([p[j] + ISIK[j] * .13 for j in range(3)]) + yog([p[j] + ISIK[j] * .3 for j in range(3)]); L = np.exp(-gol * .11)
        dum = (.05 + .5 * L)[..., None] * [1, .95, .89]; w = np.clip(T * 3.2 - .35, 0, 1)[..., None]; c = dum * (1 - w) + kara(T) * w; C += ((1 - A) * a)[..., None] * c; A += (1 - A) * a
    return C / np.maximum(A, 1e-4)[..., None], A
def yaz(q, kare, ad, kal): n = int(len(q) ** .5); o = np.concatenate([np.concatenate(q[i * n:i * n + n], 1) for i in range(n)]); im = Image.fromarray((o.clip(0, 1) * 255).astype('uint8'), 'RGBA').resize((kare * n, kare * n), Image.LANCZOS); im.save(D + '/' + ad, quality=kal, alpha_quality=80, method=6)
kenar = np.clip((1 - np.sqrt(xx ** 2 + yy ** 2)) / .1, 0, 1); Q = []
for f in range(16):
    t = f / 15; R = .3 + .52 * (1 - np.exp(-4.6 * t)); kay = t * .5; so = np.exp(-3.4 * t)
    def yog(p, R=R, t=t, kay=kay):
        r = np.sqrt(p[0] ** 2 + (p[1] - .08 * t) ** 2 + p[2] ** 2); q = [x / (R / .6) for x in p]; q[1] = q[1] - kay; n = al(G1, q); return np.clip((R + .1 * R / .6 * n - r) / .06, 0, 1) * (30 - 20 * t) * np.clip(1.15 - t * .75 + .25 * al(G2, q) * t, 0, 1.4) * np.clip((.98 - r) / .1, 0, 1)
    def isi(p, R=R, t=t, so=so, kay=kay):
        r = np.sqrt(p[0] ** 2 + p[1] ** 2 + p[2] ** 2); q = [x / (R / .6) for x in p]; q[1] = q[1] - kay; return np.clip(1.25 * so + .3 * al(G2, q) * (.35 + t) * (1 - t) - .22 * al(G1, q) * (.25 + t) - .5 * np.clip(r / R - .35, 0, 1) * (.4 + t) - .1 * t, 0, 1)
    c, a = ciz(yog, isi); a = a * kenar * np.clip((1 - t) / .38, 0, 1) ** .8; Q.append(np.dstack([c, a]))
yaz(Q, 160, 'patlama.webp', 80); Q = []
for f in range(4):
    kay = f * .9
    def yog(p): r = np.sqrt(p[0] ** 2 + p[1] ** 2 + p[2] ** 2); q = [x * 1.05 for x in p]; q[0] = q[0] + kay; return np.clip((.62 + .15 * al(G1, q) - r) / .22, 0, 1) * 8 * np.clip(.75 + .3 * al(G2, q), .1, 1.4) * np.clip((.98 - r) / .15, 0, 1)
    c, a = ciz(yog, lambda p: np.zeros_like(p[0]), 40); L = c.mean(2); L = np.clip(.8 + (L - np.average(L, weights=a + 1e-6)) * 1.5, .35, 1); Q.append(np.dstack([L, L, L, a * kenar]))
yaz(Q, 160, 'duman.webp', 78)
