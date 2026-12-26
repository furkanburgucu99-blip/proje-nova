"""Derbi: ses.bin (top, ayak, düdük, direk) ve tribun.bin (seyirci) üretir. Kaynak: Freesound'dan indirilen CC0 kayıtlar (KAYNAK-SES.md).
Kullanım: python ses.py <mono 44,1 kHz wav klasörü> <çıktı klasörü>"""
import sys, json, struct, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, resample_poly
KL, CIK = sys.argv[1:3]; R = 44100; rs = np.random.RandomState(7); _c = {}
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
K = {}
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
def koy(ad, l, hedef=-16, hz=32000):
    for q, x in enumerate(l): K[ad + str(q)] = (hz, ayar(bas(x, -13), hedef))
def temas(i, a, b, **k): return kes(i, a, b, giris=.001, **k)
yastik = lambda t: temas(515908, t - .01, t + .22, hp=45)
# ---- Vuruş ---- gerçek top vuruşu; altına ağırlık veren tok ses, sert şutta çatlak üst sesler
A_ = temas(555042, .03, .3); B_ = temas(816823, .53, .8); C_ = temas(418552, .79, 1.0); D_ = temas(261267, .04, .26); alt = temas(446639, .05, .3, hp=35)
def sut(x, k, g): x = perde(x, k); return kat((x / guc(x), 0, 0), (alt / guc(alt), .001, -5), (suz(x, 1800, 'hp') / guc(x), 0, g))
koy('sut', [sut(A_, 1, 3), sut(B_, 1, 5), sut(A_, .93, 4), sut(C_, 1.04, 5)], -11)
koy('vur', [perde(A_, 1.06), perde(B_, 1.08), C_, D_, perde(D_, 1.1)], -14)
koy('dokun', [perde(D_, 1.22), perde(temas(521825, .55, .7), 1.15), perde(temas(521825, 1.93, 2.08), 1.1), perde(temas(521825, 3.63, 3.78), 1.2), perde(C_[:int(.12 * R)], 1.25)], -18)
koy('sek', [temas(154786, t - .01, t + .22) for t in (3.28, 4.82, 6.48, 7.18, 8.1)] + [temas(521825, t - .01, t + .2) for t in (4.96, 6.38)], -16)
# ---- Bant, tel, direk, file ----
T = vurus(128698); print('duvar', T[:6]); d = [temas(128698, max(0, t - .01), t + .3) for t in T[:3]] or [temas(128698, 0, .4)]; tahta = temas(161996, 4.72, 5.1, lp=2600)
koy('bant', [kat((perde(x, k) / guc(x), 0, 0), (tahta / guc(tahta), .002, -7)) for x, k in ((d[0], .82), (d[-1], .76), (d[len(d) // 2], .88))], -13)
koy('tel', [temas(474007, a - .02, a + .8, hp=300) for a in (2.9, 11.44, 16.92)], -17); hal = temas(406490, 0, 1.1, hp=250); koy('direk', [kat((temas(336000, .02, .4) / guc(temas(336000, .02, .4)), 0, 0), (perde(hal, k) / guc(hal), 0, -3), (A_ / guc(A_), 0, -8)) for k in (1, 1.07)], -12)
bez = lambda a, k: perde(kes(624478, a, a + .5, hp=500, giris=.02, cikis=.6), k); V = vurus(624478, .3); koy('file', [kat((bez(V[i], 1.25), 0, 0), (bez(V[i + 1], 1.45), .07, -2), (bez(V[i + 2], 1.1), .16, -6)) for i in (1, 6)], -16)
# ---- Beden ---- eldiven ve gövde: yastığa vuruş; adım: toprakta koşu, tizleri kısık (halı saha dolgusu)
koy('tut', [kat((yastik(a), 0, 0), (perde(C_, 1.2), 0, -7)) for a in (.98, 3.92, 9.5)], -14); koy('govde', [yastik(a) for a in (2.24, 6.48, 11.0)], -16); koy('dusme', [kat((kes(417994, .22, .9), 0, 0), (yastik(5.16), 0, -4))], -14)
koy('kos', [suz(x, 5200, 'lp') for x in adim(278931, 7, .24)], -20); koy('yuru', [perde(suz(x, 3800, 'lp'), 1.08) for x in adim(278931, 12, .2)[7:]], -22)
S = adim(278931, 6, .26); koy('kay', [kat(*[(perde(suz(S[(i + j) % 6], 700, 'hp'), .8), j * .065, -abs(j - 1.5) * 2.2) for j in range(6)]) for i in (0, 3)], -17); koy('kumas', [kes(624478, V[i], V[i] + .25, hp=250) for i in (2, 4, 7)], -24)
# ---- Düdük ---- metal hakem düdüğü, üç uzunluk
koy('dudukA', [kes(568995, .74, 1.3, hp=900, cikis=.15)], -14); koy('dudukB', [kes(568995, 6.74, 7.6, hp=900, cikis=.12)], -14); koy('dudukC', [kes(568995, 3.52, 4.75, hp=900, cikis=.12)], -14)
yaz(CIK + '/ses.bin', K); K = {}
# ---- Seyirci ---- uğultu ve heyecan döngü, gerisi tek seferlik tepki
def dongu(i, a, boy, hp=90, gec=1.5, hedef=-24):
    x = suz(oku(i)[int(a * R):int((a + boy + gec) * R)], hp, 'hp'); g = int(gec * R); n = int(boy * R); u = np.sqrt(np.linspace(0, 1, g)); y = x[:n].copy(); s = x[n:n + g]; y[:len(s)] = y[:len(s)] * u[:len(s)] + s * u[::-1][:len(s)]; return y * db(hedef) / np.sqrt((y ** 2).mean())
def tepki(i, a, boy, hedef=-15, gir=.04): return ayar(kes(i, a, a + boy, 120, None, giris=gir, cikis=.5), hedef)
H = 22000; K['ugultu0'] = (16000, dongu(855935, 6, 11, 120)); K['heyecan0'] = (H, dongu(629884, 8, 7.5, 150)); K['davul0'] = (H, dongu(500250, 30, 17, 70))
K['gol0'] = (H, tepki(829455, 14.9, 9, -11)); K['gol1'] = (H, tepki(829455, 37.6, 9, -11)); K['gol2'] = (H, tepki(528799, 3.6, 8, -11)); K['alkis0'] = (H, tepki(397434, 1.6, 6))
for n, (a, b) in enumerate(((5.9, 1.7), (11.7, 1.4), (22.0, 2.2))): K[f'ooo{n}'] = (H, tepki(264499, a, b, gir=.02))
for n, a in enumerate((1.0, 7.25, 11.6)): K[f'ah{n}'] = (H, tepki(324897, a, 1.7, gir=.02))
yaz(CIK + '/tribun.bin', K)
