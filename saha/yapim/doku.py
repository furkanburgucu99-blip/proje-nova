# Saha: dokular ve gökyüzü. python doku.py <çıktı klasörü>  (numpy, scipy, pillow)
# Her malzeme iki resim: renk, ve "nr" (R,G: normalin x,y'si, B: pürüzlülük). Hepsi kenarsız döşenir.
import sys, numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = sys.argv[1]; R = np.random.default_rng(11)
def fbm(n, b=2.0, lo=1, hi=None, sx=1, sy=1):
    f = np.fft.fft2(R.standard_normal((n, n))); y, x = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n, indexing='ij'); r = np.hypot(x * sx, y * sy); r[0, 0] = 1; m = r ** (-b / 1) * (r >= lo)
    if hi: m = m * (r <= hi)
    a = np.real(np.fft.ifft2(f * m)); a -= a.mean(); return a / (a.std() + 1e-9)
S = lambda a, lo, hi: np.clip((a - lo) / (hi - lo), 0, 1) ** 2 * (3 - 2 * np.clip((a - lo) / (hi - lo), 0, 1))
mix = lambda a, b, t: a + (np.asarray(b, float) - a) * t[..., None]
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
def base(n, c): return np.ones((n, n, 3)) * hexc(c)
def cracks(n, k, warp=9):
    # hücre sınırları: iki en yakın nokta arasındaki uzaklık farkı
    p = R.random((k, 2)) * n; P = np.concatenate([p + [i * n, j * n] for i in (-1, 0, 1) for j in (-1, 0, 1)]); from scipy.spatial import cKDTree
    y, x = np.mgrid[0:n, 0:n].astype(float); x += fbm(n, 1.8) * warp; y += fbm(n, 1.8) * warp; d, _ = cKDTree(P).query(np.stack([y, x], -1).reshape(-1, 2), 2); return (d[:, 1] - d[:, 0]).reshape(n, n)
def save(name, col, h, rough, k):
    n = h.shape[0]; dx = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = np.sqrt(dx * dx + dy * dy + 1)
    Image.fromarray((np.clip(col, 0, 1) * 255).astype('u1')).save(f'{D}/{name}.webp', quality=78, method=6)
    Image.fromarray((np.clip(np.stack([dx / l * .5 + .5, -dy / l * .5 + .5, rough], -1), 0, 1) * 255).astype('u1')).save(f'{D}/{name}-nr.webp', quality=66 if n > 512 else 80, method=6)
# --- zemin: aşınmış beton saha, 4 m derzli dökme plakalar
n = 1024; g = fbm(n, 1.1, 20); big = fbm(n, 1.9, 1, 40); c = base(n, '85837c'); c *= (1 + .05 * big + .055 * g)[..., None]
agg = S(fbm(n, .35, 90), 1.1, 2.2); c = mix(c, hexc('b9b2a2'), agg * .3); pit = S(fbm(n, .5, 60), 1.7, 2.6); c = mix(c, hexc('3d3a35'), pit * .55)
cr = cracks(n, 9, 16); line = np.exp(-(cr / 1.5) ** 2) * S(fbm(n, 1.8), -.2, .9); c = mix(c, hexc('2b2925'), line * .8)
stain = S(fbm(n, 2.1, 1, 30), .7, 1.9); c = mix(c, hexc('4c4841'), stain * .16); y, x = np.mgrid[0:n, 0:n]; e = np.minimum.reduce([x, y, n - 1 - x, n - 1 - y]); e2 = e + fbm(n, 1.2, 8) * 1.2; seam = 1 - S(e2, 3, 6.5); c = mix(c, hexc('26241f'), seam * .85); c = mix(c, hexc('9c978b'), (S(e2, 6, 9) - S(e2, 9, 22)) * .25)
h = .5 + .05 * g + .02 * big - pit * .25 - line * .5 - seam * .8 + agg * .06; save('zemin', c, nd.gaussian_filter(h, .7, mode='wrap'), np.clip(.86 + .05 * g - stain * .1 - agg * .06, .3, 1), 3.2)
# --- beton: kalıp izli, kenarı kırık
n = 512; g = fbm(n, 1.1, 10); big = fbm(n, 2, 1, 30); c = base(n, 'aca79b') * (1 + .045 * g + .045 * big)[..., None]; pit = S(fbm(n, .6, 30), 1.6, 2.5); c = mix(c, hexc('5b564d'), pit * .6)
run = S(fbm(n, 1.6, 1, None, .35, 6), .5, 2.2); c = mix(c, hexc('6e6250'), run * .45); y, x = np.mgrid[0:n, 0:n]; tie = np.zeros((n, n))
for a in (128, 384):
    for b in (128, 384): tie = np.maximum(tie, 1 - S(np.hypot(x - a, y - b), 6, 9))
sm = np.exp(-(np.minimum(np.abs(y - 256), np.minimum(y, n - y)) / 1.6) ** 2); c = mix(c, hexc('4a463e'), np.maximum(tie * .7, sm * .55)); save('beton', c, nd.gaussian_filter(.5 + .04 * g - pit * .4 - tie * .6 - sm * .45, .6, mode='wrap'), np.clip(.84 + .05 * g + run * .06, 0, 1), 2.6)
# --- duvar: boyası dökülen sıva, altta koyu kuşak boya oyunda eklenir
g = fbm(n, 1.2, 8); big = fbm(n, 2, 1, 24); c = base(n, 'a89e8c') * (1 + .035 * g + .05 * big)[..., None]; peel = S(fbm(n, 1.7, 2) + .25 * fbm(n, .8, 20), 1.0, 1.25); c = mix(c, hexc('80786b'), peel * .8); run = S(fbm(n, 1.5, 1, None, .3, 7), .6, 2.4); c = mix(c, hexc('5d4d3a'), run * .42); cr = np.exp(-(cracks(n, 5, 14) / 1.1) ** 2) * S(fbm(n, 1.8), .1, 1.2); c = mix(c, hexc('3a342c'), cr * .7)
jy = np.exp(-(np.minimum(y, n - y) / 2.) ** 2); jx = np.exp(-(np.minimum(x, n - x) / 2.) ** 2); j = np.maximum(jx, jy); c = mix(c, hexc('4b4439'), j * .75); edge = np.clip(np.abs(nd.gaussian_filter(peel, 1.2, mode='wrap') - .5), 0, .5); save('duvar', c, nd.gaussian_filter(.5 + .035 * g - peel * .3 - cr * .4 - j * .7, .7, mode='wrap'), np.clip(.9 - .1 * peel + .04 * g, 0, 1), 2.6)
# --- sac: boyanacak konteyner sacı (açık gri), 8 oluk; pas ve çizik renkte
p = (x % 64) / 64; prof = S(p, .06, .26) - S(p, .56, .76); g = fbm(n, 1.2, 8); c = base(n, 'dcdad6') * (1 + .03 * g + .03 * fbm(n, 2, 1, 20))[..., None]; slope = (S(p, .03, .16) - S(p, .16, .29)) + (S(p, .53, .66) - S(p, .66, .79)); c *= (1 - .2 * slope - .12 * (1 - prof))[..., None]
dirt = S(fbm(n, 1.5, 1, None, .4, 5), .3, 2.2); c = mix(c, hexc('77695a'), dirt * .5); rust = S(fbm(n, 1.5, 3) + .5 * fbm(n, .9, 20), 1.55, 1.95); c = mix(c, hexc('6a3a20'), rust * .85); rim = S(nd.gaussian_filter(rust, 5, mode='wrap'), .08, .5) * (1 - rust); c = mix(c, hexc('a57a55'), rim * .35)
scr = np.zeros((n, n)); im = Image.new('L', (n, n)); dr = ImageDraw.Draw(im)
for _ in range(46): a, b, l = R.random() * n, R.random() * n, 10 + R.random() * 70; dr.line([a, b, a + l, b + R.normal() * 5], fill=int(90 + R.random() * 150))
scr = np.asarray(im) / 255.; c = mix(c, hexc('f4f0e8'), scr * .5); drip = nd.uniform_filter1d(rust, 90, axis=0, origin=-44, mode='wrap'); c = mix(c, hexc('7c4d2e'), np.clip(drip * 1.3, 0, .5)); save('sac', c, nd.gaussian_filter(.5 + prof * 5 + .02 * g - rust * .12, .8, mode='wrap'), np.clip(.42 + rust * .45 + dirt * .22 + .04 * g, 0, 1), .62)
# --- tahta: beş uzun kalas (konteyner tabanı, palet)
def wood(n, k, light, dark, gap=3):
    i = (y * k // n); w = np.zeros((n, n)); c = np.zeros((n, n, 3)); q = (y * k / n) % 1
    for r in range(k):
        f = fbm(n, 1.35, 1, None, 3.2, .22); m = i == r; w[m] = f[m]; t = R.random(); c[m] = hexc(light) * (1 - t * .22)
    c = mix(c, hexc(dark), S(w, -.6, 2.4) * .75); d = np.minimum(q, 1 - q) * n / k; s = 1 - S(d, gap * .5, gap * 1.6); c = mix(c, hexc('17100a'), s * .92); return c, w, s
c, w, s = wood(n, 5, '9a7650', '4a3420'); mud = S(fbm(n, 1.9), .2, 1.8); c = mix(c, hexc('5e564a'), mud * .5)
for r in range(5):
    for xx in (40, 296): yy = int((r + .5) * n / 5); m = np.hypot(x - xx, y - yy) < 5; c[m] = hexc('4d4a47')
save('tahta', c, nd.gaussian_filter(.5 - .07 * w - s * .9, .6, mode='wrap'), np.clip(.78 + .06 * w, 0, 1), 2.4)
# --- sandık: çerçeveli, çaprazlı, şablon yazılı
c, w, s = wood(n, 6, 'a98456', '5c3f22'); fr = np.zeros((n, n)); b = 54; m = (x < b) | (x >= n - b) | (y < b) | (y >= n - b); d1 = np.abs((x - y)) / 1.414; dg = (d1 < 25) & ~m; f = fbm(n, 1.35, 1, None, 3, .25); f2 = f.T; ver = ((x < b) | (x >= n - b)) & (y >= 0)
fc = mix(np.ones((n, n, 3)) * hexc('8f6b41'), hexc('4a321b'), S(np.where(ver, f2, f), -.6, 2.4) * .7); al = np.zeros((n, n)); al[dg] = .6; al[m] = 1; c = np.where((al > 0)[..., None], fc * np.where(al == .6, .93, 1)[..., None], c)
hh = np.where(al > 0, .9 + al * .5 - .04 * f, .5 - .06 * w - s * .6); sh = nd.gaussian_filter(al, 7) * (al == 0); c = mix(c, hexc('1a120a'), np.clip(sh * 1.1, 0, .6))
for xx in (27, n - 27):
    for yy in (27, n - 27, 256): q = np.hypot(x - xx, y - yy) < 6; c[q] = hexc('8d8a84'); hh[q] = 1.7
im = Image.new('L', (n, n)); dr = ImageDraw.Draw(im); F = ImageFont.load_default(64); dr.text((250, 112), 'NV-20', font=F, fill=255, anchor='mm'); dr.text((300, 398), '↑ 250 KG'.replace('↑ ', ''), font=ImageFont.load_default(40), fill=255, anchor='mm'); st = np.asarray(im) / 255. * S(fbm(n, 1.1, 6), -1.6, -.2); c = mix(c, hexc('191512'), st * .72 * (al == 0)); save('sandik', c, nd.gaussian_filter(hh, .9), np.clip(.76 + .05 * w, 0, 1), 1.7)
# --- çuval, jeneratör sacı
n2 = 256; y, x = np.mgrid[0:n2, 0:n2]; row = y // 64; xo = (x + row % 2 * 64) % 128; q = (y % 64 - 32) / 32; r_ = (xo - 64) / 64; bag = np.clip(1 - np.abs(q) ** 2.6 - np.abs(r_) ** 6, 0, 1) ** .5; g = fbm(n2, 1, 10); c = np.ones((n2, n2, 3)) * hexc('94866a') * (.52 + .5 * bag + .04 * g)[..., None]; weave = ((x // 2 + y // 2) % 2) * .06; c *= (1 - weave)[..., None]; save('cuval', c, nd.gaussian_filter(bag * 7 + weave, .8, mode='wrap'), np.ones((n2, n2)) * .95, .8)
c = np.ones((n2, n2, 3)) * hexc('8c8a80') * (1 + .03 * g)[..., None]; v = ((y % 16) < 7) & (x > 36) & (x < 220) & (y > 50) & (y < 200); c[v] = hexc('1c1d1d'); c[(y > 215)] = np.where(((x + y) // 22 % 2 == 0)[y > 215][:, None], hexc('c9a227'), hexc('26241f')); ru = S(fbm(n2, 1.4, 3), 1.5, 2.1); c = mix(c, hexc('6a3a20'), ru * .7); save('jenerator', c, nd.gaussian_filter(np.where(v, 0, 1.) - ru * .1, .7), np.clip(.5 + ru * .4, 0, 1), 1.6)
# --- gökyüzü: üst yarım küre, yatay = yön, dikey = yükseklik
W, H = 2048, 640; v, u = np.mgrid[0:H, 0:W]; el = (1 - (v + .5) / H) ** 1.5 * np.pi / 2; az = (u + .5) / W * 2 * np.pi; d = np.stack([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)], -1); sun = np.array([-22, 28, 18.]); sun /= np.linalg.norm(sun); cs = (d @ sun).clip(-1, 1)
t = d[..., 1] ** .52; sky = mix(np.ones((H, W, 3)) * np.array([.89, .79, .66]), [.24, .43, .69], t); sky += (np.maximum(cs, 0) ** 10)[..., None] * np.array([.3, .22, .12])
m = 1024; F1 = fbm(m, 1.55, 2) + .12 * fbm(m, .8, 60); F2 = fbm(m, 1.6, 2, None, .5, 1.6); hz = 1 / (d[..., 1] + .13)
def look(F, k, ox, oy): return nd.map_coordinates(F, [(d[..., 2] * hz * k + oy) % m, (d[..., 0] * hz * k + ox) % m], order=1, mode='grid-wrap')
o = sun[[0, 2]] * 9; a = look(F1, 95, 0, 0); a2 = look(F1, 95, o[0], o[1]); fade = S(el, .05, .3); dens = S(a, .45, 1.9) * fade; lit = np.clip(.72 + (a - a2) * .33, .35, 1.1); col = (np.array([1.0, .95, .87]) * lit[..., None] + np.array([.0, .02, .05]) * (1 - lit[..., None])) + (np.maximum(cs, 0) ** 6)[..., None] * .18; sky = sky * (1 - dens[..., None] * .93) + col * dens[..., None] * .93
ci = S(look(F2, 38, 300, 100), .3, 2.6) * fade * .42; sky = sky * (1 - ci[..., None]) + np.array([1, .97, .92]) * ci[..., None]; sky += (np.maximum(cs, 0) ** 900)[..., None] * 1.2 + (np.maximum(cs, 0) ** 90)[..., None] * np.array([.3, .25, .15])
Image.fromarray((np.clip(sky, 0, 1) * 255).astype('u1')).save(f'{D}/gok.webp', quality=82, method=6)
