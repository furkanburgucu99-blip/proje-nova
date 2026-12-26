"""Tribündeki insan: az üçgenli, montlu, kolları yanda; kol köşeleri omuz etrafında kalkabilsin diye işaretli -> seyirci.bin
Çalıştırma: Blender'ın bpy'si ile, içinde kay/ olan klasörde: python seyirci.py seyirci.bin"""
import os, sys, struct
_b = os.path.dirname(os.path.abspath(__file__)); _s = open(os.path.join(_b, 'beden.py')).read(); exec(_s[:_s.index('# ---- Forma ----')])
F = [f for f in G['body'] if V0[f][:, 1].mean() > .05]; ids = np.unique(np.concatenate(F)); mp = {a: i for i, a in enumerate(ids)}; tv = V0[ids]; tw = W[ids]; tt = np.array([[mp[q[0]], mp[q[k]], mp[q[k + 1]]] for q in F for k in range(1, len(q) - 1)]); n = normal(tv, tt); E = komsu(tt); q = yumusat(tv, E, 6, tv[:, 1] < 1.5); y = q[:, 1]
el_ = tw[:, YANLAR('el')].sum(1)
for sg in (1, -1):   # parmaklar yumruğa toplanır: el köşeleri küçük bir yumurtanın yüzüne oturur
    m = (el_ > .4) & (q[:, 0] * sg > 0); c = q[m].mean(0); c = c + (q[(el_ > .4) & (el_ < .7) & (q[:, 0] * sg > 0)].mean(0) - c) * .45; d = q[m] - c; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; q[m] += (c + d * [.04, .052, .045] - q[m]) * np.clip((el_[m] - .4) / .4, 0, 1)[:, None]
kl = tw[:, YANLAR('kol', 'on', 'el')].sum(1); bs = tw[:, [ix('bas')]].sum(1); q += normal(q, tt) * (np.where((bs > .4) | (tw[:, YANLAR('el')].sum(1) > .4), .004, np.where(y > .86, .03, .02)))[:, None]
# kollar aşağı iner
for d, D in enumerate('LR'):
    A = P[ix('kol' + D)]; s = (kl > 0) & (q[:, 0] * (1 if d == 0 else -1) > 0); R3 = np.array(Matrix.Rotation((-1 if d == 0 else 1) * .8, 3, 'Z')); q[s] = q[s] + (((q[s] - A) @ R3.T + A) - q[s]) * kl[s][:, None]
kd = KDTree(len(q)); [kd.insert(x, i) for i, x in enumerate(q)]; kd.balance(); ey = V0[np.unique(np.concatenate(G['helper-l-eye']))].mean(0); print('göz', ey)
# baş ayrı azaltılır: yüzün biçimi az üçgende de kalsın. İki kademe: ön sıralar ve geri kalan
BY = q[:, 1] > P[ix('bas')][1] - .03; hepsi = b''; pad = lambda x: x + b'\0' * (-len(x) % 4)
for govde, bas in ((560, 380), (200, 90)):
    A, T, U = [], [], 0
    for m, n_ in ((~BY, govde), (BY, bas)):
        f = tt[m[tt].any(1)] if m is BY else tt[m[tt].all(1) | ~BY[tt].all(1) & ~BY[tt].any(1)]; u = np.unique(f); jj = -np.ones(len(q), int); jj[u] = np.arange(len(u)); a, t = kabuk(q[u], jj[f], 0, n_); A.append(a); T.append(np.asarray(t) + U); U += len(a)
    a = np.concatenate(A); t = np.concatenate(T); j = np.array([kd.find(x)[1] for x in a]); nn = normal(a, t); z = a[:, 2]; yy = a[:, 1]; hb = bs[j] > .5
    ns = normal(q, tt)[j]; nn = np.where(hb[:, None], ns, nn * .5 + ns * .5); nn /= np.linalg.norm(nn, axis=1)[:, None]
    tur = np.zeros(len(a)); tur[yy < .93] = 3; tur[hb & (yy > 1.5)] = 1; el = tw[j][:, YANLAR('el')].sum(1); tur[el > .6] = 1; sacli = hb & ((yy > ey[1] + .055) | (z < ey[2] - .075) & (yy > ey[1] - .055)); a = a + nn * (sacli * .012)[:, None]; kk = np.clip(kl[j], 0, 1)
    b = [np.round(a / 2.2 * 32767).astype('<i2'), np.round(nn * 127).astype('i1'), tur.astype('u1'), np.round(kk * 255).astype('u1'), t.astype('<u2')]; hepsi += struct.pack('<II', len(a), len(t)) + b''.join(pad(x.tobytes()) for x in b); print(len(a), len(t), np.bincount(tur.astype(int)), a.min(0), a.max(0))
open(sys.argv[1], 'wb').write(hepsi)
