"""Saha'nın askeri: jeandiz "FSB Operator" (CC BY 4.0) -> oyunun 22 kemikli iskeleti.

Kullanım: python3 -I yapim/asker.py <fsb.glb> <ara_klasör>   sonra: node yapim/asker.mjs <ara_klasör>
Kaynak: https://sketchfab.com/3d-models/43a561e941704eefb1ab0614be4f0049 (Objaverse: glbs/000-022/43a561e941704eefb1ab0614be4f0049.glb)
Atılanlar: tüfek ve parçaları, bütün armalar (gerçek kurum ve bayrak), eldivenler (oyunun kendi elleri kullanılır),
gömülü animasyon. Bot etiketi ve gece görüş dürbünündeki yazılar boyanır.
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image, ImageFilter

kaynak, ara = sys.argv[1], sys.argv[2]
ham = open(kaynak, 'rb').read()
n = struct.unpack('<I', ham[12:16])[0]
J = json.loads(ham[20:20 + n])
BAS = 20 + n + 8
CT = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def oku(no):
    a = J['accessors'][no]
    v = J['bufferViews'][a['bufferView']]
    tur, c = CT[a['componentType']], NC[a['type']]
    o = BAS + v.get('byteOffset', 0) + a.get('byteOffset', 0)
    adim = v.get('byteStride') or c * tur().itemsize
    return np.stack([np.frombuffer(ham, tur, c, o + i * adim) for i in range(a['count'])])


def resim(tanim):
    im = J['images'][J['textures'][tanim['index']]['source']]
    v = J['bufferViews'][im['bufferView']]
    o = BAS + v.get('byteOffset', 0)
    return Image.open(io.BytesIO(ham[o:o + v['byteLength']]))


def yerel(d):
    if 'matrix' in d:
        return np.array(d['matrix']).reshape(4, 4).T
    x, y, z, w = d.get('rotation', [0, 0, 0, 1])
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4)
    M[:3, :3] = R * np.array(d.get('scale', [1, 1, 1]))
    M[:3, 3] = d.get('translation', [0, 0, 0])
    return M


ust = {c: i for i, d in enumerate(J['nodes']) for c in d.get('children', [])}


# cep, hücre ve şarjörler kemiğe asılı değil, animasyonla yürütülüyor: yerleri ilk kareden okunur
ILK = {}
for c in J['animations'][0]['channels']:
    ILK.setdefault(c['target']['node'], {})[c['target']['path']] = oku(J['animations'][0]['samplers'][c['sampler']]['output'])[0].tolist()
KARE = [{**d, **ILK.get(i, {})} for i, d in enumerate(J['nodes'])]


def dunya(i):
    M = yerel(KARE[i])
    while i in ust:
        i = ust[i]
        M = yerel(KARE[i]) @ M
    return M


def silahin(i):
    while i in ust:
        i = ust[i]
        if J['nodes'][i].get('name', '').startswith('Gun'):
            return True
    return False


# ---- iskelet ----
deri = J['skins'][0]
BAGLI = np.linalg.inv(oku(deri['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1))
AD = [J['nodes'][k]['name'].split(':')[-1].rsplit('_', 1)[0] for k in deri['joints']]
S = {a: BAGLI[i][:3, 3] for i, a in enumerate(AD)}
ISK = json.load(open(__file__.rsplit('/', 1)[0] + '/insan/iskelet.json'))
KEMIK = ISK['kemik']
R0 = {k: np.array(v) for k, v in zip(KEMIK, ISK['yer'])}
ORTA = np.array([S['Hips'][0], 0, 0])          # modelin ekseni x = 0'a alınır
GOVDE = np.array([0, -.01, -.035])             # gövde ve baş: oyunun omurgasına kaydırma


def oyun_kemigi(a):
    s = 'L' if a.startswith('Left') else 'R' if a.startswith('Right') else ''
    a = a[len('Left' if s == 'L' else 'Right' if s == 'R' else ''):]
    if not s:
        return {'Hips': 'kalca', 'Spine': 'bel', 'Spine1': 'sirt', 'Spine2': 'gogus', 'Neck': 'boyun'}.get(a, 'bas')
    if a.startswith('Hand'):
        return 'on' + s                        # el ayrı ağ: manşet ön kolda kalır (el kemiği 0,01 ölçekli, büzerdi)
    return {'Shoulder': 'omuz', 'Arm': 'kol', 'ForeArm': 'on', 'UpLeg': 'but', 'Leg': 'kaval', 'Foot': 'ayak'}.get(a, 'parmak') + s


def parca_donusum(a0, a1, b0, b1):
    """a0-a1 kemik parçasını b0-b1'e taşır: yön döner, boy uzar, kalınlık korunur."""
    u, v = a1 - a0, b1 - b0
    lu, lv = np.linalg.norm(u), np.linalg.norm(v)
    u, v = u / lu, v / lv
    k, c = np.cross(u, v), float(u @ v)
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    R = np.eye(3) + K + K @ K / (1 + c)
    Sm = np.eye(3) + (lv / lu - 1) * np.outer(u, u)
    M = np.eye(4)
    M[:3, :3] = R @ Sm
    M[:3, 3] = b0 - M[:3, :3] @ a0
    return M


def kaydir(t):
    M = np.eye(4)
    M[:3, 3] = t
    return M


DONUSUM = []
for a in AD:
    k = oyun_kemigi(a)
    s = k[-1] if k[-1] in 'LR' else ''
    on = {'L': 'Left', 'R': 'Right'}.get(s, '')
    src = {x: S[on + x] - ORTA for x in ('Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot')} if s else {}
    if k[:-1] == 'kol':
        M = parca_donusum(src['Arm'], src['ForeArm'], R0['kol' + s], R0['on' + s])
    elif k[:-1] == 'on':
        M = parca_donusum(src['ForeArm'], src['Hand'], R0['on' + s], R0['el' + s])
    elif k[:-1] == 'but':
        M = parca_donusum(src['UpLeg'], src['Leg'], R0['but' + s], R0['kaval' + s])
    elif k[:-1] == 'kaval':
        M = parca_donusum(src['Leg'], src['Foot'], R0['kaval' + s], np.array([R0['ayak' + s][0], src['Foot'][1], R0['ayak' + s][2]]))
    elif k[:-1] in ('ayak', 'parmak'):         # bot yerde kalır: yalnız yatay kaydırılır
        d = R0['ayak' + s] - src['Foot']
        M = kaydir([d[0], 0, d[2]])
    else:
        M = kaydir(GOVDE)
    DONUSUM.append(M @ kaydir(-ORTA))
DONUSUM = np.array(DONUSUM)
NO = np.array([KEMIK.index(oyun_kemigi(a)) for a in AD])

# ---- doku atlası ----  malzeme: (x, y, kenar, en düşük pürüz)
EN, BOY = 2048, 1536
YER = {'uniform': (0, 0, 1024, .86), 'boots': (1024, 0, 512, .72), 'helmet': (1536, 0, 512, .55), 'mask': (1024, 512, 512, .9),
       'night_vis_goggles': (1536, 512, 512, .5), 'pouch.002': (0, 1024, 512, .85), 'Magazine': (512, 1024, 512, .55),
       'face': (1024, 1024, 512, .6), 'eyes': (1536, 1024, 512, .35)}
renk = Image.new('RGB', (EN, BOY), (60, 60, 56))
normal = Image.new('RGB', (EN, BOY), (128, 128, 255))
orm = Image.new('RGB', (EN, BOY), (0, 220, 0))
ad_mal = [m.get('name') for m in J['materials']]
for ad, (x, y, k, en_az) in YER.items():
    m = J['materials'][ad_mal.index(ad)]
    p = m['pbrMetallicRoughness']
    im = resim(p['baseColorTexture']).convert('RGB').resize((k, k), Image.LANCZOS)
    if ad == 'boots':                          # dildeki marka etiketi
        yama = im.crop((int(.19 * k), int(.33 * k), int(.29 * k), int(.375 * k))).filter(ImageFilter.GaussianBlur(k / 60))
        im.paste(yama, (int(.205 * k), int(.375 * k)))
    if ad == 'night_vis_goggles':              # üretici yazıları
        for kutu in ((.73, .32, .84, .39), (.90, .89, .99, .99), (.78, .09, .86, .17)):
            b = tuple(int(v * k) for v in kutu)
            im.paste(im.crop(b).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(k / 50)), b)
    renk.paste(im, (x, y))
    if 'normalTexture' in m:
        normal.paste(resim(m['normalTexture']).convert('RGB').resize((k, k), Image.LANCZOS), (x, y))
    if 'metallicRoughnessTexture' in p:
        a = np.array(resim(p['metallicRoughnessTexture']).convert('RGB').resize((k, k), Image.LANCZOS), np.float32) / 255
    else:
        a = np.zeros((k, k, 3), np.float32)
        a[..., 1] = p.get('roughnessFactor', 1)
    a[..., 1] = np.clip(np.maximum(a[..., 1], en_az), 0, 1)   # parlak "naylon" görünüm: pürüz tabanı
    a[..., 2] *= .6 if ad in ('helmet', 'night_vis_goggles', 'Magazine') else 0
    a[..., 0] = 0
    if ad == 'uniform':                        # kırmızı kanal: kamuflajlı kumaş (düz yelek rengi değil)
        c = np.array(im, np.float32)
        fark = (np.linalg.norm(c - np.median(c.reshape(-1, 3), axis=0), axis=2) > 22).astype(np.uint8) * 255
        yay = np.array(Image.fromarray(fark).filter(ImageFilter.GaussianBlur(10)), np.float32) / 255
        a[..., 0] = (yay > .16)
    orm.paste(Image.fromarray((a * 255).astype(np.uint8)), (x, y))
renk.save(f'{ara}/renk.webp', quality=82, method=6)
normal.resize((1536, 1152), Image.LANCZOS).save(f'{ara}/n.webp', quality=82, method=6)
orm.resize((1024, 768), Image.LANCZOS).save(f'{ara}/orm.webp', quality=85, method=6)

# ---- ağ ----
P_, N_, U_, B_, W_, I_, adet = [], [], [], [], [], [], 0
for i, d in enumerate(J['nodes']):
    if 'mesh' not in d:
        continue
    for pr in J['meshes'][d['mesh']]['primitives']:
        ad = ad_mal[pr['material']]
        if ad not in YER or silahin(i):        # tüfek (üstündeki şarjörle), arma, eldiven
            continue
        A = pr['attributes']
        P = oku(A['POSITION']).astype(np.float64)
        N = oku(A['NORMAL']).astype(np.float64)
        uv = oku(A['TEXCOORD_0']).astype(np.float64)
        if 'skin' in d:
            jn = oku(A['JOINTS_0']).astype(int)
            wg = oku(A['WEIGHTS_0']).astype(np.float64)
            wg /= np.maximum(wg.sum(1, keepdims=True), 1e-9)
        else:                                  # kemiğe asılı parça (hücre, şarjör): bağlama uzayına taşınır
            G = dunya(i)
            orta = (G[:3, :3] @ P.mean(0)) + G[:3, 3]
            e = min((AD.index(a) for a in ('Hips', 'Spine', 'Spine1', 'Spine2')),
                    key=lambda e: np.linalg.norm(dunya(deri['joints'][e])[:3, 3] - orta))
            M = BAGLI[e] @ np.linalg.inv(dunya(deri['joints'][e])) @ G
            P = P @ M[:3, :3].T + M[:3, 3]
            N = N @ np.linalg.inv(M[:3, :3])
            N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
            jn = np.tile([e, 0, 0, 0], (len(P), 1))
            wg = np.tile([1., 0, 0, 0], (len(P), 1))
        M = np.einsum('vk,vkij->vij', wg, DONUSUM[jn])
        Q = np.einsum('vij,vj->vi', M[:, :3, :3], P) + M[:, :3, 3]
        NQ = np.einsum('vji,vj->vi', np.linalg.inv(M[:, :3, :3]), N)
        NQ /= np.maximum(np.linalg.norm(NQ, axis=1, keepdims=True), 1e-9)
        if 'skin' not in d:                    # öne taşan hücreler gövdeye yaklaşır: görünen ama vurulamayan yer azalır
            Q[:, 2] = np.where(Q[:, 2] > .06, Q[:, 2] - .025, Q[:, 2])
        # aynı oyun kemiğine düşen ağırlıklar birleşir
        Wg = np.zeros((len(P), len(KEMIK)))
        for s in range(4):
            np.add.at(Wg, (np.arange(len(P)), NO[jn[:, s]]), wg[:, s])
        sira = np.argsort(-Wg, axis=1)[:, :4]
        agir = np.take_along_axis(Wg, sira, 1)
        agir /= agir.sum(1, keepdims=True)
        ucgen = oku(pr['indices']).astype(np.int64).ravel().reshape(-1, 3)
        if ad == 'eyes':                       # gözün önündeki saydam kornea kabuğu: opak çizilince göz bebeğini örtüyordu
            o = uv[ucgen].mean(1)
            ucgen = ucgen[~((o[:, 0] > .86) & (o[:, 1] < .14))]
        x, y, k, _ = YER[ad]
        uv = np.clip(uv, 0, 1)
        uv = np.stack([(x + .5 + uv[:, 0] * (k - 1)) / EN, (y + .5 + uv[:, 1] * (k - 1)) / BOY], 1)
        P_.append(Q), N_.append(NQ), U_.append(uv), B_.append(sira), W_.append(agir)
        I_.append(ucgen.ravel() + adet)
        adet += len(P)
P = np.concatenate(P_).astype(np.float32)
P.tofile(f'{ara}/P.f32')
np.concatenate(N_).astype(np.float32).tofile(f'{ara}/N.f32')
np.concatenate(U_).astype(np.float32).tofile(f'{ara}/U.f32')
np.concatenate(B_).astype(np.uint8).tofile(f'{ara}/B.u8')
(np.concatenate(W_) * 255).round().astype(np.uint8).tofile(f'{ara}/W.u8')
np.concatenate(I_).astype(np.uint32).tofile(f'{ara}/I.u32')
print('köşe', adet, 'üçgen', sum(len(i) for i in I_) // 3, 'sınır', P.min(0).round(3), P.max(0).round(3))
