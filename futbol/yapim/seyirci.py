"""Tribündeki insan: az üçgenli, montlu, kolları yanda; kol köşeleri omuz etrafında kalkabilsin diye işaretli -> seyirci.bin
Çalıştırma: Blender'ın bpy'si ile, içinde kay/ olan klasörde: python seyirci.py seyirci.bin"""
import os, sys, struct
_b = os.path.dirname(os.path.abspath(__file__)); _s = open(os.path.join(_b, 'beden.py')).read(); exec(_s[:_s.index('# ---- Forma ----')])
F = [f for f in G['body'] if V0[f][:, 1].mean() > .05]; ids = np.unique(np.concatenate(F)); mp = {a: i for i, a in enumerate(ids)}; tv = V0[ids]; tw = W[ids]; tt = np.array([[mp[q[0]], mp[q[k]], mp[q[k + 1]]] for q in F for k in range(1, len(q) - 1)]); n = normal(tv, tt); E = komsu(tt); q = yumusat(tv, E, 6, tv[:, 1] < 1.5); y = q[:, 1]
kl = tw[:, YANLAR('kol', 'on', 'el')].sum(1); bs = tw[:, [ix('bas')]].sum(1); q += normal(q, tt) * (np.where(bs > .4, .004, np.where(y > .86, .03, .02)))[:, None]
# kollar aşağı iner
for d, D in enumerate('LR'):
    A = P[ix('kol' + D)]; s = (kl > 0) & (q[:, 0] * (1 if d == 0 else -1) > 0); R3 = np.array(Matrix.Rotation((-1 if d == 0 else 1) * .72, 3, 'Z')); q[s] = q[s] + (((q[s] - A) @ R3.T + A) - q[s]) * kl[s][:, None]
a, t = kabuk(q, tt, 0, 250); kd = KDTree(len(q)); [kd.insert(x, i) for i, x in enumerate(q)]; kd.balance(); j = np.array([kd.find(x)[1] for x in a]); nn = normal(a, t); ey = V0[np.unique(np.concatenate(G['helper-l-eye']))].mean(0); z = a[:, 2]; yy = a[:, 1]
tur = np.zeros(len(a)); tur[yy < .93] = 3; tur[(bs[j] > .5) & (yy > 1.56)] = 1; tur[(bs[j] > .5) & ((yy > ey[1] + .055) | (z < ey[2] - .07) & (yy > ey[1] - .06))] = 2; el = tw[j][:, YANLAR('el')].sum(1); tur[el > .5] = 1; kk = np.clip(kl[j], 0, 1)
b = [np.round(a / 2.2 * 32767).astype('<i2'), np.round(nn * 127).astype('i1'), tur.astype('u1'), np.round(kk * 255).astype('u1'), t.astype('<u2')]; pad = lambda x: x + b'\0' * (-len(x) % 4)
open(sys.argv[1], 'wb').write(struct.pack('<II', len(a), len(t)) + b''.join(pad(x.tobytes()) for x in b)); print(len(a), len(t), np.bincount(tur.astype(int)), a.min(0), a.max(0), P[ix('kolL')])
