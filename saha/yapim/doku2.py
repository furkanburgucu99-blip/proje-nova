# Saha, Fabrika: döşenen dokular, yaprak, tel ve etiket sayfası.  python doku2.py <çıktı klasörü>   (numpy, scipy, pillow)
import sys, json, numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1]; R = np.random.default_rng(5)
def fbm(n, b=1.8, lo=1, hi=None, sx=1, sy=1):
    f = np.fft.fft2(R.standard_normal((n, n))); y, x = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n, indexing='ij'); r = np.hypot(x * sx, y * sy); r[0, 0] = 1; m = r ** -b * (r >= lo)
    if hi: m = m * (r <= hi)
    a = np.real(np.fft.ifft2(f * m)); a -= a.mean(); return a / (a.std() + 1e-9)
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
def kaydet(ad, a, q=82): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')).save(f'{D}/f_{ad}.webp', quality=q, method=6)
def duz(n, c, *k):
    a = np.ones((n, n)) 
    for g, s in k: a += g * s
    return hx(c) * a[..., None]
N = 512; y, x = np.mgrid[0:N, 0:N] / N
wrap = lambda d: np.abs((d + .5) % 1 - .5)
# beton yol (4 m): soluk, geniş lekeli, bir derz
a = duz(N, 'b4aea1', (fbm(N, 1.7, 1, 10), .022), (fbm(N, .6, 40), .018)); der = np.maximum(wrap(x) < .0022, wrap(y) < .0022); a *= (1 - .38 * nd.gaussian_filter(der.astype(float), .8, mode='wrap'))[..., None]; kaydet('yol', a)
# salon zemini (4 m): açık bej, cilalı
a = duz(N, 'bab4a8', (fbm(N, 1.8, 1, 8), .018), (fbm(N, .5, 50), .010)); kaydet('salon', a)
# çim (3 m)
g = fbm(N, .75, 8); g2 = fbm(N, 1.6, 2, 9); a = hx('6d7f48') * (1 + .13 * g + .05 * g2)[..., None]; a[..., 0] *= 1 + .05 * g2; kaydet('cim', a, 80)
# sıva (3 m)
kaydet('siva', duz(N, 'dedbd3', (fbm(N, 1.6, 1, 8), .008), (fbm(N, .4, 60), .010)))
# trapez sac (1 m: beş oluk) dikey
u = (x * 5) % 1; pr = np.interp(u, [0, .12, .2, .62, .70, 1], [.80, .80, 1.04, 1.0, .72, .80]); kaydet('sac', np.repeat((hx('ffffff') * .86)[None, None], N, 0) * pr[..., None] * np.ones((N, N, 1)))
# kule kaplaması (1.2 m): yatay ince derzli panel
u = (y * 4) % 1; pr = 1 - .30 * np.exp(-((u - .03) / .022) ** 2) + .05 * np.exp(-((u - .09) / .03) ** 2); kaydet('panel', duz(N, 'e9e9e7', (fbm(N, 1.6, 1, 8), .006)) * pr[..., None])
# beyaz çakıl (1.2 m)
from scipy.spatial import cKDTree
p = R.random((900, 2)); Q = np.concatenate([p + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); d, ix = cKDTree(Q).query(np.stack([y, x], -1).reshape(-1, 2), 2); e = np.clip((d[:, 1] - d[:, 0]) * 60, 0, 1).reshape(N, N) ** .6; t = R.random(900)[ix[:, 0] % 900].reshape(N, N); kaydet('cakil', (hx('ccc7bc') * (.80 + .2 * t)[..., None]) * (.62 + .38 * e)[..., None])
# cam (4 × 2 m karşılığı): yansıyan ufuk ve bulut, dikey stor
a = np.zeros((N, N, 3)); up, mid, low = hx('8fb3b4'), hx('4f7f7c'), hx('1d3f3d'); t = 1 - y; s = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
b = fbm(N, 1.9, 1, 14, sy=2.2); uf = .36 + .03 * fbm(N, 1.6, 1, 6)[0]; k = s(uf[None, :] - .02, uf[None, :] + .02, t); a = low + (mid - low) * .25 + ((mid + (up - mid) * np.clip(t * .8 + .10 * b, 0, 1)[..., None]) - low) * k[..., None] * .72; st = 1 - .07 * (np.abs(((x * 32) % 1) - .5) > .42); kaydet('cam', a * st[..., None])
# tel çit (1 m): seyrek panel çit; saydam
im = Image.new('RGBA', (256, 256), (62, 104, 84, 0)); w = ImageDraw.Draw(im)
for i in range(10): w.rectangle([i * 25.6 + 11, 0, i * 25.6 + 13.4, 256], fill=(62, 104, 84, 255))
for i in range(4): w.rectangle([0, i * 64 + 30, 256, i * 64 + 33], fill=(58, 98, 80, 255))
im.save(f'{D}/f_tel.webp', quality=85, method=6)
# budanmış çit (1.2 m): üst üste yapraklar, kenarsız döşenir
im = Image.new('RGB', (N * 2, N * 2), (52, 66, 36)); w = ImageDraw.Draw(im)
for i in range(5200):
    cx, cy = R.random(2) * N * 2; th = R.random() * 6.283; L = R.uniform(34, 56); W = L * .24; g = .55 + .5 * (i / 5200) + R.uniform(-.09, .09); c = tuple(int(q * g) for q in (134, 152, 88)); px, py = np.cos(th), np.sin(th)
    for ox in (-N * 2, 0, N * 2):
        for oy in (-N * 2, 0, N * 2):
            if -60 < cx + ox < N * 2 + 60 and -60 < cy + oy < N * 2 + 60: w.polygon([(cx + ox + px * L * (t - .5) + s * -py * W * np.sin(np.pi * t), cy + oy + py * L * (t - .5) + s * px * W * np.sin(np.pi * t)) for s, l in ((1, (0, .25, .5, .75, 1)), (-1, (.75, .5, .25))) for t in l], fill=c)
im.resize((N, N), Image.LANCZOS).save(f'{D}/f_cit.webp', quality=80, method=6)
# yaprak sayfası: sol iri yaprak, sağ iğne
S = 512; im = Image.new('RGBA', (S * 2, S), (120, 140, 80, 0)); w = ImageDraw.Draw(im); import math
for i in range(150):
    r = S * .44 * math.sqrt(R.random()); an = R.random() * 6.283; cx, cy = S / 2 + r * math.cos(an), S / 2 + r * math.sin(an); L = R.uniform(34, 58); th = an + R.normal() * .9; g = R.uniform(.72, 1.08); c = tuple(int(min(255, q * g)) for q in (206, 214, 176)); px, py = math.cos(th), math.sin(th); W = L * .27
    pts = [(cx + px * L * (t - .5) + -py * W * math.sin(math.pi * t ** .8), cy + py * L * (t - .5) + px * W * math.sin(math.pi * t ** .8)) for t in np.linspace(0, 1, 9)] + [(cx + px * L * (t - .5) + py * W * math.sin(math.pi * t ** .8), cy + py * L * (t - .5) - px * W * math.sin(math.pi * t ** .8)) for t in np.linspace(1, 0, 9)]; w.polygon(pts, fill=(*c, 255)); w.line([(cx - px * L * .4, cy - py * L * .4), (cx + px * L * .4, cy + py * L * .4)], fill=tuple(int(q * .82) for q in c) + (255,), width=2)
for i in range(420):
    r = S * .40 * math.sqrt(R.random()); an = R.random() * 6.283; cx, cy = S * 1.5 + r * math.cos(an), S / 2 + r * math.sin(an); th = an + R.normal() * .5; L = R.uniform(26, 46); g = R.uniform(.68, 1.06); w.line([(cx, cy), (cx + math.cos(th) * L, cy + math.sin(th) * L)], fill=tuple(int(min(255, q * g)) for q in (190, 206, 176)) + (255,), width=5)
im = im.resize((512, 256), Image.LANCZOS); im.save(f'{D}/f_yaprak.webp', quality=86, method=6)
# ---- Etiketler ---- hepsi bu projeye özgü; marka yok
A = 1024; im = Image.new('RGB', (A * 2, A * 2), (230, 229, 223)); w = ImageDraw.Draw(im); F = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s); E = {}
def yer(ad, x, y, ww, hh, f):
    k = Image.new('RGB', (ww * 2, hh * 2), (230, 229, 223)); f(ImageDraw.Draw(k), ww * 2, hh * 2); im.paste(k, (x * 2, y * 2)); E[ad] = [(x + 1) / A, (y + 1) / A, (x + ww - 1) / A, (y + hh - 1) / A]
def olcu(v):
    def f(g, W, H):
        g.rectangle([0, 0, W, H], fill='#e6e5df'); g.rectangle([0, 0, W, 26], fill='#5b8f77'); g.text((20, 2), 'H%02d' % (4 + v), font=F(19), fill='#f3f3ee')
        for i in range(3): X = 60 + i * 84; g.rounded_rectangle([X, 70, X + 66, 136], 5, fill='#23282a'); g.rectangle([X + 8, 80, X + 58, 112], fill='#8fa79b'); g.rectangle([X + 14, 90, X + 44, 100], fill='#4d6259')
        g.rounded_rectangle([350, 62, 560, 260], 8, fill='#2d3235'); g.rectangle([372, 84, 538, 172], fill='#9db4a8'); [g.rectangle([380, 94 + i * 18, 380 + 110 - i * 21, 101 + i * 18], fill='#55695f') for i in range(4)]; [g.ellipse([380 + i * 40, 196, 402 + i * 40, 218], fill='#747b7e') for i in range(4)]; [g.rectangle([382 + i * 40, 234, 400 + i * 40, 242], fill='#51585b') for i in range(4)]
        for i, c in enumerate(['#4c8f63', '#a8443a', '#c9a23a', '#dedfda']): g.ellipse([64 + i * 62, 180, 98 + i * 62, 214], fill='#4a5053'); g.ellipse([69 + i * 62, 185, 93 + i * 62, 209], fill=c)
        if v: g.rounded_rectangle([60, 250, 300, 380], 8, fill='#2d3235'); g.rectangle([78, 268, 282, 330], fill='#8fa79b'); [g.ellipse([84 + i * 50, 344, 104 + i * 50, 364], fill='#747b7e') for i in range(4)]
        else: g.ellipse([90, 256, 190, 356], fill='#33393c'); g.rectangle([132, 262, 148, 350], fill='#8d9497'); g.rectangle([220, 270, 300, 340], fill='#cfd1cb', outline='#8a9092', width=3)
        g.rectangle([360, 300, 560, 372], fill='#d2d3cd', outline='#a4a9aa', width=2); [g.line([374, 318 + i * 14, 500 - i * 22, 318 + i * 14], fill='#8b9092', width=4) for i in range(4)]
    return f
yer('olcu0', 0, 0, 340, 260, lambda g, W, H: olcu(0)(g, W, H)); yer('olcu1', 344, 0, 340, 260, lambda g, W, H: olcu(1)(g, W, H))
def mimik(g, W, H):
    g.rounded_rectangle([0, 0, W, H], 14, fill='#2a2f32'); c = '#d9dbd5'; X = W * .34; g.line([40, 60, W * .6, 60], fill=c, width=8); g.line([X, 60, X, 130], fill=c, width=8); g.rectangle([X - 26, 130, X + 26, 182], outline=c, width=7); g.line([X, 182, X, 250], fill=c, width=8); g.line([X - 30, 262, X + 30, 262], fill=c, width=7); g.line([X - 18, 278, X + 18, 278], fill=c, width=7); g.line([X, 220, X + 90, 220], fill=c, width=6); g.line([X + 90, 220, X + 120, 250], fill=c, width=6)
    for i, (px, py) in enumerate([(W * .76, 84), (W * .76, 214)]): g.ellipse([px - 46, py - 46, px + 46, py + 46], fill='#4c5356'); g.rectangle([px - 9, py - 38, px + 9, py + 38], fill='#b9bdbb')
    g.ellipse([W * .5, 110, W * .5 + 34, 144], fill='#4c8f63'); g.ellipse([W * .5, 156, W * .5 + 34, 190], fill='#a8443a')
yer('mimik', 688, 0, 300, 172, mimik)
def ucgen(g, x, y, s, fill='#e3bd3c'): g.polygon([(x, y - s), (x + s, y + s * .75), (x - s, y + s * .75)], fill='#23282a'); g.polygon([(x, y - s * .74), (x + s * .76, y + s * .62), (x - s * .76, y + s * .62)], fill=fill); g.polygon([(x + s * .10, y - s * .42), (x - s * .20, y + .16 * s), (x, y + .12 * s), (x - s * .1, y + s * .5), (x + s * .24, y - s * .02), (x + s * .04, y)], fill='#23282a')
def uyari(g, W, H): g.rectangle([0, 0, W, H], fill='#e3bd3c'); ucgen(g, W * .5, H * .36, H * .28); t = 'Yüksek gerilim'; g.text((W / 2, H * .83), t, font=F(30), fill='#23282a', anchor='mm')
yer('uyari', 688, 176, 140, 120, uyari)
def plaka(g, W, H): g.rounded_rectangle([0, 0, W, H], 10, fill='#f2f2ee', outline='#2a2d2f', width=4); g.rectangle([4, 4, 44, H - 4], fill='#2f4f96'); g.text((W / 2 + 20, H / 2), '45 NOVA 45', font=F(44), fill='#1c1e1f', anchor='mm')
yer('plaka', 0, 264, 180, 40, plaka)
def kirilir(g, W, H):
    g.rectangle([0, 0, W, H], fill='#cdbb9a'); c = '#5f4d33'
    for i in range(2): X = 50 + i * 70; g.polygon([(X, 20), (X + 24, 56), (X - 24, 56)], fill=c); g.rectangle([X - 9, 54, X + 9, 118], fill=c)
    g.line([20, 132, 150, 132], fill=c, width=8); g.polygon([(200, 24), (264, 24), (254, 74), (210, 74)], fill=c); g.rectangle([228, 72, 236, 118], fill=c); g.rectangle([206, 116, 258, 126], fill=c)
yer('kirilir', 184, 264, 150, 75, kirilir)
def acil(g, W, H): g.rectangle([0, 0, W, H], fill='#2f7a57'); g.text((W * .60, H / 2), 'Acil çıkış', font=F(50), fill='#f2f4ee', anchor='mm'); g.rectangle([34, 24, 78, H - 24], fill='#f2f4ee'); g.polygon([(92, H / 2 - 16), (122, H / 2), (92, H / 2 + 16)], fill='#f2f4ee')
yer('acil', 338, 264, 250, 62, acil)
def toplan(g, W, H):
    g.rectangle([0, 0, W, H], fill='#2f7a57'); c = '#f2f4ee'; q = 46
    for sx in (0, 1):
        for sy in (0, 1): X, Y = 40 + sx * (W - 80), 40 + sy * (H * .72 - 60); d = 1 if sx == 0 else -1; e = 1 if sy == 0 else -1; g.line([X, Y, X + d * q, Y + e * q], fill=c, width=14); g.polygon([(X + d * (q + 20), Y + e * (q + 20)), (X + d * (q - 14), Y + e * (q + 12)), (X + d * (q + 12), Y + e * (q - 14))], fill=c)
    for i, dx in enumerate((-34, 0, 34)): X = W / 2 + dx; Y = H * .32 + (0 if i == 1 else 10); g.ellipse([X - 12, Y - 34, X + 12, Y - 10], fill=c); g.rounded_rectangle([X - 15, Y - 6, X + 15, Y + 44], 8, fill=c)
    g.text((W / 2, H * .76), 'Acil durum', font=F(32), fill=c, anchor='mm'); g.text((W / 2, H * .89), 'toplanma bölgesi', font=F(28), fill=c, anchor='mm')
yer('toplan', 832, 176, 160, 200, toplan)
def yazi(t, zemin, renk, s): 
    def f(g, W, H): g.rectangle([0, 0, W, H], fill=zemin); g.text((W / 2, H / 2), t, font=F(s), fill=renk, anchor='mm')
    return f
yer('uretim', 0, 344, 330, 66, yazi('Üretim salonu', '#e6e5df', '#355f52', 74)); yer('sevk', 334, 344, 330, 66, yazi('Sevkiyat', '#e6e5df', '#355f52', 74)); yer('guvenlik', 0, 414, 330, 66, yazi('Güvenlik', '#e6e5df', '#355f52', 74)); yer('hos', 334, 414, 490, 66, yazi('Hoş geldiniz', '#e6e5df', '#355f52', 78))
def kurul(g, W, H):
    g.rectangle([0, 0, W, H], fill='#e9e8e2'); g.rectangle([0, 0, W, 54], fill='#355f52'); g.text((W / 2, 27), 'Önce iş güvenliği', font=F(34), fill='#f2f4ee', anchor='mm')
    for i in range(4): X = 24 + i * (W - 40) / 4; g.rectangle([X, 80, X + W / 4 - 26, H - 24], fill='#fbfbf8', outline='#b9bcb8', width=2); [g.line([X + 14, 104 + j * 20, X + W / 4 - 50 - (j * 17) % 40, 104 + j * 20], fill='#a9aeac', width=4) for j in range(3)]; [g.rectangle([X + 16 + j * 20, H - 40 - (j * 37 + i * 23) % 70, X + 30 + j * 20, H - 40], fill=['#6f9b88', '#c7a64b', '#5f8199'][j % 3]) for j in range(4)]
yer('kurul', 0, 484, 380, 180, kurul)
def boy(t):
    def f(g, W, H): g.rectangle([0, 0, W, H], fill='#e6e5df'); g.text((W / 2, H / 2), t, font=F(150), fill='#8d9896', anchor='mm')
    return f
for i, t in enumerate('A1 A2 B1 B2'.split()): yer(t, 384 + i * 132, 484, 128, 100, boy(t))
def yangin(g, W, H): g.rectangle([0, 0, W, H], fill='#a8322a'); c = '#f3f1ec'; g.rounded_rectangle([W * .36, H * .30, W * .64, H * .86], 16, fill=c); g.rectangle([W * .44, H * .18, W * .56, H * .3], fill=c); g.line([W * .5, H * .2, W * .74, H * .26], fill=c, width=8)
yer('yangin', 384, 588, 70, 76, yangin)
def bayrak(g, W, H):   # 2:3; ay ve yıldız resmî orana göre
    G = H; g.rectangle([0, 0, W, H], fill='#c8202c'); r = G * .25; X, Y = G * .5, G / 2; g.ellipse([X - r, Y - r, X + r, Y + r], fill='#fbfaf7'); r2 = G * .2; X2 = X + G * .0625; g.ellipse([X2 - r2, Y - r2, X2 + r2, Y + r2], fill='#c8202c'); a = X2 - r2 + G * .333; R5 = G * .125; cx = a + R5; g.polygon([(cx - (R5 if i % 2 == 0 else R5 * .382) * math.cos(math.pi * i / 5), Y - (R5 if i % 2 == 0 else R5 * .382) * math.sin(math.pi * i / 5)) for i in range(10)], fill='#fbfaf7')
yer('yemek', 310, 670, 490, 66, yazi('Yemekhane', '#e6e5df', '#355f52', 78)); yer('bayrak', 0, 670, 300, 200, bayrak); w.rectangle([1920, 1920, 2047, 2047], fill=(255, 255, 255)); E['ak'] = [.97, .97, .97, .97]
def menu(g, W, H):
    g.rectangle([0, 0, W, H], fill='#23302b'); g.text((W / 2, 28), 'Günün menüsü', font=F(38), fill='#e9e6d8', anchor='mm'); g.line([40, 54, W - 40, 54], fill='#6fae7c', width=4)
    for i, t in enumerate(('Mercimek çorbası', 'İzmir köfte', 'Pirinç pilavı', 'Cacık')): g.text((W / 2, 88 + i * 44), t, font=F(32, False), fill='#dfe3da', anchor='mm')
def andon(g, W, H):
    g.rectangle([0, 0, W, H], fill='#15191b'); g.text((24, 30), 'Hat 3', font=F(44), fill='#e8ebe6', anchor='lm'); g.ellipse([W - 70, 10, W - 26, 54], fill='#57b56a')
    for i, (t, v, c) in enumerate((('Hedef', '48', '#e8ebe6'), ('Yapılan', '45', '#6fd083'), ('Verim', '%94', '#e6bf4c'))): g.text((24, 96 + i * 60), t, font=F(36, False), fill='#a9b2b0', anchor='lm'); g.text((W - 30, 96 + i * 60), v, font=F(54), fill=c, anchor='rm')
def karsila(g, W, H):
    for y in range(H): k = y / H; g.line([0, y, W, y], fill=(int(26 + 20 * k), int(128 - 30 * k), int(112 + 40 * k)))
    g.text((W / 2, H * .40), 'Hoş geldiniz', font=F(72), fill='#f2f6f1', anchor='mm'); g.text((W / 2, H * .68), 'Lütfen ziyaretçi kartınızı takın', font=F(32, False), fill='#dcebe4', anchor='mm')
def kazasiz(g, W, H):
    g.rectangle([0, 0, W, H], fill='#2f7a57'); g.text((W / 2, 40), 'Kazasız gün', font=F(52), fill='#f2f4ee', anchor='mm')
    for i, t in enumerate('412'): X = W / 2 - 170 + i * 118; g.rounded_rectangle([X, 84, X + 104, H - 24], 10, fill='#16191a'); g.text((X + 52, (84 + H - 24) / 2), t, font=F(130), fill='#f0c64a', anchor='mm')
def cikis(g, W, H): g.rectangle([0, 0, W, H], fill='#a8221d'); g.text((W / 2, H / 2), 'ÇIKIŞ', font=F(62), fill='#ffece6', anchor='mm')
def kahve(g, W, H): g.rectangle([0, 0, W, H], fill='#2b2320'); g.text((W / 2, H / 2), 'Kahve · Tost · Simit', font=F(50), fill='#ecd9b4', anchor='mm')
def modul(g, W, H):
    g.rectangle([0, 0, W, H], fill='#e2e2dd'); g.rectangle([0, 0, W, 16], fill='#6f9c7c')
    for i in range(6):
        for j in range(3): x, y = 8 + j * W / 3, 26 + i * (H - 30) / 6; g.rectangle([x, y, x + W / 3 - 14, y + (H - 30) / 6 - 8], outline='#c3c6c2', width=2); g.rectangle([x + 14, y + 12, x + 44, y + 38], fill='#6d7476'); g.rectangle([x + 26, y + 6, x + 32, y + 26], fill='#8d5a54'); [g.ellipse([x + 60 + q * 22, y + 16, x + 74 + q * 22, y + 30], fill=c) for q, c in enumerate(('#9bb7a1', '#c4b88f'))]
def tarih(g, W, H):
    g.rectangle([0, 0, W, H], fill='#e4edf2'); g.text((30, 34), 'Yolculuğumuz', font=F(36), fill='#4a5a5e', anchor='lm')
    for i in range(16): x = 24 + i * (W - 60) / 16; g.rectangle([x, H * .55 + (i * 37 % 5 - 2) * 7, x + (W - 60) / 16 - 6, H * .55 + (i * 37 % 5 - 2) * 7 + 34], fill=['#57a35c', '#79bd6f', '#8fb0cf'][i % 3])
yer('menu', 310, 740, 200, 130, menu); yer('andon', 514, 740, 240, 130, andon); yer('karsila', 0, 874, 300, 146, karsila); yer('kazasiz', 304, 874, 250, 146, kazasiz); yer('cikis', 558, 874, 130, 50, cikis); yer('kahve', 558, 928, 330, 48, kahve); yer('modul', 758, 740, 200, 180, modul); yer('tarih', 470, 590, 330, 76, tarih)
im.save(f'{D}/f_etiket.webp', quality=90, method=6); json.dump(E, open(f'{D}/etiket.json', 'w')); print(len(E))
