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
which = sys.argv[2:] or ['540', '700', 'pul', 'kapak']
for q in which: pullar() if q == 'pul' else kapak() if q == 'kapak' else tahta(int(q))
