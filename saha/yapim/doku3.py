# Saha: Kasaba haritasının dokuları. python doku3.py <çıktı klasörü>. Karşıtlık bilerek düşük: asker duvarın önünde seçilsin.
import sys, re, pathlib
src = (pathlib.Path(__file__).parent / 'doku.py').read_text().split('# --- zemin')[0]; exec(src)
from scipy.spatial import cKDTree
def stones(n, rows, lo, hi, gap, jit=.18):
    """Sıra sıra taş: her satır rastgele enlere bölünür. Döner: derz uzaklığı, taş numarası"""
    y, x = np.mgrid[0:n, 0:n].astype(float); x += fbm(n, 1.9, 2, 60) * 2.2; y += fbm(n, 1.9, 2, 60) * 2.2; H = n / rows; r = np.floor(y / H).astype(int) % rows; fy = (y / H) % 1; d = np.minimum(fy, 1 - fy) * H; ident = np.zeros((n, n), int); base_ = 0
    for i in range(rows):
        k = max(2, int(round(n / (H * R.uniform(lo, hi))))); cut = (np.arange(k) + R.uniform(-jit, jit, k)) * n / k + R.uniform(0, n / k); cut = np.sort(cut % n); m = r == i; q = x[m] % n; j = np.searchsorted(cut, q) % k; a = cut[(j - 1) % k]; b = cut[j]; dl = (q - a) % n; dr = (b - q) % n; d[m] = np.minimum(d[m], np.minimum(dl, dr)); ident[m] = base_ + j; base_ += k
    return d - gap, ident, base_
def masonry(name, n, rows, lo, hi, gap, cols, joint, var, k, depth, rough):
    d, i, c_ = stones(n, rows, lo, hi, gap); g = fbm(n, 1.1, 8); big = fbm(n, 2, 1, 24); t = R.random(c_); u = 1 + (R.random(c_) - .5) * var; c = np.asarray([hexc(q) for q in cols])[R.integers(0, len(cols), c_)][i] * u[i][..., None]; c = c * (1 + .022 * g + .025 * big)[..., None]; s = 1 - S(d, 0, 5); c = mix(c, hexc(joint), s * .55); pit = S(fbm(n, .6, 30), 1.6, 2.5); c = mix(c, hexc('5b564d'), pit * .1)
    h = .5 + S(d, 0, 9) * depth + .03 * g + (t[i] - .5) * .1 - pit * .08; save(name, c, nd.gaussian_filter(h, .9, mode='wrap'), np.clip(rough + .05 * g + s * .06, .3, 1), k)
masonry('parke', 1024, 12, 1.1, 1.9, 2.5, ['9a9284', '958d7f', '9f988b', '938d83'], '6f685c', .09, 2.6, .5, .84)
masonry('tas', 512, 6, 1.2, 2.3, 2, ['b3a88f', 'aca189', 'b8ae98', 'a99f8c'], '857b68', .1, 2.6, .6, .88)
# kireç sıva: mala izi, birkaç soluk yama
n = 512; g = fbm(n, 1.2, 8); big = fbm(n, 2, 1, 20); tr = fbm(n, 1.5, 3, None, 1.6, .7); c = base(n, 'dcd5c6') * (1 + .012 * g + .03 * big + .012 * tr)[..., None]; patch = S(fbm(n, 1.8, 2), 1.35, 1.6); c = mix(c, hexc('b9ae99'), patch * .35); run = S(fbm(n, 1.5, 1, None, .3, 7), .8, 2.4); c = mix(c, hexc('8d8371'), run * .1)
save('siva', c, nd.gaussian_filter(.5 + .02 * g + .05 * tr - patch * .07, .8, mode='wrap'), np.clip(.9 + .03 * g, 0, 1), 2.4)
# kiremit: dalgalı sıralar
n = 512; y, x = np.mgrid[0:n, 0:n].astype(float); C = 8; Rw = 6; fx = (x * C / n) % 1; row = np.floor(y * Rw / n).astype(int); fy = (y * Rw / n) % 1; col = np.floor(x * C / n).astype(int); u = R.random((Rw, C))[row, col]; dome = np.sin(fx * np.pi); g = fbm(n, 1.1, 8); c = mix(base(n, 'a08370'), hexc('8d7565'), u) * (.8 + .2 * dome + .02 * g)[..., None]; lip = np.exp(-((1 - fy) / .09) ** 2); c *= (1 - .3 * lip)[..., None]
save('kiremit', c, nd.gaussian_filter(.5 + dome * 1.2 + fy * .5 + .02 * g, .8, mode='wrap'), np.clip(.85 + .04 * g, 0, 1), 1.1)
