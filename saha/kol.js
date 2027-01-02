// Birinci şahıs kol ve silahlar: elle yapılmış iskeletli modeller ve animasyonlar (bumstrum, CC BY 4.0).
// Paketleri yapim/kol_paket.py üretir. Kare sayıları 24 kare/saniyeye göredir.
import * as T from './three.module.min.js';
import { mergeGeometries } from './BufferGeometryUtils.js';
import { GLTFLoader } from './GLTFLoader.js';

export const KARE = 24;
// kalça duruşu (kamera uzayı, m), ADS'te göz-nişangâh uzaklığı ve animasyon bölümleri (kare aralıkları)
/** Dürbünsüz silahlarda açık nişangâhın yeri: parça, z (m), nişan hattının en az yükselmesi (m), ölçek */
const DEMIR = { 1: { parca: 'base', z: -.03, kaldir: .02 }, 4: { parca: 'slide', z: .045, kaldir: .018, mini: true }, 8: { parca: 'lid', z: -.103, kaldir: .027 }, 9: { parca: 'base', z: -.02, kaldir: .018, mini: true } };
export const AYAR = {
  0: { kalca: [.11, -.15, -.36], goz: .2, kaldir: 1.6, ates: [0, 7], dolu: [[57, 86], [103, 108]], bos: [[8, 56]], kilit: 24, mekanik: ['bolt'], incele: [164, 177] },
  1: { kalca: [.11, -.15, -.36], goz: .3, ates: [0, 12], kurma: [13, 29], fisek: [34, 54], ilk: [28, 54], son: [54, 76], incele: [128, 144] },
  2: { kalca: [.11, -.15, -.36], goz: .2, ates: [0, 9], kurma: [10, 43], dolu: [[44, 82]], bos: [[44, 82], [90, 120]], incele: [144, 160] },
  3: { kalca: [.11, -.14, -.36], goz: .2, ates: [0, 5], dolu: [[63, 108]], bos: [[6, 62]], incele: [163, 176] },
  4: { kalca: [.075, -.115, -.42], goz: .34, ates: [0, 8], dolu: [[9, 56]], bos: [[9, 62]], kilit: 9, mekanik: ['slide', 'slidecatch', 'lid'], incele: [160, 186] },
  5: { kalca: [.17, -.14, -.36], goz: .3, vur: [[33, 48], [50, 65]], agir: [66, 82], incele: [100, 116] },
  7: { kalca: [.12, -.17, -.43], goz: .2, kaldir: -.35, sar: [-.03, .1, 0, 0, .12, .12], ates: [0, 7], dolu: [[63, 108]], bos: [[8, 62]], incele: [158, 174] },
  8: { kalca: [.11, -.15, -.36], goz: .3, ates: [0, 6], dolu: [[8, 150]], bos: [[8, 150]], incele: [196, 214] },
  9: { kalca: [.075, -.115, -.42], goz: .34, ates: [0, 11], dolu: [[12, 44], [146, 178]], bos: [[12, 44], [146, 178]], incele: [184, 214] }
};
/** Parça parça aralıklar boyunca p (0..1) oranındaki kare */
const boyunca = (l, p) => { let top = 0; for (const [a, b] of l) top += b - a; let x = Math.max(0, Math.min(1, p)) * top; for (const [a, b] of l) { if (x <= b - a) return a + x; x -= b - a; } return l[l.length - 1][1]; };
let ortak = null;
const resim = (u, srgb) => new T.TextureLoader().loadAsync(u).then(t => { t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; });

async function ortakDoku(kok) {
  const [map, normalMap, mr] = await Promise.all([resim(kok + 'kol/kol-renk.webp', true), resim(kok + 'kol/kol-nk.webp'), resim(kok + 'kol/kol-mr.webp')]);
  // sanatçının dokusu koyu: antrasit üniformanın parlaklığına çekilir
  return new T.MeshStandardMaterial({ map, normalMap, roughnessMap: mr, metalnessMap: mr, metalness: 0, roughness: 1, color: new T.Color(3.3, 3.25, 3.1), envMapIntensity: 1.3 });
}

export async function kolYukle(kok, w, v) {
  ortak ||= ortakDoku(kok);
  const c = await fetch(`${kok}kol/${w}.bin.gz?v=${v}`);
  if (!c.ok) throw new Error('kol ' + w + ': ' + c.status);
  const veri = await new Response(c.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [g, mal] = await Promise.all([new GLTFLoader().parseAsync(veri, ''), ortak]);
  return new KolSilah(g, mal, w);
}

// Kırmızı nokta nişangâhı: tek 2 MOA nokta, sonsuzda durur (göz kaysa da hedefte kalır), cam neredeyse görünmez
function noktaMal() {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `#include <skinning_pars_vertex>
      varying vec3 vB; void main() {
      #include <skinbase_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vec4 mv = modelViewMatrix * vec4( transformed, 1. ); vB = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    uniforms: { sag: { value: new T.Vector3(1, 0, 0) }, ust: { value: new T.Vector3(0, 1, 0) }, ileri: { value: new T.Vector3(0, 0, -1) } },
    fragmentShader: `varying vec3 vB; uniform vec3 sag, ust, ileri;
      void main() {
        vec3 v = normalize( vB ); float c = clamp( abs( dot( v, ileri ) ), 0., 1. ), yansima = .04 + .9 * pow( 1. - c, 5. );
        vec2 aci = vec2( dot( v, sag ), dot( v, ust ) ) / max( 1e-4, dot( v, ileri ) ); float r = length( aci ), px = fwidth( r ) + 1e-6, moa = .000291;
        float nokta = smoothstep( px * .9, -px * .5, r - max( 1.3 * moa, px * 1.6 ) ), hale = exp( -pow( r / ( 3.5 * moa + px * 3.5 ), 2. ) ) * .45, k = clamp( nokta + hale, 0., 1. );
        gl_FragColor = vec4( mix( vec3( .10, .16, .15 ), vec3( 1., .02, .005 ), k ), max( .05 + yansima * .6, k ) );
        #include <colorspace_fragment>
      }`
  });
}

const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();

export class KolSilah {
  constructor(g, kolMal, w) {
    this.w = w; this.kok = new T.Group(); const ic = this.ic = g.scene; this.kok.add(ic);
    this.w = w; this.ag = []; this.parca = {}; this.kemik = {};
    ic.traverse(o => {
      if (o.isBone) { const ad = o.name.replace(/_\d+$/, ''); this.kemik[ad] ||= o; }
      if (!o.isMesh) return;
      o.frustumCulled = false; o.castShadow = o.receiveShadow = false; this.ag.push(o);
      if (o.material.name === 'kol') { o.material = this.kolMal = kolMal; this.kol = o; }
      else if (o.material.map) { o.material.map.anisotropy = 4; o.material.color.setScalar(1.75); o.material.envMapIntensity = 1.6; }
      if (o.material.name === 'arms') this.kol = o;   // bıçağın kolu kendi dokusuyla gelir; yeni aynı yerleşimdedir, aynı boyanır
      this.parca[o.name.split('_')[0].toLowerCase()] ||= o;
    });
    this.a = AYAR[w]; this.klip = g.animations[0];
    // izleri doğrudan örnekle: karıştırıcı değişmeyen değeri yazmadığı için kilit ve geçiş kalıcı olurdu
    this.izler = this.klip.tracks.map(z => { const i = z.name.lastIndexOf('.'), o = ic.getObjectByName(z.name.slice(0, i)), p = z.name.slice(i + 1); return o && p !== 'weights' ? { o, p, s: z.createInterpolant(), son: z.times[z.times.length - 1] } : null; }).filter(Boolean);
    this.gecis = 0; this.f = 0; this.ornekle(0); this.yerlestir();
    // kilitlenen parçaların kemikleri: kapalı (kare 0) ve geride (kilit karesi) duruşları
    this.kilitli = [];
    for (const ad of this.a.mekanik || []) { const m = this.parca[ad]; if (!m?.isSkinnedMesh) continue; const b = m.skeleton.bones[m.geometry.attributes.skinIndex.getX(0)]; this.ornekle(0); const kapali = [b.position.clone(), b.quaternion.clone()]; this.ornekle(this.a.kilit); this.kilitli.push({ b, kapali, acik: [b.position.clone(), b.quaternion.clone()] }); }
    this.ornekle(0); this.noktalar();
    this.once = this.izler.map(z => z.o[z.p].clone());
    this.sakli = [];
    if (w === 0 || w === 3 || w === 8 || DEMIR[w]) this.refleks();
  }

  // Dijital nişangâh, gerçek cihazların biçimiyle: uzun silahta raya sıkılan gövde, pil yuvası ve kulaklıklı açık pencere
  // (holografik); tabanca ve magnumda sürgüye oturan mini refleks. Cihaz nişan hattının altında kalır, karşıdan yalnız ince çerçeve görünür
  refleks() {
    const P = this.parca, demir = DEMIR[this.w];   // dürbünsüz silah: demir nişan rakibi kapattığı için üstüne açık nişangâh takılır
    if (demir ? !P[demir.parca] || !P.base : !P.scope || !P.lens || !P.base) return;
    this.kok.updateMatrixWorld(true);
    const kutu = new T.Box3(), v = new T.Vector3(), ayak = demir ? P[demir.parca] : P.scope, p = ayak.geometry.attributes.position, mini = !!demir?.mini; let ust = -1;
    for (let i = 0; i < p.count; i++) { ayak.getVertexPosition(i, v).applyMatrix4(ayak.matrixWorld); this.kok.worldToLocal(v); kutu.expandByPoint(v);
      if (demir && Math.abs(v.x) < .015 && Math.abs(v.z - demir.z) < .025) ust = Math.max(ust, v.y); }   // oturacağı yerde gövdenin üstü
    const G = mini ? .038 : .046, Y = mini ? .034 : .037, K = mini ? .0018 : .0023, ray = demir ? ust - .0015 : kutu.min.y, z = demir ? demir.z : (kutu.min.z + kutu.max.z) / 2;
    if (demir) this.nisan = [0, Math.max(this.nisan[1] + demir.kaldir, ray + .007 + K + Y / 2), this.nisan[2]]; else P.scope.visible = P.lens.visible = false;
    const n = this.nisan, alt = n[1] - Y / 2;   // pencerenin alt kenarı
    const metal = new T.MeshStandardMaterial({ color: 0x24262a, metalness: .6, roughness: .45 }), koyu = new T.MeshStandardMaterial({ color: 0x0c0d0e, metalness: .3, roughness: .7 });
    const yuvar = (yol, w, h, r) => { yol.moveTo(-w / 2 + r, -h / 2); yol.lineTo(w / 2 - r, -h / 2); yol.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); yol.lineTo(w / 2, h / 2 - r); yol.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); yol.lineTo(-w / 2 + r, h / 2); yol.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); yol.lineTo(-w / 2, -h / 2 + r); yol.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return yol; };
    const g = new T.Group(), ek = (geo, mal, x, y, zz) => { const m = new T.Mesh(geo, mal); m.position.set(x, y, zz); m.frustumCulled = false; g.add(m); return m; };
    const kutuEk = (w, y0, y1, boy, zz, mal = metal) => ek(new T.BoxGeometry(w, Math.max(.002, y1 - y0), boy), mal, n[0], (y0 + y1) / 2, zz);
    // yandan görünüşü verilen (z, y) duvarı: pencerenin iki kulağı
    const duvar = (nokta, x, kalin) => { const s = new T.Shape(); nokta.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); const e = new T.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false }); e.rotateY(-Math.PI / 2); return ek(e, metal, n[0] + x + kalin / 2, 0, 0); };
    const sekil = yuvar(new T.Shape(), G + 2 * K, Y + 2 * K, mini ? .006 : .007); sekil.holes.push(yuvar(new T.Path(), G, Y, mini ? .0045 : .0055));
    const on = mini ? z - .017 : z - .03;   // cam gövdenin ön ucunda
    ek(new T.ExtrudeGeometry(sekil, { depth: .005, bevelEnabled: true, bevelSize: .0005, bevelThickness: .0005, bevelSegments: 1, curveSegments: 6 }), metal, n[0], n[1], on - .0025);
    if (mini) {
      kutuEk(G + 2 * K, ray, ray + .004, .046, z + .004);                                           // sürgüye oturan taban
      for (const k of [-1, 1]) ek(new T.BoxGeometry(.0026, Math.max(.002, alt - K - ray - .003), .022), metal, n[0] + k * (G / 2 + K / 2), (ray + .003 + alt - K) / 2, on + .01);   // pencere ayakları: altı açık, görüş kapanmaz
      for (const k of [-1, 1]) duvar([[on, alt - K], [on, alt + Y * .75], [on + .024, alt - K]], k * (G / 2 + K / 2), K);
      kutuEk(.007, ray + .004, ray + .007, .006, z + .022, koyu);                                   // yayıcı
    } else {
      kutuEk(.031, ray, ray + .007, .07, z);                                                        // ray kelepçesi
      for (const k of [-1, 1]) ek(new T.BoxGeometry(.0045, Math.max(.002, alt - K - ray - .005), .036), metal, n[0] + k * (G / 2 + K / 2), (ray + .005 + alt - K) / 2, on + .018);   // pencereyi taşıyan iskelet ayaklar: arası açık
      kutuEk(.03, ray + .006, ray + .011, .022, z + .044);                                           // pil yuvası
      for (const k of [-1, 1]) duvar([[on, alt - K], [on, alt + Y + K * .6], [on + .014, alt + Y + K * .6], [on + .044, alt - K]], k * (G / 2 + K / 2), K);
      for (const zz of [-.018, .022]) ek(new T.CylinderGeometry(.0036, .0036, .037, 10).rotateZ(Math.PI / 2), koyu, n[0], ray + .0035, z + zz);   // ray sıkma vidaları
      ek(new T.CylinderGeometry(.005, .005, .004, 12).rotateZ(Math.PI / 2), koyu, n[0] + .018, ray + .012, z + .02);   // ayar düğmesi
    }
    const cam = this.cam = ek(new T.PlaneGeometry(G + .001, Y + .001), noktaMal(), n[0], n[1], on); cam.renderOrder = 4;
    // sürgüdeki sürgüyle, üst kapaktaki kapakla birlikte hareket eder
    this.kok.add(g); const tasiyan = demir?.parca === 'slide' ? P.slide : demir?.parca === 'lid' ? P.lid : P.base, kemik = tasiyan.isSkinnedMesh ? tasiyan.skeleton.bones[tasiyan.geometry.attributes.skinIndex.getX(0)] : tasiyan.parent; this.kok.updateMatrixWorld(true); kemik.attach(g); this.ag.push(...g.children);
  }

  /** Askerin elindeki ve lobideki silah: kare 0'daki modelin kolsuz, sabit kopyası (malzeme başına tek ağ) */
  govde() {
    this.kare(0); this.kok.updateMatrixWorld(true); const grup = new Map(), v = new T.Vector3(), ters = this.kok.matrixWorld.clone().invert();
    for (const m of this.ag) {
      if (m.material === this.kolMal || m === this.cam || !m.visible || (this.w === 5 && !m.name.startsWith('knife'))) continue;
      const g = m.geometry, n = g.attributes.position.count, p = new Float32Array(n * 3), uv = new Float32Array(n * 2), M = ters.clone().multiply(m.matrixWorld);
      for (let i = 0; i < n; i++) { m.getVertexPosition(i, v).applyMatrix4(M).toArray(p, i * 3); if (g.attributes.uv) { uv[i * 2] = g.attributes.uv.getX(i); uv[i * 2 + 1] = g.attributes.uv.getY(i); } }
      const y = new T.BufferGeometry(); y.setAttribute('position', new T.BufferAttribute(p, 3)); y.setAttribute('uv', new T.BufferAttribute(uv, 2)); y.setIndex(g.index ? Array.from(g.index.array) : [...Array(n).keys()]); y.computeVertexNormals();
      const sarjor = /^(clip|mag)_/.test(m.name), ad = m.material.uuid + sarjor;   // şarjör ayrı kalır: askerin elinde silahtan çıkar
      let l = grup.get(ad); if (!l) grup.set(ad, l = Object.assign([], { mal: m.material, sarjor })); l.push(y);
    }
    return [...grup.values()].map(l => { const geo = mergeGeometries(l); geo.ortak = true; return { geo, mal: l.mal, sarjor: l.sarjor }; });
  }

  /** Askerin silahı tutan elleri: govde() ile aynı karede (0), aynı uzayda. Animatörün tuttuğu el silahla birlikte gider.
   *  bilek: el bileği; dirsek: bilekten dirseğe birim yön. Silahtan uzakta duran el (tabancada boştaki sol) verilmez */
  eller() {
    this.kare(0); this.kok.updateMatrixWorld(true); const m = this.kol, out = {}; if (!m?.isSkinnedMesh) return out;
    const ters = this.kok.matrixWorld.clone().invert(), M = ters.clone().multiply(m.matrixWorld), g = m.geometry, n = g.attributes.position.count, v = new T.Vector3();
    const yer = ad => { const o = this.kemik[ad]; return o.getWorldPosition(new T.Vector3()).applyMatrix4(ters); };
    const ad = b => { while (b && !/^[LR]_/.test(b.name)) b = b.parent; return b ? b.name.replace(/_\d+$/, '') : ''; }, kemik = m.skeleton.bones.map(ad);
    const P = Array.from({ length: n }, (_, i) => m.getVertexPosition(i, new T.Vector3()).applyMatrix4(M)), S = g.attributes.skinIndex, W = g.attributes.skinWeight;
    for (const [yan, h] of [['sol', 'L'], ['sag', 'R']]) {
      const bilek = yer(h + '_wrist'), dirsek = yer(h + '_elbow').sub(bilek).normalize(); if (bilek.length() > .3) continue;
      const al = P.map((p, i) => { let en = 0, k = ''; for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (w > en) { en = w; k = kemik[S.getComponent(i, j)]; } }
        return k[0] === h && v.copy(p).sub(bilek).dot(dirsek) < .026; });   // yalnız eldiven: manşet ve kol askerin kendi yenidir
      // bileğin gerisinde kalan 2,5 cm yenin içine girer: yen ağzından (yarıçap 4 cm) taşmayacak kadar daraltılır, arada boşluk kalmaz
      for (let i = 0; i < n; i++) if (al[i]) { v.copy(P[i]).sub(bilek); const t = v.dot(dirsek); if (t <= -.004) continue; v.addScaledVector(dirsek, -t); const r = v.length(); if (r > .031) P[i].addScaledVector(v, .031 / r - 1); }
      const no = new Int32Array(n).fill(-1), pos = [], uv = [], idx = [], I = g.index.array;
      for (let i = 0; i < I.length; i += 3) { if (!al[I[i]] || !al[I[i + 1]] || !al[I[i + 2]]) continue;
        for (let j = 0; j < 3; j++) { const a = I[i + j]; if (no[a] < 0) { no[a] = pos.length / 3; pos.push(P[a].x, P[a].y, P[a].z); uv.push(g.attributes.uv.getX(a), g.attributes.uv.getY(a)); } idx.push(no[a]); } }
      const y = new T.BufferGeometry(); y.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); y.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); y.setIndex(idx); y.computeVertexNormals(); y.ortak = true;
      out[yan] = { geo: y, mal: m.material, bilek, dirsek };
    }
    return out;
  }

  // ---- Kol ters kinematiği: omuz doğal yerine alınır, bilek istenen yere gider. Değişen her şey sonraki karede geri alınır ----
  geri() { for (const [o, p, q] of this.sakli) { o.position.copy(p); o.quaternion.copy(q); } this.sakli.length = 0; }
  sakla(o) { this.sakli.push([o, o.position.clone(), o.quaternion.clone()]); }
  /** yan: 'L' | 'R'; omuz, bilek, dirsekYonu dünya uzayında; yonel: bileğin istenen dünya dönüşü */
  kol2(yan, omuz, bilek, dirsekYonu, yonel) {
    const K = this.kemik, a = K[yan + '_arm'], e = K[yan + '_elbow'], w = K[yan + '_wrist'];
    const W = o => o.getWorldPosition(new T.Vector3()), Q = o => o.getWorldQuaternion(new T.Quaternion());
    a.updateWorldMatrix(true, true);
    const l1 = W(a).distanceTo(W(e)), l2 = W(e).distanceTo(W(w)), q0 = yonel || Q(w);
    this.sakla(a); this.sakla(e); this.sakla(w);
    a.position.copy(a.parent.worldToLocal(omuz.clone())); a.updateWorldMatrix(false, true);
    const S = W(a), yon = bilek.clone().sub(S), d = Math.min(yon.length(), (l1 + l2) * .999); yon.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const dik = dirsekYonu.clone().addScaledVector(yon, -dirsekYonu.dot(yon)).normalize(), dirsek = S.clone().addScaledVector(yon, x).addScaledVector(dik, h);
    const cevir = (kemik, simdi, olmali) => { const fark = new T.Quaternion().setFromUnitVectors(simdi.normalize(), olmali.normalize()); kemik.quaternion.copy(Q(kemik.parent).invert().multiply(fark).multiply(Q(kemik))); kemik.updateWorldMatrix(false, true); };
    cevir(a, W(e).sub(S), dirsek.clone().sub(S));
    cevir(e, W(w).sub(W(e)), S.clone().addScaledVector(yon, d).sub(W(e)));
    w.quaternion.copy(Q(w.parent).invert().multiply(q0)); w.updateWorldMatrix(false, true);
  }
  /** Sol el parmaklarını verilen duruşa (ad → yerel dönüş) getirir */
  parmak(durus, k) { for (const ad in durus) { const b = this.kemik[ad]; if (b) { this.sakla(b); b.quaternion.slerp(durus[ad], k); } } }
  solParmak() { const o = {}; this.ornekle(0); for (const p of ['thumb', 'point', 'middle', 'ring', 'pink']) for (let i = 1; i < 4; i++) { const ad = `L_${p}${i}`; if (this.kemik[ad]) o[ad] = this.kemik[ad].quaternion.clone(); } return o; }
  /** Parmak yönü (bilekten orta boğuma) ve boğum çizgisi (işaretten serçeye) verilen yönlere bakacak bilek dönüşü, dünya uzayında */
  elYonu(yan, ileri, cizgi) {
    const K = this.kemik, W = ad => K[yan + ad].getWorldPosition(new T.Vector3()); K[yan + '_wrist'].updateWorldMatrix(true, true);
    const taban = (i, c) => { const x = i.clone().normalize(), y = c.clone().addScaledVector(x, -c.dot(x)).normalize(); return new T.Matrix4().makeBasis(x, y, new T.Vector3().crossVectors(x, y)); };
    const simdi = taban(W('_middle1').sub(W('_wrist')), W('_pink1').sub(W('_point1'))), olmali = taban(ileri, cizgi);
    return new T.Quaternion().setFromRotationMatrix(olmali.multiply(simdi.transpose())).multiply(K[yan + '_wrist'].getWorldQuaternion(new T.Quaternion()));
  }

  ornekle(f) { const t = Math.max(0, f / KARE); for (const z of this.izler) { const v = z.s.evaluate(Math.min(t, z.son)); z.o[z.p].fromArray(v); } }

  /** f karesini uygular; büyük atlamada 0,12 saniyede yumuşak geçer. mek: 'kapali' | 'acik' | null */
  kare(f, dt = 0, mek = null) {
    if (dt && Math.abs(f - this.f) > dt * KARE * 4 + 3) { this.gecis = 1; this.once = this.izler.map(z => z.o[z.p].clone()); }
    this.f = f; this.ornekle(f);
    if (this.gecis > 0) { this.gecis = Math.max(0, this.gecis - dt / .12); const k = this.gecis * this.gecis * (3 - 2 * this.gecis); this.izler.forEach((z, i) => { const h = z.o[z.p]; if (z.p === 'quaternion') h.slerp(this.once[i], k); else h.lerp(this.once[i], k); }); }
    if (mek) for (const q of this.kilitli) { q.b.position.copy(q[mek][0]); q.b.quaternion.copy(q[mek][1]); }
  }

  /** Oyun durumundan kare seçer. a: silah durumu, g: oyun değerleri, incele: 0..2,7 s */
  oyna(a, g, dt, incele, sira) {
    this.geri();
    const w = this.w, A = this.a; let f = 0, mek = null;
    if (a.load) {
      if (!this.dolum) { this.bos = a.ammo[w] === 0; this.ilkFisek = true; }
      this.dolum = true; const p = 1 - a.load / (a.all || 1);
      if (g.shell) { if (a.load > this.onceki + .05) this.ilkFisek = false; f = boyunca([this.ilkFisek ? A.ilk : A.fisek], p); }
      else { f = boyunca(this.bos ? A.bos : A.dolu, p); if (!this.bos && A.mekanik) mek = 'kapali'; }
      this.onceki = a.load;
    } else {
      this.dolum = false; this.onceki = 0;
      const gecen = a.shots && a.span ? a.span - a.wait : 9;
      if (w === 5) { if (a.shots && a.wait > 0) { const l = a.agir ? A.agir : A.vur[sira % A.vur.length]; f = boyunca([l], gecen / a.span); } }
      else if (g.shell && a.wait > 0 && !a.shots) f = boyunca([A.son], 1 - a.wait / .4);
      else if (a.shots && a.wait > 0) {
        const at = (A.ates[1] - A.ates[0]) / KARE;
        if (A.kurma && a.span > .5) f = gecen < .2 ? boyunca([A.ates], gecen / .2) : boyunca([A.kurma], (gecen - .2) / (a.span - .28));
        else f = boyunca([A.ates], gecen / Math.max(.09, Math.min(at, a.span)));
      }
      if (!f && a.ammo[w] === 0 && A.mekanik) mek = 'acik';
      if (incele > 0 && A.incele) f = boyunca([A.incele], incele / 2.7);
    }
    this.kare(f, dt, mek);
  }

  // Namlu ağzı, kovan penceresi, nişan noktası: kare 0'daki modelden ölçülür
  noktalar() {
    const P = this.parca, govde = P.base || P.knife, v = new T.Vector3();
    if (!govde) return;   // yalnız kol (bomba atışı)
    this.agiz = this.merkez(P.silencer || P.muzzlebreak || govde, new T.Vector3(), -1).toArray();
    const namlu = this.agiz; if (!P.silencer && !P.muzzlebreak && P.base) namlu[0] = 0;
    const pk = P.lid || P.bolt || govde; this.pencere = this.merkez(pk, v).toArray(); this.pencere[0] = Math.max(this.pencere[0] + .02, .02);   // kovan silahın sağ yanından çıkar, içinden değil
    if (P.lens) { this.nisan = this.merkez(P.lens).toArray(); return; }
    // demir nişangâh: gövdenin (tabancada sürgünün) eksene yakın en yüksek noktası
    let y = -1; const z = []; this.kok.updateMatrixWorld(true);
    for (const m of [P.slide, P.base, P.hammer].filter(Boolean)) { const n = m.geometry.attributes.position.count; for (let i = 0; i < n; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); this.kok.worldToLocal(v); if (Math.abs(v.x) < .006 && v.z > -.6) { if (v.y > y) y = v.y; z.push(v.clone()); } } }
    this.nisan = [0, y - .003, 0];
  }

  // Parçanın ağırlık merkezi, this.kok'un uzayında (iskelet pozuna göre)
  merkez(m, cikti = new T.Vector3(), uc = 0) {
    this.kok.updateMatrixWorld(true);
    const p = m.geometry.attributes.position, n = p.count, adim = Math.max(1, n / 200 | 0);
    let k = 0, en = null; cikti.set(0, 0, 0);
    for (let i = 0; i < n; i += adim) {
      m.getVertexPosition(i, _a).applyMatrix4(m.matrixWorld); this.kok.worldToLocal(_a);
      if (uc < 0) { if (!en || _a.z < en.z) en = _a.clone(); } else { cikti.add(_a); k++; }
    }
    return uc < 0 ? cikti.copy(en) : cikti.divideScalar(k || 1);
  }

  // Ölçek ön koldan (dirsek-bilek 26 cm); namlu -z'ye baksın; tetik (bıçakta sağ bilek) 0 noktasına gelsin
  yerlestir() {
    const ic = this.ic, k = this.kemik;
    ic.rotation.y = Math.PI; ic.updateMatrixWorld(true);
    k.L_elbow.getWorldPosition(_b); k.L_wrist.getWorldPosition(_c);
    ic.scale.setScalar(.26 / _b.distanceTo(_c)); ic.updateMatrixWorld(true); this.kare(0);
    const t = this.parca.trigger ? this.merkez(this.parca.trigger) : (k.R_wrist.getWorldPosition(new T.Vector3()));
    ic.position.sub(t); this.kok.updateMatrixWorld(true);
  }
}
