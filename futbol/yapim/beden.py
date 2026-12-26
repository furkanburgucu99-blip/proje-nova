"""Futbolcu: gövde, forma, şort, çorap, ayakkabı, el, eldiven ve altı ayrı baş -> beden.npz.  Kaynak beden: MakeHuman (CC0).
Çalıştırma: Blender'ın bpy'si ile, içinde kay/ olan klasörde: python beden.py beden.npz
Ağ yardımcıları ve yüz üretimi Saha'nın kisi.py dosyasından gelir."""
import os, sys
_y = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../saha/yapim/kisi/'); _s = open(_y + 'kisi.py').read().replace("os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ortak.py')", "_y + 'ortak.py'")
exec(_s[:_s.index('# ---- üniforma')]); exec(_s[_s.index('def azalt('):_s.index('uv_, un, uT')]); exec(_s[_s.index('# ---- yüzler'):_s.index('# ---- teçhizat')])
hipY, dizY, bilek = P[ix('butL')][1], P[ix('kavalL')][1], P[ix('ayakL')][1]; YANLAR = lambda *a: [ix(k + d) for k in a for d in 'LR']
def komsu(T): return np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
def yumusat(a, E, k, m=None, f=.5):
    for _ in range(k):
        s = np.zeros_like(a); c = np.zeros(len(a)); np.add.at(s, E[:, 0], a[E[:, 1]]); np.add.at(s, E[:, 1], a[E[:, 0]]); np.add.at(c, E[:, 0], 1); np.add.at(c, E[:, 1], 1); b = a + (s / np.maximum(c, 1)[:, None] - a) * f; a = b if m is None else np.where(m[:, None], b, a)
    return a
def sik(F, V, lv):   # yüzeyi sıklaştırır, ağırlıkları taşır
    ids = np.unique(np.concatenate(F)); mp = {a: i for i, a in enumerate(ids)}; me = bpy.data.meshes.new('u'); me.from_pydata(V[ids].tolist(), [], [[mp[a] for a in f] for f in F]); o = bpy.data.objects.new('u', me); bpy.context.collection.objects.link(o)
    for k in KE: o.vertex_groups.new(name=k)
    for a, i in mp.items():
        for k in np.nonzero(W[a])[0]: o.vertex_groups[int(k)].add([i], float(W[a, k]), 'REPLACE')
    if lv: m = o.modifiers.new('u', 'SUBSURF'); m.levels = lv
    x = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); x.calc_loop_triangles(); v = np.array([q.co[:] for q in x.vertices]); w = np.zeros((len(v), len(KE))); T = np.array([q.vertices[:] for q in x.loop_triangles])
    for q in x.vertices:
        for g in q.groups: w[q.index, g.group] = g.weight
    bpy.data.objects.remove(o); return v, T, w / (w.sum(1, keepdims=True) + 1e-9)
def ayir(v, T, w, m):   # yalnız üç köşesi de seçili üçgenler
    t = T[m[T].all(1)]; u = np.unique(t); j = -np.ones(len(v), int); j[u] = np.arange(len(u)); return v[u], j[t], w[u], u
v, T, w = sik([f for f in G['helper-tights'] if W[f][:, YANLAR('el')].sum() / len(f) < .35 and V0[f][:, 1].mean() < 1.56], V0, 2); E = komsu(T); y = v[:, 1]; sd = np.where(v[:, 0] > 0, 0, 1)
kol = w[:, YANLAR('kol', 'on', 'el')].sum(1) + .6 * w[:, YANLAR('omuz')].sum(1) * (abs(v[:, 0]) > .19) > .5; bacak = (y < hipY - .02) & ~kol; govde = ~kol & ~bacak
def tkol(q, D): A, B = P[ix('kol' + D)], P[ix('on' + D)]; return (q - A) @ (B - A) / ((B - A) @ (B - A))
tk = np.where(sd == 0, tkol(v, 'L'), tkol(v, 'R')); vs = yumusat(v, E, 14, y > .16); PARCA = {}
# ---- Şort ---- paça bol; bacakla birlikte döner
n = normal(vs, T)
m = ~kol & (y < hipY + .07) & (y > dizY + .115); q = vs.copy() + n * .012
for d, D in enumerate('LR'):
    A, B = P[ix('but' + D)], P[ix('kaval' + D)]; s = (sd == d) & (y < hipY + .02) & ~kol; t = np.clip((A[1] - q[s][:, 1]) / (A[1] - B[1]), 0, 1); ek = A + (B - A) * t[:, None]; r = q[s] - ek; r[:, 1] = 0; rr = np.hypot(r[:, 0], r[:, 2]); fi = np.arctan2(r[:, 2], r[:, 0]); yk = np.maximum(rr + .006, np.interp(t, [0, .25, .5, .8], [.10, .112, .121, .131])) + .005 * np.sin(fi * 5 + 2 * np.sin(t * 9) + d) * np.clip(t * 2.5, 0, 1) + .003 * np.sin(t * 38 + fi * 2); ic = np.clip(abs(ek[:, 0] + r[:, 0] * yk / np.maximum(rr, .01)) / .012, 0, 1); x = ek + r * (1 + (yk / np.maximum(rr, .01) - 1) * np.clip((t + .03) / .2, 0, 1))[:, None]; sg = 1 if d == 0 else -1; x[:, 0] = sg * np.maximum(x[:, 0] * sg, .003); q[s] = np.column_stack([x[:, 0], q[s][:, 1], x[:, 2]])
q = yumusat(q, E, 3); q[:, 1] = np.where(m, np.maximum(q[:, 1], dizY + .135), q[:, 1]); SQ = q[m]; q -= n * (.016 * np.clip((q[:, 1] - hipY + .13) / .06, 0, 1))[:, None]; PARCA['sort'] = ayir(q, T, w, m)[:3]
# ---- Forma ---- gövde bedenden, etek ayrı bir tüp: şortun dışından düz iner. Kollar ayrı parça (dokusu ayrı)
q = yumusat(vs, E, 26, govde | (tk < .3)); n = normal(q, T); CZ = -.012; NF = 60; YY = np.linspace(1.16, hipY - .085, 11)
def aci(p): return np.arctan2(p[:, 2] - CZ, p[:, 0])
def tablo(p, ara, yy):   # her yükseklik ve açıda en dış yarıçap
    f = ((aci(p) + np.pi) / (2 * np.pi) * NF).astype(int) % NF; R = np.hypot(p[:, 0], p[:, 2] - CZ); o = np.zeros((len(yy), NF))
    for j, h in enumerate(yy):
        for k in range(NF): o[j, k] = R[(abs(p[:, 1] - h) < ara) & (np.minimum((f - k) % NF, (k - f) % NF) <= 1)].max(initial=0)
    return o
Tg = tablo(q[govde], .022, YY); Ts = tablo(SQ, .03, YY); gg = tablo(q[govde & (abs(v[:, 0]) < .2)], .06, [1.25])[0]; TR = np.maximum(np.maximum(Tg, Ts) + .013, gg * np.interp(YY, [.8, 1.0, 1.16], [.985, 1.0, 1.01])[:, None])
for _ in range(3): TR = (TR + np.roll(TR, 1, 1) + np.roll(TR, -1, 1)) / 3
TR = np.maximum(TR, np.maximum(Tg, Ts) + .008); f0 = (np.arange(NF) + .5) / NF * 2 * np.pi - np.pi; hh = YY[:, None]; et = np.clip((1.05 - hh) / .2, 0, 1)
TR = TR + .0045 * et * np.sin(f0 * 7 + 1.4 * np.sin(hh * 19)) + .0045 * np.exp(-((hh - 1.05) / .06) ** 2) * np.sin(hh * 100 + 2.2 * np.sin(f0 * 3)) * np.clip((1.16 - hh) / .05, 0, 1) + .002 * np.sin(hh * 40 + f0 * 5) * np.clip((1.16 - hh) / .05, 0, 1)
tp = np.array([[TR[j, k] * np.cos(f0[k]), YY[j], CZ + TR[j, k] * np.sin(f0[k])] for j in range(len(YY)) for k in range(NF)]); tt = np.array([x for j in range(len(YY) - 1) for k in range(NF) for x in ([j * NF + k, j * NF + (k + 1) % NF, (j + 1) * NF + k], [j * NF + (k + 1) % NF, (j + 1) * NF + (k + 1) % NF, (j + 1) * NF + k])]); kd = KDTree(int(govde.sum())); gi = np.nonzero(govde)[0]; [kd.insert(q[i], k) for k, i in enumerate(gi)]; kd.balance(); tw = w[gi[[kd.find((x[0] * .9, max(x[1], hipY + .02), x[2]))[1] for x in tp]]].copy()
al_ = np.clip((hipY + .03 - tp[:, 1]) / .11, 0, 1); ya = np.clip(abs(tp[:, 0]) / .14, 0, 1) * al_ * .45; tw *= (1 - ya)[:, None]; tw[:, ix('butL')] += ya * (tp[:, 0] > 0); tw[:, ix('butR')] += ya * (tp[:, 0] <= 0)
ust = (govde | kol & (tk < .2)) & (y > 1.13) & (y < P[ix('boyun')][1] + .036); u = q + n * .0115; g_ = np.clip((1.30 - y) / .14, 0, 1) * govde; R = np.hypot(q[:, 0], q[:, 2] - CZ); f = aci(q); hd = np.interp((f + np.pi) / (2 * np.pi) * NF - .5, np.arange(-1, NF + 1), np.r_[TR[0, -1], TR[0], TR[0, 0]]); yr = np.maximum(R + .0115, R + (hd - R) * np.clip((1.30 - y) / .12, 0, 1)); s_ = govde & (y < 1.32); u[s_] = np.column_stack([q[s_][:, 0] * (yr / R)[s_], y[s_], CZ + (q[s_][:, 2] - CZ) * (yr / R)[s_]]); u += n * (.0018 * np.sin(u[:, 0] * 46 + u[:, 1] * 33 + 2 * np.sin(u[:, 1] * 11)) * (y > 1.2))[:, None]; u[:, 1] = np.where(ust, np.maximum(u[:, 1], 1.158), u[:, 1]); u = yumusat(u, E, 9, ust & (abs(v[:, 0]) > .07) & (y > 1.2) & (y < 1.43)); A1 = ayir(u, T, w, ust); PARCA['forma'] = (np.concatenate([A1[0], tp]), np.concatenate([A1[1], (tt if (normal(tp, tt)[:, [0, 2]] * tp[:, [0, 2]]).sum() > 0 else tt[:, ::-1]) + len(A1[0])]), np.concatenate([A1[2], tw]))
q = vs.copy(); kk = {}
for d, D in enumerate('LR'):
    A, B = P[ix('kol' + D)], P[ix('on' + D)]; s_ = kol & (sd == d); t = np.minimum(tk[s_], .70); ek = A + (B - A) * t[:, None]; r_ = q[s_] - (A + (B - A) * tk[s_][:, None]); rr = np.linalg.norm(r_, axis=1); fi = np.arctan2(r_[:, 2], r_[:, 1]); yk = np.maximum(rr + .0118, np.interp(t, [0, .3, .7], [.06, .07, .081])) + (.0022 * np.sin(t * 24 + 2 * np.sin(fi * 2)) + .003 * np.sin(fi * 4 + t * 8)) * np.clip((t - .2) / .2, 0, 1); k_ = np.clip((t - .1) / .2, 0, 1); q[s_] = np.where((tk[s_] < .1)[:, None], u[s_], ek + r_ * ((rr + .0118 + (yk - rr - .0118) * k_) / np.maximum(rr, .01))[:, None])
q = yumusat(q, E, 2, kol & (tk > .2)); PARCA['kolluk'] = ayir(q, T, w, kol & (tk > .1) & (tk < .78))[:3]
# ---- Çorap ---- dizin altında lastikli kıvrım, önde tekmelik
m = ~kol & (y < dizY - .03) & (y > .06); n = normal(vs, T); q = vs + n * .0045; h = q[:, 1]; on = np.clip(n[:, 2], 0, 1); q += n * (.0055 * np.exp(-((h - dizY + .075) / .02) ** 2) + .0065 * on * np.exp(-(np.maximum(0, abs(h - .30) - .07) / .03) ** 2) + .0022 * np.exp(-((h - .13) / .035) ** 2) * np.sin(h * 210 + 1.5 * np.sin(v[:, 0] * 60)))[:, None]; q[:, 1] = np.minimum(q[:, 1], dizY - .058); PARCA['corap'] = ayir(q, T, w, m)[:3]
# ---- Ayakkabı ---- alçak bilekli halı saha ayakkabısı, ayrı taban
m = ~kol & (y < .125); q = v.copy(); q = yumusat(q, E, 8, y < .14)
for d, D in enumerate('LR'):
    C = P[ix('ayak' + D)]; s = (sd == d) & (y < .13); c = np.array([C[0], 0, C[2] + .035]); z = q[s] - c; yy = q[s][:, 1]; tb = yy < .02; g = np.where(tb, 1.13, 1.06); q[s] = np.column_stack([c[0] + z[:, 0] * g, np.where(tb, 0, yy * .99 + .009), c[2] + z[:, 2] * np.where(z[:, 2] > 0, 1.035, 1.07)])
q[:, 1] = np.where(m, np.minimum(q[:, 1], .104 - .018 * np.clip(-(q[:, 2] - P[ix('ayakL')][2]) / .05, -1, 0)), q[:, 1]); PARCA['bot'] = ayir(q, T, w, m)[:3]
# ---- Ten ---- kol, boyun, diz; kumaşın altında kalan yer çizilmez
B0 = [f for f in G['body']]; bv, bT, bw = sik([f for f in B0 if W[f][:, YANLAR('el')].sum() / len(f) < .5 and V0[f][:, 1].mean() < 1.62 and W[f][:, [ix('bas')]].sum() / len(f) < .55], V0, 1); by = bv[:, 1]; bs = np.where(bv[:, 0] > 0, 0, 1); bt = np.where(bs == 0, tkol(bv, 'L'), tkol(bv, 'R')); bk = (bw[:, YANLAR('kol', 'on', 'el')].sum(1) > .5); m = bk & (bt > .5) | ~bk & (by > P[ix('boyun')][1] - .05) | ~bk & (by > dizY - .11) & (by < dizY + .2); PARCA['ten'] = ayir(bv, bT, bw, m)[:3]
# ---- El ---- dinlenen el: parmaklar hafifçe kıvrık; kaleci eldiveni aynı elin kalını
HV = V0.copy(); SB = sk['bones']
for D in 'LR':
    s = '.' + D; bil = J(V0, 'wrist' + s); orta = J(V0, 'finger3-1' + s); ser = J(V0, 'finger5-1' + s); isa = J(V0, 'finger2-1' + s); avuc = np.cross(orta - bil, ser - isa); avuc /= np.linalg.norm(avuc); bas_ = J(V0, 'finger1-3' + s) - orta; avuc *= np.sign(avuc @ bas_)
    for p in range(1, 6):
        js = [J(V0, f'finger{p}-{k}' + s) for k in (1, 2, 3)]; uc = js[2] + (js[2] - js[1]); yon = uc - js[0]; yon /= np.linalg.norm(yon); ek = np.cross(yon, avuc); ek /= np.linalg.norm(ek); ac = [.18, .25, .3] if p == 1 else [.12 + .045 * p, .26 + .035 * p, .2]; M = np.eye(4); kat_ = []
        for jp, c in zip(js, ac):
            R3 = np.array(Matrix.Rotation(c, 3, Vector(ek))); X = np.eye(4); X[:3, :3] = R3; X[:3, 3] = jp - R3 @ jp; M = M @ X; kat_.append(M.copy())
        for k in (1, 2, 3):
            for a_, g_ in YW.get(f'finger{p}-{k}' + s, {}).items(): HV[a_] += g_ * ((kat_[k - 1] @ np.r_[V0[a_], 1])[:3] - V0[a_])
EF = [f for f in B0 if W[f][:, YANLAR('el')].sum() / len(f) >= .42]; ev, eT, ew = sik(EF, HV, 1); PARCA['el'] = (ev, eT, ew); g = yumusat(ev, komsu(eT), 3); g += normal(g, eT) * .0068; PARCA['eldiven'] = (g, eT, ew)
# ---- Başlar ---- ten, saç, sakal; saç yüzeyden kalkar
BAS = [('genc', 0xe0ac85, 0x1f1712, .0, 'kisa'), ('yasli', 0xcf9a72, 0x2a2019, .75, 'kisa'), ('afrika', 0x7a4a2e, 0x0f0c0b, .25, 'kivir'), ('genc', 0xc48b62, 0x17110e, .5, 'ust'), ('genc', 0xeec3a0, 0x7a5530, .0, 'dalga'), ('yasli', 0xd6a37c, 0x3a2b20, .35, 'topuz')]; BASLAR = []
def sac(L, o, tip, renk):   # saçın hacmi: kafanın gerçek yüzeyinden kalkan, kenarda sıfıra inen kabuk
    if tip == 'kisa': return
    cx = np.array([0, o['ey'] + .02, (o['ez'] + o['arka']) / 2 - .004]); v0, t0 = L[0][0], L[0][2]; ag = BVHTree.FromPolygons([tuple(x) for x in v0], [tuple(int(i) for i in f) for f in t0]); kal = dict(kivir=.021, ust=.02, dalga=.02, topuz=.006)[tip]; nu, nv_ = 72, 24; v = []; r = np.random.RandomState(5); fz = r.rand(12) * 6.28
    for j in range(nv_ + 1):
        for i in range(nu):
            p = 2 * np.pi * i / nu; on_ = np.sin(p); on2 = [-1, -.5, -.1, .25, .6, 1]; et_ = np.interp(on_, on2, [-.42, -.36, .02, .34, .43, .47]) if tip in ('dalga', 'topuz') else np.interp(on_, on2, [-.3, -.22, .06, .36, .45, .48]) if tip == 'kivir' else np.interp(on_, on2, [.3, .33, .42, .47, .47, .5]); et_ += .018 * np.sin(p * 11 + fz[0]) + .012 * np.sin(p * 23); th = (np.pi / 2 - np.arcsin(et_)) * j / nv_; u = np.array([np.sin(th) * np.cos(p), np.cos(th), np.sin(th) * np.sin(p)]); h = ag.ray_cast(Vector(cx + u * .3), Vector(-u), .3); R_ = .3 - h[3] if h[3] is not None else .11; ken = np.clip((1 - j / nv_) * 4.5, 0, 1) ** .6
            if tip == 'kivir': g_ = .8 + .22 * np.sin(p * 13 + th * 9 + fz[1]) * np.sin(th * 21 + fz[2]) + .12 * np.sin(p * 21 + fz[3])
            elif tip == 'ust': g_ = .7 + .45 * max(0, on_) + .16 * np.sin(p * 17 + th * 5) * np.sin(th)
            elif tip == 'dalga': g_ = .72 + .22 * np.sin(p * 7 + th * 5 + fz[4]) + .16 * np.sin(p * 16 + fz[5] + th * 8) + .2 * max(0, on_)
            else: g_ = .8 + .3 * np.sin(p * 30)
            v.append(cx + u * (R_ + kal * g_ * ken - .0012))
    f = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(1, nv_) for i in range(nu)] + [tuple(nu + i for i in range(nu))]; vt = al(ver(v, f)); vv = np.array(vt[0]); tel = np.sin(np.arctan2(vv[:, 2] - cx[2], vv[:, 0]) * 24 + vv[:, 1] * 130 + 2 * np.sin(vv[:, 0] * 60)); rk = hex3(renk) * (.8 + .35 * np.clip(tel * .5 + .5, 0, 1) + .2 * r.rand(len(vv)))[:, None]; ns = normal(vv, vt[1]); vt2 = kabuk(vt[0], vt[1], 0, 1300); kd = KDTree(len(vv)); [kd.insert(x_, i_) for i_, x_ in enumerate(vv)]; kd.balance(); j_ = [kd.find(x_)[1] for x_ in vt2[0]]; koy(L, vt2, rk[j_], 0, 0, n=ns[j_])
    if tip == 'topuz': vt = silin(.024, .036, 12, .02, .5); koy(L, vt, renk, 0, 0, [0, o['ey'] + .085, o['arka'] - .012], Euler((1.35, 0, 0)))
OLCU = []
for ad, ten, sc, sk_, tip in BAS:
    L, o = yuz(ad, ten, sc, sk_); OLCU.append([o['ex'], o['ey'], o['my'], hex(sc)[2:].zfill(6), sk_]); sac(L, o, tip, sc); v_, n_, t_, c_, _, _ = topla(L); ww = np.zeros((len(v_), len(KE))); kb = np.clip((v_[:, 1] - 1.53) / .045, 0, 1); ww[:, ix('bas')] = kb; ww[:, ix('boyun')] = 1 - kb; BASLAR.append((v_, n_, t_, c_, ww)); print(ad, tip, len(v_), len(t_), flush=True)
# ---- Gölge ve üçgen azaltma ---- 0: yakın, 1: uzak
HED = {'kolluk': (700, 170), 'forma': (2000, 520), 'sort': (1100, 300), 'corap': (760, 220), 'bot': (900, 200), 'ten': (1700, 420), 'el': (2100, 220), 'eldiven': (1500, 220)}; dv = []; dt = []; o_ = 0
for k in PARCA:
    if k != 'eldiven': dv.append(PARCA[k][0]); dt.append(PARCA[k][1] + o_); o_ += len(PARCA[k][0])
dv.append(BASLAR[0][0]); dt.append(BASLAR[0][2] + o_); DUNYA = (np.concatenate(dv), np.concatenate(dt)); cik = {}
for k, (v_, t_, w_) in PARCA.items():
    n_ = normal(v_, t_)
    if k == 'forma': r_ = v_ - [0, 0, CZ]; r_[:, 1] = 0; r_ /= np.linalg.norm(r_, axis=1, keepdims=True) + 1e-9; b_ = np.clip(1 - (abs(v_[:, 1] - 1.16) - .03) / .03, 0, 1); b_ = np.where(((n_ * r_).sum(1) < .22) & (v_[:, 1] < 1.41), 1, b_)[:, None]; n_ = n_ * (1 - b_) + r_ * b_; n_ /= np.linalg.norm(n_, axis=1, keepdims=True) + 1e-9
    for lod in (0, 1): a, nn, tt, j = azalt(v_, n_, t_, w_, HED[k][lod]); kum = k in ('forma', 'kolluk', 'sort'); ao = golge(a + nn * (.013 if kum else 0), nn, tt, DUNYA, .2, 40); ao = np.maximum(ao, .62 if kum else .3); ao = np.where((k == 'forma') & (abs(a[:, 1] - 1.16) < .035), np.maximum(ao, .92), ao); cik[f'{k}{lod}'] = (a, nn, tt, np.repeat((.38 + .62 * ao)[:, None], 3, 1), w_[j]); print(k, lod, len(a), len(tt), round(ao.mean(), 2), flush=True)
for i, (v_, n_, t_, c_, w_) in enumerate(BASLAR):
    # boynun altı formayla aynı gölgeyi alır; uzak baş, yakınının seyreltilmişi
    cik[f'bas{i}0'] = (v_, n_, t_, c_, w_); a, nn, tt, j = azalt(v_, n_, t_, w_, 1050); cik[f'bas{i}1'] = (a, nn, tt, c_[j], w_[j])
np.savez(sys.argv[1], OLCU=json.dumps(OLCU, default=float), P=P, K=np.array(KE), **{f'{k}_{q}': x for k, l in cik.items() for q, x in zip('vntcw', l)}); print('bitti')
