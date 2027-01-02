// Saha'nın askeri: jeandiz "FSB Operator" (CC BY 4.0), armasız ve tüfeksiz, oyunun 22 kemikli iskeletinde.
// Veri yapim/asker.py + yapim/asker.mjs ile üretilir: asker.bin.gz (iki ayrıntı düzeyi; üçüncüsünü yapim/asker-uzak.mjs ekler) ve doku/asker*.webp.
import * as T from './three.module.min.js';
const V = '?v=3';
export let asker = null;

// Modelin kol yeni çok seyrek (kol başına ~120 üçgen, ön kolun ortasında hiç köşe yok): dirsek bükülünce yassı bir şeride dönüp
// kamuflajı geriliyordu. Omuz kalır, kolun geri kalanı sık halkalı bir yenle değiştirilir. Eklem yerleri oyunun iskeletinden (yapim/insan/iskelet.json).
const KOLLAR = [{ omuz: 6, kol: 7, on: 8, el: 9, x: 1 }, { omuz: 14, kol: 15, on: 16, el: 17, x: -1 }];
const EKLEM = [[.1938, 1.4411, .0221], [.3658, 1.2438, .0198], [.5027, 1.1136, .213]];
// [kol boyunca yer (0 omuz, 1 dirsek, 2 bilek), yarıçap]
const KESIT = [[.06, .054], [.2, .065], [.34, .064], [.48, .059], [.62, .056], [.74, .055], [.84, .053], [.92, .052], [1, .052], [1.08, .053], [1.17, .055], [1.3, .054], [1.44, .047], [1.56, .0415], [1.66, .037], [1.78, .0355], [1.9, .0345], [1.935, .037], [2, .0365], [2.014, .033]];   // yen bileğe kadar iner, ağzı eldivenin bileğine (yarıçap 3,3 cm) kapanır ve kapalıdır
const DOKU_KARE = [30, 655, 85, 80];   // atlasta düz üniforma kumaşı (piksel): aynalanarak döşenir, ek yeri görünmez
export function yen(g, dilim) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv, B = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, I = g.index.array, yeni = Float32Array.from(P);
  const kolda = new Float32Array(P.length / 3);   // 0: kol değil; yoksa omuzdan dirseğe doğru yer
  for (let v = 0; v < kolda.length; v++) for (const k of KOLLAR) {
    let w = 0; for (let j = 0; j < 4; j++) { const b = B[v * 4 + j]; if (b === k.kol || b === k.on || b === k.el) w += W[v * 4 + j]; }
    if (w <= .5) continue;
    const a = new T.Vector3(EKLEM[0][0] * k.x, EKLEM[0][1], EKLEM[0][2]), u = new T.Vector3(EKLEM[1][0] * k.x, EKLEM[1][1], EKLEM[1][2]).sub(a), t = new T.Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]).sub(a).dot(u) / u.lengthSq();
    if (t <= .2) continue;                                      // omuz başı yeleğin altında kalır
    kolda[v] = t;
    u.normalize(); const p = new T.Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]), boy = p.clone().sub(a).dot(u), c = a.clone().addScaledVector(u, boy), d = p.sub(c);
    // gövdeye bağlı kalan üçgenler koltuk altını kapatır: kol köşesi omuza doğru, yeni yenin içine çekilir (dışarı sivri uç taşmaz)
    c.addScaledVector(u, Math.min(0, .3 * .262 - boy)); yeni.set(c.add(d.clampLength(0, .05)).toArray(), v * 3);
  }
  const pos = Array.from(yeni), nor = Array.from(N), uv = Array.from({ length: P.length / 3 * 2 }, (_, i) => i % 2 ? U.getY(i >> 1) : U.getX(i >> 1)), bi = Array.from(B), bw = Array.from(W), idx = [];
  for (let i = 0; i < I.length; i += 3) { const q = [kolda[I[i]], kolda[I[i + 1]], kolda[I[i + 2]]]; if (!q.every(t => t > 0)) idx.push(I[i], I[i + 1], I[i + 2]); }
  const ayna = x => { const y = x % 2; return y < 1 ? y : 2 - y; }, [dx, dy, dw, dh] = DOKU_KARE;
  for (const k of KOLLAR) {
    const J = EKLEM.map(e => new T.Vector3(e[0] * k.x, e[1], e[2])), d1 = J[1].clone().sub(J[0]), d2 = J[2].clone().sub(J[1]), l1 = d1.length(), l2 = d2.length(); d1.normalize(); d2.normalize();
    const ilk = pos.length / 3, yan = new T.Vector3(0, 0, -1);
    KESIT.forEach(([t, r], n) => {
      const ust = t <= 1, c = ust ? J[0].clone().lerp(J[1], t) : J[1].clone().lerp(J[2], t - 1);
      const m = Math.min(1, Math.max(0, .5 + (t - 1) / .36)), yon = d1.clone().lerp(d2, m).normalize();   // halka düzlemi dirsekte yavaşça döner
      yan.addScaledVector(yon, -yan.dot(yon)).normalize(); const dik = yon.clone().cross(yan);
      const boy = t <= 1 ? t * l1 : l1 + (t - 1) * l2, omuzPay = Math.max(0, .5 - (t - .06) / .3 * .5);
      for (let s = 0; s <= dilim; s++) {
        const a = s / dilim * Math.PI * 2, kat = 1 + .035 * Math.sin(a * 3 + t * 11) * Math.sin(t * 17), nv = yan.clone().multiplyScalar(Math.cos(a)).addScaledVector(dik, Math.sin(a)), q = c.clone().addScaledVector(nv, r * kat);
        pos.push(q.x, q.y, q.z); nor.push(nv.x, nv.y, nv.z); uv.push((dx + dw * ayna(s / dilim * 2)) / 2048, (dy + dh * ayna(boy / .16)) / 1536);
        if (omuzPay > 0) { bi.push(k.kol, k.omuz, 0, 0); bw.push(1 - omuzPay, omuzPay, 0, 0); } else { bi.push(k.kol, k.on, 0, 0); bw.push(1 - m, m, 0, 0); }
      }
      if (n) for (let s = 0; s < dilim; s++) { const a = ilk + (n - 1) * (dilim + 1) + s, b = a + dilim + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      if (n === KESIT.length - 1) {   // yen ucu kapaktır: manşetin içinden arkası görünmez
        const orta = pos.length / 3, son = orta - dilim - 1; pos.push(c.x, c.y, c.z); nor.push(yon.x, yon.y, yon.z); uv.push((dx + dw / 2) / 2048, (dy + dh / 2) / 1536); bi.push(k.kol, k.on, 0, 0); bw.push(1 - m, m, 0, 0);
        for (let s = 0; s < dilim; s++) idx.push(son + s, son + s + 1, orta);
      }
    });
  }
  const h = new T.BufferGeometry();
  for (const [ad, A, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['skinWeight', bw, 4]]) h.setAttribute(ad, new T.BufferAttribute(Float32Array.from(A), n));
  h.setAttribute('skinIndex', new T.BufferAttribute(Uint8Array.from(bi), 4)); h.setIndex(new T.BufferAttribute((pos.length / 3 > 65535 ? Uint32Array : Uint16Array).from(idx), 1)); h.ortak = true; return h;
}

export async function askerYukle() {
  if (typeof DecompressionStream !== 'function') throw new Error('gzip yok');
  const r = await fetch('saha/asker.bin.gz' + V); if (!r.ok) throw new Error('asker.bin.gz');
  const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const uz = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, uz))); let o = 4 + uz;
  const al = (Tip, n) => { const a = new Tip(buf, o, n); o += a.byteLength + (-a.byteLength & 3); return a; };
  const geo = H.lod.map(([n, t]) => {
    const g = new T.BufferGeometry(), p = al(Int16Array, n * 3), nn = al(Int8Array, n * 4), u = al(Uint16Array, n * 2), b = al(Uint8Array, n * 4), w = al(Uint8Array, n * 4), i = al(Uint16Array, t * 3);
    g.setAttribute('position', new T.BufferAttribute(Float32Array.from(p, x => x / 10000), 3));
    g.setAttribute('normal', new T.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, k) => nn[(k / 3 | 0) * 4 + k % 3] / 127), 3));
    g.setAttribute('uv', new T.BufferAttribute(u, 2, true)); // ağırlık toplamı tam 1 olmalı: eksik kalan pay köşeyi dünyanın sıfır noktasına doğru çeker (haritanın ucunda santimetreler)
    const a = new Float32Array(n * 4); for (let k = 0; k < n * 4; k += 4) { const top = w[k] + w[k + 1] + w[k + 2] + w[k + 3]; for (let j = 0; j < 4; j++) a[k + j] = w[k + j] / top; }
    g.setAttribute('skinIndex', new T.BufferAttribute(b, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(a, 4));
    g.setIndex(new T.BufferAttribute(i, 1)); g.ortak = true; return g;
  });
  geo[2] ||= geo[1];
  [16, 12, 8].forEach((dilim, i) => { if (i < 2 || geo[2] !== geo[1]) geo[i] = yen(geo[i], dilim); });
  const resim = ad => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error(ad)); im.src = `saha/doku/${ad}.webp${V}`; });
  const [renk, n, orm] = await Promise.all([resim('asker'), resim('asker-n'), resim('asker-orm')]);
  const doku = (im, srgb) => { const t = new T.Texture(im); t.flipY = false; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  return asker = { geo, renk, n: doku(n), orm: doku(orm), boya: {}, doku };
}

// Kamuflaj: üniformanın düz rengi ve yelek rengi. 3 (Benekli) modelin kendi desenidir
const KUMAS = [[0x46484a, 0x303234], [null, 0x4a5057], [null, 0x6a5940]];
/** Atlasın üniforma karesi seçilen kamuflaja boyanır; dokunun kendi açık-koyu ayrıntısı korunur */
function boya(d, desen) {
  if (asker.boya[d]) return asker.boya[d];
  const c = document.createElement('canvas'), W = c.width = asker.renk.width, H = c.height = asker.renk.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(asker.renk, 0, 0);
  if (d < 3) {
    const K = W / 2, m = document.createElement('canvas'); m.width = m.height = K; const mg = m.getContext('2d', { willReadFrequently: true });
    mg.drawImage(asker.orm.image, 0, 0, asker.orm.image.width / 2, asker.orm.image.width / 2, 0, 0, K, K); const maske = mg.getImageData(0, 0, K, K).data;
    if (desen) { mg.fillStyle = mg.createPattern(desen, 'repeat'); mg.fillRect(0, 0, K, K); }
    const kamu = desen ? mg.getImageData(0, 0, K, K).data : null, img = g.getImageData(0, 0, K, K), p = img.data, renk = x => [x >> 16, x >> 8 & 255, x & 255], duz = renk(KUMAS[d][0] || 0), yelek = renk(KUMAS[d][1]);
    let top = 0, say = 0; for (let i = 0; i < p.length; i += 4) if (maske[i] < 128) { top += p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15; say++; }
    const orta = top / (say || 1);
    for (let i = 0; i < p.length; i += 4) {
      const kumas = maske[i] >= 128, l = p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15, k = kumas ? 1 : Math.min(1.5, Math.max(.5, l / orta));
      for (let j = 0; j < 3; j++) p[i + j] = (kumas ? kamu ? kamu[i + j] : duz[j] : yelek[j]) * k;
    }
    g.putImageData(img, 0, 0);
  }
  return asker.boya[d] = asker.doku(c, true);
}

// Birinci şahıs kolu: kol dokusunun alt bölümü (v > .46) kol yenidir, üstü eldiven. Yen askerin kumaşıyla aynı boyanır
const kolHaz = {};
export function kolBoya(mat, d, desen) {
  if (!asker || !mat || mat.userData.d === d) return;   // bıçağın kolu ayrı malzemedir
  const asil = mat.userData.asil ||= mat.map; mat.userData.d = d;
  mat.map = kolHaz[d] ||= (() => {
    const im = asil.image, W = im.width, H = im.height, ust = Math.round(H * .46), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const k = document.createElement('canvas'); k.width = W; k.height = H; const kg = k.getContext('2d', { willReadFrequently: true });
    if (d === 0) kg.fillStyle = '#' + KUMAS[0][0].toString(16).padStart(6, '0');
    else {
      let kaynak = desen;                                            // 3 (Benekli): modelin kendi deseninden bir parça
      if (d === 3) { kaynak = document.createElement('canvas'); kaynak.width = kaynak.height = 100; const s = asker.renk.width / 2048; kaynak.getContext('2d').drawImage(asker.renk, 180 * s, 640 * s, 100 * s, 100 * s, 0, 0, 100, 100); }
      kg.fillStyle = kg.createPattern(kaynak, 'repeat'); const o = d === 3 ? 1.4 : .7; kg.scale(o, o);
    }
    kg.fillRect(0, 0, W * 2, H * 2);
    const a = g.getImageData(0, ust, W, H - ust), b = kg.getImageData(0, ust, W, H - ust).data, p = a.data, lin = x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4, srgb = x => 255 * (x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055);
    const LIN = new Float32Array(256).map((_, i) => lin(i)), renk = [mat.color.r, mat.color.g, mat.color.b]; let top = 0;
    for (let i = 0; i < p.length; i += 4) top += p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15;
    const orta = top / (p.length / 4);
    for (let i = 0; i < p.length; i += 4) { const acik = Math.min(1.5, Math.max(.6, (p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15) / orta)); for (let j = 0; j < 3; j++) p[i + j] = srgb(Math.min(1, LIN[b[i + j]] * acik / renk[j])); }
    g.putImageData(a, 0, ust);
    const t = new T.CanvasTexture(c); t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return t;
  })();
}

// Takım: iki üst kolda renkli bant; uzaklaştıkça bütün beden takım rengine döner, kenarında ince ışık
// Aynı model, farklı kişi: oyuncunun kimliğinden maske ve kask rengi, gece görüşü var ya da yok. Atlas kareleri: yapim/asker.py YER
const MASKE = [null, [1.5, 1.75, .9], [3.4, 2.6, 1.6], [2.4, 2.45, 2.6]], KASK = [null, [1.9, 1.5, .95], [.34, .35, .38]];
// tek yüz modeli: ten ve göz rengi kişiden kişiye değişir
const TEN = [[.92, .93, .94], [.74, .73, .72], [.28, .27, .27], [1.08, 1.08, 1.08], [.6, .57, .55]], GOZ = [[.95, .5, .22], [.42, .24, .13], [.75, .62, .25], [.4, .68, 1.05], [.48, .72, .45]];
export function kisiTipi(id) { let t = 2166136261; for (const c of String(id)) t = Math.imul(t ^ c.charCodeAt(0), 16777619) >>> 0; t = (t ^ (t >>> 13)) >>> 0; return { maske: t % 4, kask: (t >>> 3) % 3, gece: (t >>> 6) % 3 !== 0, ten: (t >>> 9) % 5, goz: (t >>> 13) % 5 }; }

const isle = (renk, tip) => m => {
  m.fog = false;
  m.onBeforeCompile = s => {
    s.uniforms.belir = { value: new T.Color(renk) };
    const ton = x => new T.Vector4(...(x || [1, 1, 1]), x ? 1 : 0);
    s.uniforms.maskeTon = { value: ton(MASKE[tip.maske]) }; s.uniforms.kaskTon = { value: ton(KASK[tip.kask]) }; s.uniforms.gece = { value: tip.gece ? 1 : 0 };
    s.uniforms.tenTon = { value: new T.Vector3(...TEN[tip.ten]) }; s.uniforms.gozTon = { value: new T.Vector3(...GOZ[tip.goz]) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', `#include <begin_vertex>
vYer = position;
/* gündüz: gece görüş dürbünü menteşesinden miğferin alnına kaldırılır, gözler açık kalır */
if ( uv.x > .75 && uv.y > .3333 && uv.y < .6667 ) { vec2 q = transformed.yz - vec2( 1.787, .15 ); transformed.yz = vec2( 1.75, .104 ) + vec2( q.x * .17 + q.y * .985, q.y * .17 - q.x * .985 ); }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
if ( uv.x > .75 && uv.y > .3333 && uv.y < .6667 ) objectNormal.yz = vec2( objectNormal.y * .17 + objectNormal.z * .985, objectNormal.z * .17 - objectNormal.y * .985 );`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 belir; uniform vec4 maskeTon, kaskTon; uniform float gece; uniform vec3 tenTon, gozTon; varying vec3 vYer;')
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 u = vMapUv; float orta = step( .3333, u.y ) * step( u.y, .6667 ), ld = dot( diffuseColor.rgb, vec3( .3, .55, .15 ) );
 if ( u.x > .75 && orta > .5 && gece < .5 ) discard;
 if ( u.x > .75 && u.y < .3333 && kaskTon.a > .5 ) diffuseColor.rgb = ld * kaskTon.rgb;
 if ( u.x > .5 && u.x < .75 && orta > .5 && maskeTon.a > .5 ) diffuseColor.rgb = ld * maskeTon.rgb; }
if ( vMapUv.x > .75 && vMapUv.y > .6667 ) diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.r * gozTon, smoothstep( 2.5, 5., diffuseColor.r / max( diffuseColor.g, .001 ) ) ); /* atlasın göz bebeği kızıldı: kişinin göz rengi */
if ( vMapUv.x > .5 && vMapUv.x < .75 && vMapUv.y > .6667 ) diffuseColor.rgb *= mix( vec3( 1. ), tenTon, smoothstep( 1.15, 1.45, diffuseColor.r / max( diffuseColor.b, .001 ) ) ); /* yalnız ten: beyaz ve gri bölgeler aynen kalır */
{ vec3 q = vec3( abs( vYer.x ), vYer.y, vYer.z ) - vec3( .194, 1.441, .022 ), y = vec3( .657, -.754, -.009 ); float boy = dot( q, y );
 if ( boy > .085 && boy < .135 && length( q - y * boy ) < .1 && abs( vYer.x ) > .19 ) diffuseColor.rgb = belir * .8; }`)
      // kar maskesinin göz açıklığındaki dikiş kabartması diş gibi görünüyordu: dörtte bire iner
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if ( vMapUv.x > .5 && vMapUv.x < .75 && vMapUv.y > .3333 && vMapUv.y < .6667 ) normal = normalize( mix( nonPerturbedNormal, normal, .25 ) );`)
      .replace('#include <opaque_fragment>', `{ float ld = length( vViewPosition ), ken = pow( 1. - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0., 1. ), 2. ), uz = smoothstep( 5., 26., ld ), parlak = dot( outgoingLight, vec3( .3, .55, .15 ) );
 outgoingLight = mix( outgoingLight, belir * ( .04 + parlak * 1.7 ), .62 * smoothstep( 4.5, 12., ld ) ); outgoingLight += belir * ( .012 * smoothstep( 2., 6., ld ) + .095 * uz + ken * ( .01 + .7 * uz ) ); }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'asker';
  return m;
};

/** Her asker kendi malzemesini alır (vurulma parlaması ve hayalet saydamlığı kişiye özel); dokular ortaktır */
export function askerMal(renk, d, desen, id = '') {
  const tip = kisiTipi(id);
  const m = new T.MeshStandardMaterial({ map: boya(d, desen), normalMap: asker.n, normalScale: new T.Vector2(1, -1), roughnessMap: asker.orm, metalnessMap: asker.orm, roughness: 1, metalness: 1 });
  m.userData.kur = isle(renk, tip);
  return isle(renk, tip)(m);
}
