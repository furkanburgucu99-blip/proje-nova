# FPS kol + silah paketleri (bumstrum, CC BY 4.0, Objaverse arşivinden) -> saha/kol/<silah>.bin.gz (glb)
# Kullanım: python3 -I yapim/kol_paket.py <indirilen glb klasörü>
import json, struct, io, sys, gzip, hashlib
from PIL import Image
PAKET = {0: '62977bb4', 1: '226237e0', 2: 'b48999a2', 3: 'e77e2cd8', 4: 'a8cdd6c2', 5: 'f3140db9', 7: '8f9b2ed3', 8: 'c02dc666', 9: 'a34b6d0d'}
ORTAK = '41e0d4'   # uzun kollu, eldivenli kol dokusu: tek dosyada, hepsi paylaşır

def oku(f):
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    return json.loads(d[20:20 + n]), d[28 + n:]

def paketle(src, dst, ortak):
    j, b = oku(src)
    parca = [b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in j['bufferViews']]
    kol_img = set()
    for m in j.get('materials', []):
        p = m.get('pbrMetallicRoughness', {})
        t = p.get('baseColorTexture')
        if not t: continue
        img = j['images'][j['textures'][t['index']]['source']]
        if hashlib.md5(parca[img['bufferView']]).hexdigest()[:6] == ORTAK:
            for k, x in (('renk', t), ('nk', m.get('normalTexture')), ('mr', p.get('metallicRoughnessTexture'))):
                if x:
                    s = j['textures'][x['index']]['source']; kol_img.add(s)
                    ortak.setdefault(k, parca[j['images'][s]['bufferView']])
            p.pop('baseColorTexture', None); p.pop('metallicRoughnessTexture', None); m.pop('normalTexture', None)
            m['name'] = 'kol'
    bos = io.BytesIO(); Image.new('RGB', (4, 4), (128, 128, 128)).save(bos, 'PNG'); bos = bos.getvalue()
    for i, img in enumerate(j.get('images', [])):
        v = img['bufferView']
        if i in kol_img: parca[v] = bos; img['mimeType'] = 'image/png'; continue
        p = Image.open(io.BytesIO(parca[v])); p = p.convert('RGBA' if p.mode in ('RGBA', 'P', 'LA') else 'RGB')
        o = io.BytesIO(); p.save(o, 'WEBP', quality=86, method=4); parca[v] = o.getvalue(); img['mimeType'] = 'image/webp'
    for n in j['nodes']:
        if n.get('name', '').startswith('Icosphere'): n.pop('mesh', None); n.pop('skin', None)
    out = bytearray()
    for v, p in zip(j['bufferViews'], parca):
        while len(out) % 4: out.append(0)
        v['byteOffset'] = len(out); v['byteLength'] = len(p); v['buffer'] = 0; out += p
    while len(out) % 4: out.append(0)
    j['buffers'] = [{'byteLength': len(out)}]
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    glb = struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(out)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(out), b'BIN\0') + out
    z = gzip.compress(glb, 9, mtime=0); open(dst, 'wb').write(z); print(dst, len(z) // 1024, 'KB')

ortak = {}
for w, k in PAKET.items(): paketle(f'{sys.argv[1]}/{k}.glb', f'kol/{w}.bin.gz', ortak)
for k, v in ortak.items():
    p = Image.open(io.BytesIO(v)).convert('RGB'); p.save(f'kol/kol-{k}.webp', 'WEBP', quality=88)
