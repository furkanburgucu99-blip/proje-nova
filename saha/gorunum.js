// Saha: çizim. Çatışma alanı sahne.js'te; silahlar silah.bin ve incesi silah2.bin (Quaternius, CC0; yapim/silah.py), askerler insan.js + insan.bin.gz, donanim.js + donanim.bin.gz (MakeHuman, CC0; yapim/insan), inmezse kisi.bin. Oyun kuralı bilmez.
import { malYukle, silahMal, deriEk, katla, tetikAyir } from './silahmal.js?v=1'; import { bombaModeli, ekran, TUS, UST, BOY } from './bombamodel.js?v=1'; import { gercekYukle, cevre } from './silahgercek.js?v=4'; import { Efekt } from './silahefekt.js?v=4';
import { Can, KANAL } from './biyo.js?v=2';
import { insanYukle, basMal, basAg, kivrim, gozluk, telsizGolge } from './insan.js?v=8'; import { asker, askerYukle, askerMal, kolBoya } from './asker.js?v=7'; import { donanimYukle, donAg, donMal, donRenk, SINIF } from './donanim.js?v=5';
import * as T from './three.module.min.js';
import { kolYukle, AYAR } from './kol.js?v=9';
import { BOXES, bones, eye, look, vec, lerp, clamp, min, max, PI, sin, cos, random, HALF, ray, ZONES, ZONE, SMOKE, BLAST, MAP, pickMap } from './oyun.js?v=43';
import { elYukle, elDegistir, eldiven, El, elAgi, DURUS } from './el.js?v=4';
import { bombalar } from './bomba.js?v=1';
import { al, E } from './hareket.js?v=2';
import { Isleme } from './isleme.js?v=1';
import { level, sky as dome, load as world, lights, LIGHT, hava, ayrinti } from './sahne.js?v=35';
vec.lerp = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); const V = a => new T.Vector3(a[0], a[1], a[2]), UP = new T.Vector3(0, 1, 0);
// yeşil yok: yaprakta ve fabrika duvarında kaybolur
export const TEAM = [0xff6a14, 0x3f9bf0, 0xff5fae, 0xb06cf5, 0xf2d13c, 0x25d0c0, 0x74b83a, 0x9fb0bd, 0xb8713a, 0x6d74f0];

// ---- Dokular ----
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, srgb = true) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
function speck(g, w, h, n, a, dark = '0,0,0', light = '255,255,255') { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < .5 ? dark : light},${rnd() * a})`; const s = 1 + rnd() * 2.4; g.fillRect(rnd() * w, rnd() * h, s, s); } }
function blot(g, w, h, n, a, rgb = '0,0,0') { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = 14 + rnd() * 60; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } } }
// ---- Geometri birleştirme ---- parça: [geometri, matris, renk]
export function weld(parts) {
  const pos = [], nor = [], uv = [], col = [], idx = [], v = new T.Vector3(), n3 = new T.Matrix3(), c = new T.Color(); let base = 0;
  for (const [g0, m, color] of parts) { const g = g0, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; n3.getNormalMatrix(m); c.set(color ?? 0xffffff); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); col.push(c.r, c.g, c.b); } if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(base + i); base += p.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
const at = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), B = (w, h, d) => new T.BoxGeometry(w, h, d), R = (w, h, d, r = min(w, h, d) * .22) => { const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2 - r, h / 2 - r, d / 2 - r]; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], e = v.map(x => Math.abs(x) > .49 ? Math.sign(x) : 0), l = Math.hypot(...e); p.setXYZ(i, ...v.map((x, k) => Math.sign(x) * H[k] + e[k] / l * r)); n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } return g; }, C = (r, l, n = 12, r2 = r) => new T.CylinderGeometry(r2, r, l, n);


// ---- Silah modelleri ---- namlu −z yönünde, kabza başlangıç noktasında. Üç parça: gövde, şarjör, hareketli parça (pompa ya da kurma kolu)
const GUN = [
  { muzzle: [0, .073, -.577], sight: .1415, fore: [0, .03, -.32], hand: [0, -.045, -.19], eject: [.02, .09, -.1] },
  { muzzle: [0, .054, -.73], sight: .086, fore: [0, .005, -.3], hand: [0, -.01, -.1], eject: [.02, .05, -.1] },
  { muzzle: [0, .056, -.795], sight: .118, fore: [0, .012, -.36], hand: [0, -.02, -.13], eject: [.02, .07, -.09] },
  { muzzle: [0, .087, -.385], sight: .18, fore: [0, .035, -.265], hand: [0, -.05, -.155], eject: [.02, .1, -.08] },
  { muzzle: [0, .080, -.17], sight: .1043, fore: [-.018, -.012, .02], hand: [0, -.045, .016], eject: [.016, .086, -.05] },
  { muzzle: [0, .02, -.2], sight: .03, fore: [0, 0, 0], hand: [0, 0, 0], eject: [0, 0, 0] }, ,
  { muzzle: [0, .079, -.83], sight: .123, fore: [0, .02, -.36], hand: [0, -.05, -.2], eject: [.02, .08, -.12] },
  { muzzle: [0, .084, -.7], sight: .15, fore: [0, .03, -.36], hand: [0, -.09, -.19], eject: [.02, .08, -.12] },
  { muzzle: [0, .056, -.255], sight: .086, fore: [-.018, -.02, .02], hand: [0, -.07, .016], eject: [.02, .07, -.06] }
], AIMZ = [-.13, -.3, -.2, -.17, -.33, -.4, , -.2, -.13, -.35], HIP = [[.15, -.19, -.46], [.145, -.185, -.42], [.145, -.19, -.44], [.165, -.215, -.55], [.14, -.175, -.4], [.14, -.175, -.4], , [.145, -.19, -.45], [.155, -.185, -.47], [.14, -.17, -.42]], GEO = w => w > 6 ? w + 2 : w;   // dosyada 6-8 bombalar
/** Birinci şahıs bıçağı hareketli pozunda (yana yatık, kayık) kopyalanır. Askerin eli kabzası başlangıçta, ucu −z'de duran bıçağa göre kuruludur:
 *  uzun ekseni bulunup −z'ye, enli yönü y'ye çevrilir; kabzanın ucu eski modelinkiyle aynı yere (z = .068) gelir */
function bicakDuzelt(ag) {
  const l = []; for (const a of ag) { const p = a.geo.attributes.position; for (let i = 0; i < p.count; i++) l.push(new T.Vector3().fromBufferAttribute(p, i)); }
  const orta = l.reduce((t, v) => t.add(v), new T.Vector3()).divideScalar(l.length), q = l.map(v => v.clone().sub(orta));
  const eksen = dik => { let u = new T.Vector3(.6, .5, .62); for (let n = 0; n < 40; n++) { const y = new T.Vector3(); for (const v of q) y.addScaledVector(v, v.dot(u)); if (dik) y.addScaledVector(dik, -y.dot(dik)); u = y.normalize(); } return u; };
  const boy = eksen(), en = eksen(boy);
  // kabza namludan kalındır: eksene uzaklığı büyük olan uç kabzadır
  const kalin = yon => { let t = 0, n = 0, uc = 0; for (const v of q) uc = Math.max(uc, v.dot(boy) * yon); for (const v of q) { const z = v.dot(boy) * yon; if (z > uc * .55) { t += v.clone().addScaledVector(boy, -v.dot(boy)).length(); n++; } } return t / (n || 1); };
  if (kalin(1) < kalin(-1)) boy.negate();   // boy: kabzaya doğru
  let ust = 0, alt = 0; for (const v of q) { const y = v.dot(en); ust = Math.max(ust, y); alt = Math.max(alt, -y); } if (alt > ust) en.negate();
  const yan = en.clone().cross(boy), M = new T.Matrix4().makeBasis(yan, en, boy).transpose(); let dip = -9, x0 = 0, y0 = 0, n = 0;
  for (const v of q) { v.applyMatrix4(M); dip = Math.max(dip, v.z); } for (const v of q) if (v.z > dip - .09) { x0 += v.x; y0 += v.y; n++; }
  M.premultiply(new T.Matrix4().makeTranslation(-x0 / n, -y0 / n, .068 - dip)).multiply(new T.Matrix4().makeTranslation(-orta.x, -orta.y, -orta.z));
  return ag.map(a => ({ ...a, geo: a.geo.clone().applyMatrix4(M) }));
}
const govdeler = [];   // askerin elindeki silah: birinci şahıs modelinin sabit kopyası
const kollar = [];   // birinci şahıs kol+silah; inmeyen silah eski elle çizilir
const silahMallari = []; let gunGeo = null, gunFine = null, gunMat = null, body = null;
/** Silah ve beden dosyalarını indirir; görüntü kurulmadan önce çağrılır */
export async function load(guns, man) {
  const yeniKol = typeof DecompressionStream === 'function' ? Promise.all(Object.keys(AYAR).map(async w => { try { kollar[w] ||= await kolYukle('saha/', +w, 1); } catch (e) { console.warn('kol inmedi', w, e); } })) : null;
  const al = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.arrayBuffer(); }, yeni = Promise.all([insanYukle(), donanimYukle()]).catch(() => null), taranmis = askerYukle().catch(e => console.warn('asker inmedi', e)), gercek = gercekYukle(), [a, m, , , , ince] = await Promise.all([al(guns), yeni.then(y => y || al(man)), world(), elYukle('saha/', 4), dokular(), al(guns.replace('silah.', 'silah2.')).catch(() => null)]), open = b => { const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n; return [h, (A, c) => { const r = new A(b, p, c); p += r.byteLength + (-r.byteLength & 3); return r; }]; };
  let AO = null, ap = 0; try { [AO] = await Promise.all([al('saha/silah2-ao.bin?v=1').then(b => new Uint8Array(b)), malYukle()]); } catch (e) { AO = null; ince || 0; }
  const c = new T.Color(), silahlar = (d, ayri) => { const [H, cut] = open(d); return H.map((g, no) => { const l = g.parca.map(q => {
    if (!q) return null; const [n, t] = q, P = Float32Array.from(cut(Int16Array, n * 3), x => x / 20000), N = Float32Array.from(cut(Int8Array, n * 3), x => x / 127), M = cut(Uint8Array, n), I = cut(Uint16Array, t * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const [hex, k] = g.renk[M[i]], band = [0, 1, 2, 2][k] / 3, y = clamp((P[i * 3 + 1] + .14 + P[i * 3] * .8) / .32, .02, .98); uv[i * 2] = (.32 - P[i * 3 + 2]) / 1.25; uv[i * 2 + 1] = band + y / 3; c.setHex(hex); if (max(c.r, c.g, c.b) < .09) { const u = .034; c.r = c.r * 1.25 + u; c.g = c.g * 1.25 + u * 1.04; c.b = c.b * 1.25 + u * 1.12; } col.set([c.r, c.g, c.b], i * 3); }
    if (g === H[5]) for (let i = 0; i < n; i++) if (P[i * 3 + 2] > -.066) { P[i * 3] *= .52; P[i * 3 + 1] *= .52; } else if (P[i * 3 + 2] < -.24) { P[i * 3 + 1] -= .026; P[i * 3 + 2] -= .014; }   // bıçağın ucu sivri
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(P, 3)); o.setAttribute('normal', new T.BufferAttribute(N, 3)); o.setAttribute('uv', new T.BufferAttribute(uv, 2)); o.setAttribute('color', new T.BufferAttribute(col, 3)); o.setIndex(new T.BufferAttribute(I, 1)); if (ayri) { const m = new Float32Array(n * 2); for (let i = 0; i < n; i++) { m[i * 2] = min(2, g.renk[M[i]][1]); m[i * 2 + 1] = AO[ap + i] / 255; } ap += n; o.setAttribute('mal', new T.BufferAttribute(m, 2)); } return o; }); if (ayri) { const t = tetikAyir(l[0], no); if (t) { l[0] = t[0]; l[3] = t[1]; l[3].yer = t[2]; } } return l; }); }; gunGeo = silahlar(a); gunFine = ince && AO ? silahlar(ince, true) : gunGeo;
  for (const [w, x] of Object.entries(await gercek)) { silahMallari.push(...x.mallar); gunGeo[GEO(+w)] = x.uzak; if (gunFine !== gunGeo) gunFine[GEO(+w)] = x.yakin; }
  await yeniKol;
  // askerin silahı da aynı model: namlu ekseni eski tutuşa oturur, tetik tutan elin hemen önünde kalır
  for (const w in kollar) { const k = kollar[w]; if (!k || govdeler[w]) continue;
    if (w === '5') { govdeler[w] = { yer: [0, 0, 0], ag: bicakDuzelt(k.govde()) }; continue; }
    const namlu = GUN[w].muzzle[1] - k.agiz[1], yer = [0, namlu || .02, -.035]; govdeler[w] = { yer, ag: k.govde() }; GUN[w].muzzle = [0, k.agiz[1] + yer[1], k.agiz[2] + yer[2]]; }
  await taranmis;
  // askerler: yapim/kisi.py'nin yazdığı üniforma (kemikli), dört yüz ve dört teçhizat. Bayrak: 1 takım rengi, 2 kumaş
  if (Array.isArray(m)) { const { H, el, yen } = m[1], K = H.kemik; elDegistir(el, yen); body = { geo: m[0].giysi, bas: true, don: true, names: K, rest: Object.fromEntries(K.map((k, i) => [k, H.yer[i]])), inv: K.map((k, i) => new T.Matrix4().makeTranslation(-H.yer[i][0], -H.yer[i][1], -H.yer[i][2])) }; return; }
  // eski tarayıcı (gzip açamayan) ya da eksik dosya: tek dosyalık sade asker
  const [D, al2] = open(m), oku = ([n, u], deri) => { const P = Float32Array.from(al2(Int16Array, n * 3), x => x / 32767 * D.olcek), N = Float32Array.from(al2(Int8Array, n * 3), x => x / 127), R = al2(Uint8Array, n * 4), g = new T.BufferGeometry(), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), tk = new Uint8Array(n); if (deri) { g.setAttribute('skinIndex', new T.BufferAttribute(al2(Uint8Array, n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(al2(Uint8Array, n * 4), 4, true)); }
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], q = R[i * 4 + 3], ku = q & 2; tk[i] = q & 1; if (deri) { uv[i * 2] = ku ? .02 + .92 * clamp((x + z * .45) / 1.25 + .5, 0, 1) : .985; uv[i * 2 + 1] = ku ? .02 + .92 * clamp(y / 1.85, 0, 1) : .985; } else if (ku) { const a = abs2(N[i * 3]) > .75 ? z : x; uv[i * 2] = a * 7; uv[i * 2 + 1] = (abs2(N[i * 3 + 1]) > .8 ? z : y) * 7; } else uv[i * 2] = uv[i * 2 + 1] = .0047; c.setRGB(R[i * 4] / 255, R[i * 4 + 1] / 255, R[i * 4 + 2] / 255, T.SRGBColorSpace); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(al2(Uint16Array, u * 3), 1)); g.tk = tk; return g; };
  const K = D.kemik, geo = [oku(D.govde, true), null, oku(D.govde2, true)], yuz = [], sirt = [], yuz2 = [], sirt2 = []; for (let i = 0; i < 4; i++) { yuz.push(oku(D.yuz[i])); yuz2.push(oku(D.yuz2[i])); sirt.push(oku(D.sirt[i])); sirt2.push(oku(D.sirt2[i])); } geo[1] = geo[0]; for (const g of geo) g.ortak = true;
  body = { geo, bas: false, yuz, sirt, yuz2, sirt2, boya: {}, names: K, rest: Object.fromEntries(K.map((k, i) => [k, D.yer[i]])), inv: K.map((k, i) => new T.Matrix4().makeTranslation(-D.yer[i][0], -D.yer[i][1], -D.yer[i][2])) };
}
/** Teçhizatın takım rengine boyanmış kopyası: köşeler ortak, yalnız renk ayrı */
const boyali = (tur, no, team) => body.boya[tur + no + team] ||= (() => { const a = body[tur][no], g = new T.BufferGeometry(), c = new T.Color(TEAM[team]).lerp(new T.Color(0x3d3f3a), .42).multiplyScalar(.78), s = a.attributes.color.array, d = new Float32Array(s); for (let i = 0; i < a.tk.length; i++) if (a.tk[i]) { d[i * 3] *= c.r; d[i * 3 + 1] *= c.g; d[i * 3 + 2] *= c.b; } for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, a.attributes[k]); g.setAttribute('color', new T.BufferAttribute(d, 3)); g.setIndex(a.index); g.ortak = true; return g; })();
// Tek doku, üç kuşak: çizikli çelik, ceviz, pütürlü polimer. Taramalardan; yapim/yuzey.py
const DOKU = {}; async function dokular() {
  const L = new T.TextureLoader(), al = async (k, renk = true) => { const t = DOKU[k] = await L.loadAsync(`saha/doku/${k}.webp?v=1`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (renk) t.colorSpace = T.SRGBColorSpace; }; await Promise.all([al('silah'), al('silah-n', false), al('silah-o', false), al('kumas'), al('dokuma', false), al('patlama'), al('duman')]);
}
function gunSkin() { return gunMat ||= new T.MeshStandardMaterial({ map: DOKU.silah, normalMap: DOKU['silah-n'], roughnessMap: DOKU['silah-o'], metalnessMap: DOKU['silah-o'], roughness: 1, metalness: 1, vertexColors: true, color: new T.Color(1.3, 1.3, 1.3) }); }
const optic = () => weld([[R(.018, .016, .036, .002), at(0, .121, -.115), 0x2a2d31], [new T.TorusGeometry(.0235, .0017, 8, 32), at(0, .15, -.103), 0x1d1f22], [new T.TorusGeometry(.0235, .0017, 8, 32), at(0, .15, -.129), 0x1d1f22], [new T.CylinderGeometry(.0243, .0243, .026, 32, 1, true), at(0, .15, -.116, PI / 2), 0x24272a], [C(.005, .009, 10), at(.027, .15, -.116, 0, 0, PI / 2), 0x1d1f22]]);
let arpaGeo = null, arpaMat = null;   // tabancalarda arpacık noktası
let opticGeo = null; const opticMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .5, side: T.DoubleSide });
// Yakından bakınca görünen işçilik: cıvata, kovan yuvası, emniyet mandalı, kayış halkası, dipçik tabanı
let ekMat = null; const CELIK = 0x8b8f92, KOYU = 0x101214, civata = (x, y, z, r = .0032) => [[C(r, .003, 12), at(x, y, z, 0, 0, PI / 2), CELIK], [B(.0034, .0009, r * 1.5), at(x, y, z, .5), KOYU]], halka = (x, y, z) => [new T.TorusGeometry(.008, .0014, 8, 20), at(x, y, z, 0, PI / 2), CELIK];
const EK = [
  () => [...civata(.0215, .05, -.165), ...civata(.0215, .05, -.02), ...civata(.0215, .072, -.2, .0026), [R(.002, .015, .052, .0008), at(.0215, .083, -.115), KOYU], [R(.003, .005, .06, .001), at(.0225, .062, -.075, .06), CELIK], halka(-.02, .05, .045)],
  () => [...civata(.0175, .03, -.03), ...civata(.0175, .03, -.13), [R(.002, .014, .055, .0008), at(.0175, .047, -.1), KOYU], halka(0, .0, -.52)],
  () => [...civata(.0165, .035, -.16), ...civata(.0165, .035, -.02)],
  () => [...civata(.0215, .06, -.02), ...civata(.0215, .06, -.2), [R(.002, .014, .042, .0008), at(.0215, .098, -.1), KOYU], [R(.003, .006, .018, .001), at(.0225, .062, -.045, .5), CELIK]],
  null, null, null,
  () => [...civata(.0215, .03, -.05), ...civata(.0215, .03, -.22), halka(-.02, .0, .16), [R(.05, .008, .03, .002), at(0, .03, -.5), KOYU]],
  () => [...civata(.0225, .04, -.03), ...civata(.0225, .04, -.17), [R(.018, .034, .04, .002), at(0, .1, -.115), KOYU], [R(.003, .006, .06, .001), at(.024, .062, -.09, .06), CELIK], halka(-.02, .05, .05)]
];
// Kurma kolu: sol yanda, yatağında geri çekilir (makineli ve otomatik tüfeklerde)
const KOL = { 0: [-.0215, .071, -.2], 3: [-.0215, .088, -.2], 8: [-.0225, .07, -.2] }; let kolGeo = null, yuvaGeo = null;
// f0 yönünü F'ye, k0'ı elden geldiğince K'ye çeviren dönüş
const yonelt = (f0, k0, F, K) => { const t = (f, k) => { const x = f.clone().normalize(), z = x.clone().cross(k).normalize(); return new T.Matrix4().makeBasis(x, z.clone().cross(x), z); }; return new T.Quaternion().setFromRotationMatrix(t(V(F), V(K)).multiply(t(f0, k0).transpose())); };
const SOLD = [[-.2, -.3, .12]]; SOLD[4] = SOLD[9] = [-.2, -.27, .32];
function gun(w, geo = gunGeo) { const g = new T.Group(), l = geo[GEO(w)].map((x, i) => { if (!x) return null; const m = new T.Mesh(x, x.mat || (x.attributes.mal ? silahMal() : gunSkin())); m.castShadow = i === 0; if (i === 5 && x.mat) m.renderOrder = 4; if (x.yer) { const t = new T.Group(); m.position.set(...x.yer.map(v => -v)); t.position.set(...x.yer); t.userData.yer = x.yer; t.add(m); g.add(t); return t; } g.add(m); return m; }); if (geo === gunFine && EK[w] && !l[0].geometry?.mat && !geo[GEO(w)][0].mat) g.add(new T.Mesh(katla(weld, EK[w]().map(q => [...q, q[2] === CELIK ? 0 : 2])), ekMat ||= gunFine === gunGeo ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .6 }) : silahMal())); { const y = govdeler[w]; if (y) { g.traverse(o => { if (o.isMesh) o.layers.disable(0); }); for (const a of y.ag) { const m = new T.Mesh(a.geo, a.mal); m.position.set(...y.yer); if (a.sarjor) (g.userData.sarjor ||= []).push(m); m.castShadow = true; g.add(m); } } } g.kolYer = geo[GEO(w)].kolYer; g.nisan = geo[GEO(w)].nisan; if (geo === gunFine && KOL[w] && !geo[GEO(w)][0].mat) { const k = g.kol = new T.Mesh(kolGeo ||= katla(weld, [[C(.0042, .03, 12), at(-.012, 0, 0, 0, 0, PI / 2), 0x9a9ea1, 0], [R(.009, .013, .013, .003), at(-.028, 0, 0), 0x17191b, 2], [R(.003, .011, .03, .001), at(.002, 0, 0), 0x6f7376, 0]]), gunFine === gunGeo ? ekMat : silahMal()), y = new T.Mesh(yuvaGeo ||= katla(weld, [[R(.0022, .0075, .1, .0008), at(.0005, 0, .036), 0x08090a, 2]]), k.material); k.position.set(...KOL[w]); y.position.set(...KOL[w]); g.add(k, y); } if (geo === gunFine && (w === 4 || w === 9) && !geo[GEO(w)][0].mat) { const n = new T.Mesh(arpaGeo ||= new T.SphereGeometry(.0021, 10, 8), arpaMat ||= new T.MeshBasicMaterial({ color: 0xff8a3c })); n.position.set(0, ...w === 4 ? [.1062, -.1445] : [.0722, -.217]); g.add(n); } if (!govdeler[w] && ((w === 0 && !g.nisan) || w === 3 || w === 8)) { const o = new T.Mesh(opticGeo ||= optic(), opticMat); if (w === 3) o.position.set(0, .03, .02); g.add(o); } g.mag = l[1]; g.move = l[2]; g.tetik = l[3]; g.sarj = l[4]; if (g.mag) { const b = g.mag.geometry; b.boundingBox || b.computeBoundingBox(); g.magP = [0, b.boundingBox.max.y - .012, b.boundingBox.min.z + .01]; } g.def = GUN[w]; return g; }


// ---- Asker ----
const rod = (r, r2 = r) => { const g = new T.CapsuleGeometry(1, 1, 4, 10); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), up = y > 0, q = up ? r2 : r; p.setXYZ(i, p.getX(i) * q, up ? .5 + (y - .5) * q : -.5 + (y + .5) * q, p.getZ(i) * q); } return g; };
// Kamuflaj: köşede boyalı parçalar için beyaz bir nokta kalır
// Yakından doğal kumaş görünür; takımı yelek, başlık ve kol bandı söyler. Uzaklaştıkça kumaş da takım rengine döner (belir), böylece asker duvara karışmaz
// 0: antrasit ripstop üniforma (varsayılan); diğerleri oyuncunun seçebildiği desenler
const CAMO = [['#4b4d46'], ['#666c71', '#4a5056', '#30353a', '#868c90'], ['#75624a', '#574733', '#3a2f23', '#8d7858'], ['#62634a', '#474a35', '#2e3226', '#7e7b5f']], camoTex = [];
export const LOOKS = { d: ['Antrasit', 'Dijital', 'Çizgili', 'Benekli'], b: ['Piyade', 'Keşif', 'Teknisyen', 'Zırhlı'], y: ['Koyu gözlük', 'Açık gözlük', 'Gözlüksüz'] }, tidy = l => ({ d: clamp(l && l.d | 0, 0, 3) || 0, b: clamp(l && l.b | 0, 0, 3) || 0, y: clamp(l && l.y | 0, 0, 2) || 0 });
const camo = d => camoTex[d] ||= tex(canvas(512, 512, (g, w, h) => {
  const l = CAMO[d]; g.fillStyle = l[0]; g.fillRect(0, 0, w, h);
  if (d === 0) { g.fillStyle = 'rgba(0,0,0,.07)'; for (let k = 0; k < w; k += 4) { g.fillRect(k, 0, 1, h); g.fillRect(0, k, w, 1); } }
  if (d === 3) for (let i = 0; i < 420; i++) { g.fillStyle = l[1 + i % 3]; const x = rnd() * w, y = rnd() * h, a = 5 + rnd() * 15; g.beginPath(); g.moveTo(x + a, y); for (let k = 1; k < 9; k++) { const q = k / 9 * 2 * PI, d = a * (.55 + rnd() * .8); g.lineTo(x + cos(q) * d * 1.5, y + sin(q) * d); } g.fill(); }
  if (d === 1) for (let i = 0; i < 520; i++) { g.fillStyle = l[1 + i % 3]; const x = (rnd() * 64 | 0) * 8, y = (rnd() * 64 | 0) * 8; for (let k = 0; k < 7; k++) g.fillRect(x + (rnd() * 5 | 0) * 8, y + (rnd() * 3 | 0) * 8, 8 + (rnd() * 2 | 0) * 8, 8); }
  if (d === 2) for (let i = 0; i < 90; i++) { g.strokeStyle = l[1 + i % 3]; g.lineWidth = 4 + rnd() * 9; g.lineCap = 'round'; let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += 18 + rnd() * 24, y += (rnd() - .5) * 22); g.stroke(); }
  speck(g, w, h, 16000, d ? .12 : .06); g.fillStyle = '#fff'; g.fillRect(w - 16, 0, 16, 16);
}));
const cuffTex = [], cuff = () => cuffTex[0] ||= (() => { const t = tex(canvas(256, 256, (g, w, h) => { g.fillStyle = '#eee'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.07)'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2); }
  // ripstop ızgarası (6 mm) ve ince dokuma
  for (let y = 0; y < h; y += 2) for (let x = (y / 2) % 2 * 2; x < w; x += 4) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, y, 2, 2); }
  g.fillStyle = 'rgba(0,0,0,.30)'; for (let k = 0; k < 256; k += 16) { g.fillRect(k, 0, 2, h); g.fillRect(0, k, w, 2); } g.fillStyle = 'rgba(255,255,255,.28)'; for (let k = 2; k < 256; k += 16) { g.fillRect(k, 0, 1, h); g.fillRect(0, k, w, 1); } })); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5.6, 12.9); t.anisotropy = 4; return t; })();
const kolTex = [], kolDesen = d => kolTex[d] ||= (() => { const t = camo(d).clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 3); t.needsUpdate = true; return t; })();
// Dokuma bez: yelek ve başlık düz plastik gibi durmasın
const kumas = n => { const t = DOKU.kumas.clone(); t.repeat.set(n, n); return t; }; let dokuTex, bezTex; const doku = () => dokuTex ||= kumas(1.15), bez = () => bezTex ||= kumas(9);
// Ayak altı temas gölgesi: gölge haritasının yetişemediği son santimetreler; gölgede duran asker de yere basar
let izGeo, izMat; const izler = g => { if (!izGeo) { izGeo = new T.PlaneGeometry(.30, .46).rotateX(-PI / 2); izGeo.ortak = true; izMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, map: tex(canvas(64, 64, (c, w, h) => { const r = c.createRadialGradient(32, 32, 3, 32, 32, 31); r.addColorStop(0, 'rgba(8,8,10,.72)'); r.addColorStop(.45, 'rgba(8,8,10,.42)'); r.addColorStop(1, 'rgba(8,8,10,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); })) }); } return [0, 1].map(() => { const m = new T.Mesh(izGeo, izMat); m.renderOrder = 1; g.add(m); return m; }); };
// Bir malzeme kemikli ve kemiksiz ağda dönüşümlü kullanılırsa three.js gölgelendiricisini her çizimde yeniden arar; kalabalıkta karenin üçte biri buna gidiyordu. Gölge için tür başına bir malzeme
const golgeMal = () => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), GOLGE = golgeMal(), GOLGE_YUZ = golgeMal();
// Yüz modelinin dinlenme hâli kaşı çatık ve gözü kısıktı; sakin yüz için bu kadar gevşetilir (yan yana denenerek seçildi)
const dinlen = a => [.22, .22, -.2, -.55, 0].forEach((v, i) => { a[i] += i < 2 ? v * max(0, 1 - a[i]) : v; });   // kapak eki göz kapandıkça söner, kırpmada taşmaz
class Soldier {
  constructor(team, scene, look = {}, id = '') {
    look = tidy(look); this.no = look.b; this.team = team; this.yeni = !!(asker && body.don);   // yeni asker: tek ağ; yüz, gözlük ve teçhizat modelin içinde
    const m = (c, r = .85, k = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: k }), cloth = new T.MeshStandardMaterial({ map: camo(look.d), bumpMap: bez(), bumpScale: 1.6, vertexColors: true, roughness: .92 }), kit = new T.MeshStandardMaterial({ map: doku(), bumpMap: doku(), bumpScale: 1.4, vertexColors: true, roughness: .84 }), kitB = kit.clone(), deri = body.don ? donMal(look.b, TEAM[team], ayrinti()) : eldiven(), elDeri = body.don ? donMal(look.b, TEAM[team], ayrinti()) : deri, band = m(TEAM[team], .7), g = this.g = new T.Group(), add = (geo, mat, sh = true) => { const x = new T.Mesh(geo, mat); x.castShadow = sh; g.add(x); return x; };
    this.bones = body.names.map(() => new T.Bone()); this.bone = Object.fromEntries(body.names.map((k, i) => [k, this.bones[i]])); const k = this.mesh = new T.SkinnedMesh(this.yeni ? asker.geo[1] : body.geo[1], this.yeni ? askerMal(TEAM[team], look.d, look.d === 1 || look.d === 2 ? camo(look.d).image : null, id) : cloth); k.bind(new T.Skeleton(this.bones, body.inv), new T.Matrix4()); k.frustumCulled = false; k.castShadow = true; k.customDepthMaterial = GOLGE; g.add(k); const kure = k.boundingSphere = new T.Sphere(new T.Vector3(), 2);   // verilmezse asker ilk görüldüğü karede bütün köşelerinden hesaplanır
    const bm = !this.yeni && body.bas && basMal(look.b, TEAM[team], ayrinti()); if (bm) { const y = this.bas = new T.SkinnedMesh(basAg(look.b, 1), bm); y.bind(k.skeleton, k.bindMatrix); y.frustumCulled = false; y.castShadow = true; y.boundingSphere = kure; y.morphTargetInfluences?.fill(0); if (y.morphTargetInfluences) dinlen(y.morphTargetInfluences); telsizGolge(y); y.customDepthMaterial = GOLGE_YUZ; y.morphTargetInfluences = new Array(KANAL).fill(0); g.add(y); } this.nef = this.irk = 0; this.kad = 1;
    if (body.don && !this.yeni) { const y = this.don = new T.SkinnedMesh(donAg(look.b, 1), deri); y.bind(k.skeleton, k.bindMatrix); y.frustumCulled = false; y.castShadow = true; y.boundingSphere = kure; y.customDepthMaterial = GOLGE; g.add(y); } else if (!body.don) { this.sirt = add(boyali('sirt', look.b, team), kit); this.yuz = add(boyali('yuz', look.b, team), kitB); } this.visor = add(weld([[R(.158, .052, .03, .014), at(0, .012, -.124)], [R(.1, .044, .03, .012), at(0, .012, -.131)], [new T.CylinderGeometry(.108, .108, .024, 20, 1, true), at(0, .012, -.005)]]), look.y === 1 ? m(0xc9a659, .12, .5) : m(0x15181b, .18, .3), false); if (body.bas) { g.remove(this.visor); this.visor.geometry.dispose(); this.visor.material.dispose(); g.add(this.visor = gozluk(look.y !== 1, body.rest.bas)); } this.bare = look.y === 2; this.visor.visible = !this.bare;
    if (this.yeni) this.visor.visible = false;
    this.bands = body.don ? [] : [0, 1].map(() => add(C(.074, .055, 14, .07), band, false)); this.fists = [false, true].map(k => add(elAgi(k, 'bos', true), elDeri, false));
    this.guns = GUN.map((_, w) => w).map(w => { const x = gun(w); x.visible = false; g.add(x); return x; }); scene.add(g); this.own = [this.mesh.material, kit, kitB, deri, ...(elDeri === deri ? [] : [elDeri]), band, this.visor.material, ...this.visor.children.map(x => x.material), ...(bm ? [bm] : [])]; kit.userData.serit = 1; for (const m of [cloth, kit, kitB, band]) { m.userData.belir = TEAM[team]; m.userData.kumas = m === cloth; belir(m, TEAM[team], m === cloth); } this.qb = new T.Quaternion(); this.inv = new T.Quaternion();
  }
  span(m, a, b) { const p = V(a), q = V(b), d = q.clone().sub(p), l = d.length() || .001; m.position.copy(p.add(q).multiplyScalar(.5)); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); m.scale.set(1, l, 1); }
  frame(m, p, up, right) { const u = V(up).normalize(), r = V(right); r.addScaledVector(u, -r.dot(u)).normalize(); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r, u, r.clone().cross(u))); m.position.copy(V(p)); }
  // Kemikler hiyerarşisiz, doğrudan dünyada durur: çizilen beden isabet iskeletinin eklemlerine oturur
  set(name, p, q, k = 1) { this.bone[name].matrixWorld.compose(p, q, V([k, k, k])); }
  basis(up, right) { const u = V(up).normalize(), r = V(right); r.addScaledVector(u, -r.dot(u)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(r.clone().negate(), u, u.clone().cross(r))); }
  draw(b, w, free = false) {
    const tr = !free && b.tr || b.r, up = vec.sub(b.chest, b.hip), R0 = body.rest, Q = this.basis(up, tr), Qk = free ? Q : this.basis(up, b.kr), hip = V(b.hip), fit = vec.len(up) / .44, off = k => V([R0[k][0], (R0[k][1] - .95) * fit, R0[k][2]]).applyQuaternion(Q).add(hip); for (const k of ['kalca', 'bel', 'sirt', 'gogus', 'omuzL', 'omuzR']) this.set(k, k[0] === 'o' ? off(k).add(V([0, .011 * this.nef + .022 * this.irk, 0])) : off(k), k === 'kalca' ? Qk : k === 'bel' ? Q.clone().slerp(Qk, .5) : Q, k === 'gogus' ? 1 + .038 * this.nef : k === 'sirt' ? 1 + .024 * this.nef : 1);
    const hu = free ? vec.sub(b.head, b.neck) : vec.add(vec.cross(b.r, b.aim), b.r, b.egik), qh = this.basis(hu, b.r); this.set('boyun', off('boyun'), Q.clone().slerp(qh, .5)); const hp = V(b.head).addScaledVector(V(vec.unit(hu)), -.065).addScaledVector(V([0, 0, 1]).applyQuaternion(qh), .02); hp.y += .004 * this.nef - .014 * this.irk; this.set('bas', hp, qh);
    const limb = (n, a, c, to, ata = Q) => { const d = V(R0[to]).sub(V(R0[n])).normalize().applyQuaternion(ata), q = new T.Quaternion().setFromUnitVectors(d, V(c).sub(V(a)).normalize()).multiply(ata); this.set(n, V(a), q); return q; };
    b.arms.forEach(([a, k, c], i) => { const s = i ? 'R' : 'L'; const ust = limb('kol' + s, a, k, 'on' + s), q = limb('on' + s, k, c, 'el' + s, ust);   // ön kol üst kola göre döner: dirsekte burulma olmaz
      this.set('el' + s, V(c), q, .01); if (this.bands[i]) { this.span(this.bands[i], vec.lerp(a, k, .4), vec.lerp(a, k, .6)); this.bands[i].scale.set(1, 1, 1); }
      // silahı tutan el silahın ekseninde, boş el ön kolun ucunda durur
      const e = this.fists[i], bos = free || !i && w === 5 || !!b.bos?.[i], ad = bos ? 'bos' : !i && b.dol ? '7kav' : w + (i ? 'sag' : 'sol'), d = bos ? null : vec.sub(k, b.grip); e.geometry = elAgi(!!i, ad, !!this.uz, bos ? null : [vec.dot(d, b.gr || b.r), vec.dot(d, b.up), -vec.dot(d, b.gaim || b.aim)]); if (bos) { e.position.copy(V(c)); e.quaternion.copy(q); } else { this.frame(e, b.grip, b.up, b.gr || b.r); if (ad === '7kav') { const p = DURUS(ad).p; e.position.copy(V(c)).sub(p.clone().applyQuaternion(e.quaternion)); } } });
    b.legs.forEach(([a, k, c], i) => { const s = i ? 'R' : 'L'; limb('but' + s, a, k, 'kaval' + s); const q = limb('kaval' + s, k, c, 'ayak' + s), f = free ? q : this.basis([0, 1, 0], b.lr || b.r); if (!free) f.multiply(new T.Quaternion().setFromEuler(new T.Euler(-b.ayak[i][0], b.ayak[i][1], 0, 'YXZ'))); this.set('ayak' + s, V(c), f); const pq = free ? f : f.clone().multiply(new T.Quaternion().setFromAxisAngle(V([1, 0, 0]), -max(0, -b.ayak[i][0]) * .8)); this.set('parmak' + s, V(vec.sub(R0['parmak' + s], R0['ayak' + s])).applyQuaternion(f).add(V(c)), pq); });
this.iz ||= izler(this.g); this.iz.forEach((m, i) => { const c = b.legs[i][2], h = b.taban == null ? 9 : c[1] - b.taban; m.visible = !free && this.kad < 2 && h < .2; if (m.visible) { const k = clamp(1.35 - (h - .075) * 7, .25, 1); m.position.set(c[0] + b.aim[0] * .05, b.taban + .006, c[2] + b.aim[2] * .05); m.rotation.y = Math.atan2(-b.aim[0], -b.aim[2]); m.scale.setScalar(k); } });
this.sirtYer = { position: hip, quaternion: Q }; if (this.sirt) { this.sirt.position.copy(hip); this.sirt.quaternion.copy(Q); this.sirt.scale.set(1 + .012 * this.nef, fit, 1 + .034 * this.nef); this.yuz.position.copy(hp); this.yuz.quaternion.copy(qh); } if (this.bas) { this.visor.position.copy(hp); this.visor.quaternion.copy(qh); } else this.frame(this.visor, b.head, hu, b.r);
    this.guns.forEach((x, i) => { x.visible = i === w && !free; if (x.visible) { x.position.copy(V(b.grip)); this.frame(x, b.grip, b.up, b.gr || b.r); }
      // şarjör: el yuvadan alıp kemere götürür, yenisini getirip takar
      const s = x.userData.sarjor; if (!s) return; const p = x.visible && b.dol && w !== 1 ? b.p : 0, elde = p > .15 && p < .74, cep = p > .38 && p < .52;
      let d = null; if (elde) { const yuva = vec.add(vec.add(vec.add(b.grip, b.gr, -.02), b.up, -.11), b.gaim, .06); d = V(b.arms[0][2]).sub(V(yuva)).applyQuaternion(x.quaternion.clone().invert()); }
      for (const m of s) { m.userData.yer ||= m.position.clone(); m.position.copy(m.userData.yer); if (d) m.position.add(d); m.visible = !cep; } });
  }
  /** Bedenin durumunu görüntüye yazar: göğüs, yüz kasları, bakış, göz bebeği, kızarma, solma, ter */
  canla(c) { this.nef = c.soluk; this.irk = max(c.irk, .6 * c.aci); const b = this.bas; if (!b || this.kad > 1) return; c.kaslar(b.morphTargetInfluences); dinlen(b.morphTargetInfluences); const U = b.userData.U ||= this.own.find(m => m.userData.U).userData.U; U.can_.value.set(c.kizar, c.solgun, c.ter, c.bebek / 2000); U.bak_.value.set(c.bakis[0], c.bakis[1]); }
  /** Koşudaki hayalet: yarı saydam, gölgesiz */
  soluk() { for (const m of this.own) { m.transparent = true; m.opacity = .32; m.depthWrite = false; } this.g.traverse(o => { o.castShadow = false; }); }
  /** Üç ayrıntı düzeyi: yakında tel tel saç, 5-14 metrede orta, sonrası seyrek. ince: en yakın iki askerden biri mi (yük kalabalıkta büyümesin). Geçişte titremesin diye arada pay var */
  sik(d, ince = true, hafif = false) { const k = this.kad, n = d > (k > 1 ? 12 : 14) ? 2 : hafif || !ince || d > (k > 0 ? 4.4 : 5.2) ? 1 : 0;
    // taranmış askerin en hafif ağı (4 bin üçgen) çok uzakta kullanılır; telefonda ekran küçük olduğu için daha yakında başlar
    const ag = this.yeni && n === 2 ? d > (hafif ? 9 : 26) ? 2 : 1 : n; if (n === k && ag === this.ag) return; this.kad = n; this.ag = ag; this.uz = n > 1; const e = n > 1 ? '2' : ''; this.mesh.geometry = (this.yeni ? asker : body).geo[ag]; if (this.bas) { this.bas.geometry = basAg(this.no, n); const f = this.bas.morphTargetInfluences; if (f) { f.fill(0); dinlen(f); } } if (this.don) this.don.geometry = donAg(this.no, n); else if (!this.yeni) { this.yuz.geometry = boyali('yuz' + e, this.no, this.team); this.sirt.geometry = boyali('sirt' + e, this.no, this.team); } }
  /** Ölenin elinden düşen silah */
  lay(f) { const x = this.guns[f.w]; x.visible = true; x.position.set(...f.p); x.quaternion.setFromEuler(new T.Euler(...f.r)); }
  /** Zorlanan bilgisayarda küçük teçhizat çizilmez */
  slim(on) { this.visor.visible = !on && !this.bare && !this.yeni; }
  muzzle(w) { return this.guns[w].localToWorld(V(GUN[w].muzzle)).toArray(); }
  glow(k) { if (k === this.lit) return; this.lit = k; for (const m of this.own) { m.emissive.setHex(0xffffff); m.emissiveIntensity = k; const x = flats.get(m); if (x) x.emissiveIntensity = k; } }
  drop(scene) { scene.remove(this.g); this.g.traverse(o => { if (o.geometry && !o.geometry.ortak && o.geometry !== opticGeo && !gunGeo.some(l => l.includes(o.geometry))) o.geometry.dispose(); }); this.mesh.skeleton.dispose(); for (const m of this.own) m.dispose(); }
}
// Duruş birden değişince (zıplama, iniş, kayma, şarjör, silah) kol ve bacak bir karede yer değiştirmez: aradaki fark kısa sürede söner.
// Yalnız görüntüdedir ve onda bir saniyede biter; isabet bölgesi her an kuralların dediği yerdedir.
function gecis(m, b, s, w, dt) {
  const tip = `${s.ground ? 1 : 0}${s.slide > 0 ? 1 : 0}${s.dol ? 1 : 0}${w}`, uc = [...b.legs.flatMap(l => [l[1], l[2]]), ...b.arms.flatMap(l => [l[1], l[2]])], yer = uc.map(p => vec.sub(p, s.p)), g = m.gec ||= { tip, once: yer, fark: null, y: s.yaw };
  if (g.tip !== tip) { g.tip = tip; if (Math.abs(s.yaw - g.y) < .5) g.fark = yer.map((p, i) => vec.sub(g.once[i], p)); }
  if (g.fark) { const k = Math.exp(-dt / .045); let en = 0; g.fark = g.fark.map(f => { const q = [f[0] * k, f[1] * k, f[2] * k]; en = max(en, vec.len(q)); return q; }); uc.forEach((p, i) => { for (let j = 0; j < 3; j++) p[j] += g.fark[i][j]; }); if (en < .004 || en > 1.2) g.fark = null; }
  g.once = uc.map(p => vec.sub(p, s.p)); g.y = s.yaw; return b;
}
// Ölünce eklemler serbest kalır: verlet noktaları, sabit uzunluklar, kutularla çarpışma
class Fall {
  constructor(b, v, push, w = 0) {
    this.gun = { w, p: b.grip.slice(), v: [v[0] * .6 + push[0] * .3 + (random() - .5), 1.2, v[2] * .6 + push[2] * .3 + (random() - .5)], r: [0, Math.atan2(-b.aim[0], -b.aim[2]), 0], s: [(random() - .5) * 5, (random() - .5) * 5, 0], still: false };
    this.b = { hip: b.hip, chest: b.chest, neck: b.neck, head: b.head, arms: b.arms.map(x => x.map(p => p.slice())), legs: b.legs.map(x => x.map(p => p.slice())), r: b.r }; const q = this.b, all = this.all = [q.hip, q.chest, q.neck, q.head, ...q.arms.flat(), ...q.legs.flat()]; this.old = all.map((p, i) => { const k = i === 3 ? 1.7 : i < 3 ? 1.2 : .7; return [p[0] - v[0] / 60 - push[0] * k / 60, p[1] - v[1] / 60 - (push[1] * k + 1) / 60, p[2] - v[2] / 60 - push[2] * k / 60]; });
    this.bond = []; const j = (a, b, s = 1) => this.bond.push([a, b, vec.len(vec.sub(a, b)), s]); j(q.hip, q.chest); j(q.chest, q.neck); j(q.neck, q.head); j(q.chest, q.head, 1); j(q.hip, q.head, .35); for (const l of [...q.arms, ...q.legs]) { j(l[0], l[1]); j(l[1], l[2]); } for (const a of q.arms) { j(a[0], q.chest); j(a[0], q.hip); j(a[0], q.neck); } j(q.arms[0][0], q.arms[1][0]); for (const a of q.legs) { j(a[0], q.hip); j(a[0], q.chest); } j(q.legs[0][0], q.legs[1][0]); j(q.arms[0][0], q.legs[0][0]); j(q.arms[1][0], q.legs[1][0]); j(q.legs[0][1], q.legs[1][1], .15); this.t = 0;
  }
  /** bedeni klibe bağlar: ilk onda iki saniyede vurulduğu duruştan klibe geçer */
  klibe(p, f, r, low) { this.klip = { p: p.slice(), f, r, ilk: this.all.map(q => q.slice()), u0: low > .5 ? .3 : .02 }; }
  surKlip() {
    const k = this.klip, u = Math.min(1, k.u0 + this.t * .55), P = al('Death01', u), w = Math.min(1, this.t / .22);
    const E_ = E, dunya = v => [k.p[0] + k.r[0] * v[0] + k.f[0] * v[2], k.p[1] + Math.max(.07, v[1]), k.p[2] + k.r[2] * v[0] + k.f[2] * v[2]];
    const b = this.b, hedef = [P[E_.pel], P[E_.ch], P[E_.nk], P[E_.hd], P[E_.shL], P[E_.elL], P[E_.hL], P[E_.shR], P[E_.elR], P[E_.hR], P[E_.hipL], P[E_.kneeL], P[E_.footL], P[E_.hipR], P[E_.kneeR], P[E_.footR]];
    this.all.forEach((q, i) => { const h = dunya(hedef[i]); for (let n = 0; n < 3; n++) q[n] = k.ilk[i][n] + (h[n] - k.ilk[i][n]) * w; });
    b.r = vec.unit(vec.sub(b.arms[1][0], b.arms[0][0]));
  }
  step(dt) {
    this.t += dt; const u = this.gun; if (!u.still) { u.v[1] -= 15 * dt; const y0 = u.p[1]; for (let k = 0; k < 3; k++) { u.p[k] += u.v[k] * dt; u.r[k] += u.s[k] * dt; } for (const q of BOXES) if (u.p[0] > q.a[0] && u.p[0] < q.b[0] && u.p[2] > q.a[2] && u.p[2] < q.b[2] && u.p[1] < q.b[1] + .03 && y0 > q.a[1]) { if (y0 >= q.b[1] - .1) { u.p[1] = q.b[1] + .03; if (u.v[1] < -1.5) { u.v[1] *= -.25; u.v[0] *= .5; u.v[2] *= .5; u.s = u.s.map(x => x * .4); } else { u.still = true; } u.lie = true; } else { u.v[0] *= -.3; u.v[2] *= -.3; u.p[0] += u.v[0] * dt * 2; u.p[2] += u.v[2] * dt * 2; } break; } } if (u.lie) { u.r[2] = lerp(u.r[2], PI / 2, .25); u.r[0] = lerp(u.r[0], 0, .25); } if (this.klip) { if (this.t < 2.4) this.surKlip(); return; } if (this.t > 2.4) return; const { all, old } = this; all.forEach((p, i) => { const o = old[i], v = [(p[0] - o[0]) * .985, (p[1] - o[1]) * .985 - 15 / 3600, (p[2] - o[2]) * .985]; old[i] = p.slice(); for (let k = 0; k < 3; k++) p[k] += v[k]; });
    for (let n = 0; n < 5; n++) { for (const [a, b, l, s] of this.bond) { const d = vec.sub(b, a), e = vec.len(d) || .001, k = (e - l) / e * .5 * s; for (let i = 0; i < 3; i++) { a[i] += d[i] * k; b[i] -= d[i] * k; } }
      for (const [a, , c] of this.b.legs) { const d = vec.sub(c, a), e = vec.len(d) || .001; if (e < .65) { const k = (.65 - e) / e * .35; for (let i = 0; i < 3; i++) { c[i] += d[i] * k; a[i] -= d[i] * k * .3; } } }   // diz tam katlanıp bacak gövdenin altında kalmaz
      { const [sol, sag] = this.b.legs, sag_ = vec.unit([this.b.r[0], 0, this.b.r[2]]); for (const j of [1, 2]) { const ara = (sag[j][0] - sol[j][0]) * sag_[0] + (sag[j][2] - sol[j][2]) * sag_[2]; if (ara < .2) { const k = (.2 - ara) * .25; for (const i of [0, 2]) { sag[j][i] += sag_[i] * k; sol[j][i] -= sag_[i] * k; } } } }   // dizler ve bilekler çaprazlanmaz
      all.forEach((p, i) => { const r = i === 3 ? .13 : i < 3 ? .14 : .07; for (const q of BOXES) { if (p[0] + r <= q.a[0] || p[0] - r >= q.b[0] || p[1] + r <= q.a[1] || p[1] - r >= q.b[1] || p[2] + r <= q.a[2] || p[2] - r >= q.b[2]) continue; const w = [q.b[1] + r - p[1], p[0] + r - q.a[0], q.b[0] + r - p[0], p[2] + r - q.a[2], q.b[2] + r - p[2]], m = Math.min(...w), k = w.indexOf(m); if (k === 0) { p[1] += m; old[i][0] = lerp(old[i][0], p[0], .35); old[i][2] = lerp(old[i][2], p[2], .35); } else if (k < 3) p[0] += k === 1 ? -m : m; else p[2] += k === 3 ? -m : m; } }); }
    this.b.r = vec.unit(vec.sub(this.b.arms[1][0], this.b.arms[0][0]));
  }
}

/** Rakip arka plandan ayrılır: kenarlarında takım renginde ince bir ışık vardır, uzakta güçlenir; gölgede de tamamen kararmaz */
// Deri: gözenek, yanak ve burun kızarıklığı, tıraş gölgesi. Kumaş ve teçhizat: solma, toz, dikiş kiri. Altı metrede söner; takım rengi değişmez
// Dikiş, cep, kapama, manşet ve düğmeler çekirdek'ten (human_realism.wgsl: dikis, kolYer, manset, dugme). Dönen: x dikiş 0-1, y düğmeye uzaklık/yarıçap
const DIKIS = `
#if defined( KIVRIM ) && defined( STANDARD )
float kutuS( vec2 p, vec2 m, vec2 b ) { vec2 d = abs( p - m ) - b; return length( max( d, 0. ) ) + min( max( d.x, d.y ), 0. ); }
vec2 dikis( vec3 y, int pan ) { float ax = abs( y.x ), d = 1., g = 9.;
 if ( pan == 0 ) {
  if ( y.z > .05 && ax < .17 ) { if ( y.y < 1.4025 ) d = min( abs( ax - .0175 ), abs( abs( y.y - 1.386 ) - .0165 ) + step( .0175, ax ) ); d = min( d, abs( kutuS( vec2( ax, y.y ), vec2( .088, 1.325 ), vec2( .048, .062 ) ) ) ); if ( y.y < 1.37 ) g = length( vec2( ax, ( fract( ( y.y - 1.345 ) / .082 + .5 ) - .5 ) * .082 ) ) / .0062; }
  d = min( d, abs( ax - .178 - .25 * ( 1.38 - y.y ) * step( y.y, 1.38 ) ) + step( y.y, 1.22 ) ); d = min( d, abs( ax * .42 + y.y - 1.560 + .05 * step( y.z, 0. ) ) + step( .178, ax ) + step( ax, .055 ) );
  if ( ax > .2 ) { vec3 r = vec3( ax, y.yz ) - vec3( .1941, 1.4437, .0221 ), e = vec3( .6573, -.7536, -.0086 ), z = vec3( .7536, .6573, -.0001 ), q = vec3( dot( r, e ) - .1207, dot( r, cross( e, z ) ) * sign( y.x ), dot( r, z ) );
   if ( q.z > 0. ) { d = min( d, abs( kutuS( q.xy, vec2( 0. ), vec2( .068, .046 ) ) ) ); if ( abs( q.y ) < .046 ) d = min( d, abs( q.x + .030 ) ); } d = min( d, abs( q.x - .150 ) + step( q.z, -.03 ) ); }
  if ( ax > .36 ) { vec3 r = vec3( ax, y.yz ) - vec3( .50318, 1.11462, .21316 ), e = vec3( .5067, -.4819, .7149 ), c = r - e * dot( r, e ), z = normalize( vec3( .75, .55, -.15 ) ); float o = dot( r, e ) - .0085; d = min( d, min( abs( o + .0405 ), abs( o + .004 ) ) ); if ( dot( c, z ) > 0. ) g = min( g, length( vec2( o + .022, dot( c, normalize( cross( e, z ) ) ) ) ) / .0062 ); }
 } else { if ( ax > .13 ) { d = abs( kutuS( y.zy, vec2( .012, .61 ), vec2( .070, .085 ) ) ); if ( abs( y.z - .012 ) < .07 ) { d = min( d, abs( y.y - .655 ) ); d = min( d, abs( abs( y.z - .012 ) - .018 ) + step( .655, y.y ) ); } }
  d = min( d, abs( y.z - .005 ) + step( y.y, .70 ) * step( .525, y.y ) + step( ax, .10 ) ); if ( y.z > .02 && y.y > .40 && y.y < .62 ) d = min( d, min( abs( y.y - .585 ), min( abs( y.y - .43 ), abs( abs( y.y - .507 ) - .022 ) ) ) ); }
 return vec2( 1. - smoothstep( .0008, .0032, d ), g ); }
#endif`;
const KUMASTEN = `#if defined( STANDARD ) && defined( USE_MAP )
float yk = 1. - smoothstep( 2.5, 7., length( vViewPosition ) ); vec3 yb = abs( vYon ); vec2 yu = yb.x > yb.z && yb.x > yb.y ? vYer.zy : yb.y > yb.z ? vYer.xz : vYer.xy; vec3 iri = texture2D( ayrinti, yu * 1.7 ).rgb - .5, inc = texture2D( ayrinti, yu * 7. ).rgb - .5;
#ifdef KIVRIM
 kat_ = int( vKat + .5 ); vec3 kv = vec3( .5, .5, .6 ); float kg = 0.; vec2 kuv = vec2( 0. );
 if ( vMapUv.x < .97 ) { float ax = abs( vYer.x ), kol = smoothstep( .19, .23, ax ) * step( .95, vYer.y ), ld = length( vViewPosition ); vec2 ku = kol > .5 ? vec2( vYer.z * 1.9, ax * 2.3 ) : vec2( ( vYer.x + vYer.z * .8 ) * 1.7, vYer.y * 1.9 ); kuv = ku; kv = texture2D( kivrim, ku ).rgb; float g1 = vYer.y - .52, g2 = vYer.y - .26, g3 = vYer.y - .86, g4 = ax - .37;
  kg = ( 1. - smoothstep( 6., 13., ld ) ) * ( kol > .5 ? .5 + .6 * exp( -g4 * g4 * 70. ) : .3 + .55 * ( exp( -g1 * g1 * 90. ) + .4 * exp( -g2 * g2 * 160. ) + .7 * exp( -g3 * g3 * 160. ) ) ); diffuseColor.rgb *= 1. - ( .62 - kv.b ) * .3 * kg;
  if ( yk > .01 && kat_ < 2 ) { vec2 dk = dikis( vYer, kat_ ); dik = dk.x * yk; diffuseColor.rgb *= 1. - .5 * dik; if ( dk.y < 1.25 ) { float ic = smoothstep( 1.04, .92, dk.y ) * yk; diffuseColor.rgb = mix( diffuseColor.rgb * ( 1. - .5 * yk ), vec3( .022, .021, .019 ), ic ); dik = max( dik, 1. - ic ); } } }
 else if ( kat_ == 4 ) { float y = vYer.y, l = iri.b + .5, e1 = vYer.z - .1655, e2 = -.015 - vYer.z + .25 * ( y - .09 );
  if ( y < .0315 ) { float ds = smoothstep( .06, .2, abs( fract( y * 95. ) - .5 ) * 2. ); diffuseColor.rgb = vec3( .024, .023, .022 ) * ( .55 + .45 * ds ); dik = ( 1. - ds ) * yk; mat_ = .82; }
  else { float bur = abs( abs( e1 + .0032 ) - .0011 ), top_ = abs( abs( e2 + .003 ) - .0011 ) + step( .115, y ), st = step( .42, fract( ( abs( vYer.x ) + y ) * 330. ) ), ip = ( 1. - smoothstep( .0003, .0009, min( min( bur, top_ ) + step( y, .036 ), abs( y - .0385 ) ) ) ) * st * yk; dik = ( 1. - smoothstep( .0004, .0026, min( abs( e1 ), abs( e2 ) + step( .115, y ) ) + step( y, .036 ) ) ) * yk; diffuseColor.rgb = mix( diffuseColor.rgb * ( .62 + .75 * l ) * ( 1. - .5 * dik ), vec3( .17, .155, .13 ) * vColor.r * 14., ip * .7 ); mat_ = .40 + .22 * l; }
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .105, .092, .075 ), smoothstep( .075, 0., y ) * .5 * smoothstep( .4, .7, l ) ); }
 else if ( kat_ > 5 ) mat_ = kat_ == 7 ? .42 : .85;
#endif
#if defined( USE_COLOR ) && ! defined( KUMAS )
 { vec3 t = vColor.rgb; float a = t.r / max( t.g, .001 ), b = t.g / max( t.b, .001 ); ten = step( vMapUv.x, .006 ) * smoothstep( 1.15, 1.35, a ) * ( 1. - smoothstep( 2.4, 2.9, a ) ) * smoothstep( 1.1, 1.3, b ) * smoothstep( .012, .03, t.r ); }
#endif
 if ( ten > .01 ) { float yanak = smoothstep( .05, .0, length( vec2( abs( vYer.x ) - .036, vYer.y - .012 ) ) ) * step( vYer.z, 0. ), sakal = smoothstep( -.012, -.04, vYer.y ) * smoothstep( .03, -.03, vYer.z ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( 1.04, .9, .88 ), yanak * ten ) * ( 1. + ( iri.b * .16 + inc.b * .22 ) * yk * ten ); diffuseColor.rgb *= 1. - sakal * ten * yk * ( .16 + inc.b * .3 ); }
 else if ( mat_ > 0. ) inc = ( texture2D( ayrinti, yu * 5. ).rgb - .5 ) * .55;
 else { inc = texture2D( dokuma, yu * 5.5 ).rgb - .5; diffuseColor.rgb *= 1. + ( iri.b * .42 + inc.b * .8 ) * yk; 
#ifdef SERIT
  // 25 mm'lik taşıyıcı şeritler 38 mm'de bir; 38 mm'de bir dikey dikişle tutulur
  if ( abs( vYon.y ) < .45 && yk > .01 ) { float sy = fract( vYer.y / .038 ), sx = abs( fract( ( abs( vYon.z ) > .6 ? vYer.x : vYer.z ) / .038 ) - .5 ), ic = smoothstep( .12, .19, sy ) * ( 1. - smoothstep( .79, .86, sy ) ), dk = ic * ( 1. - smoothstep( .03, .07, sx ) ) * step( .35, fract( vYer.y * 420. ) ); dik = ( ic * .9 - dk * .5 ) * yk; diffuseColor.rgb *= 1. + ( ic * .20 - .14 - dk * .30 ) * yk; }
#endif
  float cep = smoothstep( .0, .5, vYon.y ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .2, .165, .12 ), cep * .16 * yk ); float gri = dot( diffuseColor.rgb, vec3( .3, .55, .15 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( gri ) * vec3( 1.12, 1.02, .86 ), clamp( iri.b * .5 + .06, 0., .22 ) * yk ); }
#endif`;
const PURUZ = `#if defined( STANDARD ) && defined( USE_MAP )
{ vec3 dx = dFdx( vViewPosition ), dy = dFdy( vViewPosition ); vec2 ux = dFdx( yu ), uy = dFdy( yu );
#ifdef KIVRIM
 if ( kg > .01 ) { vec2 wx = dFdx( kuv ), wy = dFdy( kuv ); vec3 Tk = normalize( dx * wy.y - dy * wx.y + 1e-7 ), Bk = normalize( dy * wx.x - dx * wy.x + 1e-7 ); normal = normalize( normal - ( Tk * ( kv.r - .5 ) + Bk * ( kv.g - .5 ) ) * .7 * kg ); }
#endif
 vec3 Tn = normalize( dx * uy.y - dy * ux.y + 1e-7 ), Bn = normalize( dy * ux.x - dx * uy.x + 1e-7 ); normal = normalize( normal - ( Tn * inc.x + Bn * inc.y ) * yk * ( ten > .01 ? .55 : 1.05 ) );
#if defined( USE_BUMPMAP )
 if ( dik > .001 || yk > .5 ) normal = perturbNormalArb( - vViewPosition, normal, vec2( dFdx( dik ), dFdy( dik ) ) * -.0016, faceDirection );
#endif
 roughnessFactor = mix( roughnessFactor + inc.b * .12 * yk, .52 + inc.b * .3, ten ); if ( mat_ > 0. ) roughnessFactor = clamp( mat_ + inc.b * .2 * yk, .2, 1. ); }
#endif`;
const belir = (m, c, kumas) => { m.fog = false; if (m.userData.serit) m.defines = { ...m.defines, SERIT: 1 }; if (kumas) m.defines = { ...m.defines, KUMAS: 1, ...(kivrim ? { KIVRIM: 1 } : {}) }; m.onBeforeCompile = s => { s.uniforms.belir = { value: new T.Color(c) }; s.uniforms.ayrinti = { value: ayrinti() }; s.uniforms.dokuma = { value: DOKU.dokuma }; s.uniforms.kivrim = { value: kivrim }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer, vYon; varying float vKat;\n#ifdef KIVRIM\nattribute vec4 kat;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer = position; vYon = normal;\n#ifdef KIVRIM\nvKat = kat.x;\n#else\nvKat = 0.;\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 belir; uniform sampler2D ayrinti, dokuma, kivrim; varying vec3 vYer, vYon; varying float vKat; float ten = 0., dik = 0., mat_ = 0.; int kat_ = 0;\n' + DIKIS).replace('#include <color_fragment>', '#include <color_fragment>\n' + KUMASTEN).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + PURUZ).replace('#include <opaque_fragment>', `{ float ken = pow( 1. - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0., 1. ), 2. ), uz = smoothstep( 5., 26., length( vViewPosition ) ); float kum = 1.;
#ifdef KUMAS
 kum = vMapUv.x > .97 ? .25 : 1.; float parlak = dot( outgoingLight, vec3( .3, .55, .15 ) ); outgoingLight = mix( outgoingLight, belir * ( .05 + parlak * 1.25 ), .88 * smoothstep( 4., 12., length( vViewPosition ) ) * kum );
#else
 float parlak = dot( outgoingLight, vec3( .3, .55, .15 ) ); outgoingLight = mix( outgoingLight, belir * ( .04 + parlak * 1.7 ), .62 * smoothstep( 3.5, 11., length( vViewPosition ) ) );
#endif
 float yakin = 1. - smoothstep( 3., 8., length( vViewPosition ) ); outgoingLight = mix( outgoingLight, vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ), .24 * yakin * step( ten, .01 ) * step( .5, kum ) ); outgoingLight += belir * kum * ( .015 * smoothstep( 2., 6., length( vViewPosition ) ) + .095 * uz + ken * ( .1 - .09 * yakin + .64 * uz ) ); }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'belir' + (kumas ? 1 : 0) + (m.userData.serit || 0); return m; };
const flats = new WeakMap(), flat = m => { if (m.userData.plain) return m.userData.plain; let x = flats.get(m); if (!x) { flats.set(m, x = new T.MeshLambertMaterial({ map: m.map, color: m.color, vertexColors: m.vertexColors, side: m.side })); x.emissive = m.emissive; if (m.transparent) { x.transparent = true; x.opacity = m.opacity; x.depthWrite = m.depthWrite; } if (m.userData.kur) m.userData.kur(x); if (m.userData.belir !== undefined) belir(x, m.userData.belir, m.userData.kumas); } x.emissiveIntensity = m.emissiveIntensity; return x; };
// ---- Sahne ----
const DIK = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
export class View {
  constructor(cv) {
    const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.autoClear = false;
    const s = this.scene = new T.Scene(); s.fog = new T.Fog(0xd6c4a8, 32, 170); this.cam = new T.PerspectiveCamera(60, 2, .05, 260); this.cam.rotation.order = 'YXZ';
    const sky = this.gokyuzu = dome(); sky.renderOrder = 5; s.add(sky);
    s.add(this.hemi = new T.HemisphereLight(0xcfe2f5, 0x8a7355, 1.35)); const sun = this.sun = new T.DirectionalLight(0xffffff, 1); sun.position.copy(LIGHT.dir).multiplyScalar(40); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -31, right: 31, top: 27, bottom: -27, near: 5, far: 80 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.00025; sun.shadow.normalBias = .018; s.add(sun);
    this.flashLight = new T.PointLight(0xffc36b, 0, 9, 1.8); s.add(this.flashLight);
    // eldeki silah ayrı sahnede: duvara girmez
    const h = this.hand = new T.Scene(), l1 = new T.HemisphereLight(0xdfeaf5, 0x9a8468, 1.5); h.add(l1); this.gleam = 1; const l2 = new T.DirectionalLight(0xffe2b8, 2.6); l2.position.set(-1, 2, 1.2); h.add(l2); this.gun2 = l2; this.shade = (e, dt) => { this.gleam = lerp(this.gleam, ray(e, LIGHT.dir.toArray(), 60) ? 0 : 1, 1 - Math.exp(-9 * dt)); const k = this.gleam; l1.intensity = 2 - .5 * k; l2.intensity = 1.3 + 1.3 * k; h.environmentIntensity = .8; }; this.hcam = new T.PerspectiveCamera(52, 2, .01, 5); this.rig = new T.Group(); h.add(this.rig); this.build();
    const glove = body.don ? donMal(0, TEAM[0], ayrinti(), true) : deriEk(eldiven()), sleeve = this.sleeve = new T.MeshStandardMaterial({ map: cuff(), bumpMap: cuff(), bumpScale: .6, color: new T.Color(...SINIF[0]), roughness: .93, side: T.DoubleSide }); this.elM = [glove, sleeve];
    // bomba kurma elleri de yeni kolların renginde: antrasit eldiven ve kol
    if (kollar[0]) { const e = new T.MeshStandardMaterial({ color: 0x2b2a25, roughness: .72, side: T.DoubleSide }), k = sleeve.clone(); k.color.set(0x34372d); this.elM = [e, k]; }
    this.dot = new T.Mesh(new T.CircleGeometry(.0009, 16), new T.MeshBasicMaterial({ color: 0xff2a1a, toneMapped: false, depthTest: false, transparent: true })); this.dot.position.set(0, GUN[0].sight, -.116); this.dot.renderOrder = 5;
    this.held = GUN.map((_, w) => w).map(w => { const g = gun(w, gunFine); g.visible = false; this.rig.add(g); return g; });
    this.sol = new El(false, glove, sleeve); this.sag = new El(true, glove, sleeve); this.rig.add(this.sol, this.sag); for (const k of kollar) if (k) { k.kok.visible = false; this.rig.add(k.kok); }
    this.round = new T.Mesh(weld([[C(.0095, .05), at(0, 0, 0, PI / 2), 0xa8302a], [C(.0098, .012), at(0, 0, .028, PI / 2), 0xd9a441]]), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })); this.round.visible = false; this.rig.add(this.round);
    this.k = { z: 0, x: 0, y: 0, r: 0, d: 0 }; this.kv = { z: 0, x: 0, y: 0, r: 0, d: 0 }; this.wait = []; this.gore = true; this.tip = 0; this.was = 0;
    if (!this.held[0].nisan) this.held[0].add(this.dot); cevre(this.r, silahMallari); this.dot2 = this.dot.clone(); this.dot2.geometry = weld([[new T.CircleGeometry(.0007, 14), at(0, 0, 0), 0xffffff], [new T.RingGeometry(.0034, .0042, 28), at(0, 0, 0), 0xffffff]]); this.dot2.position.set(0, GUN[3].sight, -.096); this.held[3].add(this.dot2); this.dot3 = this.dot.clone(); { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -.0044, -.0046, 0, -.0031, -.0052, 0, 0, 0, 0, -.0031, -.0052, 0, 0, -.0017, 0, 0, 0, 0, 0, -.0017, 0, .0031, -.0052, 0, 0, 0, 0, .0031, -.0052, 0, .0044, -.0046, 0], 3)); this.dot3.geometry = g; } this.held[8].add(this.dot3);
    // bomba: sol elde tutulan, yerde yuvarlanan ve atış yolunu gösteren noktalar
    const nade = k => { const g = new T.Group(); for (const [x, m] of bombalar(weld)[k]) g.add(new T.Mesh(x, m)); return g; }; this.toss = new T.Group(); this.tossEl = new El(false, glove, sleeve); this.toss.add(this.tossEl); this.tossed = [0, 1, 2].map(k => { const x = nade(k); this.toss.add(x); return x; }); this.toss.visible = false; h.add(this.toss); this.tossT = 0;
    this.nades = [0, 1, 2].map(k => Array.from({ length: 6 }, () => { const x = nade(k); x.visible = false; x.traverse(o => { o.castShadow = true; }); s.add(x); return x; })); this.clouds = [];
    this.dots = new T.InstancedMesh(new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, opacity: .8, depthWrite: false, fog: false }), 22); this.dots.frustumCulled = false; this.dots.count = 0; s.add(this.dots); this.land = new T.Mesh(new T.RingGeometry(.2, .27, 28), new T.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, opacity: .8, depthWrite: false, side: T.DoubleSide, fog: false })); this.land.rotation.x = -PI / 2; this.land.visible = false; s.add(this.land);
    { const c = tex(canvas(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.7)'); g.fillStyle = q; g.fillRect(0, 0, w, h); })); this.wall = new T.Mesh(new T.CylinderGeometry(ZONE.r, ZONE.r, 1.7, 56, 1, true), new T.MeshBasicMaterial({ map: c, transparent: true, depthWrite: false, side: T.DoubleSide })); this.wall.position.y = .86; this.wall.visible = false; s.add(this.wall); } this.roll = this.rollV = this.zoomV = this.zoom = 0; this.calm = 1; this.sway = [0, 0]; this.bob = 0; this.men = new Map(); this.fx(); { const p = []; for (let i = 0; i < 50; i++) p.push((rnd() - .5) * 44, .3 + rnd() * 5, (rnd() - .5) * 44); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); this.dust = new T.Points(g, new T.PointsMaterial({ color: 0xffe9c4, size: .028, transparent: true, opacity: .5, depthWrite: false })); s.add(this.dust); } this.shake = 0;
  }
  fx() {
    const s = this.scene, glow = tex(canvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,235,1)'); q.addColorStop(.25, 'rgba(255,205,110,.9)'); q.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); })), star = tex(canvas(128, 128, g => { g.translate(64, 64); for (let i = 0; i < 7; i++) { g.rotate(PI * 2 / 7); const q = g.createLinearGradient(0, 0, 60, 0); q.addColorStop(0, 'rgba(255,250,220,1)'); q.addColorStop(1, 'rgba(255,140,30,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -9); g.lineTo(62, 0); g.lineTo(0, 9); g.fill(); } })), yumak = [0, 1, 2, 3].map(i => { const t = DOKU.duman.clone(); t.repeat.set(.5, .5); t.offset.set(i % 2 / 2, i > 1 ? 0 : .5); return t; }), hole = tex(canvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 30); q.addColorStop(0, 'rgba(8,8,8,1)'); q.addColorStop(.25, 'rgba(20,18,16,.95)'); q.addColorStop(.38, 'rgba(120,112,100,.55)'); q.addColorStop(1, 'rgba(60,55,50,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }));
    let yi = 0; const havuz = this.havuz = [], pool = (n, f) => { const l = Array.from({ length: n }, () => { const m = f(); m.visible = false; m.life = 0; s.add(m); return m; }); let i = 0; havuz.push(l); return () => l[i++ % n]; }, sprite = (map, blend, c = 0xffffff) => () => new T.Sprite(new T.SpriteMaterial({ map: Array.isArray(map) ? map[yi++ % map.length] : map, color: c, transparent: true, depthWrite: false, blending: blend }));
    this.live = new Set(); this.tracer = pool(24, () => new T.Mesh(B(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); this.flash = pool(8, sprite(star, T.AdditiveBlending)); this.smoke = pool(36, sprite(yumak, T.NormalBlending, 0xb9ad9c)); this.is2 = pool(24, sprite(yumak, T.NormalBlending, 0x8d8478));
    this.efekt = new Efekt(this.hand, yumak[0]); this.fire = pool(6, sprite(glow, T.AdditiveBlending)); this.top = pool(15, () => { const t = DOKU.patlama.clone(); t.repeat.set(.25, .25); return sprite(t, T.NormalBlending)(); });   // kopyalar burada: ilk patlamada kopyalanınca resim yeniden yükleniyor, 9 ms takılıyordu
    this.yumak = yumak;
    const splat = tex(canvas(128, 128, g => { g.fillStyle = '#5a0806'; for (let i = 0; i < 60; i++) { const a = rnd() * 7, d = rnd() * rnd() * 56, s = 1 + (1 - d / 56) * 13 * rnd(); g.globalAlpha = .5 + rnd() * .4; g.beginPath(); g.ellipse(64 + cos(a) * d, 64 + sin(a) * d, s * 1.5, s, a, 0, 7); g.fill(); } })); this.stains = new T.InstancedMesh(new T.PlaneGeometry(.5, .5), new T.MeshLambertMaterial({ map: splat, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 40); this.stains.count = 0; this.stains.frustumCulled = false; this.stainN = 0; this.stains.renderOrder = 2; s.add(this.stains); this.mist = pool(14, sprite(yumak, T.NormalBlending, 0x7a120c));
    const n = 90; this.holes = new T.InstancedMesh(new T.PlaneGeometry(.13, .13), new T.MeshBasicMaterial({ map: hole, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), n); this.holes.count = 0; this.holes.frustumCulled = false; this.holeN = 0; this.holes.renderOrder = 2; s.add(this.holes);
    // patlamanın yerde bıraktığı yanık: ortası koyu, kenarı dağılan is ve dışa savrulmuş toz
    const yan = tex(canvas(256, 256, g => { const q = g.createRadialGradient(128, 128, 6, 128, 128, 104); q.addColorStop(0, 'rgba(18,14,11,.82)'); q.addColorStop(.35, 'rgba(24,19,15,.6)'); q.addColorStop(.75, 'rgba(34,28,22,.2)'); q.addColorStop(1, 'rgba(40,34,28,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 150; i++) { const a = rnd() * 7, d = 24 + rnd() * 62, l = 8 + rnd() * 30; g.globalAlpha = .05 + rnd() * .13; g.strokeStyle = rnd() < .75 ? '#15100c' : '#8a7c68'; g.lineWidth = 1 + rnd() * 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(128 + cos(a) * d, 128 + sin(a) * d); g.lineTo(128 + cos(a) * min(118, d + l), 128 + sin(a) * min(118, d + l)); g.stroke(); } }));
    this.yanik = new T.InstancedMesh(new T.PlaneGeometry(2.4, 2.4), new T.MeshBasicMaterial({ map: yan, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 16); this.yanik.count = 0; this.yanik.frustumCulled = false; this.yanikN = 0; this.yanik.renderOrder = 1; s.add(this.yanik);
    const k = this.N = 220; this.bits = new T.InstancedMesh(B(1, 1, 1), new T.MeshBasicMaterial(), k); this.bits.frustumCulled = false; this.bit = Array.from({ length: k }, () => ({ t: 0 })); this.bitN = 0; const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < k; i++) { this.bits.setMatrixAt(i, z); this.bits.setColorAt(i, new T.Color(1, 1, 1)); } s.add(this.bits);
  }
  spark(p, v, size, color, t) { const i = this.bitN++ % this.N; Object.assign(this.bit[i], { p: p.slice(), v, size, t, all: t, r: random() * 6, w: (random() - .5) * 24 }); this.bits.setColorAt(i, new T.Color(color)); this.bits.instanceColor.needsUpdate = true; }
  /** Atışın görünen kısmı. ends: çarpma uçları, own: kendi silahım mı */
  /** Olayı duyan bedenler: atan, üstünden mermi geçen, patlamaya yakın olan */
  duyar(from, ends, id) { for (const [k, m] of this.men) { if (k === id) { m.can.ates(); continue; } const p = m.can.once && m.yer; if (!p || !ends.length) continue; const e = ends[ends.length - 1].p, d = vec.sub(e, from), l = vec.dot(d, d) || 1, u = clamp(vec.dot(vec.sub(p, from), d) / l, 0, 1), r = vec.len(vec.sub(vec.add(from, d, u), p)); if (r < 1.8 && u > .03) m.can.irkil(.75 * (1 - r / 1.8)); } }
  yara(id, k) { const m = this.men.get(id); if (m) m.can.vurul(k); }
  atti(id, k = 'at') { const m = this.men.get(id); if (m) { m.can.zorla(1); m.hare = { k, t: 0 }; } }
  shot(from, ends, w, own, id) {
    if (w === 5) this.atti(id, 'bicak'); else { this.duyar(from, ends, id); const m = this.men.get(id); if (m && (!m.hare || m.hare.k === 'ates')) m.hare = { k: 'ates', t: 0 }; }
    if (w === 5) { for (const e of ends) if (e.n) for (let k = 0; k < 5; k++) this.spark(e.p, [e.n[0] * 2 + (random() - .5) * 3, random() * 2, e.n[2] * 2 + (random() - .5) * 3], .008, 0xffc46b, .2); if (own) this.slash = -(this.slash || 1); return; }
    const o = V(from), sign = random() < .5 ? -1 : 1; if (own) {
      const v = this.kv; this.rollV += sign * [.16, .5, .55, .12, .3, 0, 0, .4, .17, .48][w]; this.zoomV += [9, 48, 50, 7, 20, 0, 0, 34, 9, 40][w]; v.z += [1.25, 3.3, 3.4, 1, 1.7, 0, 0, 2.5, 1.3, 2.7][w]; v.x += [1.9, 6.6, 6, 1.5, 4.6, 0, 0, 4.2, 1.8, 7.2][w] * (.85 + random() * .3); v.y += sign * [.55, 1.4, 1.2, .5, .7, 0, 0, .9, .6, 1.1][w] * random(); v.r += -sign * [1.1, 2.6, 2.4, 1, 1.3, 0, 0, 1.8, 1.2, 2.2][w] * (.5 + random() * .5);
      this.efekt.ates(this.rig, w, kollar[w]?.agiz || GUN[w].muzzle, kollar[w]?.pencere || GUN[w].eject, this.aimed || 0);
    } else { const f = this.flash(); f.position.copy(o); f.material.rotation = random() * 6; f.scale.setScalar([.55, .9, .8, .5, .45, 0, 0, .7, .6, .65][w]); f.life = f.all = .05; f.visible = true; this.live.add(f); }
    // namlu dumanı görüşü kapatmayacak kadar incedir
    this.flashLight.position.copy(o); this.flashLight.intensity = [14, 22, 22, 12, 12, 0, 0, 18, 16, 20][w]; const ince = own ? lerp(1, .2, this.aimed || 0) : 1, sm = this.smoke(); sm.material.rotation = random() * 6; sm.position.copy(o); Object.assign(sm, { life: .5, all: .5, a: .12 * ince, v: [0, .5, 0], grow: 1.1 }); sm.scale.setScalar(.12); sm.visible = true; this.live.add(sm);
    if (!own && random() < .7) this.wait.push([w === 1 ? .34 : w === 2 ? .42 : 0, () => { const y = own ? this.cam.rotation.y : random() * 6, r = [cos(y), 0, -sin(y)]; this.spark(own ? vec.add(eyeOf(this.cam), vec.add(vec.add([0, -.06, 0], r, .13), look(this.cam.rotation.y, this.cam.rotation.x), .4)) : from, [r[0] * (1.8 + random()), 1.7 + random(), r[2] * (1.8 + random())], w === 1 ? [.009, .009, .026] : [.0045, .0045, .017], w === 1 ? 0xb03a2a : 0xd9a441, 1.3); }]);
    ends.forEach((e, i) => {
      const q = V(e.p), l = q.distanceTo(o); if (!e.x && l > 3 && (w !== 1 || i % 2)) { const m = this.tracer(), d = q.clone().sub(o).normalize(); m.userData = { o: o.clone(), d, l, at: 1.5 }; m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), d); m.life = m.all = l / 260 + .03; m.k = 'iz'; m.long = w === 2 ? 14 : w === 7 ? 9 : 5; m.scale.set(.016, .016, .1); m.position.copy(o); m.visible = true; this.live.add(m); }
      if (e.n) {
        this.mark(this.holes, 'holeN', e.p, e.n, .75 + random() * .5); const hot = /sac|metal|varil|direk|jenerator/.test(e.m), wood = /sandik|palet|tahta/.test(e.m);
        for (let k = 0; k < (w === 1 ? 3 : 9); k++) { const s = hot ? 6 : 4; this.spark(e.p, [e.n[0] * 3 + (random() - .5) * s, e.n[1] * 3 + random() * 3, e.n[2] * 3 + (random() - .5) * s], hot ? [.005, .005, .035] : wood ? [.008, .008, .03 + random() * .05] : .01 + random() * .024, hot ? k % 3 ? 0xffc46b : 0xfff3d0 : wood ? k % 2 ? 0xc79a62 : 0x8a6236 : k % 2 ? 0xa8a090 : 0x7d776b, hot ? .12 + random() * .25 : .35 + random() * .5); }
        if (hot && w !== 1 && random() < .3) { const m = this.tracer(), gel = q.clone().sub(o).normalize(), n = V(e.n), d = gel.addScaledVector(n, -2 * gel.dot(n)).add(new T.Vector3(random() - .5, random() - .5, random() - .5).multiplyScalar(.5)).normalize(), l = 2 + random() * 5; m.userData = { o: q.clone(), d, l, at: 0 }; m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), d); m.life = m.all = .12; m.k = 'iz'; m.long = 1.2; m.scale.set(.008, .008, .1); m.position.copy(q); m.visible = true; this.live.add(m); }   // sac ve demirden seken mermi
        if (hot && (w !== 1 || i % 3 === 0)) { const f = this.flash(); f.position.copy(q).addScaledVector(V(e.n), .03); f.material.rotation = random() * 6; f.scale.setScalar(.22 + random() * .16); f.life = f.all = .045; f.visible = true; this.live.add(f); }   // sacda kıvılcım parlaması
        if (!hot && (w !== 1 || i % 3 === 0)) for (let k = 0; k < (w === 1 ? 1 : 2); k++) { const s = this.smoke(); s.material.rotation = random() * 6; s.position.copy(q).addScaledVector(V(e.n), .06); Object.assign(s, { life: .5 + k * .35, all: .5 + k * .35, a: (wood ? .4 : .7) * ince, v: [e.n[0] * (.5 + k * 1.1), .35, e.n[2] * (.5 + k * 1.1)], grow: 1.5 - k * .4 }); s.scale.setScalar(.16); s.visible = true; this.live.add(s); }
      }
    });
  }
  /** İz yüzeyden taşmaz: kenara düşen iz içeri kayar, sığmazsa küçülür. Döner: [yer, ölçek] ya da null */
  yasla(p, d, size, R) {
    const ax = d.findIndex(x => x), u = [0, 0, 0], w = [0, 0, 0], o = [d[0] * .05, d[1] * .05, d[2] * .05], g = [-d[0], -d[1], -d[2]]; u[(ax + 1) % 3] = 1; w[(ax + 2) % 3] = 1;
    const var_ = (q, a, b) => { const c = [0, 1, 2].map(k => q[k] + o[k] + u[k] * a + w[k] * b), h = ray(c, g, .08); return h && Math.abs(h.t - .05) < .012; }; let q = p.slice();
    for (let s = size; s > size * .22; s *= .74) { const r = R * s; let k = q.slice(); for (let i = 0; i < 4; i++) { let x = 0, y = 0, n = 0; for (let j = 0; j < 12; j++) { const a = j * PI / 6, e = j % 3 ? 1 : .55; if (!var_(k, cos(a) * r * e, sin(a) * r * e)) { x -= cos(a); y -= sin(a); n++; } } if (!n) return var_(k, 0, 0) ? [k, s] : null; const l = Math.hypot(x, y); if (l < .3) break; k = k.map((v, m) => v + (u[m] * x + w[m] * y) / l * r * .42); if (Math.hypot(k[0] - p[0], k[1] - p[1], k[2] - p[2]) > r * 1.3) break; } }
    return null;
  }
  mark(mesh, n, p, d, size) { const yer = this.yasla(p, d, size, n === 'stainN' ? .235 : n === 'yanikN' ? .95 : .055); if (!yer) return; [p, size] = yer; const m = new T.Matrix4(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), V(d)); q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), random() * 6)); m.compose(V(p).addScaledVector(V(d), .004), q, new T.Vector3(1, 1, 1).multiplyScalar(size)); const k = mesh.instanceMatrix.count, i = this[n]++ % k; mesh.setMatrixAt(i, m); mesh.count = min(k, this[n]); mesh.instanceMatrix.needsUpdate = true; }
  /** İsabet: kan pusu, damlalar, arkadaki yüzeyde iz. dir merminin yönü. Kan kapalıysa toz çıkar */
  burst(p, head, dir) {
    const red = this.gore; for (let i = 0; i < (head ? 16 : 9); i++) this.spark(p, [dir[0] * random() * 4 + (random() - .5) * 2.4, random() * 2.2, dir[2] * random() * 4 + (random() - .5) * 2.4], .008 + random() * .016, red ? i % 3 ? 0x6e0d08 : 0x941a10 : 0xb9ad9c, .35 + random() * .4); if (head) for (let i = 0; i < 5; i++) this.spark(p, [(random() - .5) * 5, random() * 4, (random() - .5) * 5], [.005, .005, .03], 0xffdf9a, .18);
    for (let i = 0; i < (head ? 3 : 2); i++) { const m = red ? this.mist() : this.smoke(); m.position.copy(V(p)); Object.assign(m, { life: .34, all: .34, a: red ? .62 : .4, v: [dir[0] * (1 + i), .1, dir[2] * (1 + i)], grow: 1.3 }); m.scale.setScalar(head ? .2 : .13); m.visible = true; this.live.add(m); }
    if (red) { const h = ray(p, vec.unit([dir[0], dir[1] - .12, dir[2]]), 3.2); if (h) this.mark(this.stains, 'stainN', vec.add(p, vec.unit([dir[0], dir[1] - .12, dir[2]]), h.t), h.n, .6 + random() * .8); }
  }
  /** Uçan bombalar. list: [{ k, p, t }] */
  bombs(list) { const n = [0, 0, 0]; for (const b of list) { const x = this.nades[b.k][n[b.k]++ % 6]; x.visible = true; x.position.set(...b.p); x.rotation.set(b.r * 2.1, b.r, b.r * .7); } this.nades.forEach((l, k) => l.forEach((x, i) => { if (i >= n[k]) x.visible = false; })); }
  /** Atış yolu; pts boşsa gizlenir */
  arc(pts) { if (pts) { const y = this.cam.rotation.y; pts = pts.slice(1).map((p, i, l) => { const k = .3 * (1 - i / l.length); return [p[0] - cos(y) * k, p[1] - k * .7, p[2] + sin(y) * k]; }); } const n = pts ? min(22, pts.length) : 0; this.dots.count = n; this.land.visible = n > 0; if (!n) return; const m = new T.Matrix4(); for (let i = 0; i < n; i++) { const k = max(.35, V(pts[i]).distanceTo(this.cam.position) * .2); this.dots.setMatrixAt(i, m.makeScale(k, k, k).setPosition(...pts[i])); } this.dots.instanceMatrix.needsUpdate = true; const e = pts[pts.length - 1]; this.land.position.set(e[0], e[1] - .04, e[2]); }
  /** El bombası: ateş topu, toz, kıvılcım, savrulan bedenler */
  boom(p) {
    for (const m of this.men.values()) if (m.yer) m.can.irkil(1.15 * (1 - vec.len(vec.sub(m.yer, p)) / 15));
    const o = V(p), d = o.distanceTo(this.cam.position); this.flashLight.position.copy(o).y += .5; this.flashLight.intensity = 130; this.shake = max(this.shake, clamp(.16 - d * .009, 0, .13)); if (d < 9) { this.rollV += (random() - .5) * 2.2 * (1 - d / 9); this.kv.x += 5 * (1 - d / 9); }
    { const f = this.fire(); f.position.copy(o).y += .5; f.scale.setScalar(4.5); Object.assign(f, { life: .07, all: .07, a: 1, v: [0, 0, 0], grow: 26 }); f.visible = true; this.live.add(f); }
    this.topak(V([p[0], p[1] + .75, p[2]]), 5, .95, 0, .7); for (let i = 0; i < 4; i++) { const a = i * 1.57 + random(); this.topak(V([p[0] + cos(a) * .75, p[1] + .45 + random() * .5, p[2] + sin(a) * .75]), 2.4 + random() * 1.1, .6 + random() * .3, random() * .07, 1.2); }
    for (let i = 0; i < 14; i++) { const m = this.smoke(), a = i / 14 * 2 * PI, k = i < 10, L = .8 + random() * .9; m.material.rotation = random() * 6; m.position.copy(o).add(V([cos(a) * .4, k ? .16 : .8 + random() * .5, sin(a) * .4])); Object.assign(m, { life: L, all: L, a: k ? .5 : .6, v: k ? [cos(a) * 4.2, .22, sin(a) * 4.2] : [cos(a) * .5, 1.5 + random(), sin(a) * .5], grow: 1.8 }); m.scale.setScalar(.8); m.visible = true; this.live.add(m); }
    for (let i = 0; i < 46; i++) { const a = random() * 7, v = 4 + random() * 9; this.spark(p, [cos(a) * v, 2 + random() * 7, sin(a) * v], i % 3 ? [.006, .006, .05] : .02 + random() * .03, i % 3 ? 0xffc46b : 0x5d564b, .3 + random() * .7); }
    const g = ray([p[0], p[1] + .1, p[2]], [0, -1, 0], 1.5); if (g) this.mark(this.yanik, 'yanikN', vec.add([p[0], p[1] + .1, p[2]], [0, -1, 0], g.t), [0, 1, 0], .85 + random() * .35);
    for (const m of this.men.values()) if (m.fall && m.fall.t < 2.2) { const f = m.fall; f.all.forEach((q, i) => { const v = vec.sub(q, [p[0], p[1] - .4, p[2]]), l = vec.len(v); if (l < BLAST) { const k = (1 - l / BLAST) * 9 / 60 / l; for (let j = 0; j < 3; j++) f.old[i][j] -= v[j] * k; } }); }
  }
  /** İlk atışta ya da ilk patlamada ekran takılmasın: bütün efektler maçın ilk karesinde, görünmeyecek küçüklükte bir kez çizilir. Harita ya da kalite değişince yinelenir */
  isit() {
    this.sicak = true; const l = [], z = new T.Vector3().setFromMatrixPosition(this.cam.matrixWorld).add(this.cam.getWorldDirection(new T.Vector3())), ac = o => { if (o.visible && o.count === undefined) return; const e = [o, o.visible, o.scale.clone(), o.frustumCulled, o.position.clone(), o.count]; l.push(e); o.visible = true; o.frustumCulled = false; if (o.count === 0) o.count = 1; else { o.scale.setScalar(1e-5); o.position.copy(z); } };
    for (const h of this.havuz) for (const o of h) ac(o); for (const h of this.nades) ac(h[0]); for (const o of [this.holes, this.stains, this.yanik, this.wall]) { if (o.count === 0) o.setMatrixAt(0, new T.Matrix4().makeScale(0, 0, 0)); ac(o); }
    return () => { for (const [o, v, k, f, p, n] of l) { o.visible = v; o.scale.copy(k); o.frustumCulled = f; o.position.copy(p); if (n !== undefined) o.count = n; } };
  }
  /** Hesaplanmış ateş topu: 16 kare, ışığı kendinden; soğudukça dumana döner */
  topak(o, r, t, gec = 0, v = 0) { const m = this.top(); m.k = 'kare'; m.position.copy(o); m.scale.setScalar(r); m.material.rotation = (random() - .5) * 1.4; m.bas = -gec; m.sure = t; m.yuk = v; m.life = t + gec; m.visible = false; this.live.add(m); }
  /** Flaş patlaması: kısa beyaz ışık */
  pop(p) { for (const m of this.men.values()) if (m.yer) { const d = vec.len(vec.sub(m.yer, p)); if (d < 14) { m.can.irkil(.8 * (1 - d / 14)); if (d < 9) m.can.parla(1 - d / 12); } } const f = this.fire(); f.position.set(...p); f.scale.setScalar(5); Object.assign(f, { life: .12, all: .12, a: 1, v: [0, 0, 0], grow: 6 }); f.visible = true; this.live.add(f); this.flashLight.position.set(...p); this.flashLight.intensity = 160; for (let i = 0; i < 14; i++) this.spark(p, [(random() - .5) * 9, random() * 6, (random() - .5) * 9], [.004, .004, .04], 0xffffff, .25); }
  /** Sis bulutu: birkaç büyük yumuşak yama; t saniye önce açılmış olabilir */
  cloud(p) { const n = this.plain ? 10 : 17, l = []; for (let i = 0; i < n; i++) { const a = i * 2.4, k = Math.sqrt((i + .5) / n) * SMOKE.r * .72, m = new T.Sprite(new T.SpriteMaterial({ map: this.yumak[i % 4], color: new T.Color(0xd9dbd8).multiplyScalar(.82 + random() * .18), transparent: true, depthWrite: false, opacity: 0 })); m.position.set(p[0] + cos(a) * k, p[1] + .5 + (i % 3) * .75 * (1 - k / SMOKE.r * .4), p[2] + sin(a) * k); m.material.rotation = random() * 6; m.userData = { s: 3.3 + random() * 1.2, w: (random() - .5) * .14, o: m.position.clone(), c: V(p) }; this.scene.add(m); l.push(m); } this.clouds.push({ l, t: 0, p }); }
  clearSmoke() { for (const c of this.clouds) for (const m of c.l) { this.scene.remove(m); m.material.dispose(); } this.clouds = []; }
  /** Bölge halkası */
  zone(i, own) { const w = this.wall; w.visible = i >= 0; if (i < 0) return; w.position.x = ZONES[i][0]; w.position.z = ZONES[i][1]; const up = ZONES[i][2] > 0; w.position.y = up ? 1.7 : .86; w.scale.y = up ? 2 : 1; w.material.color.setHex(own === 0 || own === 1 ? TEAM[own] : own === 2 ? 0xff5a45 : 0xf5efe2); }
  /** Bomba alanları: yerde harfli halka. l: [[x, z, y]] ya da null; harita değişince yeri yenilenir */
  site(l, harita) {
    const k = l ? harita + 1 : 0; if (k === this.siteK) return; this.siteK = k; for (const m of this.siteL || []) { this.scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } this.siteL = []; if (!l) return;
    l.forEach(([x, z, y = 0], i) => { const c = tex(canvas(256, 256, g => { g.strokeStyle = g.fillStyle = '#f6c65b'; g.lineWidth = 9; g.setLineDash([34, 17.3]); g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke(); g.setLineDash([]); g.font = '800 104px Nova,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AB'[i], 128, 134); })), m = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshBasicMaterial({ map: c, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.x = -PI / 2; m.position.set(x, y + .03, z); m.renderOrder = 1; this.scene.add(m); this.siteL.push(m); });
  }
  /** Yerdeki ya da kurulmuş bomba. kalan: patlamaya kalan süre, 0 ise kurulu değil; ışığı gittikçe sık yanar */
  c4(p, kalan, t) {
    let g = this.c4g; if (!p) { if (g) g.visible = false; return; }
    if (!g) { g = this.c4g = this.canta(1); this.c4e = new T.Mesh(new T.BoxGeometry(.04, .012, .028), new T.MeshBasicMaterial({ color: 0x3a1210 })); this.c4e.position.set(.075, .165, -.062); g.add(this.c4e); this.c4i = new T.Sprite(new T.SpriteMaterial({ map: this.flash0(), color: 0xff3a28, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.c4i.position.set(0, .2, 0); g.add(this.c4i); }
    g.visible = true; g.position.set(p[0], p[1] + .005, p[2]); g.rotation.y = p[0] * 7 % 6; const on = kalan > 0 ? this.c4isik : t % 1.6 < .48; this.c4e.material.color.setHex(on ? 0xff4a38 : 0x3a1210); this.c4i.visible = on; this.c4yuz(g, kalan > 0 ? Math.ceil(kalan) : -1, on); this.c4i.scale.setScalar(kalan > 0 ? .7 : .3);
  }
  /** Bombanın ekranı: kalan saniye. Yalnız değişince çizilir */
  c4yuz(g, n, on, hane = 0) { ekran(g, n, on, hane); }
  /** Kurulacak bombanın gövdesi; yerde ve taşıyanın sırtında aynısı görünür */
  canta(k, sahne = this.scene) { const g = bombaModeli(weld, bez(), sahne !== this.scene); g.scale.setScalar(k); this.c4yuz(g, -1, false); sahne.add(g); return g; }
  /** Yumuşak, yuvarlak ışık lekesi */
  flash0() { return this.isikT ||= tex(canvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); })); }
  /** Yere sert inişte silah aşağı esner */
  thud(v) { this.kv.d -= min(1.6, v * .16); }
  /** Bana mermi gelince görüş yana yatar ve silah sarsılır. Kamera yukarı aşağı oynamaz: nişangâh hep merminin gideceği yeri gösterir */
  jolt(head) { this.kv.x += head ? 5.5 : 3; this.kv.d -= head ? .7 : .4; this.rollV += (random() < .5 ? -1 : 1) * (head ? 1.5 : .85); }
  size(w, h, q) { this.r.setPixelRatio(min(devicePixelRatio || 1, q)); this.r.setSize(w, h, false); for (const c of [this.cam, this.hcam]) { c.aspect = w / h; c.updateProjectionMatrix(); } }
  /** Işığın rengi, sis ve gök haritaya göre değişir; yansımalar da o gökten hesaplanır */
  havala() {
    // gölge haritası haritanın tamamını kaplar
    { const b = HALF[0] > 20, c = this.sun.shadow.camera, w = b ? 48.5 : 31, y = b ? 38.5 : 27; if (c.right !== w) { this.sun.position.copy(LIGHT.dir).multiplyScalar(b ? 58 : 40); Object.assign(c, { left: -w, right: w, top: y, bottom: -y, far: b ? 108 : 80 }); c.updateProjectionMatrix(); } this.sun.shadow.normalBias = b ? .03 : .018; }
    const h = hava(); this.hemi.color.setHex(h.ust); this.hemi.intensity = h.hemi; this.hemi.groundColor.setHex(MAP ? h.yer : 0x8a7355); this.sun.color.copy(h.renk); this.sun.intensity = h.guc; this.scene.fog.color.setHex(h.sis); this.gun2.color.setHex(h.el); if (this.gokAd === h.gok) return;
    this.gokAd = h.gok; this.gokyuzu.material.uniforms.gok.value = h.doku; const old = this.envT, pm = new T.PMREMGenerator(this.r), e = new T.Scene(), s = this.gokyuzu.clone(); s.position.set(0, 0, 0); e.add(s); const g = new T.Mesh(new T.CircleGeometry(120, 20), new T.MeshBasicMaterial({ color: h.alt })); g.rotation.x = -PI / 2; g.position.y = -4; e.add(g); this.envT = pm.fromScene(e, .03); this.env = this.scene.environment = this.hand.environment = this.envT.texture; this.scene.environmentIntensity = .45; pm.dispose(); if (old) old.dispose();
  }
  build() {
    const old = this.alan; if (old) { this.scene.remove(old); for (const t of old.userData.zemin || []) t.dispose(); old.traverse(o => { if (!o.isMesh && !o.isSprite && !o.isInstancedMesh) return; o.geometry && o.geometry.dispose(); for (const m of new Set([o.material, o.userData.fine])) if (m) { const t = m.map; if (t && t.isCanvasTexture) t.dispose(); const x = flats.get(m); if (x) x.dispose(); m.dispose(); } }); }
    this.alan = new T.Group(); this.live2 = level(this.alan, weld); this.havala(); this.scene.add(this.alan); if (this.alan.userData.yansi) this.alan.userData.yansi(this.r); this.map = MAP;
  }
  /** Haritayı değiştirir. Kurallar hemen, görüntü ışığı inince geçer; arada bir daha değişirse eskisi kurulmaz */
  async change(i) {
    if (i !== MAP) pickMap(i); if (this.map === MAP) return; const want = MAP; await lights(); if (want !== MAP || this.map === MAP) return;
    this.build(); this.sicak = false; if (this.plain) this.dress(this.alan); if (this.holes) { this.holes.count = this.stains.count = this.yanik.count = this.holeN = this.stainN = this.yanikN = 0; }   // eski haritanın izleri yeni haritanın boşluğunda kalmasın
    this.r.shadowMap.needsUpdate = true;
  }
  /** Yük kademesi. 0 en iyi görüntü (ışık taşması, ışık demeti, renk tonu), 1 bunlar olmadan, 5 en hafif: küçük gölge, sonra durağan gölge, sonra düz malzeme */
  level(n, akarken = false) {
    const no = this.gecisNo = (this.gecisNo || 0) + 1; this.bekler = false;
    if (akarken && ((n < 1 && !this.duz) !== !!this.isle || n > 3 !== !!this.plain)) { this.bekler = true; this.hazirla(n).catch(() => {}).then(() => { if (no === this.gecisNo) this.level(n); }); return; }
    this.sicak = this.elSicak = false; const isle = n < 1 && !this.duz; if (isle && !this.isle) try { this.isle = this.isleY ||= new Isleme(this.r, 4); } catch { this.duz = true; } else if (!isle && this.isle) { this.isle.bosalt(); this.isle = null; } n = max(0, n - 1);
    const sh = this.sun.shadow, size = n < 1 ? 2048 : 1024; if (sh.mapSize.x !== size) { sh.mapSize.setScalar(size); if (sh.map) { sh.map.dispose(); sh.map = null; } }
    this.r.shadowMap.autoUpdate = n < 3; this.r.shadowMap.needsUpdate = true; this.dust.visible = n < 2; const plain = n > 2; if (plain !== !!this.plain) { this.plain = plain; this.sun.castShadow = !plain; for (const x of [this.scene, this.hand]) this.dress(x); for (const m of this.men.values()) m.body.slim(plain); }
  }
  /** Kademenin gölgelendiricilerini oyun akarken derler: her karede birkaç ms, ekran kartının işi bitene kadar beklenir. Yoksa geçiş karesi 1-2,5 sn donuyordu */
  async hazirla(n) {
    const r = this.r, isle = n < 1 && !this.duz, plain = n > 3, X = isle ? this.isleY ||= new Isleme(r, 4) : null, is = [], var_ = new Set(), kare = () => new Promise(f => setTimeout(f, 16));
    for (const [s, c] of [[this.scene, this.cam], [this.hand, this.hcam]]) s.traverse(o => {
      if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine)) return; const f = o.userData.fine || o.material, m = plain && f.isMeshStandardMaterial ? flat(f) : f, g = o.geometry;
      const k = [s.uuid, [].concat(m).map(x => x.uuid), o.isSkinnedMesh, o.isInstancedMesh, !!o.instanceColor, o.receiveShadow, !!g.morphAttributes.position, Object.keys(g.attributes)].join(); if (!var_.has(k)) { var_.add(k); is.push([o, m, c, s, X && X.ana]); }
    });
    if (X) for (const m of [X.ayir, X.yay, X.demet, X.son]) is.push([X.dort, m, X.cam, X.sah, m === X.son ? null : X.par[0]]);
    while (is.length) {
      const rt = r.getRenderTarget(), gol = this.sun.castShadow, t = performance.now(); this.sun.castShadow = !plain;
      try { while (is.length && performance.now() - t < 4) { const [o, m, c, s, h] = is.pop(), m0 = o.material, l = o.children; o.material = m; o.children = []; r.setRenderTarget(h); try { r.compile(o, c, s); } finally { o.material = m0; o.children = l; } } } finally { r.setRenderTarget(rt); this.sun.castShadow = gol; }
      await kare();
    }
    const p = [...r.info.programs]; for (let i = 0; i < 600 && !p.every(x => x.isReady()); i++) await kare();
    for (const x of p) { const t = performance.now(); if (r.info.programs.includes(x)) x.getUniforms(); if (performance.now() - t > 2) await kare(); }   // ilk kullanım da ekran kartını bekletir: karelere dağılır
  }
  /** Lobide: asker, el ve silahın gölgelendiricileri hazır olsun, maçın ilk karesi takılmasın. Örnek asker hiç görünmez; bomba modunun parçaları da burada kurulur. adim: kurma sesinin adımları */
  onIsit(n, adim) { if (!this.ornek) { this.ornek = new Soldier(0, this.scene, { d: 0, b: 0, y: 2 }); this.ornek.g.visible = false; if (this.plain) this.dress(this.ornek.g); (this.c4s ||= this.canta(.72)).visible = false; this.c4([0, 0, 0], 5, 0); this.c4(null); this.isUp = 1; this.isEl({ k: 'kur', v: 1, adim, kalan: 5, on: true }, 0); this.isUp = 0; this.isEl(null, 0); } return this.hazirla(n).catch(() => {}); }
  /** Örnek askerler silinmez, görünmeden durur: malzemesi silinen askerin derlenmiş gölgelendiricisi de gider, maçta yeniden beklenirdi */
  sakli = new Map();
  sakla(ids) { for (const id of ids) { const m = this.men.get(id); if (!m) continue; m.body.g.visible = false; this.sakli.set(id, m); this.men.delete(id); } }
  /** Ekran kartı olmayan bilgisayarda bütün malzemeler düz aydınlatmaya geçer, güçlenince geri döner */
  dress(root) { root.traverse(o => { if (!o.isMesh || !(o.userData.fine || o.material.isMeshStandardMaterial)) return; const f = o.userData.fine ||= o.material; o.material = this.plain ? flat(f) : f; }); }
  /** Bir kareyi bitene kadar ölçer (ms) */
  cost(f) { const g = this.r.getContext(), b = new Uint8Array(4), t = performance.now(); f(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); return performance.now() - t; }
  soft() { try { const g = this.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { return false; } }
  man(id, team, look) { const key = look ? `${look.d}${look.b}${look.y}` : ''; let m = this.men.get(id) || this.sakli.get(id); if (m) this.men.set(id, m); if (m && (m.team !== team || m.key !== key)) { m.body.drop(this.scene); m = null; } if (!m) this.men.set(id, m = { team, key, body: new Soldier(team, this.scene, look, id), fall: null, can: new Can([...String(id)].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) || 1), isik: 120, isikT: 0 }), id === 'hayalet' && m.body.soluk(); if (this.plain && !m.dressed) { m.dressed = true; this.dress(m.body.g); m.body.slim(true); } return m; }
  kill(id, s, push) { const m = this.men.get(id); if (m) m.fall = new Fall(bones(s), s.v, push, m.w || 0);
    // önden vurulan, arkasında duvar yoksa klipteki gibi geriye devrilir (Death01); öteki yönlerde ve duvar dibinde fizikle düşer
    if (!m.fall) return; const f = [-Math.sin(s.yaw), 0, -Math.cos(s.yaw)], on = push[0] * f[0] + push[2] * f[2], o = [s.p[0], s.p[1] + .4, s.p[2]]; if (on < -.7 * Math.hypot(push[0], push[2]) && !s.slide && s.ground && !ray(o, [-f[0], 0, -f[2]], 1.6)) m.fall.klibe(s.p, f, [Math.cos(s.yaw), 0, -Math.sin(s.yaw)], s.low); }
  forget(id) { const m = this.men.get(id); if (m) { m.body.drop(this.scene); this.men.delete(id); } }
  /** men: [{ id, team, s, w, alive, safe }], me: { s, a, alive, team }, dead: ölünce bakılan beden */
  /** Silahı inceleme hareketi */
  inspect(on = true) { if (on ? !this.insp : this.insp) this.insp = on ? .001 : 0; }
  /** Asker ekranda ya da gölgesi ekrana düşecek kadar yakın mı. Kalabalık maçta arkada kalanların çizim yükü olmaz */
  gorunur(p) { const c = this.cam, x = p[0] - c.position.x, z = p[2] - c.position.z, d = Math.hypot(x, z); if (d < 5 || Math.abs(c.rotation.x) > .9) return true; const a = Math.atan2(-x, -z) - c.rotation.y, u = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(u) < Math.atan(Math.tan(c.fov * PI / 360) * c.aspect) + Math.atan(2.4 / d) + .12; }
  /** Ekran kartının bir kareye harcadığı süre (ms, yumuşatılmış): on karede bir ölçülür. Tarayıcı ölçtürmüyorsa gpu tanımsız kalır */
  olcBas() { const gl = this.r.getContext(), x = this.sayac ??= gl.getExtension('EXT_disjoint_timer_query_webgl2') || 0; if (!x || (this.olcN = ((this.olcN || 0) + 1) % 10)) return false; const q = this.olcQ; if (q) { if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return false; if (!gl.getParameter(x.GPU_DISJOINT_EXT)) { const m = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; this.gpu = this.gpu ? lerp(this.gpu, m, .25) : m; } } gl.beginQuery(x.TIME_ELAPSED_EXT, this.olcQ ||= gl.createQuery()); return true; }
  render(me, men, dt, t) {
    let sirtta = false; const seen = new Set(), uzk = x => this.cam.position.distanceTo(V(x.s.p)) * this.cam.fov / 60, enY = this.plain ? [] : men.filter(x => x.alive && !x.hide && this.gorunur(x.s.p)).map(x => [uzk(x), x.id]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(a => a[1]); for (const x of men) { seen.add(x.id); const m = this.man(x.id, x.team, x.look); if ((m.isikT -= dt) < 0) { m.isikT = .3 + random() * .2; m.isik = ray([x.s.p[0], x.s.p[1] + 1.7, x.s.p[2]], [0, 1, 0], 14) ? 60 : 2500; } m.yer = [x.s.p[0], x.s.p[1] + 1.4, x.s.p[2]]; if (!x.hayal) { m.can.adim(dt, x.s, x.hp, x.alive, m.isik); m.body.canla(m.can); } if (x.alive) { m.fall = null; m.w = x.w; x.s.soluk = t + String(x.id).length * .37;
      if (x.s.ground) { if (m.hava > .15) { m.inis = 0; m.sert = min(1, m.hava / .55); } m.hava = 0; m.inis = (m.inis ?? 9) + dt; } else m.hava = (m.hava || 0) + dt;
      x.s.hava = m.hava; x.s.inis = m.inis; x.s.sert = m.sert || 0; const gor = !x.hide && this.gorunur(x.s.p); m.body.g.visible = gor;   // el hareketi görünmeyende de ilerler: atış hesabı aynı duruşu (x.s) kullanır
 if (this.isleyen === x.id) { if (m.hare?.k !== 'kur') m.hare = { k: 'kur', t: 0 }; } else if (m.hare?.k === 'kur') m.hare = null; if (m.hare && (m.hare.t += dt) > (x.s.w === 5 ? .78 : .6) && m.hare.k !== 'kur') m.hare = null; x.s.hare = m.hare || undefined; if (gor) { m.dolT = x.s.dol ? (m.dolT || 0) + dt : 0; x.s.dolT = x.s.dol ? m.dolT : undefined; m.body.sik(uzk(x), enY.includes(x.id), this.hafif); m.body.draw(gecis(m, bones(x.s), x.s, x.w, dt), x.w); if (x.id === this.tasiyan) { const s = m.body.sirtYer; sirtta = true; (this.c4s ||= this.canta(.72)).position.set(0, .42, -.21).applyQuaternion(s.quaternion).add(s.position); this.c4s.quaternion.copy(s.quaternion).multiply(DIK); } } } else if (m.fall) { m.fall.due = min(.1, (m.fall.due || 0) + dt); while (m.fall.due > 1 / 120) { m.fall.due -= 1 / 60; m.fall.step(1 / 60); } m.body.g.visible = true; m.body.draw(m.fall.b, -1, true); m.body.lay(m.fall.gun); } else m.body.g.visible = false; m.body.glow(x.safe && x.alive ? .16 + .1 * sin(t * 14) : 0); } for (const id of [...this.men.keys()]) if (!seen.has(id)) this.forget(id); if (this.c4s) this.c4s.visible = sirtta;
    const c = this.cam, s = me.s; this.shake *= Math.exp(-9 * dt); if (me.alive) { c.position.set(...(me.at || eye(s))); const n = this.shake * this.calm; this.lean = lerp(this.lean || 0, s.slide ? .05 * this.calm : 0, 1 - Math.exp(-12 * dt)); c.rotation.set(s.pitch, s.yaw, this.lean + this.roll * this.calm + (random() - .5) * n * 1.4); } else if (me.body && me.toward) { const p = me.body, d = V(me.toward).sub(V(p)).setY(0).normalize(), to = V(p).addScaledVector(d, -2.7).add(V([0, 1.7, 0])), v = to.clone().sub(V([p[0], p[1] + .6, p[2]])), l = v.length(), h = ray([p[0], p[1] + .6, p[2]], v.normalize().toArray(), l); if (h) to.set(p[0], p[1] + .6, p[2]).addScaledVector(v, max(.4, h.t - .25)); c.position.lerp(to, 1 - Math.exp(-7 * dt)); c.lookAt(...me.toward); } else if (me.body) { const p = me.body, a = t * .25, to = V([p[0] + sin(a) * 3, p[1] + 2.3, p[2] + cos(a) * 3]), d = to.clone().sub(V([p[0], p[1] + .5, p[2]])), l = d.length(), h = ray([p[0], p[1] + .5, p[2]], d.normalize().toArray(), l); if (h) to.set(p[0], p[1] + .5, p[2]).addScaledVector(d, max(.4, h.t - .25)); c.position.lerp(to, 1 - Math.exp(-6 * dt)); c.lookAt(p[0], p[1] + .4, p[2]); }
    // Yay ve sönüm: saniyede 8,4 radyanlık salınım, 0,56 sönüm oranı; tepme yaklaşık yarım saniyede durulur
    for (let left = min(dt, .05); left > 0; left -= .008) { const h = min(left, .008); this.roll += this.rollV * h; this.rollV = this.rollV * (1 - 9.4 * h) - this.roll * 70 * h; this.zoom += this.zoomV * h; this.zoomV = this.zoomV * (1 - 14 * h) - this.zoom * 160 * h; for (const i in this.k) { this.k[i] += this.kv[i] * h * 1.8; this.kv[i] = this.kv[i] * (1 - 48 * h) - this.k[i] * 500 * h; } }
    this.dust.rotation.y = t * .012; this.live2(t); if (me.alive && !me.scoped) this.shade(this.cam.position.toArray(), dt); const f = (me.alive ? me.fov : 60) + (me.alive && !me.scoped ? this.zoom * this.calm : 0); if (abs2(f - c.fov) > .01) { c.fov = f; c.updateProjectionMatrix(); }
    this.particles(dt); this.flashLight.intensity *= Math.exp(-32 * dt); this.gokyuzu.material.uniforms.ters.value = this.isle ? this.r.toneMappingExposure : 0; const olc = this.olcBas(); if (this.isle) this.isle.bas(); this.r.clear(); const son = this.sicak ? null : this.isit(); this.r.render(this.scene, c); if (son) son(); if (me.alive && !me.scoped) { this.viewmodel(me, dt, t); this.r.clearDepth(); const h = this.efekt.alev, ilk = !this.elSicak; if (ilk) { this.elSicak = true; h.scale.setScalar(1e-5); h.visible = true; h.traverse(o => o.frustumCulled = false); } this.r.render(this.hand, this.hcam); if (ilk) { h.visible = false; h.scale.setScalar(1); h.traverse(o => o.frustumCulled = true); } } if (this.isle) this.isle.bitir(MAP, c, LIGHT.dir, this.sun.color); if (olc) this.r.getContext().endQuery(this.sayac.TIME_ELAPSED_EXT);
  }
  /** Kendi elimle kurma ve imha: eller sesin adımlarıyla aynı anda tuşa basar, tel keser. w: { k, v (saniye), adim, kalan, on } ya da null */
  isEl(w, dt) {
    let E = this.isG; this.isUp = lerp(this.isUp || 0, w ? 1 : 0, 1 - Math.exp(-13 * dt)); if (this.isUp < .02) { if (E) E.visible = false; return; }
    if (!E) { E = this.isG = new T.Group(); this.hand.add(E); const c = E.userData.c = this.canta(.62, E), el = s => { const x = new El(s, this.elM[0], this.elM[1]); E.add(x); return x; }; c.traverse(o => { o.castShadow = false; }); E.userData.sol = el(false); E.userData.sag = el(true); const p = E.userData.pense = new T.Group(); for (const s of [-1, 1]) { const q = new T.Group(); q.add(new T.Mesh(katla(weld, [[R(.0062, .0075, .03, .0016), at(s * .0036, 0, -.019, 0, s * .1), 0x9da1a4, 0], [R(.0022, .0045, .02, .0006), at(s * .0016, 0, -.026), 0xc6c9ca, 0], [R(.011, .0068, .02, .002), at(s * .0052, 0, .001), 0x84888b, 0], [R(.0098, .012, .05, .0045), at(s * .0098, 0, .036, 0, s * .13), 0xa52a20, 2], [R(.0092, .0112, .045, .0042), at(s * .0145, 0, .078, 0, s * .03), 0xa52a20, 2]]), silahMal())); q.userData.s = s; p.add(q); } p.add(new T.Mesh(katla(weld, [[C(.0052, .0095, 14), at(0, 0, 0), 0xb4b8ba, 0]]), silahMal())); p.children[2].userData.s = 0; E.add(p); const f = E.userData.kiv = new T.Sprite(new T.SpriteMaterial({ map: this.flash0(), color: 0xcfe6ff, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); f.scale.setScalar(.12); E.add(f); }
    E.visible = true; const u = E.userData, dik = this.hcam.aspect < 1; if (w) this.isW = w; const W = this.isW, kur = W.k === 'kur', v = W.v, up = this.isUp; E.position.set(0, -.115 - (1 - up) * .3, dik ? -.62 : -.46); E.rotation.set(.62, 0, 0);
    // tuşlar: parmak tuşun üstüne gider, iner, tuş 4 milimetre gömülür, kalkar. Sonraki tuşa önceden yönelir
    let bas = 0, no = -1, kes = 0, hane = 0; const yum = x => x * x * (3 - 2 * x); for (const a of W.adim) { const d = v - a[0]; if (a[3] !== undefined) { if (d > .02) hane++; if (no < 0 && d < .085) no = a[3] % 10; if (d > -.075 && d < .085) bas = yum(d < 0 ? 1 + d / .075 : 1 - d / .085); } if (a[1] === 'bKes' && d > -.2 && d < .16) kes = yum(d < 0 ? 1 + d / .2 : 1 - d / .16); }
    if (no < 0) no = W.adim.filter(a => a[3] !== undefined).at(-1)[3] % 10; const [kx, kz] = TUS(no), O = .62, tx = kx * O, tz = kz * O; u.x = lerp(u.x ?? tx, tx, 1 - Math.exp(-24 * dt)); u.z = lerp(u.z ?? tz, tz, 1 - Math.exp(-24 * dt));
    u.c.userData.tus.forEach((m, i) => { m.position.y = m.userData.y - (i === no ? bas * .0042 : 0); });
    this.c4yuz(u.c, kur || v > 6.4 ? -1 : Math.ceil(W.kalan), W.on, kur ? hane : 0); const kk = W.adim.filter(a => a[1] === 'bKes' && a[0] <= v).length; u.c.userData.tel.forEach((x, i) => { x.visible = kur || i !== 0 && i !== 1 || i >= kk; });
    const kesT = W.adim.find(a => a[1] === 'bKes' && Math.abs(v - a[0] - .06) < .07); u.kiv.visible = !kur && !!kesT; if (kesT) { u.kiv.position.set(kk < 2 ? -.04 : 0, .102, -.088); u.kiv.scale.setScalar(.07 + random() * .08); }
    const yaz = kur || v >= 5.3, tel = lerp(-.04, 0, yum(clamp((v - 3.7) / .5, 0, 1))); u.pense.visible = !yaz; u.ug = lerp(u.ug ?? 1, kes > 0 ? 0 : 1, 1 - Math.exp(-14 * dt)); u.gec = lerp(u.gec ?? (yaz ? 1 : 0), yaz ? 1 : 0, 1 - Math.exp(-12 * dt));
    const dir = (el, x, y, z) => { const q = new T.Vector3(x, y, z).sub(el.position).applyQuaternion(el.quaternion.clone().invert()); return [q.x, q.y, q.z]; };
    if (yaz) {   // işaret parmağı uzanır, ötekiler kapanır; parmak ucu tuşun üstüne oturur
      const S = u.sag; S.position.set(0, 0, 0); S.quaternion.identity(); const poz = d => S.poz('4sag', null, 0, null, d, 0, [.55 - bas * .12, .92 - bas * .1, .8]), yer = i => new T.Vector3().setFromMatrixPosition(S.kem[i].matrixWorld); poz([.2, -.2, .4]);
      S.quaternion.copy(yonelt(yer(10).sub(yer(8)), yer(17).sub(yer(8)), [-.72, -.52 - bas * .06, -.46], [.5, -.12, -.8])); const q = yer(10).addScaledVector(yer(10).sub(yer(9)), .95).applyQuaternion(S.quaternion), kalk = .022 * (1 - bas) + .05 * (1 - u.gec); S.position.set(u.x - q.x, (UST + BOY) * O + .005 + kalk - bas * .0042 * O - q.y, u.z + .002 - q.z); poz(dir(S, S.position.x + .3, S.position.y + .01, S.position.z + .22));
    } else {   // pense avuçta: saplar parmakların içinde, keserken el sıkar
      const px = tel + sin(v * 5.2) * .0025, py = .104 + .012 * u.ug, pz = -.088 + .03 * u.ug + sin(v * 7) * .0015; u.pense.position.set(px, py, pz); u.pense.rotation.set(-.42, .72, 0, 'YXZ'); u.pense.scale.setScalar(1.3); for (const q of u.pense.children) q.rotation.y = q.userData.s * (.17 - .16 * kes);
      const S = u.sag, H = new T.Vector3(0, 0, 1).applyQuaternion(u.pense.quaternion); S.position.set(0, 0, 0); S.quaternion.identity(); S.poz('7kav', null, 0, null, [.2, -.2, .4]); const bilek = new T.Vector3().setFromMatrixPosition(S.kem[0].matrixWorld); S.quaternion.copy(yonelt(new T.Vector3(0, 1, 0), bilek, H.clone().negate().toArray(), [.75, .1, .5])); S.position.set(px, py, pz).addScaledVector(H, .118); S.poz('7kav', '0kav', .55 - .35 * kes, null, dir(S, .24, .0, .42)); }
    u.sol.rotation.set(-.35, -.5, .5); u.sol.position.set(-.152, .05, .035); u.sol.poz('7kav', 'ac', .45, null, dir(u.sol, -.3, -.02, .42));
  }
  /** Kurulan bombanın patlaması: parlama, yerde yayılan halka, toz duvarı ve haritanın her yerinden görünen duman sütunu */
  c4Boom(p) {
    const o = V(p); if (!this.halka) { const c = tex(canvas(256, 256, g => { const q = g.createRadialGradient(128, 128, 60, 128, 128, 127); q.addColorStop(0, 'rgba(255,240,214,0)'); q.addColorStop(.72, 'rgba(255,236,205,.35)'); q.addColorStop(.9, 'rgba(255,248,232,.95)'); q.addColorStop(1, 'rgba(255,240,214,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); })); this.halka = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: c, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); this.halka.rotation.x = -PI / 2; this.scene.add(this.halka); }
    const h = this.halka; h.position.copy(o).y += .06; h.scale.setScalar(1.5); Object.assign(h, { life: .75, all: .75, a: .9, v: [0, 0, 0], grow: 44 }); h.visible = true; this.live.add(h);
    this.topak(V([p[0], p[1] + 2.1, p[2]]), 8.5, 1.15, .03, 1.1);
    { const f = this.fire(); f.position.copy(o).y += 1.2; f.scale.setScalar(16); Object.assign(f, { life: .16, all: .16, a: 1, v: [0, 0, 0], grow: 60 }); f.visible = true; this.live.add(f); }
    const du = (x, y, z, r, L, a, v, g) => { const m = this.is2(); m.material.rotation = random() * 6; m.position.set(o.x + x, o.y + y, o.z + z); const t = random(); m.material.color.setRGB(.13 + t * .34, .115 + t * .3, .095 + t * .25); L *= .75 + random() * .5; Object.assign(m, { life: L, all: L, a, v, grow: g * (.7 + random() * .7) }); r *= .6 + random() * .8; m.scale.set(r * (.8 + random() * .5), r, 1); m.visible = true; this.live.add(m); }, n = this.plain ? 6 : 11;
    setTimeout(() => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + random() * .4; du(cos(a), .4, sin(a), 1.4, 1.5 + random() * .7, .55, [cos(a) * 8, .3, sin(a) * 8], 2.6); } for (let i = 0; i < n; i++) { const a = random() * 7, y = i / n; du(cos(a) * .9, .8 + y * 4, sin(a) * .9, 2.8 + y * 1.4, 4.5 + y * 2.5, .95, [cos(a) * .3, .9 + y * 1.3, sin(a) * .3], .8); }   for (let i = 0; i < (this.plain ? 0 : 5); i++) { const a = i * 1.26 + random() * .8, v = 5 + random() * 5; for (let k = 0; k < 3; k++) { const m = this.smoke(), L = .7 + k * .18; m.material.rotation = random() * 6; m.position.set(o.x + cos(a) * (.8 + k * .9), o.y + .7 + k * .9, o.z + sin(a) * (.8 + k * .9)); Object.assign(m, { life: L, all: L, a: .75, v: [cos(a) * v, 3.6 - k * .5, sin(a) * v], grow: 1.5 }); m.scale.setScalar(.75 - k * .16); m.visible = true; this.live.add(m); } } }, 120);   // dışa fışkıran toprak kolları
    for (let i = 0; i < 60; i++) { const a = random() * 7, v = 3 + random() * 8; this.spark([p[0], p[1] + .5, p[2]], [cos(a) * v, 7 + random() * 8, sin(a) * v], .03 + random() * .07, i % 4 ? 0x5d564b : 0xffb050, 1.2 + random() * 1.2); }
  }
  viewmodel(me, dt, t) {
    for (const k of kollar) if (k) { k.kok.visible = false; if (k.kok.parent !== this.rig) { this.rig.add(k.kok); k.kok.position.set(0, 0, 0); } if (k.parca.knife) k.parca.knife.visible = true; }
    if (kollar[me.a.w]) { const d0 = me.look ? me.look.d : 0; kolBoya(kollar[me.a.w].kol?.material, d0, d0 === 1 || d0 === 2 ? camo(d0).image : null); return this.kolGoster(me, dt, kollar[me.a.w]); }
    this.sag.visible = true;
    const { s, a } = me, w = a.w, g = this.held[w], d = GUN[w], z = s.ads * s.ads * (3 - 2 * s.ads), K = this.k; this.held.forEach((x, i) => { x.visible = i === w; }); { const d0 = me.look ? me.look.d : 0, c = d0 ? kolDesen(d0) : cuff(); if (this.sleeve.map !== c) { this.sleeve.map = c; if (d0) this.sleeve.color.set(0xb4b4b4); else this.sleeve.color.setRGB(...SINIF[0]); } const L = me.look ? me.look.b : 0, eg = L * 16 + me.team; if (body.don && this.elGor !== eg) { this.elGor = eg; donRenk(this.elM[0], L, TEAM[me.team]); } }
    const sp = s.ground && !s.slide ? min(1, Math.hypot(s.v[0], s.v[2]) / 7) : 0, k = 1 - Math.exp(-10 * dt), turn = me.turn || [0, 0]; this.sway[0] = lerp(this.sway[0], clamp(turn[0] * .55, -.05, .05), k); this.sway[1] = lerp(this.sway[1], clamp(turn[1] * .55, -.04, .04), k); this.bob = lerp(this.bob, sp, k);
    const load = a.load ? clamp(1 - a.load / (a.all || 1), 0, 1) : 0, on = (x, y) => { const v = clamp((load - x) / (y - x), 0, 1); return v * v * (3 - 2 * v); }, hit = x => { if (load >= x && this.was < x && load - this.was < .3) this.kv.d -= .5; }; this.isEl(me.is || null, dt); this.tip = lerp(this.tip, a.load && load < .93 ? 1 : 0, 1 - Math.exp(-11 * dt)); const T0 = this.tip, draw = clamp(a.wait / me.gun.draw, 0, 1) * (a.shots || a.load ? 0 : 1), run = me.running ? 1 : 0; this.run = lerp(this.run || 0, run * (1 - z), k); const B1 = this.bob * (1 - z * .88), cyc = (w === 1 || w === 2) && a.shots && !a.load ? 60 / me.gun.rate - a.wait : 9, back = cyc < 9 ? w === 1 ? sin(PI * clamp((cyc - .28) / .4, 0, 1)) : 0 : 0;
    const bolt = w === 2 ? cyc < 9 ? clamp((cyc - .32) / .8, 0, 1) : a.load ? clamp((load - .68) / .27, 0, 1) : 0 : 0, lift = bolt > 0 && bolt < 1 ? min(1, bolt * 6, (1 - bolt) * 6) : 0, pull = bolt > 0 && bolt < 1 ? sin(PI * clamp((bolt - .2) / .6, 0, 1)) : 0, work = back * .5 + lift;
    this.insp = this.insp > 0 && this.insp < 2.7 ? this.insp + dt : 0; const I = this.insp, IE = I ? min(1, I / .28, (2.7 - I) / .32) : 0, ie = IE * IE * (3 - 2 * IE), iw = sin(min(1, max(0, (I - .75) / .9)) * PI / 2 * 2 - PI / 2); const HP = HIP[w]; this.rig.position.set(lerp(HP[0], 0, z) + this.sway[0] + sin(s.step) * .011 * B1 - .05 * this.run, lerp(HP[1], -(g.nisan || d.sight), z) - this.sway[1] - abs2(sin(s.step)) * .015 * B1 + T0 * (w === 1 ? .045 : -.035) - draw * .17 + K.d * lerp(1, .35, z), lerp(HP[2], AIMZ[w], z) + K.z * lerp(1, .7, z)); this.rig.position.x -= ie * .07; this.rig.position.y += ie * .075; this.rig.rotation.set(K.x * lerp(1, .22, z) + T0 * (w === 1 ? .12 : .2) - draw * .85 - .3 * this.run + work * .05, K.y * lerp(1, .25, z) + this.sway[0] * 1.6 + T0 * .22 + .6 * this.run, K.r * lerp(1, .3, z) + sin(s.step) * .02 * B1 + T0 * (w === 1 ? -.6 : -.42) + this.sway[0] * 2 - work * .09);   // beden tepkisi silaha bağlanmaz: birkaç piksellik yavaş soluk kayması bile kenarları kıpırdatıp titreme gibi görünüyor
    if (ie) { this.rig.rotation.x += ie * .22; this.rig.rotation.y += ie * (iw < 0 ? .85 : .5) * (.8 - iw * .2); this.rig.rotation.z += ie * iw * -.85; }
    // bıçak: savuruş bir sağdan bir soldan gelir. Bomba tutarken silah iner, sol el kalkar
    if (w === 5) { const u = clamp(1 - a.wait / (a.span || .5), 0, 1), q = a.shots && u < 1 ? sin(PI * min(1, u * 1.5)) : 0, y = a.agir ? 0 : q * (this.slash || 1); if (a.agir) { this.rig.position.z -= q * .2; this.rig.position.x -= q * .08; } this.rig.position.x += .05 - q * .15; this.rig.position.y += .035 + q * .05; this.rig.position.z -= q * .16; this.rig.rotation.x += .32 - q * .5; this.rig.rotation.y += .3 + y * .95; this.rig.rotation.z += -.5 - y * .9; }
    this.tossT = max(0, this.tossT - dt); const hold = me.nade >= 0 ? 1 : 0, go = this.tossT / .26; this.up = lerp(this.up || 0, hold, 1 - Math.exp(-16 * dt)); this.toss.visible = this.up > .03 || go > 0; if (hold) this.tk = me.nade; this.tossed.forEach((x, i) => { x.visible = i === this.tk && !go; }); this.sol.visible = w !== 5 && !this.toss.visible; if (this.toss.visible) { this.tossEl.poz((this.tk || 0) + 6 + 'kav', go ? 'ac' : null, go ? min(1, (1 - go) * 2.5) : 0, null, [-.13, -.24, .3]); const k = go ? 1 - go : 0; this.toss.position.set(-.17 + k * .1, -.36 + (go ? 1 - k * .5 : this.up) * .24 + sin(k * PI) * .06, -.42 - k * .22); this.toss.rotation.set(-.25 - k * .9, .15, .1); } this.away = lerp(this.away || 0, me.put || go ? 1 : 0, 1 - Math.exp(-14 * dt)); this.rig.position.y -= .085 * max(this.up, go) + .32 * this.away; this.rig.rotation.z -= .22 * max(this.up, go);
    // sol el ve parçalar: şarjör iner, yenisi çıkar, el kurma koluna gider
    let out = 0, kv = 0; const kay = [0, 0, 0], to = (x, y, z, k) => { kv += k; kay[0] += x * k; kay[1] += y * k; kay[2] += z * k; };
    // Şarjör: el kavrar, şarjör önden kurtulup geriye yatarak çıkar, yenisi önden takılıp arkası yerine oturur, avuç alttan vurur. Sonra kurma kolu çekilip bırakılır
    let yat = 0, kol = 0; if (a.load && w !== 1) { hit(.5); hit(KOL[w] ? .82 : .84); out = on(.16, .29) - on(.33, .47); yat = on(.11, .17) - on(.455, .5); const vur = w === 4 || w === 9 ? 0 : sin(PI * clamp((load - .5) / .07, 0, 1)), M = g.magP || [0, 0, d.hand[2]], y = d.hand[1] - .02 - M[1], z1 = d.hand[2] - M[2], A = yat * .34 + out * .5, c = cos(A), sn = sin(A); to(d.hand[0] - out * .06, M[1] + y * c - z1 * sn - out * .3 + (vur > 0 ? -.022 + vur * .022 : 0), M[2] + y * sn + z1 * c + out * .1, on(.02, .1) - on(.56, .66)); if (KOL[w]) { kol = load < .8 ? on(.71, .8) : 1 - clamp((load - .815) / .03, 0, 1); const K0 = g.kolYer || KOL[w], sagda = K0[0] > 0; to(K0[0] - (sagda ? .012 : .03), K0[1] - (sagda ? .035 : .012), K0[2] + .012 + (load < .82 ? kol : 1) * .07, on(.6, .69) - on(.84, .97)); } else if (w === 7) to(-.035, .055, -.09, on(.6, .7) - on(.88, 1)); } else if (a.load) { const v = sin(PI * load); to(lerp(-.02, -.06, v), lerp(-.03, -.26, v), lerp(-.13, .08, v), min(1, load * 7, (1 - load) * 7)); hit(.92); } this.was = load; this.round.visible = w === 1 && !!a.load && load > .4 && load < .93; if (this.round.visible) this.round.position.set(kay[0] + .004, kay[1] + .012, kay[2] - .02);
    if (g.kol) g.kol.position.z = KOL[w][2] + kol * .07; if (g.mag) { const [, my, mz] = g.magP, A = yat * .34 + out * .5, c = cos(A), sn = sin(A); g.mag.rotation.x = A; g.mag.position.set(-out * .06, my - my * c + mz * sn - out * .3, mz - my * sn - mz * c + out * .1); } if (g.move) { // sürgü 12 ms'de geri gider, 25 ms'de yayla döner; şarjör boşalınca geride kalır
    const ts = a.shots && !a.load && a.wait > 0 ? max(0, 60 / me.gun.rate - a.wait) : 9, bos = a.ammo && a.ammo[w] === 0 && (!a.load || load < .82), vur = bos ? 1 : ts < .012 ? .6 + .4 * ts / .012 : ts < .016 ? 1 : max(0, 1 - (ts - .016) / .025);
    if (w === 4) g.move.position.z = (!g.move.userData.yer && a.load && load < .8 ? 1 : vur) * .034; else if (w === 0 && g.sarj) { g.move.position.z = vur * .066; g.sarj.position.z = kol * .072; } else if (w === 1) { g.move.position.z = back * .095; kay[2] += back * .095; } else if (w === 0) { const p = a.shots && !a.load && a.wait > 0 ? clamp(1 - a.wait * me.gun.rate / 60, 0, 1) : 1; g.move.position.z = max(kol * .085, p < .35 ? p / .35 * .085 : max(0, 1 - (p - .35) / .5) * .085); } else if (g.move.userData.yer) { const y = g.move.userData.yer; g.move.position.set(y[0], y[1], y[2] + pull * .095); g.move.rotation.z = lift * 1.35; } else { g.move.position.z = pull * .075; g.move.rotation.z = lift * .9; g.move.position.y = lift * .02; g.move.position.x = -lift * .02; } }
    if (w !== 5) this.sol.poz(w + 'sol', '7kav', clamp(kv, 0, 1), kay, SOLD[w] || SOLD[0]);
    // tetik: parmak dinlenirken tetiğin üstünde gevşek durur; atışta tetiği arkaya çeker, tetik gerçekten döner. Seri atışta basılı kalır, tek atışta her mermide bırakılır
    { const bas = a.shots && !a.load && a.wait > 0 && (me.gun.auto || a.wait * me.gun.rate / 60 > .45) ? 1 : 0; this.cek = lerp(this.cek || 0, bas, 1 - Math.exp(-(bas ? 75 : 16) * dt)); const s0 = this.cek, el = w === 2 ? lift : 0; if (g.tetik) g.tetik.rotation.x = -.314 * s0; this.sag.poz(w + 'sag', el ? '7kav' : null, el, [.05 * el, .05 * el, (pull * .075 - .005) * el], w === 5 ? [.1, -.22, .36] : [.17, -.27, .4], w === 5 ? 0 : 1 - 1.35 * s0); }
    this.aimed = z; this.dot.visible = this.dot2.visible = this.dot3.visible = z > .6;
    // kırmızı nokta gerçek dürbündeki gibi camın değil merminin yönündedir: silah tepse de nokta ekranın ortasında kalır, camdan çıkarsa kaybolur
    if (z > .6) for (const o of [this.dot, this.dot2, this.dot3]) if (o.parent?.visible) { const h = o.userData.ev ||= o.position.clone(); this.rig.updateWorldMatrix(true, true); const g = o.parent, v = h.clone().applyMatrix4(g.matrixWorld), q = g.worldToLocal(new T.Vector3(0, 0, v.z)); o.position.set(q.x, q.y, h.z); o.visible = Math.hypot(q.x - h.x, q.y - h.y) < .013; } if (this.efekt.sonSilah !== w) { this.efekt.sil(); this.efekt.sonSilah = w; } this.efekt.adim(dt, this.rig);
  }
  // Elle yapılmış kol ve silah: hareket (ateş, kurma, şarjör) animasyondan, bütün silahı taşıyan sallanma ve tepme buradan
  kolGoster(me, dt, kl) {
    const { s, a } = me, w = a.w, A = kl.a, z = s.ads * s.ads * (3 - 2 * s.ads), K = this.k, k = 1 - Math.exp(-10 * dt), turn = me.turn || [0, 0];
    this.held.forEach(x => { x.visible = false; }); this.sol.visible = this.sag.visible = false; this.round.visible = false;
    const sp = s.ground && !s.slide ? min(1, Math.hypot(s.v[0], s.v[2]) / 7) : 0; this.bob = lerp(this.bob, sp, k);
    // Silahın ağırlığı: bakış dönünce gecikip hafifçe öteye geçer (ağır silah daha yavaş), yana yürürken yatar, zıplayıp inerken aşağı yukarı esner, dururken nefesle kıpırdar
    const agir = [1, 1.15, 1.35, .75, .5, .35, 0, 1.2, 1.7, .65][w], Y = this.yay ||= [0, 0, 0, 0, 0, 0], hedef = [clamp(turn[0] * .55, -.05, .05), clamp(turn[1] * .55, -.04, .04), clamp((s.v[1] || 0) * .0045, -.03, .03)];
    const sert = 190 / (.5 + agir * .5), son = 1.35 * Math.sqrt(sert);
    for (let left = min(dt, .05); left > 0; left -= .008) { const h = min(left, .008); for (let i = 0; i < 3; i++) { Y[3 + i] += ((hedef[i] - Y[i]) * sert - Y[3 + i] * son) * h; Y[i] += Y[3 + i] * h; } }
    this.sway[0] = Y[0]; this.sway[1] = Y[1];
    const yana = s.v[0] * cos(s.yaw) - s.v[2] * sin(s.yaw); this.yatik = lerp(this.yatik || 0, clamp(yana * .009, -.055, .055), k); this.nefesT = (this.nefesT || 0) + dt;
    // tepme birikimi: her atış namluyu biraz kaldırıp rastgele yana iter, seri uzadıkça tırmanır, bırakınca oturur
    if (a.shots !== this.sonAtis) { if (a.shots > (this.sonAtis ?? 0) && w !== 5) { const t = [.026, .075, .09, .018, .045, 0, 0, .05, .024, .11][w]; this.tirman = min(t * 3.2, (this.tirman || 0) + t); this.yalpa = (this.yalpa || 0) + (random() - .5) * t * 1.5; } this.sonAtis = a.shots; }
    const don = Math.exp(-dt * (w === 9 || w === 2 ? 4.5 : 7)); this.tirman = (this.tirman || 0) * don; this.yalpa = (this.yalpa || 0) * don;
    this.isEl(me.is || null, dt);
    const draw = clamp(a.wait / me.gun.draw, 0, 1) * (a.shots || a.load ? 0 : 1); this.run = lerp(this.run || 0, (me.running ? 1 : 0) * (1 - z), k); const B1 = this.bob * (1 - z * .88);
    this.insp = this.insp > 0 && this.insp < 2.7 && !a.load ? this.insp + dt : 0;
    const n = kl.nisan, H = A.kalca, sakin = lerp(1, .3, z);
    this.rig.position.set(lerp(H[0], -n[0], z) + this.sway[0] * sakin + sin(s.step) * .011 * B1 - .04 * this.run, lerp(H[1], -n[1], z) - this.sway[1] * sakin - abs2(sin(s.step)) * .012 * B1 - draw * .2 + K.d * lerp(1, .2, z) - .02 * this.run, lerp(H[2], -A.goz - n[2], z) + K.z * lerp(1, .55, z));
    this.rig.position.y -= (this.isUp || 0) * .5; this.rig.visible = !(this.isUp > .6);   // bomba kurarken ve çözerken silah iner: yoksa ekranda üç el kalıyordu
    this.rig.rotation.set(K.x * lerp(1, .2, z) - draw * .8 - .22 * this.run, (K.y + this.sway[0] * 1.6) * lerp(1, .15, z) + .5 * this.run, (K.r + sin(s.step) * .02 * B1 + this.sway[0] * 2) * lerp(1, .2, z));
    if (a.w === 5 && a.shots !== this.sonDarbe) { this.sonDarbe = a.shots; this.darbe = (this.darbe || 0) + 1; }
    const tp = this.tirman * lerp(1, .35, z), R0 = this.rig; R0.rotation.x += tp * .9; R0.rotation.y += this.yalpa * lerp(.8, .2, z); R0.rotation.z += this.yalpa * 1.4 * lerp(1, .2, z) - this.yatik * lerp(1, .25, z); R0.position.z += tp * .28; R0.position.y += tp * .03 + Y[2] * agir * lerp(1, .2, z) + sin(this.nefesT * 1.7) * .0022 * lerp(1, .15, z); R0.position.x += sin(this.nefesT * .85) * .0014 * lerp(1, .15, z) - this.yatik * .12 * (1 - z);
    // şarjör değiştirirken silah göze doğru kalkıp yan yatar, yoksa el ve şarjör ekranın altında kalır
    const rp = a.load ? 1 - a.load / (a.all || 1) : 0; this.kalk = lerp(this.kalk || 0, a.load && !me.gun.shell ? min(1, rp / .12, (1 - rp) / .14) : a.load ? 1 : 0, 1 - Math.exp(-14 * dt));
    const R = this.kalk * (A.kaldir ?? 1) * (1 - z); this.rig.position.x -= .01 * R; this.rig.position.y += .07 * R; this.rig.position.z -= .025 * R; this.rig.rotation.x += .05 * R; this.rig.rotation.y += .16 * R; this.rig.rotation.z += .3 * R; const sr = A.sar; if (sr) { const k = this.kalk * (1 - z); this.rig.position.x += sr[0] * k; this.rig.position.y += sr[1] * k; this.rig.position.z += sr[2] * k; this.rig.rotation.x += (sr[3] || 0) * k; this.rig.rotation.y += (sr[4] || 0) * k; this.rig.rotation.z += (sr[5] || 0) * k; }
    kl.kok.visible = true; kl.oyna(a, me.gun, dt, this.insp, this.darbe || 0);
    this.elDuzelt(kl, a, dt, z);
    // magnum boş kovanları ateşte değil, silindir açılınca döker
    if (w === 9 && a.load) { const p = 1 - a.load / (a.all || 1); if (p > .27 && !this.dokuldu) { this.dokuldu = true; this.efekt.dok(this.rig, kl.pencere, me.gun.mag); } } else this.dokuldu = false;
    // kırmızı nokta namlu eksenine bağlıdır: silah teptikçe nokta da oynar
    if (kl.cam) { const u = kl.cam.material.uniforms; u.sag.value.set(1, 0, 0).applyQuaternion(this.rig.quaternion); u.ust.value.set(0, 1, 0).applyQuaternion(this.rig.quaternion); u.ileri.value.set(0, 0, -1).applyQuaternion(this.rig.quaternion); }
    // bomba: silah iner, sol el kalkar
    this.tossT = max(0, this.tossT - dt); const hold = me.nade >= 0 ? 1 : 0, go = this.tossT / .26; this.up = lerp(this.up || 0, hold, 1 - Math.exp(-16 * dt)); this.toss.visible = this.up > .03 || go > 0; if (hold) this.tk = me.nade; this.tossed.forEach((x, i) => { x.visible = i === this.tk && !go; });
    const atan = this.toss.visible && kollar[5]; this.tossEl.visible = !atan;
    if (this.toss.visible && !atan) { this.tossEl.poz((this.tk || 0) + 6 + 'kav', go ? 'ac' : null, go ? min(1, (1 - go) * 2.5) : 0, null, [-.13, -.24, .3]); const q = go ? 1 - go : 0; this.toss.position.set(-.17 + q * .1, -.36 + (go ? 1 - q * .5 : this.up) * .24 + sin(q * PI) * .06, -.42 - q * .22); this.toss.rotation.set(-.25 - q * .9, .15, .1); }
    this.away = lerp(this.away || 0, me.put || go ? 1 : 0, 1 - Math.exp(-14 * dt)); this.rig.position.y -= (atan ? .5 : .1) * max(this.up, go) + .4 * this.away; this.rig.rotation.z -= .22 * max(this.up, go);
    this.aimed = z; this.dot.visible = this.dot2.visible = this.dot3.visible = false;
    if (atan) this.kolAt(atan, go, dt);
    if (this.efekt.sonSilah !== w) { this.efekt.sil(); this.efekt.sonSilah = w; } this.efekt.adim(dt, this.rig);
  }
  // Bomba: bıçağın sağ kolu bıçaksız, kare 72'de başın üstünde bekler, atışta 84'e savurur
  kolAt(kl, go, dt) {
    const q = go ? 1 - go : 0;
    if (kl.kok.parent !== this.hand) this.hand.add(kl.kok);
    kl.kok.visible = true; if (kl.parca.knife) kl.parca.knife.visible = false;
    kl.kare(go ? 72 + min(1, q * 1.6) * 12 : 72, dt); kl.kok.position.set(.1, -.2 - (1 - (go ? 1 : this.up)) * .25 - q * q * .12, -.34); kl.kok.rotation.set(0, 0, 0); kl.kok.updateMatrixWorld(true);
    // bomba avcun içinde: başparmak ve parmak boğumlarının ortası
    const p = this.toss.position.set(0, 0, 0); for (const ad of ['R_thumb2', 'R_point2', 'R_middle2', 'R_middle1']) p.add(kl.kemik[ad].getWorldPosition(new T.Vector3())); p.multiplyScalar(.25); p.y += .028; p.z += .012; this.toss.rotation.set(-q * .9, 0, 0);
  }
  // Tek elle yapılmış silahlarda (tabanca, magnum) omuzlar doğal yerine alınır ve sol el destek tutuşuna gelir; bıçakta boştaki el görüşten çekilir
  elDuzelt(kl, a, dt, z) {
    const w = a.w; if (w !== 4 && w !== 9 && w !== 5) return;
    const V3 = (x, y, z) => new T.Vector3(x, y, z), K = kl.kemik; this.rig.updateMatrixWorld(true);
    if (w === 5) { kl.kol2('L', V3(-.3, -.55, .02), V3(-.3, -.42, -.2), V3(-1, -.4, .2)); return; }
    const Q = this.rig.quaternion, yerel = (x, y, z) => kl.kok.localToWorld(V3(x, y, z)), yon = (x, y, z) => V3(x, y, z).applyQuaternion(Q);
    kl.kol2('R', V3(.2 - .05 * z, -.3, .03), K.R_wrist.getWorldPosition(new T.Vector3()), V3(.8, -1, .1));
    // doldururken ve incelerken sol el animasyonundur
    this.solK = lerp(this.solK ?? 1, a.load || this.insp ? 0 : 1, 1 - Math.exp(-12 * dt)); const k = this.solK; if (k < .02 || !kollar[0]) return;
    this.parmakDurus ||= kollar[0].solParmak();
    kl.parmak(this.parmakDurus, k);
    const eski = K.L_wrist.getWorldPosition(new T.Vector3()), eskiQ = K.L_wrist.getWorldQuaternion(new T.Quaternion());
    const R = kl.kok.worldToLocal(K.R_wrist.getWorldPosition(new T.Vector3()));
    const bilek = eski.clone().lerp(yerel(R.x - .074, R.y - .028, R.z - .018), k), hedefQ = eskiQ.clone().slerp(kl.elYonu('L', yon(.62, .16, -.77), yon(.12, -.98, .14)), k);
    kl.kol2('L', V3(-.2 + .03 * z, -.32, .02), bilek, V3(-.8, -1, .1), hedefQ);
  }
  particles(dt) {
    let deep = 0; const eye0 = this.cam.position; for (const c of [...this.clouds]) { c.t += dt; if (c.t > SMOKE.t) { for (const m of c.l) { this.scene.remove(m); m.material.dispose(); } this.clouds.splice(this.clouds.indexOf(c), 1); continue; } const k = 1 - Math.exp(-3.2 * c.t), a = min(1, c.t * 1.8, (SMOKE.t - c.t) / 2.2); for (const m of c.l) { const u = m.userData; m.position.lerpVectors(u.c, u.o, k); m.material.rotation += u.w * dt; m.scale.setScalar(u.s * (.25 + .75 * k)); m.material.opacity = a * clamp((m.position.distanceTo(eye0) - .5) / 1.6, .12, .97); } deep = max(deep, a * clamp(1.55 - Math.hypot(eye0.x - c.p[0], eye0.y - c.p[1] - .8, eye0.z - c.p[2]) / SMOKE.r, 0, 1)); } this.deep = deep;
    for (const x of this.wait) if ((x[0] -= dt) <= 0) x[1](); this.wait = this.wait.filter(x => x[0] > 0);
    for (const m of [...this.live]) { m.life -= dt; if (m.life <= 0) { m.visible = false; this.live.delete(m); continue; } if (m.k === 'kare') { m.bas += dt; const t = m.bas / m.sure; if (m.visible = t >= 0) { const f = min(15, t * 16 | 0); m.material.map.offset.set(f % 4 / 4, .75 - (f >> 2) / 4); m.material.color.setScalar(1 + 1.9 * Math.exp(-7 * t)); m.position.y += m.yuk * dt; } continue; } if (m.k === 'iz') { const u = m.userData; u.at += 260 * dt; const a = max(0, u.at - m.long), b = min(u.l, u.at); if (b <= a) { m.visible = false; this.live.delete(m); continue; } m.position.copy(u.o).addScaledVector(u.d, (a + b) / 2); m.scale.z = b - a; } else if (m.v) { m.position.x += m.v[0] * dt; m.position.y += m.v[1] * dt; m.position.z += m.v[2] * dt; m.scale.addScalar(m.grow * dt); m.material.opacity = m.a * m.life / m.all; } }
    const mt = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(); let any = false; this.bit.forEach((b, i) => { if (b.t <= 0) return; any = true; b.t -= dt; b.v[1] -= 12 * dt; const y = b.p[1]; for (let k = 0; k < 3; k++) b.p[k] += b.v[k] * dt; if (b.v[1] < 0) for (const x of BOXES) if (b.p[0] > x.a[0] && b.p[0] < x.b[0] && b.p[2] > x.a[2] && b.p[2] < x.b[2] && b.p[1] < x.b[1] + .01 && y >= x.b[1] - .02) { b.p[1] = x.b[1] + .01; b.v[1] *= -.38; b.v[0] *= .55; b.v[2] *= .55; b.w *= .4; break; } b.r += b.w * dt; const k = b.t <= 0 ? 0 : min(1, b.t / b.all * 2.5); if (Array.isArray(b.size)) sc.set(b.size[0] * k, b.size[1] * k, b.size[2] * k); else sc.setScalar(b.size * k); this.bits.setMatrixAt(i, mt.compose(V(b.p), q.setFromEuler(e.set(b.r, b.r * .7, 0)), sc)); }); if (any) this.bits.instanceMatrix.needsUpdate = true;
  }
  /** Dünya noktasını ekrana çevirir (0..1) */
  screen(p) { const v = V(p).project(this.cam); return v.z > 1 ? null : [(v.x + 1) / 2, (1 - v.y) / 2]; }
}
const abs2 = Math.abs, eyeOf = c => c.position.toArray();
