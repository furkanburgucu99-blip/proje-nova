"""Namlu dumanı ve alevi: küçük bir akışkan benzetiminden üretilen kareler (kendi üretimimiz, dış görsel yok).
Kullanım: python3 yapim/duman.py  ->  doku/duman.webp (6x6 kare, 128 px) ve doku/alev.webp (alt alta 4 alev dili, 256x96)
Yöntem: yarı Lagrange taşınım (Stam 1999), Fourier ile basınç izdüşümü, girdap güçlendirme, ısı kaldırması."""
import os
import numpy as np
from PIL import Image

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'doku')


def gurultu(rng, sekil, olcek):
    """Yumuşak rastgele alan: beyaz gürültünün alçak geçiren süzgeci."""
    f = np.fft.rfftn(rng.standard_normal(sekil))
    k = np.meshgrid(*[np.fft.fftfreq(n) for n in sekil[:-1]], np.fft.rfftfreq(sekil[-1]), indexing='ij')
    g = np.fft.irfftn(f * np.exp(-sum(a * a for a in k) * olcek ** 2 * 20), s=sekil, axes=(0, 1, 2))
    return (g / g.std()).astype(np.float32)


class Akis:
    def __init__(self, sekil):
        self.n = sekil
        self.x = np.indices(sekil, dtype=np.float32)
        self.u = np.zeros((3, *sekil), np.float32)
        k = np.meshgrid(*[np.fft.fftfreq(n) for n in sekil[:-1]], np.fft.rfftfreq(sekil[-1]), indexing='ij')
        self.k = np.stack(k).astype(np.float32)
        self.k2 = (self.k ** 2).sum(0)
        self.k2[0, 0, 0] = 1

    def tasi(self, alanlar, dt):
        p = [(self.x[i] - dt * self.u[i]) % self.n[i] for i in range(3)]
        a = [np.floor(q).astype(np.int32) for q in p]
        t = [q - b for q, b in zip(p, a)]
        a = [b % n for b, n in zip(a, self.n)]
        ny, nz = self.n[1], self.n[2]
        kose = []
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1):
                    i = (((a[0] + dx) % self.n[0]) * ny + (a[1] + dy) % ny) * nz + (a[2] + dz) % nz
                    w = (t[0] if dx else 1 - t[0]) * (t[1] if dy else 1 - t[1]) * (t[2] if dz else 1 - t[2])
                    kose.append((i, w))
        return [sum(f.ravel()[i] * w for i, w in kose) for f in alanlar]

    def adim(self, skaler, dt, girdap, kaldirma):
        u = self.u = np.stack(self.tasi(list(self.u), dt))
        d = lambda f, i: (np.roll(f, -1, i) - np.roll(f, 1, i)) * .5
        w = np.stack([d(u[2], 1) - d(u[1], 2), d(u[0], 2) - d(u[2], 0), d(u[1], 0) - d(u[0], 1)])
        m = np.sqrt((w ** 2).sum(0))
        g = np.stack([d(m, i) for i in range(3)])
        g /= np.sqrt((g ** 2).sum(0)) + 1e-6
        u += dt * girdap * np.cross(g, w, axis=0).astype(np.float32)
        u[1] += dt * kaldirma * skaler[-1]                  # sıcak gaz yükselir (y ekseni yukarı)
        f = np.fft.rfftn(u, axes=(1, 2, 3))
        p = (self.k * f).sum(0) / self.k2
        self.u = np.fft.irfftn(f - self.k * p, s=self.n, axes=(1, 2, 3)).astype(np.float32)
        return self.tasi(skaler, dt)


def duman():
    rng = np.random.default_rng(7)
    n = (64, 64, 64)
    a = Akis(n)
    x, y, z = a.x - 32
    r = np.sqrt(x * x + y * y + z * z)
    d = np.clip(1.25 - r / 9, 0, 1) * np.clip(1 + .7 * gurultu(rng, n, 3), 0, 2)
    t = d.copy()
    disari = np.clip(1.4 - r / 12, 0, 1) / np.maximum(r, 1)
    a.u = np.stack([x, y, z]) * disari * 2.6 + np.stack([gurultu(rng, n, 4) for _ in range(3)]) * 1.1 * np.clip(1.5 - r / 14, 0, 1)
    a.u = a.u.astype(np.float32)
    kare, ilk = [], 2
    for s in range(ilk + 36 * 2):
        d, t = a.adim([d, t], .8, .35, .05)
        d *= .992
        t *= .96
        if s >= ilk and (s - ilk) % 2 == 0:
            kare.append(d.copy())
    atlas = Image.new('RGBA', (768, 768))
    tepe = None
    for i, d in enumerate(kare):
        # z boyunca bakılır; ışık üstten gelir: üstteki yoğunluk alttakini gölgeler
        golge = np.exp(-.09 * (np.cumsum(d[:, ::-1, :], 1)[:, ::-1, :] - d))
        sog = 1 - np.exp(-.16 * d)
        gec = np.cumprod(1 - sog, 2) / np.maximum(1 - sog, 1e-4)
        agirlik = gec * sog
        alfa = agirlik.sum(2)
        ton = (agirlik * (.55 + .45 * golge)).sum(2) / np.maximum(alfa, 1e-4)
        tepe = tepe or alfa.max()
        alfa = np.clip(alfa / (tepe ** .4 * alfa.max() ** .6), 0, 1)        # sönme oyunda yapılır; burada biçim korunur
        kx, ky = np.indices((64, 64)) - 31.5
        alfa *= np.clip((31 - np.sqrt(kx * kx + ky * ky)) / 7, 0, 1)          # kare kenarında iz kalmasın
        rgba = np.dstack([ton, ton, ton, alfa]).transpose(1, 0, 2)[::-1]
        im = Image.fromarray((np.clip(rgba, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((128, 128), Image.BICUBIC)
        atlas.paste(im, (i % 6 * 128, i // 6 * 128))
    atlas.save(os.path.join(KOK, 'duman.webp'), quality=82, method=6)
    return [float((k > .05).sum()) for k in (kare[0], kare[17], kare[35])]


def alev():
    n = (96, 40, 40)
    atlas = np.zeros((384, 256, 3), np.float32)
    for v in range(4):
        rng = np.random.default_rng(20 + v)
        a = Akis(n)
        x, y, z = a.x
        r = np.sqrt((y - 20) ** 2 + (z - 20) ** 2)
        agiz = ((x >= 3) & (x < 9)) * np.clip(1.3 - r / 4, 0, 1)
        d = np.zeros(n, np.float32)
        titre = [gurultu(rng, n, 2.5) for _ in range(3)]
        for s in range(15):
            if s < 7:                                                        # barut gazı kısa süre fışkırır
                d = np.maximum(d, agiz * np.clip(1 + .6 * np.roll(titre[0], 5 * s, 0), 0, 2)).astype(np.float32)
                a.u[0] += agiz * 4.2
                a.u[1] += agiz * np.roll(titre[1], 7 * s, 0) * 2.4
                a.u[2] += agiz * np.roll(titre[2], 7 * s, 0) * 2.4
            d = a.adim([d], .7, .5, 0)[0]
            d *= .93
        isi = d.sum(2)                                                       # z boyunca ışıma
        isi = np.clip(isi / np.percentile(isi[isi > .05], 97), 0, 1) ** .9
        kx, ky = np.indices((96, 40))
        isi *= np.clip((95 - kx) / 16, 0, 1) * np.clip((19.5 - np.abs(ky - 19.5)) / 5, 0, 1)
        isi *= 1 - .55 * kx / 96                                             # en parlak yer namlunun önü
        isi = np.clip(isi + np.exp(-(((kx - 9) / 7) ** 2 + ((ky - 19.5) / 3.2) ** 2)), 0, 1)
        isi = isi.T[::-1]
        renk = np.dstack([np.clip(isi * 2.2, 0, 1), np.clip(isi * 1.7 - .25, 0, 1), np.clip(isi * 1.9 - 1.05, 0, 1)])
        uzun = np.nonzero(isi.max(0) > .06)[0].max() + 1                     # dil karenin boyunu doldursun
        im = Image.fromarray((renk * 255).astype(np.uint8)).crop((3, 0, uzun, 40)).resize((256, 96), Image.BICUBIC)
        atlas[v * 96:(v + 1) * 96] = np.asarray(im, np.float32)
    Image.fromarray(atlas.astype(np.uint8)).save(os.path.join(KOK, 'alev.webp'), quality=88, method=6)


print('duman hücre sayısı (ilk, orta, son):', duman())
alev()
