// Birinci şahıs kol ve silahlar: elle yapılmış iskeletli modeller ve animasyonlar (bumstrum, CC BY 4.0).
// Paketleri yapim/kol_paket.py üretir. Kare sayıları 24 kare/saniyeye göredir.
import * as T from './three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';

export const KARE = 24;
// kalça duruşu (kamera uzayı, m), ADS'te göz-nişangâh uzaklığı ve animasyon bölümleri (kare aralıkları)
export const AYAR = {
  0: { kalca: [.11, -.15, -.36], goz: .2, ates: [0, 7], dolu: [[57, 86], [103, 108]], bos: [[8, 56]], kilit: 24, mekanik: ['bolt'], incele: [164, 177] },
  1: { kalca: [.11, -.15, -.36], goz: .3, ates: [0, 12], kurma: [13, 29], fisek: [34, 54], ilk: [28, 54], son: [54, 76], incele: [128, 144] },
  2: { kalca: [.11, -.15, -.36], goz: .2, ates: [0, 9], kurma: [10, 43], dolu: [[44, 82]], bos: [[44, 82], [90, 120]], incele: [144, 160] },
  3: { kalca: [.11, -.14, -.36], goz: .2, ates: [0, 5], dolu: [[63, 108]], bos: [[6, 62]], incele: [163, 176] },
  4: { kalca: [.1, -.11, -.4], goz: .34, ates: [0, 8], dolu: [[9, 56]], bos: [[9, 62]], kilit: 9, mekanik: ['slide', 'slidecatch', 'lid'], incele: [160, 186] },
  5: { kalca: [.21, -.14, -.36], goz: .3, vur: [[33, 48], [50, 65]], agir: [66, 84], incele: [100, 116] },
  7: { kalca: [.12, -.17, -.43], goz: .2, ates: [0, 7], dolu: [[63, 108]], bos: [[8, 62]], incele: [158, 174] },
  8: { kalca: [.11, -.15, -.36], goz: .3, ates: [0, 6], dolu: [[8, 150]], bos: [[8, 150]], incele: [196, 214] },
  9: { kalca: [.1, -.11, -.4], goz: .34, ates: [0, 11], dolu: [[12, 44], [146, 178]], bos: [[12, 44], [146, 178]], incele: [184, 214] }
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
        float nokta = smoothstep( px * .9, -px * .5, r - max( 1.6 * moa, px * 2. ) ), hale = exp( -pow( r / ( 3.5 * moa + px * 3.5 ), 2. ) ) * .45, k = clamp( nokta + hale, 0., 1. );
        gl_FragColor = vec4( mix( vec3( .10, .16, .15 ), vec3( 1., .02, .005 ), k ), max( .05 + yansima * .6, k ) );
        #include <colorspace_fragment>
      }`
  });
}

const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();

export class KolSilah {
  constructor(g, kolMal, w) {
    this.w = w; this.kok = new T.Group(); const ic = this.ic = g.scene; this.kok.add(ic);
    this.ag = []; this.parca = {}; this.kemik = {};
    ic.traverse(o => {
      if (o.isBone) { const ad = o.name.replace(/_\d+$/, ''); this.kemik[ad] ||= o; }
      if (!o.isMesh) return;
      o.frustumCulled = false; o.castShadow = o.receiveShadow = false; this.ag.push(o);
      if (o.material.name === 'kol') { o.material = kolMal; this.kol = o; }
      else if (/^lens/.test(o.material.name) && (w === 0 || w === 3)) { o.material = noktaMal(); o.renderOrder = 4; this.cam = o; }
      else if (o.material.map) { o.material.map.anisotropy = 4; o.material.color.setScalar(1.75); o.material.envMapIntensity = 1.6; }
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
    const pk = P.lid || P.bolt || govde; this.pencere = this.merkez(pk, v).toArray(); this.pencere[0] += .02;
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
