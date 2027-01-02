// Saha: eller. Gerçek insan eli (MakeHuman, CC0) ve her silaha yüzeyine değene kadar kapatılmış parmak duruşları; yapim/el/ üretir.
// Ağ ve duruşlar sol el içindir, sağ el x ekseninde aynasıdır. Duruşlar silahın kendi eksenindedir (kabza başlangıç, namlu −z).
import * as T from './three.module.min.js';
const V = a => new T.Vector3(a[0], a[1], a[2]), Q = a => new T.Quaternion(a[0], a[1], a[2], a[3]), BIR = new T.Vector3(1, 1, 1);
let H = null, geo = null, orta = null, uzak = null, yen = null, doku = null; const hazir = {};
const ayna = g => { const o = new T.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k]; if (k !== 'position' && k !== 'normal') { o.setAttribute(k, a); continue; } const d = Float32Array.from(a.array); for (let i = 0; i < d.length; i += 3) d[i] = -d[i]; o.setAttribute(k, new T.BufferAttribute(d, 3)); } const t = Uint16Array.from(g.index.array); for (let i = 0; i < t.length; i += 3) { const x = t[i]; t[i] = t[i + 1]; t[i + 1] = x; } o.setIndex(new T.BufferAttribute(t, 1)); return o; };
export async function elYukle(kok, s) {
  const al = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r; }, resim = async u => createImageBitmap(await (await al(u)).blob(), { imageOrientation: 'flipY' });
  const [b, r, k] = await Promise.all([al(`${kok}el.bin?v=${s}`).then(r => r.arrayBuffer()), resim(`${kok}doku/el.webp?v=${s}`), resim(`${kok}doku/el-k.webp?v=${s}`)]);
  const n = new DataView(b).getUint32(0, true); H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n; const oku = (A, c) => { const r = new A(b, p, c); p += r.byteLength + (-r.byteLength & 3); return r; };
  const parca = ([n, t], uv, renk, deri) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(oku(Int16Array, n * 3), x => x / 32767 * H.olcek), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(oku(Int8Array, n * 3), x => x / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(uv ? Float32Array.from(oku(Uint16Array, n * 2), x => x / 65535) : new Float32Array(n * 2).fill(.995), 2)); const c = new Float32Array(n * 3).fill(1); if (renk) { const q = oku(Uint8Array, n * 4), w = new T.Color(); for (let i = 0; i < n; i++) { w.setRGB(q[i * 4] / 255, q[i * 4 + 1] / 255, q[i * 4 + 2] / 255, T.SRGBColorSpace); c.set([w.r, w.g, w.b], i * 3); } } g.setAttribute('color', new T.BufferAttribute(c, 3)); if (deri) { g.setAttribute('skinIndex', new T.BufferAttribute(oku(Uint8Array, n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(oku(Uint8Array, n * 4), 4, true)); } g.setIndex(new T.BufferAttribute(oku(Uint16Array, t * 3), 1)); return g; };
  geo = parca(H.el, true, false, true); uzak = parca(H.el2, false, true, true); yen = parca(H.yen, true, false, false); geo = [geo, ayna(geo)]; uzak = [uzak, ayna(uzak)]; yen = [yen, ayna(yen)];
  const t = (i, srgb) => { const x = new T.Texture(i); x.flipY = false; x.anisotropy = 4; if (srgb) x.colorSpace = T.SRGBColorSpace; x.needsUpdate = true; return x; }; doku = { map: t(r, true), bumpMap: t(k) };
  for (const k in H.durus) { const d = H.durus[k]; d.p = V(d.p); d.q = Q(d.q); d.b = d.b.map(Q); } H.yer = H.yer.map(V); H.eksen = V(H.eksen);
}
/** Çekirdek'in eldiveni (donanim.js) aynı kemiklerle gelir: yakın, orta ve uzak el, birinci şahsın kolu */
export const elDegistir = (el, kol) => { for (const k in hazir) delete hazir[k]; [geo, orta, uzak] = el.map(g => [g, ayna(g)]); yen = [kol, ayna(kol)]; };
/** Eldiven malzemesi: yakında doku, uzakta köşe rengi aynı malzemeyle çizilir */
export const eldiven = () => new T.MeshStandardMaterial({ ...doku, bumpScale: 1.1, vertexColors: true, roughness: .8 });
export const DURUS = k => H.durus[k];
/** İki duruş arasında k kadar geçer; tetik: işaret parmağının bükülmesi; isaret: parmağın üç eklemi ne kadar düzelir (0–1). Çıktı kemik matrisleri (sol el uzayı) */
const m4 = new T.Matrix4(), q1 = new T.Quaternion(), v1 = new T.Vector3();
function kemikler(out, a, b, k, kay, dirsek, tetik = 0, isaret = null) {
  const n = H.yer.length, q = out.q ||= H.yer.map(() => new T.Quaternion()), p = out.p ||= H.yer.map(() => new T.Vector3());
  q[0].copy(a.q); p[0].copy(a.p); if (b && k > 0) { q[0].slerp(b.q, k); p[0].lerp(b.p, k); } if (kay) p[0].add(kay);
  for (let i = 1; i < n - 1; i++) { const u = H.ata[i]; q1.copy(a.b[i - 1]); if (b && k > 0) q1.slerp(b.b[i - 1], k); if (tetik && (i === 8 || i === 9)) q1.slerp(q2.identity(), i === 8 ? tetik * .1 : tetik * .28); if (isaret && i >= 8 && i <= 10) q1.slerp(q2.identity(), isaret[i - 8]); q[i].copy(q[u]).multiply(q1); p[i].copy(v1.copy(H.yer[i]).sub(H.yer[u]).applyQuaternion(q[u])).add(p[u]); }
  // ön kol: bilekten dirseğe; el ekseninden en kısa dönüşle
  const g = v1.copy(H.eksen).applyQuaternion(q[0]), d = dirsek.clone().sub(p[0]).normalize().negate(); q[n - 1].setFromUnitVectors(g, d).multiply(q[0]); p[n - 1].copy(H.yer[n - 1]).applyQuaternion(q[n - 1]).add(p[0]); return out;
}
const q2 = new T.Quaternion();
const matris = (o, i, sag, M) => { const p = o.p[i], q = o.q[i]; return sag ? M.compose(v1.set(-p.x, p.y, p.z), q1.set(q.x, -q.y, -q.z, q.w), BIR) : M.compose(p, q, BIR); };
/** Birinci şahıs eli ve ön kolu: parmakları kemiklidir, duruştan duruşa akar */
export class El extends T.Group {
  constructor(sag, mat, kumas) {
    super(); this.sag = sag; const kem = H.yer.map(() => new T.Bone()), ters = H.yer.map(p => new T.Matrix4().makeTranslation(sag ? p.x : -p.x, -p.y, -p.z)); const m = this.ag = new T.SkinnedMesh(geo[+sag], mat); m.bindMode = 'detached'; m.bind(new T.Skeleton(kem, ters), new T.Matrix4()); m.frustumCulled = false; m.boundingSphere = new T.Sphere(new T.Vector3(), 2); this.kem = kem; this.o = {}; this.yen = new T.Mesh(yen[+sag], kumas); this.yen.frustumCulled = false; this.add(m, this.yen); }
  /** a, b: duruş adları; k: geçiş; kay: silah uzayında kayma; dirsek: silah uzayında dirsek noktası */
  poz(a, b, k, kay, dirsek, tetik = 0, isaret = null) { const s = this.sag, f = v => v && V([s ? -v[0] : v[0], v[1], v[2]]), o = kemikler(this.o, H.durus[a], b && H.durus[b], k, f(kay), f(dirsek), tetik, isaret); this.kem.forEach((x, i) => matris(o, i, s, x.matrixWorld)); const n = this.kem.length - 1; this.yen.position.set(s ? -o.p[0].x : o.p[0].x, o.p[0].y, o.p[0].z); const q = o.q[n]; this.yen.quaternion.set(q.x, s ? -q.y : q.y, s ? -q.z : q.z, q.w); }
}
/** Askerin eli: duruş ve ön kol yönü başına bir kez köşelere işlenir, askerler ağı paylaşır. dirsek silah uzayında.
 *  Yön 0,2'lik adımlara yuvarlanır (en çok ~10° sapma); yön anahtarda olmazsa yen, ilk kurulan askerin dirseğine bakar kalır */
export function elAgi(sag, ad, far, dirsek) {
  const d = H.durus[ad]; let yon = null; if (ad !== 'bos') { yon = V([sag ? -dirsek[0] : dirsek[0], dirsek[1], dirsek[2]]).sub(d.p).normalize(); yon.set(Math.round(yon.x * 5), Math.round(yon.y * 5), Math.round(yon.z * 5)); }
  const an = ad + +sag + +far + (yon ? yon.toArray().join() : ''); if (hazir[an]) return hazir[an]; const g = (far ? uzak : orta || geo)[+sag], o = yon && kemikler({}, d, null, 0, null, yon.normalize().add(d.p)), son = o || kemikler({}, d, null, 0, null, H.eksen.clone().negate());
  const M = H.yer.map((p, i) => matris(son, i, sag, new T.Matrix4()).multiply(m4.makeTranslation(sag ? p.x : -p.x, -p.y, -p.z))), P = g.attributes.position, N = g.attributes.normal, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, a = new Float32Array(P.count * 3), b = new Float32Array(P.count * 3), p = new T.Vector3(), n = new T.Vector3(), t = new T.Vector3();
  for (let i = 0; i < P.count; i++) { p.set(0, 0, 0); n.set(0, 0, 0); for (let j = 0; j < 4; j++) { const w = W[i * 4 + j] / 255; if (!w) continue; const m = M[I[i * 4 + j]]; p.addScaledVector(t.fromBufferAttribute(P, i).applyMatrix4(m), w); n.addScaledVector(t.fromBufferAttribute(N, i).transformDirection(m), w); } n.normalize(); a.set([p.x, p.y, p.z], i * 3); b.set([n.x, n.y, n.z], i * 3); }
  const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(a, 3)); r.setAttribute('normal', new T.BufferAttribute(b, 3)); r.setAttribute('uv', g.attributes.uv); for (const k of ['color', 'ek']) if (g.attributes[k]) r.setAttribute(k, g.attributes[k]); r.setIndex(g.index); r.ortak = true; return hazir[an] = r;
}
