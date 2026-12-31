// Saha: modern silahlar (yapim/silah_modern.py) ve yüzey malzemeleri: eloksallı alüminyum, nitrürlü çelik, mat ve tırtıklı polimer, pirinç, cam.
// Parçalar gun() düzeniyle: 0 gövde, 1 şarjör, 2 sürgü, 3 tetik, 4 kurma kolu, 5 cam
import * as T from './three.module.min.js';
const V = '?v=4', AD = { 0: 'karabina', 2: 'keskin', 4: 'tabanca' };
const coz = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };

const ORTAK = `varying vec3 vSm; varying vec3 vSy; varying vec3 vX; varying vec3 vY; varying vec3 vZ;`;
const YUZEY = `
float h13( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float gr( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( h13( i ), h13( i + vec3( 1, 0, 0 ) ), f.x ), mix( h13( i + vec3( 0, 1, 0 ) ), h13( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( h13( i + vec3( 0, 0, 1 ) ), h13( i + vec3( 1, 0, 1 ) ), f.x ), mix( h13( i + vec3( 0, 1, 1 ) ), h13( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`;
// renk (doğrusal), metal, pürüz — sıra: alüminyum, çelik, polimer, tırtıklı, pirinç, cam, kauçuk, trityum, duman polimer, kum boya
const BOYA = `#include <color_fragment>
int mn = int( vSm.x * 255. + .5 ); float asin_ = vSm.y, ao_ = vSm.z; vec3 p = vSy; float uz = fwidth( p.x ) + fwidth( p.y ) + fwidth( p.z ), yakin = 1. - smoothstep( .0006, .0022, uz );
float leke = gr( p * 55. ), ince = gr( p * 420. ), cizik = smoothstep( .80, .93, gr( p * vec3( 1500., 1500., 90. ) ) ) * yakin;   // namlu boyunca uzayan ince çizikler
vec3 c_; float met = 0., pr = .55, kab = 0., sik = 1500.;
if ( mn == 0 ) { c_ = vec3( .030, .032, .036 ) * ( .85 + .3 * leke ); met = .72; pr = .40 + .10 * ince; }
else if ( mn == 1 ) { c_ = vec3( .060, .062, .066 ) * ( .85 + .3 * leke ); met = .88; pr = .33 + .10 * ince; }
else if ( mn == 2 ) { c_ = vec3( .022, .023, .025 ) * ( .9 + .2 * leke ); pr = .54 + .08 * leke; kab = .22; sik = 2100.; }
else if ( mn == 3 ) { c_ = vec3( .019, .020, .021 ); pr = .62; kab = .9; sik = 750.; }
else if ( mn == 4 ) { c_ = vec3( .72, .50, .19 ) * ( .8 + .35 * leke ); met = 1.; pr = .24 + .14 * ince; }
else if ( mn == 5 ) { c_ = vec3( .008, .022, .030 ); met = .2; pr = .05; }
else if ( mn == 6 ) { c_ = vec3( .012 ); pr = .86; kab = .4; sik = 1100.; }
else if ( mn == 7 ) { c_ = vec3( .02, .10, .03 ); pr = .3; }
else if ( mn == 8 ) { c_ = vec3( .050, .043, .032 ) * ( .9 + .2 * leke ); pr = .34; kab = .1; sik = 1800.; }
else { c_ = vec3( .200, .148, .086 ) * ( .88 + .24 * leke ); met = .12; pr = .50 + .08 * ince; kab = .18; sik = 1900.; }
// pahlanmış kenarlar aşınmış: metalde altındaki açık metal, polimerde parlamış yüzey
float kenar = asin_ * smoothstep( .30, .78, gr( p * 160. ) * .65 + gr( p * 700. ) * .35 );
if ( mn < 2 || mn == 9 ) { c_ = mix( c_, mn == 9 ? vec3( .11, .11, .115 ) : vec3( .30, .29, .28 ), kenar * .75 ); met = mix( met, .9, kenar ); pr = mix( pr, .30, kenar ); c_ += cizik * .035; pr -= cizik * .12; }
else if ( mn == 2 || mn == 3 || mn == 8 ) { c_ *= 1. + kenar * .7; pr -= kenar * .16; }
diffuseColor.rgb = c_ * mix( .45, 1., ao_ );`;
const KABARTMA = `#include <normal_fragment_maps>
if ( kab > 0. && yakin > 0. ) { vec3 q = vSy * sik; float e = .35, h0 = gr( q ); vec3 g = vec3( gr( q + vec3( e, 0, 0 ) ) - h0, gr( q + vec3( 0, e, 0 ) ) - h0, gr( q + vec3( 0, 0, e ) ) - h0 ) / e;
  vec3 gv = vX * g.x + vY * g.y + vZ * g.z; normal = normalize( normal - ( gv - normal * dot( gv, normal ) ) * kab * .42 * yakin ); }`;

/** Ortak silah malzemesi: köşe verisi (malzeme, aşınma, gölge) ve nesne uzayında işlenen yüzey */
function malzeme() {
  const m = new T.MeshStandardMaterial({ roughness: .5, metalness: .5 });
  const isle = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ek; ' + ORTAK).replace('#include <begin_vertex>', '#include <begin_vertex>\nvSm = ek.xyz; vSy = position; vX = normalMatrix * vec3( 1., 0., 0. ); vY = normalMatrix * vec3( 0., 1., 0. ); vZ = normalMatrix * vec3( 0., 0., 1. );');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + ORTAK + YUZEY).replace('#include <color_fragment>', BOYA)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( pr, .05, 1. );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = met;').replace('#include <normal_fragment_maps>', KABARTMA)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= ao_; reflectedLight.indirectSpecular *= ao_ * ao_;').replace('#include <opaque_fragment>', 'if ( mn == 7 ) outgoingLight += vec3( .10, .75, .20 );\n#include <opaque_fragment>');
  };
  m.userData.kur = x => { x.onBeforeCompile = isle; x.customProgramCacheKey = () => 'silahM'; return x; };
  return m.userData.kur(m);
}
/** Kaplamalı mercek. Nokta nişangâhında 65 MOA halka + 2 MOA nokta sonsuzdadır: yalnız bakış yönüne bağlı, baş oynasa da hedefte kalır */
export function mercekMal(nokta) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { nokta: { value: nokta ? 1 : 0 }, parlak: { value: 1 } },
    vertexShader: 'varying vec3 vB; varying vec3 vE; varying vec3 vS; varying vec3 vU; varying vec2 vP; uniform float nokta; void main() { vec4 mv = modelViewMatrix * vec4( position, 1. ); vB = mv.xyz; vE = normalize( mat3( modelViewMatrix ) * vec3( 0., 0., -1. ) ); vS = normalize( mat3( modelViewMatrix ) * vec3( 1., 0., 0. ) ); vU = normalize( mat3( modelViewMatrix ) * vec3( 0., 1., 0. ) ); vP = position.xy; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `varying vec3 vB; varying vec3 vE; varying vec3 vS; varying vec3 vU; varying vec2 vP; uniform float nokta, parlak;
    void main() {
      vec3 v = normalize( vB ); float c = clamp( abs( dot( v, normalize( cross( vS, vU ) ) ) ), 0., 1. );
      float yansima = .04 + .96 * pow( 1. - c, 5. );                       // cam, kırılma indisi 1,52
      float serit = pow( max( 0., 1. - abs( vP.x * 55. + ( vP.y - .14 ) * 40. - .2 ) ), 2. );
      vec3 renk = mix( vec3( .05, .22, .20 ), vec3( .30, .95, .75 ), serit * .5 ); float a = .07 + yansima + serit * .06;
      if ( nokta > .5 ) {
        vec2 aci = vec2( dot( v, vS ), dot( v, vU ) ) / max( 1e-4, dot( v, vE ) );      // eksene göre açı (radyan)
        float r = length( aci ), px = fwidth( r ) + 1e-6, moa = .000291;
        float halka = smoothstep( px * 1.3, px * .2, abs( r - 32.5 * moa ) - moa * .6 ), orta = smoothstep( px * 1.2, -px * .4, r - max( moa, px * 1.3 ) );
        float dis = 0.; for ( int i = 0; i < 4; i++ ) { vec2 d = i == 0 ? vec2( 1, 0 ) : i == 1 ? vec2( -1, 0 ) : i == 2 ? vec2( 0, -1 ) : vec2( 0, 1 ); float u = dot( aci, d ), y = abs( dot( aci, vec2( -d.y, d.x ) ) ); if ( i < 3 && u > 32.5 * moa && u < 40. * moa ) dis = max( dis, smoothstep( px, 0., y - moa * .6 ) ); }
        float k = max( max( halka * .9, orta ), dis ) * parlak, hale = exp( -pow( r / ( 4. * moa + px * 2. ), 2. ) ) * .35;
        renk = mix( renk, vec3( 1.25, .015, .004 ), clamp( k + hale, 0., 1. ) ); a = max( a, clamp( k + hale, 0., 1. ) );
      }
      gl_FragColor = vec4( renk, a );
      #include <colorspace_fragment>
    }`,
  });
}
/** Silahın yansıttığı ortam: gök, zemin ve birkaç ışık yüzeyinden küçük bir küp harita */
export function cevre(renderer, mallar) {
  const s = new T.Scene(), kure = new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 y; void main() { y = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }', fragmentShader: 'varying vec3 y; void main() { float h = normalize( y ).y; vec3 c = h > 0. ? mix( vec3( .75, .78, .80 ), vec3( .28, .42, .68 ), pow( h, .6 ) ) : mix( vec3( .42, .38, .32 ), vec3( .12, .11, .10 ), -h ); gl_FragColor = vec4( c, 1. ); }' }));
  s.add(kure); for (const [x, y, z, k] of [[-5, 6, 3, 5], [6, 2, -4, 2], [0, 8, -2, 3]]) { const p = new T.Mesh(new T.PlaneGeometry(3, 1.6), new T.MeshBasicMaterial({ color: new T.Color(k, k * .96, k * .9), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); }
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .02).texture; g.dispose();
  for (const m of mallar) { m.envMap = t; m.envMapIntensity = .9; m.needsUpdate = true; }
}
function ac(b, mat) {
  const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n; const al = (A, c) => { const r = new A(b, p, c); p += r.byteLength + (-r.byteLength & 3); return r; };
  return H.parca.map((q, i) => { if (!q) return null; const [nv, t] = q, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(al(Int16Array, nv * 3), x => x / 20000), 3)); g.setAttribute('normal', new T.BufferAttribute(al(Int8Array, nv * 3), 3, true)); g.setAttribute('ek', new T.BufferAttribute(al(Uint8Array, nv * 4), 4, true)); g.setIndex(new T.BufferAttribute(al(Uint16Array, t * 3), 1)); g.mat = i === 5 ? mat.mercek : mat.govde; if (H.yer[i]) g.yer = H.yer[i]; return g; });
}
// nişan alınca gözün hizası (m), kurma kolunun tutulduğu yer
const NISAN = { 0: .1415, 2: .118, 4: .1043 }, KOL = { 0: [-.022, .092, .058] };
/** Silahları indirir: { silah no: { yakin, uzak } }. İnmeyen silah eski modelde kalır */
export async function gercekYukle() {
  const sonuc = {}; if (typeof DecompressionStream !== 'function') return sonuc;
  await Promise.all(Object.entries(AD).map(async ([w, ad]) => { try {
    const [yakin, uzak] = await Promise.all([coz(`saha/model/${ad}.bin.gz${V}`), coz(`saha/model/${ad}-uzak.bin.gz${V}`)]);
    const mat = { govde: malzeme(), mercek: mercekMal(w === '0') }, x = sonuc[w] = { yakin: ac(yakin, mat), uzak: ac(uzak, mat), mallar: [mat.govde] };
    x.yakin.nisan = NISAN[w]; if (KOL[w]) x.yakin.kolYer = KOL[w];
  } catch (e) { console.warn('silah modeli inmedi', ad, e); } }));
  return sonuc;
}
