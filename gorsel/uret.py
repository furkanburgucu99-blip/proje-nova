"""Tahta, pul ve kapak görsellerini üretir: python gorsel.py <çıktı klasörü>. Gerekenler: numpy scipy pillow"""
import sys, numpy as np
from scipy.ndimage import gaussian_filter as blur, map_coordinates, zoom, distance_transform_edt as edt
from PIL import Image, ImageDraw
OUT = sys.argv[1]; rng = np.random.default_rng(11); S = 2                      # birim başına piksel
L = np.array([-.42, -.55, .72]); L = L / np.linalg.norm(L)
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)]) / 255.
lin = lambda c: c ** 2.2
def noise(h, w, sy, sx, oct=4):
    out = np.zeros((h, w)); a = 1; t = 0
    for _ in range(oct):
        ny, nx = max(4, int(h / sy) + 4), max(4, int(w / sx) + 4); g = rng.standard_normal((ny, nx))
        y = np.linspace(1, ny - 3, h) if h / sy + 3 >= ny - 4 else np.arange(h) / sy + 1
        yy, xx = np.meshgrid(np.arange(h) / sy + 1, np.arange(w) / sx + 1, indexing='ij')
        out += a * map_coordinates(g, [yy, xx], order=1, mode='nearest') if min(sy, sx) < 2 else a * map_coordinates(g, [yy, xx], order=3, mode='nearest')
        t += a * a; a *= .55; sy = max(1, sy / 2); sx = max(1, sx / 2)
    return out / t ** .5
def wood(h, w, dark, light, vertical=True, rings=9, pore=.5, figure=.25):
    """damar boyunca uzayan lifler, yıllık halkalar, gözenekler"""
    H, W = (h, w) if vertical else (w, h)
    x = np.arange(W)[None, :] / W; warp = noise(H, W, 420, 130, 3) * .10 + noise(H, W, 900, 300, 2) * .12
    r = (x + warp) * rings; ring = .5 + .5 * np.sin(2 * np.pi * r + 1.3 * np.sin(2 * np.pi * r)); ring = ring ** 1.6
    fib = noise(H, W, 260, 2.2, 3); fine = noise(H, W, 90, 1.1, 2); fig = noise(H, W, 26, 160, 2)
    v = .48 + .26 * (ring - .5) + .11 * fib + .05 * fine + figure * .16 * fig
    p = noise(H, W, 34, 1.1, 1) + .5 * fib; pores = np.clip((p - 1.75) * 1.6, 0, 1) * pore
    v = np.clip(v, 0, 1)[..., None]; c = lin(hexc(dark)) * (1 - v) + lin(hexc(light)) * v
    c = c * (1 - .62 * pores[..., None]); hgt = fine * .05 - pores * .5
    return (c, hgt) if vertical else (np.swapaxes(c, 0, 1), hgt.T)
def shade(col, hgt, k=1., spec=.10, gloss=26, amb=.42):
    gy, gx = np.gradient(hgt * k); n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    d = np.clip(n @ L, 0, 1); hv = L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); s = np.clip(n @ hv, 0, 1) ** gloss
    return col * (amb + (1 - amb) * d / L[2])[..., None] + spec * s[..., None] * np.array([1, .96, .88]) * (.6 if gloss < 40 else 1)
def poly(h, w, pts):
    m = Image.new('L', (w * 3, h * 3)); ImageDraw.Draw(m).polygon([(x * S * 3, y * S * 3) for x, y in pts], fill=255)
    return np.asarray(m.resize((w, h), Image.LANCZOS)) / 255.
def rrect(h, w, x, y, a, b, r):
    yy, xx = np.mgrid[0:h, 0:w]; X = np.abs((xx + .5) / S - x - a / 2) - a / 2 + r; Y = np.abs((yy + .5) / S - y - b / 2) - b / 2 + r
    return np.hypot(np.clip(X, 0, None), np.clip(Y, 0, None)) + np.minimum(np.maximum(X, Y), 0) - r       # işaretli uzaklık
def star(h, w, cx, cy, R, rot=0):
    yy, xx = np.mgrid[0:h, 0:w]; x = (xx + .5) / S - cx; y = (yy + .5) / S - cy
    sq = lambda a: np.maximum(np.abs(x * np.cos(a) + y * np.sin(a)), np.abs(-x * np.sin(a) + y * np.cos(a)))
    return np.minimum(sq(rot), sq(rot + np.pi / 4)) - R * .72
mix = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]
aa = lambda d, s=.5: np.clip(.5 - d / s, 0, 1)
def pearl(h, w):
    a = noise(h, w, 34, 60, 4); b = noise(h, w, 18, 22, 3); ph = a * 2.2 + b
    c = np.dstack([.83 + .06 * np.sin(ph), .85 + .05 * np.sin(ph + 2.0), .83 + .07 * np.sin(ph + 4.1)]); return lin(np.clip(c, 0, 1)) * (1 + .10 * b[..., None])
def brass(h, w, d, r=2.2):
    """d: işaretli uzaklık; yuvarlatılmış kenarlı parlak pirinç"""
    z = np.sqrt(np.clip(1 - np.clip(1 + d / r, 0, 1) ** 2, 0, 1)) * r * S; gy, gx = np.gradient(blur(z, .6)); t = -gx * .5 - gy * .8
    e = .42 + .5 * np.tanh(-t * 1.4 * -1) * .8 + .10 * noise(h, w, 2, 60, 2) * .4
    lo, hi = lin(hexc('#5d3c10')), lin(hexc('#f6da94')); e = np.clip(e, 0, 1)[..., None]; return lo * (1 - e) + hi * e
def save(c, name, q=84, alpha=None):
    c = np.clip(c, 0, None); c = c / (1 + .10 * c); a = (np.clip(c, 0, 1) ** (1 / 2.2) * 255 + rng.random(c.shape[:2])[..., None] * .8).astype('uint8')
    if alpha is not None: a = np.dstack([a, (np.clip(alpha, 0, 1) * 255).astype('uint8')])
    Image.fromarray(a).save(f'{OUT}/{name}.webp', quality=q, method=6)

def tahta(HH):
    h, w = HH * S, 800 * S; mid = HH / 2
    ch, hh = wood(h, w, '#2b130a', '#7a4524', False, 7); cv, hv = wood(h, w, '#2b130a', '#74401f', True, 11)
    yy, xx = np.mgrid[0:h, 0:w] / S; edge = np.minimum(yy, HH - yy) < np.minimum(xx, 800 - xx)       # gönyeli köşe
    e = edge & (np.minimum(yy, HH - yy) < 14); c = np.where(e[..., None], ch, cv); g = np.where(e, hh, hv) * .5
    wells = [rrect(h, w, 14, 14, 348, HH - 28, 2), rrect(h, w, 390, 14, 348, HH - 28, 2)]; trays = [rrect(h, w, 745, 14, 48, mid - 22, 3), rrect(h, w, 745, mid + 8, 48, mid - 22, 3)]
    out = rrect(h, w, 0, 0, 800, HH, 9); holes = np.minimum.reduce(wells + trays)
    lip = np.clip(np.minimum(-out, holes) / 5, 0, 1); g = g + np.sqrt(1 - (1 - lip) ** 2) * 5 * S * .55           # pahlı kenarlar
    seam = np.abs(np.minimum(yy, HH - yy) - np.minimum(xx, 800 - xx)) * ((np.minimum(yy, HH - yy) < 14) & (np.minimum(xx, 800 - xx) < 14)); seam = np.where((np.minimum(yy, HH - yy) < 14) & (np.minimum(xx, 800 - xx) < 14), np.exp(-(seam / .5) ** 2), 0)
    c = c * (1 - .55 * seam[..., None]); base = shade(c, g, 1, .16, 34)
    # iki kapağın birleştiği orta çizgi
    base *= (1 - .75 * np.exp(-((xx - 376) / .7) ** 2) * (np.abs(xx - 376) < 6))[..., None]
    # zemin ve kakma üçgenler
    f, fh = wood(h, w, '#8d5f33', '#c79a63', True, 13, .45, .5)
    for fx in (0, 1):
        for col in range(6):
            for top in (1, 0):
                x = (20 if fx == 0 else 396) + col * 56; b = 14 if top else HH - 14; tip = mid - 38 if HH < 600 else min(mid - 62, 290); tip = tip if top else HH - tip; dk = (col % 2 == 0) == bool(top)
                key = [(x + 2, b), (x + 54, b), (x + 28, tip)]; s = 1 if top else -1; inner = [(x + 4.2, b), (x + 51.8, b), (x + 28, tip - s * 10)]
                y0, y1 = sorted([int(b * S), int(tip * S)]); x0, x1 = int(x * S), int((x + 56) * S); hhh, ww = y1 - y0, x1 - x0
                t, th = wood(hhh, ww, '#3d0f0c' if dk else '#b58a50', '#8c2f22' if dk else '#e2c189', True, 2.5 + rng.random() * 2, .35 if dk else .16, .6)
                sl = (slice(y0, y1), slice(x0, x1)); mk = poly(h, w, key)[sl]; mi = poly(h, w, inner)[sl]
                line = np.broadcast_to(lin(hexc('#1b0d07')) if not dk else lin(hexc('#e6cf9c')), t.shape)
                f[sl] = mix(f[sl], line, mk); f[sl] = mix(f[sl], t, mi); fh[sl] = fh[sl] * (1 - mi) + th * mi
    f = shade(f, fh * .8, 1, .075, 18, .5)
    deep = np.minimum.reduce(trays) < 0; dk, dh = wood(h, w, '#160a06', '#3a1d10', True, 9); f = np.where(deep[..., None], shade(dk, dh, 1, .04, 18), f)
    # çerçevenin düşürdüğü yumuşak gölge ve köşe kararması
    solid = (holes > 0).astype(float); sh = np.zeros_like(solid)
    for k in (2, 5, 9, 14, 20): sh = np.maximum(sh, np.roll(blur(solid, k * .55), (int(k * .9), int(k * .75)), (0, 1)) * (1 - k / 34))
    occ = blur(solid, 26) * .9 + blur(solid, 7) * .5; f *= (1 - .74 * np.clip(sh, 0, 1))[..., None] * (1 - .42 * np.clip(occ, 0, 1))[..., None]
    img = mix(base, f, aa(holes))
    # kenar kakması: pirinç fitil, çerçevede sedef baklavalar
    for d in wells + trays: img = mix(img, brass(h, w, np.abs(d + -1.1) - .8, 1.), aa(np.abs(d - 1.1) - .75))
    pr = pearl(h, w) * 1.0; dia = np.full((h, w), 9.)
    for y in (7,  HH - 7):
        for x in np.arange(30, 372, 21.5): dia = np.minimum(dia, np.minimum.reduce([(np.abs(xx - q) * .62 + np.abs(yy - y)) - 2.9 for q in (x, 752 - x)]))
    img = mix(img, np.broadcast_to(lin(hexc('#140a06')), img.shape), aa(dia - .8)); img = mix(img, pr, aa(dia))
    # pirinç menteşeler
    for y in (HH * .13, HH * .87 - 52):
        d = rrect(h, w, 365, y, 22, 52, 3); shd = blur(aa(d), 5); img *= (1 - .55 * np.roll(shd, (5, 4), (0, 1)))[..., None]
        img = mix(img, brass(h, w, d), aa(d)); pin = np.abs(xx - 376) - 2.6; inb = aa(np.maximum(pin, d + 1)); roll = np.clip((xx - 376) / 2.6, -1, 1); cc = .22 + .75 * np.exp(-((roll + .35) / .4) ** 2)
        knob = 1 - .6 * np.exp(-((((yy - y) % 10.4) - 5.2) / .6) ** 2); img = mix(img, lin(hexc('#f0cd80')) * (cc * knob)[..., None], inb)
        for sy in (y + 9, y + 43):
            for sx in (369, 383): q = np.hypot(xx - sx, yy - sy) - 1.7; img = mix(img, lin(hexc('#7b5418')) * (.7 + .5 * np.clip((yy - sy + xx - sx) / 3, -1, 1))[..., None], aa(q)); img = mix(img, np.broadcast_to(lin(hexc('#2c1a05')), img.shape), aa(np.maximum(q + .3, np.abs(yy - sy - (xx - sx) * .5) - .35)))
    save(img, f'tahta-{HH}', 82, aa(out))

def pullar():
    """8 pul (4 açık, 4 koyu) + 2 yan görünüş, 176 piksellik karolar"""
    T = 176; k = 3; N = T * k; sheet = np.zeros((T, T * 10, 4)); yy, xx = (np.mgrid[0:N, 0:N] + .5) / N * 2 - 1; r = np.hypot(xx, yy) * 1.06
    prof = lambda r: (1 - np.clip((r - .90) / .10, 0, 1) ** 2.2) * .115 - .050 * np.exp(-((r - .80) / .022) ** 2) - .062 * np.clip((.735 - r) / .05, 0, 1) - .035 * np.exp(-((r - .46) / .02) ** 2) - .022 * np.exp(-((r - .40) / .014) ** 2) + .020 * np.clip((.36 - r) / .1, 0, 1)
    for p in (0, 1):
        for v in range(4):
            col, hg = wood(N, N, *(('#dccba8', '#fffaf0') if p == 0 else ('#0a0605', '#3d2820')), True, 5 + v, .22 if p == 0 else .5, .4); a = v * 97 + 20
            z = prof(r) * N / 2 * .85; c = col if p == 0 else col * 1.0
            ao = 1 - .45 * np.exp(-((r - .80) / .035) ** 2) - .30 * np.exp(-((r - .46) / .03) ** 2) - .22 * np.exp(-((r - .74) / .03) ** 2)
            im = shade(c * ao[..., None], blur(z + hg * .5, 1.4), 1., .34 if p == 0 else .42, 46, .40)
            soft = np.exp(-(((xx + .33) / .42) ** 2 + ((yy + .42) / .26) ** 2)); im += soft[..., None] * (.10 if p == 0 else .055) * np.array([1, .98, .94])
            al = aa((r - .985) * N / 2, 3)
            sheet[:, T * (p * 4 + v):T * (p * 4 + v + 1), :3] = im.reshape(T, k, T, k, 3).mean((1, 3)); sheet[:, T * (p * 4 + v):T * (p * 4 + v + 1), 3] = al.reshape(T, k, T, k).mean((1, 3))
        col, hg = wood(N, N, *(('#cdb88e', '#fbf1da') if p == 0 else ('#0b0706', '#422c22')), False, 4, .3)
        X = np.abs(xx) * 25; Y = np.abs(yy) * 25; d = np.hypot(np.clip(X - 18.4, 0, None), np.clip(Y - 3.0, 0, None)) - 2.7; u = np.clip(yy * 25 / 5.7, -1, 1)
        lum = .34 + .85 * np.exp(-((u + .45) / .42) ** 2) - .25 * np.clip(u, 0, 1) - .35 * np.exp(-((u) / .10) ** 2); lum = lum * (1 - .45 * np.clip((X - 15) / 6, 0, 1) ** 2)
        im = col * lum[..., None] + (.12 if p == 0 else .07) * np.exp(-((u + .5) / .16) ** 2)[..., None]
        sheet[:, T * (8 + p):T * (9 + p), :3] = im.reshape(T, k, T, k, 3).mean((1, 3)); sheet[:, T * (8 + p):T * (9 + p), 3] = aa(d, .3).reshape(T, k, T, k).mean((1, 3))
    save(sheet[..., :3], 'pullar', 90, sheet[..., 3])

def kapak():
    """Kapalı kutunun kapağı: ceviz üstünde sedef sekiz köşeli yıldız"""
    global S; S = 3; W, HH = 430, 230; h, w = HH * S, W * S; yy, xx = (np.mgrid[0:h, 0:w] + .5) / S
    c, g = wood(h, w, '#2a1209', '#87502b', False, 5, .5, .7); g = g * .5; cx, cy = W / 2, 112; dark = np.broadcast_to(lin(hexc('#120806')), c.shape); pr = pearl(h, w); mp, _ = wood(h, w, '#c99a55', '#f0d49a', True, 9, .1); rd, _ = wood(h, w, '#3d0f0c', '#8c2f22', True, 9, .3)
    im = c.copy(); inl = lambda im, col, d: mix(mix(im, dark, aa(d - .7)), col, aa(d))
    for R, col in ((86, mp), (81, c * .75), (62, pr), (55, rd), (40, mp), (36, pr * .97)): im = inl(im, col, star(h, w, cx, cy, R, 0))
    ang = np.arctan2(yy - cy, xx - cx); rr = np.hypot(xx - cx, yy - cy)
    cut = np.abs(((ang / (np.pi / 8)) + .5) % 1 - .5) * rr * np.pi / 8 - .35; im = mix(im, dark, aa(np.maximum(cut, star(h, w, cx, cy, 36, 0))))
    im = inl(im, mp, rr - 9); im = inl(im, rd, rr - 5.6)
    for s in (-1, 1):
        for i in range(12):
            x = cx + s * (98 + i * 10.6); im = inl(im, pr if i % 2 == 0 else mp, np.abs(xx - x) * .8 + np.abs(yy - cy) - (3.8 if i % 2 == 0 else 2.2))
    for y in (18, 206): im = mix(im, lin(hexc('#e8c98d')) * np.ones_like(im), aa(np.abs(yy - y) - .5)); im = mix(im, dark, aa(np.abs(np.abs(yy - y) - 1.1) - .5))
    im = shade(im, g, 1, .12, 26, .46); im *= (.80 + .62 * np.exp(-(((xx - 130) / 190) ** 2 + ((yy - 40) / 120) ** 2)))[..., None]
    lip = np.clip((HH - yy) / 9, 0, 1); im *= (.25 + .75 * lip)[..., None]; im += (.20 * np.exp(-((HH - yy - 9) / 1.2) ** 2))[..., None] * lin(hexc('#d79a62'))
    save(im, 'kapak', 84)
def kareli(ad):
    """800x800 kareli tahta: 36 birim çerçeve, 91 birimlik kareler"""
    N = 800 * S; yy, xx = (np.mgrid[0:N, 0:N] + .5) / S; M, Q = 36, 91; chess = ad == 'satranc'
    ch, hh = wood(N, N, '#2b130a', '#7a4524', False, 7); cv, hv = wood(N, N, '#2b130a', '#74401f', True, 11)
    dy, dx = np.minimum(yy, 800 - yy), np.minimum(xx, 800 - xx); e = dy < dx; c = np.where(e[..., None], ch, cv); g = np.where(e, hh, hv) * .5
    hole = rrect(N, N, M, M, 728, 728, 1); out = rrect(N, N, 0, 0, 800, 800, 9); lip = np.clip(np.minimum(-out, hole) / 6, 0, 1); g = g + np.sqrt(1 - (1 - lip) ** 2) * 6 * S * .55
    c = c * (1 - .5 * np.exp(-((dy - dx) / .7) ** 2) * (hole > 0))[..., None]; base = shade(c, g, 1, .15, 34)
    f = np.zeros((N, N, 3)); fh = np.zeros((N, N)); T = Q * S
    pools = [wood(T * 5, T * 5, *k, True, 5 + i, .22, .5) for i, k in enumerate([('#b98d54', '#ecd2a0'), ('#c0945a', '#e8ca94')] if chess else [('#94643a', '#c9965e'), ('#8d5e35', '#c28f58')])]
    darks = [wood(T * 5, T * 5, *k, True, 5 + i, .4, .5) for i, k in enumerate([('#613418', '#a06a44'), ('#5b3016', '#98623e')])]
    for r in range(8):
        for k in range(8):
            dark = chess and (r + k) % 2 == 1; w, wh = (darks if dark else pools)[rng.integers(2)]; a, b = rng.integers(0, T * 4, 2); t, th = w[a:a + T, b:b + T], wh[a:a + T, b:b + T]
            if not chess and (r + k) % 2: t, th = np.swapaxes(t, 0, 1), th.T
            sl = (slice((M + r * Q) * S, (M + r * Q) * S + T), slice((M + k * Q) * S, (M + k * Q) * S + T)); f[sl] = t * (.94 + .12 * rng.random()); fh[sl] = th
    u, v = np.abs((xx - M + Q / 2) % Q - Q / 2), np.abs((yy - M + Q / 2) % Q - Q / 2); line = np.minimum(u, v)
    f = f * (1 - (.45 if chess else 0) * np.exp(-(line / .5) ** 2))[..., None]; f = shade(f, fh * .7, 1, .075, 18, .5)
    if not chess:                                                  # damada tek renk zemin, koyu kakma çizgiler ve düğümler
        f = mix(f, np.broadcast_to(lin(hexc('#23100a')), f.shape), aa(line - 1.15)); f = mix(f, brass(N, N, line - .5, .9) * .8, aa(line - .45))
        knot = u + v; f = mix(f, np.broadcast_to(lin(hexc('#23100a')), f.shape), aa((knot - 8.2) * .7)); f = mix(f, pearl(N, N), aa((knot - 6.2) * .7))
    solid = (hole > 0).astype(float); sh = np.zeros_like(solid)
    for k in (2, 5, 9, 13): sh = np.maximum(sh, np.roll(blur(solid, k * .55), (int(k * .9), int(k * .75)), (0, 1)) * (1 - k / 26))
    f *= (1 - .6 * np.clip(sh, 0, 1))[..., None] * (1 - .3 * np.clip(blur(solid, 22), 0, 1))[..., None]
    img = mix(base, f, aa(hole)); img = mix(img, brass(N, N, np.abs(hole - 1.4) - 1., 1.2), aa(np.abs(hole - 1.4) - .95))
    pr = pearl(N, N); dk = np.broadcast_to(lin(hexc('#140a06')), img.shape)
    for cx in (18, 782):
        for cy in (18, 782): d = star(N, N, cx, cy, 11); img = mix(mix(img, dk, aa(d - .8)), pr, aa(d))
    save(img, ad, 82, aa(out))

def taslar():
    """satranç taşları (şah vezir kale fil at piyon) ve dama: üç boyutlu biçimler ışın izlemeyle çizilir"""
    T, A = 200, 2; N = T * A; ph = np.radians(27); up = np.array([0, np.cos(ph), np.sin(ph)]); view = np.array([0, np.sin(ph), -np.cos(ph)]); right = np.array([1., 0, 0])   # y yukarı, z bize doğru
    view = np.array([0, -np.sin(ph), -np.cos(ph)]); up = np.array([0, np.cos(ph), -np.sin(ph)]); LT = np.array([-.55, .75, .62]); LT = LT / np.linalg.norm(LT)
    G = 400                                                        # profil ızgarası: birim başına piksel
    def field(pts, w, h, ox=0.):
        m = Image.new('L', (int(w * G), int(h * G))); ImageDraw.Draw(m).polygon([((x + ox) * G, y * G) for x, y in pts], fill=255); m = np.asarray(m) > 127
        return (edt(~m) - edt(m)) / G
    def spline(p, n=14):                                           # yumuşak profil; aynı nokta iki kez yazılırsa köşe kalır
        out = []
        for i in range(len(p) - 1):
            a, b, c, d = (np.array(p[j]) for j in (max(i - 1, 0), i, i + 1, min(i + 2, len(p) - 1)))
            for t in np.linspace(0, 1, n, endpoint=False): out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
        return out + [tuple(p[-1])]
    foot = lambda R: [(0, .02), (0, .02), (R * .97, .02), (R * .97, .02), (R, .05), (R * .98, .085), (R * .90, .10), (R * .90, .10), (R * .92, .125), (R * .84, .165), (R * .66, .20), (R * .60, .215), (R * .62, .23)]
    prof = {
      'p': foot(.235) + [(.115, .29), (.085, .38), (.080, .435), (.080, .435), (.145, .445), (.145, .47), (.085, .485), (.085, .485), (.125, .53), (.138, .59), (.115, .655), (.06, .69), (0, .70), (0, .70)],
      'r': foot(.265) + [(.165, .29), (.140, .40), (.140, .50), (.150, .53), (.150, .53), (.205, .545), (.205, .575), (.180, .585), (.180, .585), (.200, .61), (.205, .74), (.205, .74), (.135, .74), (.135, .74), (.130, .67), (0, .67), (0, .67)],
      'b': foot(.255) + [(.135, .30), (.095, .42), (.085, .53), (.085, .53), (.160, .545), (.160, .570), (.100, .585), (.100, .585), (.110, .60), (.148, .66), (.140, .74), (.085, .83), (.030, .87), (.030, .87), (.045, .895), (.038, .925), (0, .94), (0, .94)],
      'q': foot(.275) + [(.150, .31), (.105, .44), (.095, .58), (.095, .58), (.175, .595), (.175, .62), (.110, .635), (.110, .635), (.105, .66), (.130, .75), (.190, .845), (.190, .845), (.165, .85), (.120, .80), (.110, .81), (.085, .865), (.040, .89), (.040, .89), (.050, .92), (.035, .955), (0, .965), (0, .965)],
      'k': foot(.280) + [(.155, .32), (.112, .45), (.100, .61), (.100, .61), (.182, .625), (.182, .65), (.115, .665), (.115, .665), (.112, .69), (.140, .78), (.165, .855), (.165, .855), (.150, .875), (.080, .905), (.035, .915), (.035, .915), (.030, .93), (0, .93), (0, .93)],
      'n': foot(.265) + [(.180, .245), (.170, .27), (0, .275), (0, .275)] }
    head = [(-.02, .25), (-.17, .25), (-.175, .30), (-.155, .37), (-.10, .43), (-.045, .49), (-.03, .53), (-.05, .545), (-.10, .53), (-.150, .495), (-.195, .475), (-.235, .485), (-.255, .52), (-.245, .56), (-.215, .60), (-.185, .655), (-.160, .715), (-.125, .765), (-.085, .80), (-.075, .845), (-.055, .885), (-.025, .85), (.005, .815), (.065, .785), (.125, .73), (.165, .65), (.185, .55), (.185, .43), (.175, .33), (.170, .25), (-.02, .25)]
    hs = blur(field(spline(head, 8), .8, 1.1, .4), 1.2)
    fields = {k: blur(field(spline(v), .5, 1.1), .8) for k, v in prof.items()}
    look = lambda F, x, y: map_coordinates(F, [np.clip(y * G, 0, F.shape[0] - 1), np.clip(x * G, 0, F.shape[1] - 1)], order=1) + np.clip(-y, 0, None)
    def sdf(k, P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; r = np.hypot(x, z); d = look(fields[k], r, y)
        if k == 'r':
            a = np.arctan2(z, x) + .26; seg = (a / (np.pi / 3)) % 1 - .5; cut = np.maximum(np.abs(seg) * r * np.pi / 3 - .030, .685 - y); d = np.maximum(d, -cut)
        if k == 'b':
            c, s = np.cos(.62), np.sin(.62); X, Y = x - .075, y - .735; d = np.maximum(d, -np.maximum(np.abs(X * s - Y * c * -1 * -1) - .013, -(X * c + Y * s) - .02))
        if k == 'q':
            a = np.arctan2(z, x); seg = ((a / (2 * np.pi / 9)) % 1 - .5) * 2 * np.pi / 9; bx = np.cos(seg) * r - .195; bz = np.sin(seg) * r; d = np.maximum(d, -(np.sqrt(((np.abs(seg) - np.pi / 9) * .19) ** 2 + (y - .862) ** 2) - .032))
        if k == 'k':
            bar = lambda hx, hy, cy: np.maximum.reduce([np.abs(x) - hx - .25 * np.abs(y - cy) * (hy > hx) - .22 * np.abs(x) * 0, np.abs(y - cy) - hy, np.abs(z) - .019]); d = np.minimum(d, np.minimum(bar(.019, .062, .985), bar(.055, .017, .995)) - .006)
        if k == 'n':
            h = map_coordinates(hs, [np.clip(y * G, 0, hs.shape[0] - 1), np.clip((x + .4) * G, 0, hs.shape[1] - 1)], order=1) + np.clip(.235 - y, 0, None)
            fat = .118 - .055 * np.clip((y - .30) / .55, 0, 1) + .012 * np.exp(-(((x + .05) / .07) ** 2 + ((y - .60) / .08) ** 2)); rim = np.clip(-h / .085, 0, 1); w = fat * np.sqrt(np.clip(1 - (1 - rim) ** 2, 0, 1))
            mane = np.clip((x - .045 + (y - .5) * .12) / .05, 0, 1) * np.clip((y - .33) / .05, 0, 1); w = w - .011 * mane * (.5 + .5 * np.sin(62 * (y + .75 * x)))
            w = w - .020 * np.exp(-(((x + .105) / .016) ** 2 + ((y - .690) / .013) ** 2)) + .010 * np.exp(-(((x + .105) / .034) ** 2 + ((y - .690) / .030) ** 2)) - .014 * np.exp(-(((x + .222) / .012) ** 2 + ((y - .535) / .012) ** 2))
            w = w - .013 * np.exp(-((y - .512 - .25 * (x + .2)) / .007) ** 2) * (x < -.13) - .012 * np.exp(-((x + .04 - .5 * (y - .60) ** 2 * 6) / .012) ** 2) * np.exp(-((y - .60) / .075) ** 2)
            d = np.minimum(d, np.maximum(h, np.abs(z) - w) * .62)
        return d


    def draw(k, dark):
        u = ((np.arange(N) + .5) / N - .5) * 1.10; X, Y = np.meshgrid(u, -u); O = X[..., None] * right + (Y + .415)[..., None] * up - 2.2 * view; t = np.zeros((N, N)) + 1.4; alive = np.ones((N, N), bool); hit = np.zeros((N, N), bool); near = np.full((N, N), 9.)
        for _ in range(110):
            P = O[alive] + t[alive][:, None] * view; d = sdf(k, P); nn = near[alive]; near[alive] = np.minimum(nn, d); done = d < .0009; tt = t[alive] + np.where(done, 0, d * .8); idx = np.argwhere(alive); hit[tuple(idx[done].T)] = True; t[alive] = tt; keep = ~done & (tt < 3.4); alive[tuple(idx[~keep].T)] = False
            if not alive.any(): break
        P = O + t[..., None] * view; e = .0035; H_ = hit; Ph = P[H_]; n = np.stack([sdf(k, Ph + e * a) - sdf(k, Ph - e * a) for a in np.eye(3)], -1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        ao = np.ones(len(Ph))
        for s in (.02, .05, .10): ao -= np.clip(s - sdf(k, Ph + n * s), 0, None) / s * .20
        shd = np.ones(len(Ph)); q = np.full(len(Ph), .02)
        for _ in range(26): d = sdf(k, Ph + n * .006 + LT * q[:, None]); shd = np.minimum(shd, np.clip(9 * d / q + .25, 0, 1)); q = q + np.clip(d, .012, .06)
        rngs = wood(N * 2, N * 2, *(('#dcbb80', '#fdf1d2') if not dark else ('#1a0d09', '#4e2c1e')), True, 6, .25, .4)[0]; ix = np.clip(((Ph[:, 0] + .5 * Ph[:, 2] * .6) * .9 + .5) * N * 1.2, 0, N * 2 - 1).astype(int); iy = np.clip((1.1 - Ph[:, 1]) * N * 1.2, 0, N * 2 - 1).astype(int); col = rngs[iy, ix]
        df = np.clip(n @ LT, 0, 1) * shd; hv = LT - view; hv = hv / np.linalg.norm(hv); sp = np.clip(n @ hv, 0, 1); fr = np.clip(1 + n @ view, 0, 1) ** 3; R = view - 2 * (n @ view)[:, None] * n; win = np.exp(-(((R[:, 0] + .55) / .16) ** 2 + ((R[:, 1] - .52) / .26) ** 2)) * (R[:, 2] > -.3); bounce = np.clip(-n[:, 1] * .5 + .5, 0, 1)
        c = col * ((.30 + .20 * n[:, 1] + .22 * bounce * 0 + 1.05 * df) * ao)[:, None] + col * np.array([1.2, .7, .4]) * (.10 * bounce * ao)[:, None]
        c += ((.34 if not dark else .42) * sp ** 60 * shd + (.05 if not dark else .035) * sp ** 9 + (.20 if not dark else .26) * win * (.4 + .6 * shd) + (.10 if not dark else .20) * fr * ao)[:, None] * np.array([1, .96, .88])
        im = np.zeros((N, N, 4)); im[H_, :3] = c; im[H_, 3] = 1; a = im.reshape(T, A, T, A, 4).mean((1, 3)); a[..., :3] /= np.maximum(a[..., 3:], 1e-3); return a
    sheet = np.concatenate([draw(k, d) for d in (0, 1) for k in 'kqrbnp'], 1)
    # dama: pul dokusunun üstüne pirinç sekiz köşeli yıldız ve sedef göbek
    global S; S0 = S; S = 2; src = np.asarray(Image.open(f'{OUT}/pullar.webp').convert('RGBA')) / 255.
    for p in (0, 4):
        a = src[:, 176 * p:176 * (p + 1)].copy(); c = lin(a[..., :3]); m = 176; ring = np.abs(np.hypot(*(np.mgrid[0:m, 0:m] / 2. + .25 - 44)) - 32.5) - 2.; st = star(m, m, 44, 44, 27)
        dk = np.broadcast_to(lin(hexc('#180b05')), c.shape)
        for d, k in ((ring, brass(m, m, ring, 1.8)), (st, brass(m, m, st, 3.)), (star(m, m, 44, 44, 14), pearl(m, m))): c = mix(mix(c, dk, aa(d - 1.)), k, aa(d))
        tile = np.zeros((T, T, 4)); tile[12:188, 12:188, :3] = c; tile[12:188, 12:188, 3] = a[..., 3]; sheet = np.concatenate([sheet, tile], 1)
    S = S0; save(sheet[..., :3], 'taslar', 90, sheet[..., 3])
def ikon():
    """ana sayfadaki oyun kartları: tahtadan yakın plan, üstünde taşlar"""
    op = lambda n: Image.open(f'{OUT}/{n}.webp').convert('RGBA'); pul, tas = op('pullar'), op('taslar')
    from PIL import ImageFilter
    def put(im, sheet, n, size, x, y, d, sw):                      # d: gösterim çapı, x y: orta
        t = sheet.crop((n * size, 0, (n + 1) * size, size)).resize((d, d), Image.LANCZOS); m = t.split()[3]
        sh = Image.new('L', im.size, 0)
        if sw: sh.paste(m, (x - d // 2 + d // 14, y - d // 2 + d // 9), m)
        else: ImageDraw.Draw(sh).ellipse((x - d * .20, y + d * .27, x + d * .44, y + d * .46), fill=235)
        sh = sh.filter(ImageFilter.GaussianBlur(d / 22)); dk = Image.new('RGBA', im.size, (8, 3, 0, 255)); im.paste(dk, (0, 0), sh.point(lambda v: int(v * .72))); im.paste(t, (x - d // 2, y - d // 2), t)
    W, HH = 360, 322
    for ad, src, box, items in (
      ('tavla', 'tahta-540', (24, 636, 24 + 470, 636 + 420), [(pul, 0, 176, 56, 268, 92, 1), (pul, 1, 176, 56, 184, 92, 1), (pul, 5, 176, 142, 268, 92, 1), (pul, 2, 176, 228, 268, 92, 1), (pul, 3, 176, 228, 184, 92, 1), (pul, 4, 176, 314, 268, 92, 1), (pul, 6, 176, 314, 184, 92, 1), (pul, 7, 176, 314, 100, 92, 1)]),
      ('dama', 'dama', (72, 1528 - 72 - 488 + 0, 72 + 546, 1528 - 72), [(pul, 0, 176, 60, 262, 104, 1), (pul, 2, 176, 180, 262, 104, 1), (tas, 12, 200, 180, 142, 118, 1), (pul, 5, 176, 300, 142, 104, 1), (pul, 6, 176, 300, 22, 104, 1)]),
      ('satranc', 'satranc', (72 + 182 * 2, 72 + 182 * 4, 72 + 182 * 2 + 500, 72 + 182 * 4 + 447), [(tas, 7, 200, 66, 66, 150, 0), (tas, 0, 200, 196, 192, 158, 0), (tas, 4, 200, 66, 192, 158, 0), (tas, 11, 200, 326, 66, 150, 0), (tas, 5, 200, 326, 192, 150, 0)])):
        im = op(src).crop(tuple(int(v) for v in box)).resize((W, HH), Image.LANCZOS)
        for it in items: put(im, *it)
        im.convert('RGB').save(f'{OUT}/ikon-{ad}.webp', quality=84, method=6)
which = sys.argv[2:] or ['540', '700', 'pul', 'satranc', 'dama', 'taslar', 'kapak', 'ikon']
for q in which: pullar() if q == 'pul' else kapak() if q == 'kapak' else taslar() if q == 'taslar' else ikon() if q == 'ikon' else kareli(q) if q in ('satranc', 'dama') else tahta(int(q))
