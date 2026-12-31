// Saha: taranmış kalitede gerçek silah modelleri (Poly Haven, CC0; yapim/silah_model.mjs). Parçalar gun() düzeniyle aynı: 0 gövde, 1 şarjör, 2 sürgü, 3 tetik, 4 horoz.
import * as T from './three.module.min.js';
const V = '?v=3', AD = { 0: 'akm', 2: 'keskin', 4: 'tabanca' };
// kurma kolunun ucu (silah_model.mjs yazar); eski modelde kol solda ayrı parçadır, gerçek modelde sağda ve sürgüyle birlikte
const KOL = { 0: [.033, .085, -.203] };
// gerçek modelde demir nişangâh: arpacığın tepesi (nişan alınca ekranın ortası); bu silaha nokta dürbünü takılmaz
const NISAN = { 0: .117 };
const coz = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
function ac(b, mat) {
  const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n; const al = (A, c) => { const r = new A(b, p, c); p += r.byteLength + (-r.byteLength & 3); return r; };
  const l = H.parca.map((q, i) => { if (!q) return null; const [nv, t] = q, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(al(Int16Array, nv * 3), x => x / 20000), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(al(Int8Array, nv * 3), x => x / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(al(Float32Array, nv * 2), 2)); g.setIndex(new T.BufferAttribute(al(Uint16Array, t * 3), 1)); g.mat = mat; if (H.yer[i]) g.yer = H.yer[i]; return g; });
  return l;
}
/** Geometri listelerini indirir: { silah no: { yakin: [...], uzak: [...] } }. İnmeyen silah eski modelde kalır */
export async function gercekYukle() {
  const sonuc = {}; if (typeof DecompressionStream !== 'function') return sonuc; const L = new T.TextureLoader();
  await Promise.all(Object.entries(AD).map(async ([w, ad]) => { try {
    const [d, n, a, yakin, uzak] = await Promise.all([...['diff', 'nor', 'arm'].map(k => L.loadAsync(`saha/model/${ad}-${k}.webp${V}`)), coz(`saha/model/${ad}.bin.gz${V}`), coz(`saha/model/${ad}-uzak.bin.gz${V}`)]);
    for (const x of [d, n, a]) { x.flipY = false; x.anisotropy = 4; x.wrapS = x.wrapT = T.RepeatWrapping; } d.colorSpace = T.SRGBColorSpace;
    // arm: kırmızı köşe gölgesi, yeşil pürüz, mavi metal
    const mat = new T.MeshStandardMaterial({ map: d, normalMap: n, aoMap: a, roughnessMap: a, metalnessMap: a, roughness: 1, metalness: 1 }); a.channel = 0;
    sonuc[w] = { yakin: ac(yakin, mat), uzak: ac(uzak, mat) }; if (KOL[w]) sonuc[w].yakin.kolYer = KOL[w]; if (NISAN[w]) sonuc[w].yakin.nisan = NISAN[w];
  } catch (e) { console.warn('silah modeli inmedi', ad, e); } }));
  return sonuc;
}
