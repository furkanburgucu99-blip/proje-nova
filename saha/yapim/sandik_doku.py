"""sandik.webp ve sandik-nr.webp: Poly Haven raw_plank_wall (CC0) taramasından beş tahta. Renk ortalaması eski dokuyla aynı tutulur: rakibin sandık önündeki ayırt edilirliği ölçülmüştü.
python sandik_doku.py <ham klasör> <saha/doku> <eski sandik.webp>"""
import sys, numpy as np
from PIL import Image
K, D, E = sys.argv[1:4]; ac = lambda n: np.asarray(Image.open(f'{K}/ham_{n}.jpg').convert('RGB')).astype(float); d, nn, r, h = ac('d'), ac('n'), ac('r'), ac('h')
s = h.mean((1, 2)); k = np.convolve(s, np.ones(5) / 5, 'same'); m = [i for i in range(20, len(k) - 20) if k[i] == k[i - 20:i + 21].min() and k[i] < k[max(0, i - 60):i + 61].mean() - 8]; print('ek yerleri', m)
iyi = None
for i in range(len(m) - 5):
    b = m[i + 5] - m[i]
    for x in range(0, 2048 - b, 64):
        q = d[m[i]:m[i + 5], x:x + b]; ek = np.abs(np.diff(q.mean(2), axis=1)).mean(0).max(); v = ek + q.mean(2).std()   # dikey ek ve ton sıçraması en az olan yer
        if iyi is None or v < iyi[0]: iyi = (v, m[i], x, b)
_, y, x, b = iyi; kes = lambda a: np.asarray(Image.fromarray(a[y:y + b, x:x + b].clip(0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS)).astype(float)
es = np.asarray(Image.open(E).convert('RGB')).astype(float); q = kes(d); g = q.mean(2, keepdims=True); q = g + (q - g) * .72; q *= es.mean((0, 1)) / q.mean((0, 1)) * np.array([1.05, 1, .93]); print(iyi, es.mean((0, 1)), q.mean((0, 1)))
Image.fromarray(q.clip(0, 255).astype('uint8')).save(D + '/sandik.webp', quality=82, method=6)
z = kes(nn); z[..., 2] = kes(r)[..., 0]; Image.fromarray(z.clip(0, 255).astype('uint8')).save(D + '/sandik-nr.webp', quality=80, method=6)
