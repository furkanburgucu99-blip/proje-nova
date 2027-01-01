// Saha'nın askeri: jeandiz "FSB Operator" (CC BY 4.0), armasız ve tüfeksiz, oyunun 22 kemikli iskeletinde.
// Veri yapim/asker.py + yapim/asker.mjs ile üretilir: asker.bin.gz (iki ayrıntı düzeyi; üçüncüsünü yapim/asker-uzak.mjs ekler) ve doku/asker*.webp.
import * as T from './three.module.min.js';
const V = '?v=3';
export let asker = null;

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
export function kisiTipi(id) { let t = 2166136261; for (const c of String(id)) t = Math.imul(t ^ c.charCodeAt(0), 16777619) >>> 0; t ^= t >>> 13; return { maske: t % 4, kask: (t >>> 3) % 3, gece: (t >>> 6) % 3 !== 0 }; }

const isle = (renk, tip) => m => {
  m.fog = false;
  m.onBeforeCompile = s => {
    s.uniforms.belir = { value: new T.Color(renk) };
    const ton = x => new T.Vector4(...(x || [1, 1, 1]), x ? 1 : 0);
    s.uniforms.maskeTon = { value: ton(MASKE[tip.maske]) }; s.uniforms.kaskTon = { value: ton(KASK[tip.kask]) }; s.uniforms.gece = { value: tip.gece ? 1 : 0 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 belir; uniform vec4 maskeTon, kaskTon; uniform float gece; varying vec3 vYer;')
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 u = vMapUv; float orta = step( .3333, u.y ) * step( u.y, .6667 ), ld = dot( diffuseColor.rgb, vec3( .3, .55, .15 ) );
 if ( u.x > .75 && orta > .5 && gece < .5 ) discard;
 if ( u.x > .75 && u.y < .3333 && kaskTon.a > .5 ) diffuseColor.rgb = ld * kaskTon.rgb;
 if ( u.x > .5 && u.x < .75 && orta > .5 && maskeTon.a > .5 ) diffuseColor.rgb = ld * maskeTon.rgb; }
{ vec3 q = vec3( abs( vYer.x ), vYer.y, vYer.z ) - vec3( .194, 1.441, .022 ), y = vec3( .657, -.754, -.009 ); float boy = dot( q, y );
 if ( boy > .085 && boy < .135 && length( q - y * boy ) < .1 && abs( vYer.x ) > .19 ) diffuseColor.rgb = belir * .8; }`)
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
