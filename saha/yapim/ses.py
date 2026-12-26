"""ses.bin ve ortam*.bin üretir. Kaynak: Freesound'dan indirilen CC0 kayıtlar (numaraları ve sayfaları KAYNAK-SES.md'de).
Kullanım: python ses.py <mono 44,1 kHz wav klasörü> <eski ses.bin> <çıktı klasörü>
Her kesit: vuruşun başından alınır, kuyruğu gürültüye inmeden söner, aynı türün kesitleri aynı yüksekliğe getirilir."""
import sys, json, struct, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
KL, ESKI, CIK = sys.argv[1:4]; R = 44100; rs = np.random.RandomState(7); _c = {}
def oku(i):
    if i not in _c: r, x = wavfile.read(f'{KL}/{i}.wav'); assert r == R; _c[i] = x.astype(float) / 32768
    return _c[i]
def suz(x, f, t): return sosfiltfilt(butter(2, f, t, fs=R, output='sos'), x)
db = lambda v: 10 ** (v / 20)
def kes(i, a, b, hp=60, lp=None, giris=.003, cikis=.4):
    """[a, b) saniye; sonunun 'cikis' oranı yumuşak söner"""
    x = oku(i); p = int(.2 * R); s = max(0, int(a * R) - p); y = x[s:int(b * R) + p]; y = suz(y, hp, 'hp'); y = suz(y, lp, 'lp') if lp else y
    y = y[int(a * R) - s:][:int((b - a) * R)].copy(); n = int(giris * R); y[:n] *= np.linspace(0, 1, n); n = int(len(y) * cikis); y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2; return y
def perde(x, k):
    """k>1 tizleşir ve kısalır"""
    t = np.arange(0, len(x) - 1, k); return np.interp(t, np.arange(len(x)), suz(x, min(20000, R / 2 / k * .95), 'lp') if k > 1 else x)
def kat(*l):
    n = max(int(t * R) + len(x) for x, t, _ in l); o = np.zeros(n)
    for x, t, g in l: s = int(t * R); o[s:s + len(x)] += x * db(g)
    return o
def guc(x, ms=60):
    n = int(ms / 1000 * R); c = np.convolve(x ** 2, np.ones(n) / n, 'same') if len(x) > n else np.array([(x ** 2).mean()]); return np.sqrt(c.max())
def ayar(x, hedef=-16, tepe=-1):
    """60 ms'lik en yüksek güç 'hedef' dB'ye gelir; tepe aşarsa yumuşak kırpılır"""
    x = x * db(hedef) / guc(x); t = db(tepe); return np.tanh(x / t) * t if np.abs(x).max() > t else x
def vurus(i, ara=.2, esik=.2):
    x = suz(oku(i), 60, 'hp'); n = int(.004 * R); k = len(x) // n; e = np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1) + 1e-12); t = np.percentile(e, 99.7); o = []; s = -9
    for q in range(3, k):
        if e[q] > esik * t and e[q] > 2.2 * e[max(0, q - 6):q - 1].mean() and q * .004 - s > ara: s = q * .004; o.append(s)
    return o
def adim(i, n, boy, ara=.25, son=1e9, **k):
    k.setdefault('hp', 85)
    """Bir yürüyüş kaydından en tipik n basışı seçer: çok güçlü, çok zayıf ve çift basanlar elenir"""
    L = [t for t in vurus(i, ara) if .02 < t < son and t + boy < len(oku(i)) / R]; g = np.array([20 * np.log10(guc(kes(i, max(0, t - .012), t + boy, **k))) for t in L]); m = np.median(g); s = sorted(sorted(range(len(L)), key=lambda q: abs(g[q] - m))[:n]); return [kes(i, max(0, L[q] - .012), L[q] + boy, **k) for q in s]
def bas(x, esik=-24):
    """Baştaki boşluğu atar: ses tetiklendiği anda duyulur"""
    e = np.abs(x); q = max(0, int(np.argmax(e > e.max() * db(esik))) - int(.002 * R)); y = x[q:].copy(); n = int(.0015 * R); y[:n] *= np.linspace(0, 1, n); return y
HEMEN = ('tahta', 'aci', 'olum', 'sekme', 'kovan', 'pim', 'masa', 'fisek', 'kaldir', 'techizat', 'sek', 'moloz')
def on(l): return [x + .9 * suz(x, 1100, 'hp') for x in l]   # basışın topuk sesi küçük hoparlörde de duyulsun
K = {}   # ad -> (hız, örnekler)
TON = {'cik': -21, 'tak': -20, 'vur': -21, 'geri': -20, 'ileri': -19, 'surgu': -17, 'pompaCek': -17, 'fisek': -21, 'kovan': -21, 'tahta': -12, 'dus': -10, 'inis': -12, 'sekme': -15, 'pim': -19, 'masa': -20}   # türün yüksekliği
def koy(ad, l, hz=32000, hedef=None):
    if hedef is None: hedef = next((v for k, v in TON.items() if ad.startswith(k)), -17)
    l = l if isinstance(l, list) else [l]
    if ad.startswith(HEMEN): l = [bas(x) for x in l]
    if ad[0] in 'yk' and ad[1].isupper(): l = on(l)
    for q, x in enumerate(l): K[ad + (str(q) if len(l) > 1 or ad in COK else '')] = (hz, ayar(x, hedef))
COK = {'dus', 'inis', 'flas', 'patlaU', 'sis'}
# ---- Adım ---- y: yürüyüş, k: koşu. Koşuda taban sertçe ve kısa basar, yürüyüşte topuk ve parmak ayrı duyulur
koy('yBeton', adim(272249, 7, .34, .4)); koy('kBeton', adim(272302, 7, .27)); koy('yTahta', adim(273365, 6, .36, .5)); koy('kTahta', adim(273409, 6, .27)); koy('kFayans', adim(272094, 6, .3, .3, hp=80)); koy('kToprak', adim(278931, 6, .28)); koy('yMetal', adim(208101, 7, .45, .4))
koy('yKar', [kes(613849, t, t + .5) for t in (1.0, 1.9, 2.77, 3.67, 4.51, 6.4)]); koy('kKar', [perde(kes(613849, t, t + .36), 1.12) for t in (5.53, 7.43, 8.39, 9.37, 10.34)])
# kumaş ve teçhizat: her adımın altında kısık duyulur
koy('kumas', adim(624478, 5, .3, .3, hp=200), hedef=-22); koy('techizat', [kes(725403, t, t + .24, hp=300, lp=7500) for t in (3.42, 4.62, 5.45, 6.02, 6.55, 7.1)], hedef=-22)
koy('inis', [kat((perde(kes(272302, t, t + .3), .82), 0, 0), (perde(kes(272302, t + .39, t + .66), .88), .035, -4), (kes(725403, 8.0, 8.35, hp=250, lp=8000), .02, -9)) for t in (3.955, 7.305)]); koy('dus', [kat((kes(417994, .22, 1.3), 0, 0), (kes(725403, 24.75, 25.3, hp=200, lp=8000), .08, -8)), kat((perde(kes(417994, .22, 1.3), .9), 0, 0), (kes(725403, 20.25, 20.8, hp=200, lp=8000), .16, -8))])
# ---- Doldurma ---- A: Tüfek, S: Makineli ve Menzilli, M: Ağır, T: Tabanca, 9: Magnum, K: Keskin
koy('cikA', kes(674742, .04, .52)); koy('takA', kes(674742, .82, 1.42)); koy('geriA', kes(675008, 2.14, 2.52)); koy('ileriA', kes(675008, 2.525, 2.95))
koy('cikS', kes(815879, .0, .38)); koy('takS', kes(815879, .55, .95)); koy('geriS', kes(815879, 1.31, 1.6)); koy('ileriS', kes(815879, 1.62, 1.88))
koy('cikM', kes(725397, .12, .66)); koy('takM', kes(725397, 2.0, 2.8)); koy('vurM', kes(725397, 3.1, 3.42)); koy('geriM', kes(725397, 4.08, 4.74)); koy('ileriM', kes(725397, 4.87, 5.35))
koy('cikT', kes(854460, .25, .52)); koy('takT', kes(854460, 1.72, 2.12)); koy('geriT', kes(589849, .08, .5)); koy('ileriT', kes(589849, 1.84, 2.2))
koy('cikG', perde(kes(456195, 3.62, 3.92), .9)); koy('takG', perde(kes(456195, 2.05, 2.5), .92)); koy('geriG', perde(kes(589849, 3.3, 3.72), .84)); koy('ileriG', perde(kes(589849, 4.66, 5.05), .84))
# sürgü dört ayrı tıkırtıdır: kol kalkar, geri gelir, ileri gider, iner; araları oyundaki el hareketine göre dizilir
def surgu(l): return kat(*[(kes(370345, t - .05, t + .24), y, 0) for t, y in zip(l, (0, .19, .47, .66))])
koy('surgu', [surgu((.11, .39, .86, 1.16)), surgu((1.9, 2.26, 2.52, 2.87)), surgu((5.79, 6.06, 6.47, 6.82))]); koy('pompaCek', [kes(370344, a, b) for a, b in ((1.48, 2.2), (3.28, 3.92), (4.1, 4.78))]); koy('fisek', [kes(508746, a, b) for a, b in ((7.72, 8.12), (10.18, 10.62), (12.38, 12.86), (14.36, 14.82))])
koy('ele', [kes(725403, 9.55, 10.25, hp=120), kes(725403, 2.0, 2.45, hp=120), kes(725403, 16.75, 17.7, hp=120)], hedef=-19); koy('kaldir', [kes(725403, a, a + .22, hp=250, lp=9000) for a in (8.42, 11.85, 18.65)], hedef=-22)
# ---- Bomba ---- pim ve maşa, sekme, patlama: gerçek havai fişek ve ses bombası kaydı, altına göğse vuran inilti, üstüne dökülen moloz
koy('pim', kat((kes(876008, 3.36, 3.62, hp=300), 0, 0), (kes(876008, 5.42, 5.75, hp=300), .1, -2))); koy('masa', kes(876008, 6.3, 6.75, hp=300)); koy('sekme', [kat((kes(876008, 8.5, 8.75), 0, 0), (kes(874472, a, a + .4, hp=250), 0, -7)) for a in (1.36, 1.78, .96)])
def patla(k, m):
    t = np.arange(int(1.1 * R)) / R; f = 27 + 46 * np.exp(-t * 9); sub = np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t * 4.6) * np.minimum(1, t * 300); a = suz(oku(609588), 30, 'hp')[:int(1.5 * R)]; g = suz(oku(737326), 30, 'hp')[:int(2.2 * R)]
    y = kat((a / guc(a), 0, 0), (perde(a, .52 * k) / guc(a), .004, 1), (perde(g, .72 * k) / guc(g), .006, -1), (sub / guc(sub), .002, 1)); y = np.tanh(y * 1.1); o = kes(179341, m, m + 1.5, hp=350, cikis=.6); y = kat((y, 0, 0), (o / guc(o), .34, -15)); y = y[:int(2.3 * R)]; n = int(1.3 * R); y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 1.5; return y
koy('patla', [patla(1, .3), patla(.92, 2.3)], hedef=-9); u = suz(patla(.8, 1.2), 420, 'lp'); e = rs.randn(int(1.6 * R)) * np.exp(-np.arange(int(1.6 * R)) / R / .42); e = suz(e, 500, 'lp'); u = kat((u / guc(u), 0, 0), (fftconvolve(u, e)[:int(2.4 * R)] / guc(fftconvolve(u, e)), .05, -3)); u[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2; koy('patlaU', u[:int(2.4 * R)], 16000, -10)
g = suz(oku(737326), 45, 'hp')[:int(1.5 * R)].copy(); g[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2; koy('flas', kat((g / guc(g), 0, 0), (suz(oku(609588)[:int(.5 * R)], 900, 'hp') / guc(oku(609588)), 0, -2)), 44100, -10); koy('sis', kes(551429, .2, 3.2, hp=500, cikis=.7), hedef=-20)
# ---- Çarpma, sekme, kovan, ses ----
koy('sek', [perde(kes(148827, t + .1, t + .62, hp=1100, giris=.012), k) for t, k in ((.318, 1), (1.86, .93), (2.94, 1.08), (3.95, 1.14), (5.2, .88))], hedef=-20); koy('kovan', [kes(210102, a, b, hp=400) for a, b in ((2.33, 2.95), (4.1, 4.75), (7.62, 8.2), (9.95, 10.6))]); koy('tahta', [kes(i, 0, min(.32, len(oku(i)) / R), giris=.001) for i in (319226, 319228, 319227)]); koy('moloz', [kes(179341, a, a + .5, hp=500) for a in (.45, 3.05, 5.0)], hedef=-22)
koy('aci', [kes(218895, a, a + .46, hp=110) for a in (2.57, 5.62, 8.1, 9.5, 10.9)] + [kes(528732, 4.95, 5.35, hp=110), kes(547209, 0, .29, hp=110)], hedef=-17); koy('olum', [kes(218895, 0, .66, hp=110), kes(218895, 1.17, 1.76, hp=110), kes(528732, 8.18, 8.62, hp=110), perde(kes(218895, 4.08, 4.62, hp=110), .88)], hedef=-17)
# eskiden kalanlar: atışlar (gerçek kayıt), taş, metal, et, miğfer, bıçak
def coz(b, at, n):
    o = np.zeros(n); p = i = 0
    for k in range(n):
        x = b[at + (k >> 1)]; c = x >> 4 if k & 1 else x & 15; s = ST[i]; v = (s >> 3) + (s if c & 4 else 0) + (s >> 1 if c & 2 else 0) + (s >> 2 if c & 1 else 0); p = max(-32768, min(32767, p - v if c & 8 else p + v)); i = max(0, min(88, i + IX[c & 7])); o[k] = p / 32768
    return o
ST = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767]; IX = [-1, -1, -1, -1, 2, 4, 6, 8]
def kodla(x):
    o = bytearray((len(x) + 1) // 2); p = i = 0
    for k, v in enumerate(np.clip(x * 32768, -32768, 32767).astype(int).tolist()):
        d = v - p; s = ST[i]; c = 8 if d < 0 else 0; d = abs(d); q = s >> 3
        if d >= s: c |= 4; d -= s; q += s
        if d >= s >> 1: c |= 2; d -= s >> 1; q += s >> 1
        if d >= s >> 2: c |= 1; q += s >> 2
        p = max(-32768, min(32767, p - q if c & 8 else p + q)); i = max(0, min(88, i + IX[c & 7])); o[k >> 1] |= c << 4 if k & 1 else c
    return bytes(o)
def yaz(yol, K, ham=()):
    bas, veri = [], bytearray()
    for ad, sr, n, b in ham: bas.append([ad, sr, n, len(veri)]); veri += b
    for ad, (sr, x) in K.items(): x = resample_poly(x, sr // 100, R // 100) if sr != R else x; bas.append([ad, sr, len(x), len(veri)]); veri += kodla(x)
    j = json.dumps(bas, separators=(',', ':')).encode(); open(yol, 'wb').write(struct.pack('<I', len(j)) + j + veri); print(yol, 4 + len(j) + len(veri), len(bas))
b = open(ESKI, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; TUT = ('tufek', 'pompa0', 'pompa1', 'pompaU', 'keskin', 'makineli', 'tabanca', 'catlak', 'tetikBos', 'ayar', 'hazir', 'tas', 'metal', 'et0', 'et1', 'et2', 'etAgir', 'migfer', 'savur', 'kes0', 'kes1', 'bicakCek')
yaz(CIK + '/ses.bin', K, [(ad, sr, m, b[4 + n + at:4 + n + at + (m + 1) // 2]) for ad, sr, m, at in json.loads(b[4:4 + n]) if ad.startswith(TUT)])
# ---- Ortam ---- haritaya göre inen kısa döngüler; uçları birbirine geçirilir, dikiş duyulmaz
def dongu(i, a, boy, hp=90, gec=1.5, hedef=-24):
    x = suz(oku(i)[int(a * R):int((a + boy + gec) * R)], hp, 'hp'); g = int(gec * R); n = int(boy * R); u = np.sqrt(np.linspace(0, 1, g)); y = x[:n].copy(); s = x[n:n + g]; y[:len(s)] = y[:len(s)] * u[:len(s)] + s * u[::-1][:len(s)]; return y * db(hedef) / np.sqrt((y ** 2).mean())
def olay(i, a, b, hp=200, lp=None): return ayar(kes(i, a, b, hp, lp, giris=.05, cikis=.35), -18)
H = 22000
O = [{'dis0': (16000, dongu(413334, 30, 11)), 'marti0': (H, olay(510917, 2.9, 4.4, 500)), 'marti1': (H, olay(510917, 4.4, 7.0, 500)), 'marti2': (H, olay(510917, 8.9, 9.8, 500))},
     {'dis0': (H, dongu(182503, 4.3, 7, 700, 1.2, -27)), 'uretim0': (16000, dongu(519027, 20, 9)), 'yemek0': (H, dongu(66789, 12, 11))},
     {'dis0': (H, dongu(692048, 40, 12, 300)), 'can0': (H, olay(57197, .15, 5.0)), 'can1': (H, olay(57197, 5.25, 10.5))},
     {'dis0': (H, dongu(260633, 4, 12, 120)), 'karga0': (H, olay(75162, .0, .95)), 'karga1': (H, olay(75162, 1.15, 2.6)), 'duduk0': (H, olay(9923, 16.8, 24.2, 150, 6000))}]
for h, k in enumerate(O): yaz(f'{CIK}/ortam{h}.bin', k)
