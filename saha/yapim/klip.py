# Hareket klipleri -> saha/klip.js. Kaynak: Quaternius Universal Animation Library 1 ve 2 (Standard), CC0,
# https://opengameart.org/content/universal-animation-library (ve -2). Kullanım: python3 -I yapim/klip.py <ual1.glb> <ual2.glb> > klip.js
import sys, os, json, struct, numpy as np

def yukle(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); ham = b[20+n+8:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        dt = {5126: np.float32, 5123: np.uint16, 5122: np.int16, 5121: np.uint8, 5120: np.int8}[a['componentType']]
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0) or k * dt().itemsize
        x = np.array([np.frombuffer(ham, dt, k, o + m * st) for m in range(a['count'])], float)
        return x / np.iinfo(dt).max if a.get('normalized') else x
    N = j['nodes']; ust = [-1] * len(N)
    for i, q in enumerate(N):
        for c in q.get('children', []): ust[c] = i
    sira = []
    def gez(i):
        sira.append(i)
        for c in N[i].get('children', []): gez(c)
    for i in range(len(N)):
        if ust[i] < 0: gez(i)
    ad = {q.get('name'): i for i, q in enumerate(N)}; anim = {a['name']: a for a in j['animations']}
    def poz(klip, paylar):
        a = anim[klip]; ch = {}; T1 = 0
        for c in a['channels']:
            s = a['samplers'][c['sampler']]; T = acc(s['input'])[:, 0]; T1 = max(T1, T[-1]); ch[(c['target']['node'], c['target']['path'])] = (T, acc(s['output']), s.get('interpolation', 'LINEAR'))
        W = np.zeros((len(paylar), len(N), 4, 4))
        for f, t in enumerate(np.array(paylar) * T1):
            for i in sira:
                q = N[i]; v = {'translation': np.array(q.get('translation', [0, 0, 0]), float), 'rotation': np.array(q.get('rotation', [0, 0, 0, 1]), float), 'scale': np.array(q.get('scale', [1, 1, 1]), float)}
                for p in v:
                    if (i, p) not in ch: continue
                    T, V, it = ch[(i, p)]
                    if it == 'CUBICSPLINE': V = V[1::3]
                    h = min(max(np.searchsorted(T, t, 'right') - 1, 0), len(T) - 1); h2 = min(h + 1, len(T) - 1)
                    u = 0 if h2 == h or it == 'STEP' else min(max((t - T[h]) / (T[h2] - T[h]), 0), 1)
                    x, y = V[h], V[h2]
                    if p == 'rotation' and np.dot(x, y) < 0: y = -y
                    v[p] = x + (y - x) * u
                x, y, z, w = v['rotation'] / np.linalg.norm(v['rotation'])
                M = np.eye(4); M[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]) * v['scale']; M[:3, 3] = v['translation']
                W[f, i] = M if ust[i] < 0 else W[f, ust[i]] @ M
        return W
    return ad, poz

# eklemler: kalça, göğüs, boyun, baş; sol sonra sağ: kalça eklemi, diz, bilek, parmak kökü, omuz, dirsek, el
EK = ['pelvis', 'spine_03', 'neck_01', 'Head'] + [n + s for s in ('_l', '_r') for n in ('thigh', 'calf', 'foot', 'ball', 'upperarm', 'lowerarm', 'hand')]
K = [yukle(f) for f in sys.argv[1:3]]
# birinci paketin (Godot) iskelet adları farklı
DEF = {'pelvis': 'DEF-hips', 'spine_03': 'DEF-spine.003', 'neck_01': 'DEF-neck', 'Head': 'DEF-head', **{n + s: 'DEF-' + d + s.upper().replace('_', '.') for s in ('_l', '_r') for n, d in [('thigh', 'thigh'), ('calf', 'shin'), ('foot', 'foot'), ('ball', 'toe'), ('upperarm', 'upper_arm'), ('lowerarm', 'forearm'), ('hand', 'hand')]}}
def oku(klip, n, dongu):
    ad, poz = K[0] if klip in ('Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Crouch_Idle_Loop', 'Crouch_Fwd_Loop', 'Jump_Start', 'Jump_Loop', 'Jump_Land', 'Death01', 'Hit_Chest', 'Hit_Head', 'Fixing_Kneeling', 'A_TPose') else K[1]
    W = poz(klip, [i / n if dongu else i / (n - 1) for i in range(n)])
    P = np.stack([W[:, ad[e if e in ad else DEF[e]], :3, 3] for e in EK], 1)
    return P * [-1, 1, 1]   # oyunda +x sağ, +z ileri

def yazi(a): return '[' + ','.join(str(int(round(v * 1000))) for v in np.asarray(a).ravel()) + ']'
cik = {}
ref = oku('A_TPose', 1, True)[0]
cik['ref'] = yazi(ref)
for klip, n in [('Walk_Loop', 32), ('Jog_Fwd_Loop', 32), ('Sprint_Loop', 32), ('Crouch_Fwd_Loop', 32)]:
    P = oku(klip, n, True)
    z = P[:, EK.index('foot_l'), 2] - P[:, 0, 2]; y = P[:, EK.index('foot_l'), 1]
    P = np.roll(P, -int(np.argmax(z)), 0)   # evre 0: sol ayak en önde (topuk basışı)
    cik[klip] = yazi(P)
for klip, n, d in [('Idle_Loop', 16, True), ('Crouch_Idle_Loop', 16, True), ('Jump_Start', 16, False), ('Jump_Loop', 8, True), ('Jump_Land', 16, False), ('Death01', 32, False), ('Hit_Knockback', 24, False), ('Hit_Chest', 8, False), ('Hit_Head', 8, False), ('OverhandThrow', 24, False), ('Sword_Regular_A', 16, False), ('Fixing_Kneeling', 32, False), ('Slide_Loop', 8, True)]:
    cik[klip] = yazi(oku(klip, n, d))
print('// Üretildi: yapim/klip.py. Quaternius Universal Animation Library 1-2 (CC0). Eklem konumları, milimetre.')
print('export const EK = ' + str(len(EK)) + ';')
for k, v in cik.items(): print(f'export const {k} = {v};')
