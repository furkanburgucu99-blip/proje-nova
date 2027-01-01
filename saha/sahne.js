// Saha: çatışma alanının görüntüsü. Kutular oyun.js'ten, dokular doku/ klasöründen, seken ışık isik.webp'ten gelir.
// Süsler (vinç, gemi, lamba, yazı) yalnız görüntüdür; çarpışma kutusu dışına en çok 3 cm taşar.
import * as T from './three.module.min.js';
import { BOXES, MAP, MAPS, HALF, PI, sin, cos, random, max } from './oyun.js?v=41';
import { FACES, SIZE, spot, lay } from './atlas.js?v=30';
import { indir, kur } from './fabrika.js?v=9';
import { kasaba } from './kasaba.js?v=5';
import { gar } from './gar.js?v=4';
import { kervan } from './kervan.js?v=2';
import { duvarlar } from './duvar.js?v=1';
import { NMAP, ROUGH, susler } from './pbr.js?v=1';
const A = {}, KINDS = ['zemin', 'beton', 'duvar', 'sac', 'tahta', 'sandik'], K = .44, SUNC = [2.75, 2.34, 1.8], SEK = 1.65, SUN = new T.Vector3(-22, 28, 18).normalize(), V = '?v=4';
export const LIGHT = { dir: SUN }, ayrinti = () => A.ayrinti;
// Haritanın havası: güneşin rengi (c), sis, gök, yerden seken renk. Gar'da soluk kış güneşi, ötekilerde ikindi
const GUNLUK = { c: SUNC, sis: 0xd6c4a8, gok: 'gok', yer: 0xb9b4aa, ust: 0xcfe2f5, hemi: 1.35, el: 0xffe2b8, alt: 0x6b5f4e }, KIS = { c: [1.85, 1.8, 1.78], sis: 0xccd6df, gok: 'gok3', yer: 0xc3ccd6, ust: 0xdbe6f2, hemi: 1.3, el: 0xf3f1ee, alt: 0xb9c3cd };
export const hava = () => { const h = MAP === 3 ? KIS : GUNLUK, m = Math.max(...h.c); return { ...h, renk: new T.Color(...h.c.map(x => x / m)), guc: m * K * PI, doku: A[h.gok] }; };
/** Dokuları indirir; renkler sRGB, geri kalanı ham sayı */
export async function load() {
  await Promise.all([...KINDS.flatMap(k => [get(k, true), get(k + '-nr')]), get('gok', true, false), get('ayrinti')]); A.gok.wrapS = T.RepeatWrapping; A.ayrinti.anisotropy = 1; await lights();
}
const get = (n, srgb, wrap = true) => { const L = new T.TextureLoader(); return L.loadAsync(`saha/doku/${n}.webp${V}`).then(t => { if (srgb) t.colorSpace = T.SRGBColorSpace; if (wrap) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; } else { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } A[n] = t; }, () => { throw new Error(n + '.bin inmedi'); });
 };
let KAS = null, GAR = null; const LIT = {};
/** Seçili haritanın hazır ışığını indirir (bir kez) */
export async function lights() {
  const i = MAP, n = ['', 3, 4, 5, 6][i], L = new T.TextureLoader(); LIT[i] ||= Promise.all(['isik', 'gunes'].map(k => L.loadAsync(`saha/doku/${k}${n}.webp${['?v=5', '?v=4', '?v=1', '?v=2', '?v=2'][i]}`).then(t => { t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.channel = 1; return t; }))).catch(() => { delete LIT[i]; return [150, 255].map(c => { const t = new T.DataTexture(new Uint8Array([c, c, c, 255]), 1, 1); t.channel = 1; t.needsUpdate = true; return t; }); }); const [[a, b]] = await Promise.all([LIT[i], i === 1 ? indir(T) : i === 2 || i === 4 ? KAS ||= Promise.all(['parke', 'siva', 'tas', 'kiremit', 'kapi'].flatMap(k => [get(k, true), get(k + '-nr')])).catch(e => { KAS = null; throw e; }) : i === 3 ? GAR ||= Promise.all([...['kar', 'vagon', 'siva', 'tas'].flatMap(k => [get(k, true), get(k + '-nr')]), get('gok3', true, false)]).then(() => { A.kar2 = A.kar; A['kar2-nr'] = A['kar-nr']; A.gok3.wrapS = T.RepeatWrapping; }).catch(e => { GAR = null; throw e; }) : 0]); if (i === MAP) { A.isik = a; A.gunes = b; }
}
// Kendi ışık haritamız kök alınmış (0..2) durur; ortam ışığının yerine geçer. Normalin z'si ve pürüzlülük "nr" resminden açılır.
// Zeminin boyası ve su birikintileri aynı geçişte karışır; üst üste saydam katman çizilmez
function ground(s, F, plain) {
  s.uniforms.boya = { value: F.paint }; s.uniforms.suyu = { value: F.pool }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vYer;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvYer = vec2( position.x / ${(2 * HALF[0]).toFixed(1)} + .5, .5 - position.z / ${(2 * HALF[1]).toFixed(1)} );`);
  let f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vYer; uniform sampler2D boya, suyu;').replace('#include <map_fragment>', '#include <map_fragment>\nvec4 by = texture2D( boya, vYer ); diffuseColor.rgb = mix( diffuseColor.rgb, by.rgb, by.a ); float su = smoothstep( .3, .7, texture2D( suyu, vYer ).r ), nem = smoothstep( .0, .45, texture2D( suyu, vYer ).r ); diffuseColor.rgb *= 1. - .3 * nem - .3 * su;');
  if (plain) f = f.replace('#include <opaque_fragment>', 'outgoingLight = mix( outgoingLight, vec3( .3, .36, .43 ), su * .15 );\n#include <opaque_fragment>'); else f = f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nroughnessFactor = mix( roughnessFactor, .04, su );').replace(NMAP, NMAP + '\nnormal = normalize( mix( normal, nonPerturbedNormal, su ) );').replace('reflectedLight.indirectSpecular *=', 'reflectedLight.indirectSpecular *= 1. + 6. * su; reflectedLight.indirectSpecular *='); s.fragmentShader = f;
}
// ışık dokusu parçanın içinden okunur; yoksa kenar yumuşatma komşu parçanın ışığını nokta nokta taşır
const LM = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\ncentroid varying vec2 vLm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLm = uv1;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\ncentroid varying vec2 vLm;'); };
// Yakından bakılan yüzeye ince doku eklenir (sekiz metrede söner). s: bir doku karosunun metre boyu
const YAKIN = 'float yk = 1. - smoothstep( 2., 8., length( vViewPosition ) ); vec3 inc = texture2D( ayrinti, vMapUv * inceK ).rgb - vec3( .502, .502, .5 ); diffuseColor.rgb *= 1. + inc.b * yk * inceG;';
function lit(o, floor) {
  const boy = o.boy || 0, sert = o.sert || 1; delete o.boy; delete o.sert;
  const m = new T.MeshStandardMaterial({ lightMap: A.isik, vertexColors: true, ...o }); m.customProgramCacheKey = () => 'isik' + !!floor + !!boy;
  m.onBeforeCompile = s => { LM(s); s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `vec3 sek = texture2D( lightMap, vLm ).rgb; sek *= sek * ${(2 * K * SEK).toFixed(3)}; reflectedLight.indirectDiffuse = sek * diffuseColor.rgb; reflectedLight.indirectSpecular *= clamp( dot( sek, vec3( 1.1 ) ), 0., 1. );`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', NMAP).replace('#include <roughnessmap_fragment>', ROUGH); if (floor) ground(s, floor, false);
    if (boy) { Object.assign(s.uniforms, { ayrinti: { value: A.ayrinti }, inceK: { value: boy / .6 }, inceG: { value: sert } }); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D ayrinti; uniform float inceK, inceG;').replace('#include <map_fragment>', '#include <map_fragment>\n' + YAKIN).replace('mapN.xy *= normalScale;', 'mapN.xy = mapN.xy * normalScale + inc.xy * yk * inceG * 1.5;'); } };
  // hafif kademe: gölge haritası yok, güneş gölgesi de resimden okunur
  const G = hava().c, p = new T.MeshBasicMaterial({ map: m.map, color: m.color, vertexColors: true, lightMap: A.isik }); p.customProgramCacheKey = () => 'isikduz' + !!floor + (MAP === 3);
  p.onBeforeCompile = s => { LM(s); s.uniforms.gunes = { value: A.gunes }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float yuz; varying float vYuz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYuz = yuz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vYuz; uniform sampler2D gunes;').replace('#include <aomap_fragment>', `vec3 sek = texture2D( lightMap, vLm ).rgb; reflectedLight.indirectDiffuse = ( sek * sek * ${(2 * K * SEK).toFixed(3)} + vec3( ${G.map(x => (x * K).toFixed(3)).join()} ) * vYuz * texture2D( gunes, vLm ).r );`); if (floor) ground(s, floor, true); };
  m.userData.plain = p; return m;
}
const SERT = { sac: .35, vagon: .35, boya: .4, trapez: .35, tahta: .5, sandik: .5, parke: .8, kar: .5, kar2: .5, yaprak: .3 }, TILE = { kar: 5, kar2: 3, vagon: 2.4, parke: 3, siva: 3, tas: 2, zemin: 4, beton: 2, duvar: 2.5, sac: 3, tahta: 1.5, boya: 2.4, yaprak: 1.1, trapez: 1.6 }, ONE = /sandik/, SKIN = { metal: 'beton', direk: 'beton' }, kind = q => q.s === 'bitki' ? 'yaprak' : q.g === 'agac' ? 'beton' : q.s || SKIN[q.m] || q.m;
// Yüzün başka kutularla örtülen yeri çizilmez: çizilirse birleşme yerinden ince karanlık çizgi sızar. Açık kalan dikdörtgenleri [s0, t0, s1, t1] döndürür
function acik(f) {
  const ax = f.n.findIndex(x => x), a = f.u.findIndex(x => x), b = f.v.findIndex(x => x), p = f.o[ax] + f.n[ax] * .01, l = []; for (const q of BOXES) if (q !== f.q && p > q.a[ax] && p < q.b[ax]) { const s = [q.a[a], q.b[a]].map(x => (x - f.o[a]) / f.u[a]).sort((x, y) => x - y), t = [q.a[b], q.b[b]].map(x => (x - f.o[b]) / f.v[b]).sort((x, y) => x - y); if (s[1] > .001 && s[0] < .999 && t[1] > .001 && t[0] < .999) l.push([s[0], t[0], s[1], t[1]]); }
  if (!l.length) return [[0, 0, 1, 1]]; const cut = i => [0, ...l.flatMap(q => [q[i], q[i + 2]]).filter(x => x > .001 && x < .999), 1].sort((x, y) => x - y).filter((x, k, m) => !k || x - m[k - 1] > 1e-4), S = cut(0), R = cut(1), out = [];
  for (let j = 1; j < R.length; j++) for (let i = 1; i < S.length; i++) { const x = (S[i] + S[i - 1]) / 2, y = (R[j] + R[j - 1]) / 2; if (!l.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3])) out.push([S[i - 1], R[j - 1], S[i], R[j]]); } return out;
}
// Kutu gibi durmayan kutular: ışık haritası yüzünden okunur, biçimi değişir. Sandıkta kuşaklar 2,8 cm öne çıkar; betonda ve karda köşeler pahlıdır
const PAH = { bariyer: .045, saksi: .03, karset: .13, siperduvar: .05, duvar2: .04 }, KUSAK = .105;
function sandik(put, f, w, h, ust) {
  const e = .028, u = f.u.map(x => x / w), v = f.v.map(x => x / h);
  const cita = (P, Q, k, ek = 0) => {   // P→Q ekseninde, eni KUSAK olan tahta (metre); ek: üst üste binen yerde yarım milim öne
    const dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.hypot(dx, dy), nx = -dy / l * KUSAK / 2, ny = dx / l * KUSAK / 2, c = [[P[0] - nx, P[1] - ny], [Q[0] - nx, Q[1] - ny], [Q[0] + nx, Q[1] + ny], [P[0] + nx, P[1] + ny]], E = e - ek, uv = [[k * .37, k * .2 + .03], [k * .37 + l * .75, k * .2 + .03], [k * .37 + l * .75, k * .2 + .15], [k * .37, k * .2 + .15]];
    const N = (x, y) => [0, 1, 2].map(i => u[i] * x + v[i] * y); put(c.map(p => [p[0] / w, p[1] / h, E]), f.n, uv);
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const ex = c[j][0] - c[i][0], ey = c[j][1] - c[i][1], m = Math.hypot(ex, ey); put([[c[i][0] / w, c[i][1] / h, 0], [c[j][0] / w, c[j][1] / h, 0], [c[j][0] / w, c[j][1] / h, E], [c[i][0] / w, c[i][1] / h, E]], N(ey / m, -ex / m), [uv[i], uv[j], uv[j], uv[i]].map((q, z) => [q[0], q[1] + (z > 1 ? .02 : 0)])); }
  }; const H = KUSAK / 2;
  cita([H, 0], [H, h], 0); cita([w - H, 0], [w - H, h], 1); cita([KUSAK, H], [w - KUSAK, H], 2); cita([KUSAK, h - H], [w - KUSAK, h - H], 3); if (!ust) cita([KUSAK * 1.1, h - KUSAK * 1.1], [w - KUSAK * 1.1, KUSAK * 1.1], 4, .008);
}
function pah(put, f, w, h, c, k) {
  const yer = f.o[1] < .02 && f.v[1] > 0, a = c / w, b = c / h, t0 = yer ? 0 : b, u = f.u.map(x => x / w), v = f.v.map(x => x / h), uvk = (s, t) => [s * w / k, t * h / k], q = (P, n) => put(P, n, P.map(p => uvk(p[0], p[1])));
  q([[a, t0, 0], [1 - a, t0, 0], [1 - a, 1 - b, 0], [a, 1 - b, 0]], f.n); const mix = (x, y) => { const m = f.n.map((z, i) => z + u[i] * x + v[i] * y), l = Math.hypot(...m); return m.map(z => z / l); }, g = -c / 2, G = -c * 2 / 3;
  const kenar = (P, Q, R, S, x, y) => q([P, S, R, Q], [f.n, mix(x, y), mix(x, y), f.n]);
  kenar([1 - a, t0, 0], [1 - a, 1 - b, 0], [1 - a / 2, 1 - b, g], [1 - a / 2, t0, g], 1, 0); kenar([a, 1 - b, 0], [a, t0, 0], [a / 2, t0, g], [a / 2, 1 - b, g], -1, 0); kenar([1 - a, 1 - b, 0], [a, 1 - b, 0], [a, 1 - b / 2, g], [1 - a, 1 - b / 2, g], 0, 1); if (!yer) kenar([a, b, 0], [1 - a, b, 0], [1 - a, b / 2, g], [a, b / 2, g], 0, -1);
  for (const X of [0, 1]) for (const Y of yer ? [1] : [0, 1]) { const S = X ? 1 - a : a, Z = Y ? 1 - b : b, s2 = X ? 1 - a / 2 : a / 2, z2 = Y ? 1 - b / 2 : b / 2, s3 = X ? 1 - a / 3 : a / 3, z3 = Y ? 1 - b / 3 : b / 3, x = X ? 1 : -1, z = Y ? 1 : -1, l = [[S, Z, 0], [s2, Z, g], [s3, z3, G], [S, z2, g]], n = [f.n, mix(x, 0), mix(x, z), mix(0, z)]; if (X === Y) q(l, n); else q([l[0], l[3], l[2], l[1]], [n[0], n[3], n[2], n[1]]); }
}
function geo(list) {
  const pos = [], nor = [], uv = [], uv1 = [], col = [], yuz = [], idx = [], c = new T.Color(); for (const f of list) {
    const m = f.q.m, k = TILE[kind(f.q)] || 1, g = max(0, f.n[0] * SUN.x + f.n[1] * SUN.y + f.n[2] * SUN.z); c.set(f.q.s === 'bitki' ? 0xc6cdb4 : f.q.g === 'agac' ? 0x8d7358 : f.q.c && m !== 'sac' ? f.q.c : m === 'sac' ? f.q.c : m === 'metal' ? 0xc4c8c6 : m === 'direk' ? 0x8b9092 : m === 'sandik' ? 0xe6dccb : 0xffffff);
    const a = f.u.findIndex(x => x), b = f.v.findIndex(x => x), parca = f.q.m === 'zemin' ? [[0, 0, 1, 1]] : acik(f);
    if (f.q.g === 'vtaban' && !f.n[1]) continue; const tam = parca.length === 1 && parca[0][0] < .001 && parca[0][1] < .001 && parca[0][2] > .999 && parca[0][3] > .999, Pc = PAH[f.q.g];
    if (tam && (ONE.test(m) || Pc)) {
      const w = Math.hypot(...f.u), h = Math.hypot(...f.v), put = (P, n, U) => { const i = pos.length / 3, tek = typeof n[0] === 'number'; P.forEach(([s, t, e], j) => { const N = tek ? n : n[j], S = Math.min(1, max(0, s)), Z = Math.min(1, max(0, t)), [x, y] = spot(f, S, Z); for (const q of [0, 1, 2]) pos.push(f.o[q] + f.u[q] * s + f.v[q] * t + f.n[q] * e); nor.push(...N); uv1.push(x / SIZE, 1 - y / SIZE); uv.push(...U[j]); col.push(c.r, c.g, c.b); yuz.push(max(0, N[0] * SUN.x + N[1] * SUN.y + N[2] * SUN.z)); }); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
      if (Pc) { pah(put, f, w, h, Pc, k); continue; } sandik(put, f, w, h, f.n[1] > .5);
    }
    for (const [s0, t0, s1, t1] of parca) { const i = pos.length / 3; for (const [s, t] of [[s0, t0], [s1, t0], [s1, t1], [s0, t1]]) { const p = [0, 1, 2].map(j => f.o[j] + f.u[j] * s + f.v[j] * t); pos.push(...p); nor.push(...f.n); const [x, y] = spot(f, s, t); uv1.push(x / SIZE, 1 - y / SIZE); if (ONE.test(m)) uv.push(s, t); else uv.push(Math.sign(f.u[a]) * p[a] / k, Math.sign(f.v[b]) * p[b] / k); col.push(c.r, c.g, c.b); yuz.push(g); }
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  }
  const g = new T.BufferGeometry(); for (const [n, l, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['uv1', uv1, 2], ['color', col, 3], ['yuz', yuz, 1]]) g.setAttribute(n, new T.Float32BufferAttribute(l, s)); g.setIndex(idx); return g;
}
const at = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), B = (w, h, d) => new T.BoxGeometry(w, h, d), C = (r, l, n = 14, r2 = r) => new T.CylinderGeometry(r2, r, l, n);
function draw(w, h, f, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const rust = (g, w, h, n) => { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { g.globalAlpha = .2 + rnd() * .7; const s = rnd() * rnd() * 9 + .6; g.fillRect(rnd() * w, rnd() * h, s * (1 + rnd() * 2), s); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };

// Çarpışma kutularının kendisi: malzeme başına tek parça
function shells(scene, by, F) {
  scene.userData.zemin = [F.paint, F.pool];   // malzemenin dışında kalan dokular; harita sökülürken silinir
  for (const [k, list] of Object.entries(by)) { if (!list.length || k === 'gizli') continue; const own = k === 'zemin' || k === 'parke' || k === 'kar', m = new T.Mesh(geo(list), lit({ map: A[k], boy: A[k + '-nr'] && (ONE.test(k) ? 1.2 : TILE[k] || 1), sert: SERT[k] || 1, ...(A[k + '-nr'] && { normalMap: A[k + '-nr'], roughnessMap: A[k + '-nr'] }), roughness: k === 'boya' || k === 'trapez' || k === 'vagon' ? .5 : 1, metalness: k === 'sac' ? .12 : 0, envMapIntensity: k === 'sac' ? 1 : .55 }, own && F)); m.castShadow = !own; m.receiveShadow = true; scene.add(m); }
}
const signer = scene => (t, w, h, x, y, z, ry, c = '#e9e5d8', size = .7, note) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: draw(Math.round(w * 110), Math.round(h * 110), (g, W, H) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${H * size}px sans-serif`; g.fillText(t, W / 2, note ? H * .4 : H / 2, W * .96); if (note) { g.font = `600 ${H * .17}px sans-serif`; g.fillText(note, W / 2, H * .86, W); } rust(g, W, H, W * H / 90); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; m.renderOrder = 2; scene.add(m); };
/** Sahayı kurar; her karede çağrılacak canlandırmayı döndürür */
export function level(scene, weld) {
  if (MAP === 1) return kur({ T, scene, lit, isi: 2 * K * SEK, gun: SUNC.map(x => x * K), yon: SUN });
  lay(); seed = 5; if (MAP > 1) { const by = {}; for (const f of FACES) (by[kind(f.q)] ||= []).push(f); duvarlar({ T, scene, draw }, MAP); return [0, 0, kasaba, gar, kervan][MAP]({ T, scene, weld, draw, B, C, at, shells, by, BOXES, HALF, MAPS, MAP, A, sign: signer(scene), rust, rnd }); } const by = {}; for (const f of FACES) (by[kind(f.q)] ||= []).push(f);

  // ---- Zemin boyası ---- şeritler, taramalar, tekerlek izleri, yağ lekeleri, sayılar
  const px = 34, paint = draw(36 * px, 48 * px, (g, W, H) => {
    g.translate(W / 2, H / 2); g.scale(px, px); g.lineCap = 'butt'; const both = f => { for (const r of [0, PI]) { g.save(); g.rotate(r); f(); g.restore(); } };
    // yalnız iki yan koridorun çizgisi ve yarı alan numaraları: zemin askerin arkasında sakin kalır
    g.strokeStyle = 'rgba(226,214,180,.5)'; g.lineWidth = .12; both(() => { g.beginPath(); g.moveTo(-6.6, 0); g.lineTo(-6.6, 16.6); g.stroke(); });
    g.fillStyle = 'rgba(232,228,216,.5)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 2.1px sans-serif'; g.fillText('1', 0, 21.8); g.save(); g.rotate(PI); g.fillText('2', 0, 21.8); g.restore();
    g.fillStyle = 'rgba(196,92,30,.42)'; g.fillRect(-18, 20.15, 36, .22); g.fillStyle = 'rgba(52,116,176,.42)'; g.fillRect(-18, -20.37, 36, .22);
    g.setTransform(1, 0, 0, 1, 0, 0); rust(g, W, H, 5000);
  });
  // su birikintileri gökyüzünü yansıtır
  const pool = draw(1024, 1365, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.filter = 'blur(5px)'; g.fillStyle = '#fff'; const X = x => (x + 18) / 36 * W, Z = z => (z + 24) / 48 * H; for (const [x, z, r] of [[-4.6, 11.6, 1.25], [15.3, 14.6, 1.05]]) for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const a = rnd() * 7, d = rnd() * r * .8; g.beginPath(); g.ellipse(X(s * x + cos(a) * d), Z(s * z + sin(a) * d * .7), r * (.28 + rnd() * .4) * W / 36, r * (.2 + rnd() * .3) * W / 36, rnd() * 3, 0, 7); g.fill(); } }, false);
  shells(scene, by, { paint, pool });

  // ---- Ayrıntılar ---- hepsi tek parçada birleşir
  const p = [], dark = c => new T.Color(c).multiplyScalar(.82), glow = [], put = (g, m, c) => p.push([g, m, c]);
  for (const q of BOXES) {
    const w = q.b[0] - q.a[0], h = q.b[1] - q.a[1], d = q.b[2] - q.a[2], x = (q.a[0] + q.b[0]) / 2, y = (q.a[1] + q.b[1]) / 2, z = (q.a[2] + q.b[2]) / 2, L = w > d;
    if (q.g === 'dolu') {   // köşe direkleri, kuşaklar, kapı kilit çubukları
      const c = dark(q.c); for (const a of [-1, 1]) for (const b of [-1, 1]) { put(B(.16, h, .16), at(x + a * (w / 2 - .06), y, z + b * (d / 2 - .06)), c); for (const e of [-1, 1]) put(B(.2, .13, .2), at(x + a * (w / 2 - .075), y + e * (h / 2 - .06), z + b * (d / 2 - .075)), c); }
      for (const e of [-1, 1]) for (const a of [-1, 1]) { put(B(w, .12, .1), at(x, y + e * (h / 2 - .06), z + a * (d / 2 - .03)), c); put(B(.1, .12, d), at(x + a * (w / 2 - .03), y + e * (h / 2 - .06), z), c); }
      for (const s of [-1, 1]) put(L ? B(.02, h - .4, .05) : B(.05, h - .4, .02), at(L ? x + s * (w / 2 + .01) : x, y, L ? z : z + s * (d / 2 + .01)), c);
    } else if (q.g === 'cati' && q.a[1] < 4.5) { const c = dark(q.c); for (const a of [-1, 1]) { put(B(w, .14, .1), at(x, q.b[1] - .06, z + a * (d / 2 - .03)), c); put(B(.1, .14, d), at(x + a * (w / 2 - .03), q.b[1] - .06, z), c); for (const b of [-1, 1]) put(B(.12, 2.5, .12), at(x + a * (w / 2 - .05), q.a[1] - 1.25, z + b * (d / 2 - .05)), c); } const Y = q.a[1] - .05; put(B(1.3, .05, .12), at(x, Y, z), 0x55595b); glow.push([B(1.2, .03, .07), at(x, Y - .03, z), 0xffffff]); }
    else if (q.g === 'cati') { for (let i = -5; i <= 5; i += 2.5) put(B(w, .16, .1), at(x, q.a[1] - .08, z + i), 0x50565a); for (const a of [-1, 1]) put(B(.1, .2, d), at(x + a * (w / 2 - .05), q.a[1] - .1, z), 0x454b4f); for (const i of [-3.6, 0, 3.6]) { put(C(.16, .1, 14, .06), at(x, q.a[1] - .24, z + i), 0x3c4144); glow.push([C(.11, .03, 14), at(x, q.a[1] - .3, z + i), 0xffffff]); } }
    else if (q.m === 'metal') put(B(.24, .08, d), at(x, q.b[1] - .04, z), 0xd9d3c2);
  }
  // çevre duvarı: payeler ve harpuşta
  for (const s of [-1, 1]) {
    for (let z = -21; z <= 21; z += 6) if (Math.abs(z) > 6.4 || s < 0 && false) put(B(.06, 4.9, .5), at(s * 17.99, 2.45, z), 0xa39a88); for (let x = -15; x <= 15; x += 6) put(B(.5, 4.9, .06), at(x, 2.45, s * 23.99), 0xa39a88);
    put(B(1, .14, 49), at(s * 18.5, 5.05, 0), 0x9a917f); put(B(37, .14, 1), at(0, 5.05, s * 24.5), 0x9a917f);
  }
  susler(A, scene, weld, p, 'beton', { roughness: .9 }); scene.add(new T.Mesh(weld(glow), new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.75, 1.15), vertexColors: true })));

  // ---- Yazılar ---- konteyner numaraları, duvar işaretleri
  const sign = signer(scene);
  for (const s of [-1, 1]) { const r = s > 0 ? 0 : PI; sign('NOVA', 2.6, 1.3, s * -9.5 + s * 1.235, 1.45, s * 9, r + PI / 2, '#e9e5d8', .62); sign(s > 0 ? 'B' : 'A', 2.6, 2.6, s * 17.985, 2.6, s * 15, s > 0 ? -PI / 2 : PI / 2, '#e9e5d8', .95); }

  // ---- Uzak ---- istifler, köprü vinçler, gemi, ambar, bacalar
  const far = [], sacs = [], tint = [0xa9aba4, 0x9fa8a1, 0xb3ab9b, 0xa4a6a6, 0xaea697, 0x9ba19f]; const stack = (x, z, along, n) => { for (let i = 0; i < n; i++) { const c = tint[Math.floor(rnd() * 6)], g = along ? B(6.1, 2.55, 2.4) : B(2.4, 2.55, 6.1), u = g.attributes.uv; for (let j = 0; j < 24; j++) u.setXY(j, u.getX(j) * (j < 8 ? along ? 1.2 : 3 : j < 16 ? 1.2 : along ? 3 : 1.2), u.getY(j) * 1.25); sacs.push([g, at(x, 1.3 + i * 2.6, z), c]); } };
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) stack(s * (22 + (i % 2) * 2.6), -19 + i * 7.4, false, 2 + (i % 2)); for (let i = 0; i < 5; i++) stack(-15 + i * 7.2, s * (28.5 + (i % 2) * 2.6), true, 2 + (i % 2)); }
  const crane = (x, z, c, r) => { const M = new T.Matrix4().makeTranslation(x, 0, z).multiply(new T.Matrix4().makeRotationY(r)), a = (g, m, k = c) => far.push([g, M.clone().multiply(m), k]); for (const i of [-5, 5]) for (const k of [-6, 6]) a(B(.9, 26, .9), at(i, 13, k)); for (const k of [-6, 6]) { a(B(11, .9, .9), at(0, 10, k)); a(B(11, 1, 1), at(0, 25.6, k)); a(B(.4, 17.5, .4), at(0, 17.6, k, 0, 0, .57)); } for (const i of [-5, 5]) a(B(.9, .9, 12), at(i, 25.8, 0)); a(B(52, 1.5, 1.2), at(8, 27.2, -2)); a(B(52, 1.5, 1.2), at(8, 27.2, 2)); a(B(.8, 11, .8), at(-4, 33, 0)); a(B(30, .22, .22), at(11, 33.2, 0, 0, 0, -.36), 0x42474a); a(B(14, .22, .22), at(-10.5, 33.2, 0, 0, 0, .72), 0x42474a); a(B(5, 3, 4), at(-9, 29.4, 0), 0xb8b4a8); a(B(2.4, 2.2, 2.4), at(16, 25.2, 0), 0xb8b4a8); for (const k of [-1, 1]) a(B(.08, 9, .08), at(16, 20, k), 0x33373a); a(B(6, .6, 2.4), at(16, 15.4, 0), 0x3d4245); };
  crane(-14, -62, 0x96665c, -.5);
  // batıda gemi, güneyde ambar ve bacalar
  far.push([B(20, 13, 92), at(-66, 5, 8), 0x26323a], [B(20.2, 1.2, 92.2), at(-66, 11.8, 8), 0xb9b4a6], [B(17, 15, 12), at(-66, 19, 42), 0xd6d2c6], [B(19, 3, 8), at(-66, 27.5, 41), 0xe2ded2], [B(19.2, 1, 8.2), at(-66, 27.8, 41), 0x2a3338], [C(2.4, 9, 16), at(-68, 31, 47), 0x96665c], [C(2.45, 1.6, 16), at(-68, 33.4, 47), 0xe2ded2]); for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { const n = 1 + Math.floor(rnd() * 4); for (let j = 0; j < n; j++) sacs.push([B(5, 2.5, 6), at(-72 + k * 6, 13.6 + j * 2.6, -34 + i * 7), tint[Math.floor(rnd() * 6)]]); }
  far.push([B(46, 13, 20), at(8, 6.5, 62), 0x9b9280], [B(47, .8, 21), at(8, 13.3, 62), 0x5a5f60], [B(47, 3, 9), at(8, 14, 62), 0x6f7576]); for (const [x, z, h] of [[52, -28, 38]]) { far.push([C(1.7, h, 16, 1.15), at(x, h / 2, z), 0xa79a86], [C(1.25, 2.4, 16), at(x, h - 4, z), 0x9c7468], [C(1.25, 2.4, 16), at(x, h - 9, z), 0x9c7468]); }
  const town = [], panes = draw(128, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = ['#d2d2cc', '#d8d6ce', '#cccdc9', '#dcd8cc'][Math.floor(rnd() * 4)]; g.fillRect(x * 32 + 7, y * 32 + 8, 18, 15); g.fillStyle = '#e8e4da'; g.fillRect(x * 32 + 5, y * 32 + 24, 22, 2); } }); panes.wrapS = panes.wrapT = T.RepeatWrapping;
  for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI + rnd() * .2, d = 118 + rnd() * 34, w = 11 + rnd() * 13, h = 9 + rnd() * rnd() * 34, g = B(w, h, 12), u = g.attributes.uv; for (let j = 0; j < 24; j++) u.setXY(j, j > 7 && j < 16 ? .01 : u.getX(j) * Math.round(w / 11), j > 7 && j < 16 ? .01 : u.getY(j) * h / 12); town.push([g, at(sin(a) * d, h / 2 - .3, cos(a) * d, 0, a + (rnd() - .5) * .5), [0xb3a794, 0xa89a88, 0xbdb3a2, 0x9f9a92][i % 4]]); } scene.add(new T.Mesh(weld(town), new T.MeshLambertMaterial({ vertexColors: true, map: panes })));
  scene.add(new T.Mesh(weld(far), new T.MeshLambertMaterial({ vertexColors: true }))); scene.add(new T.Mesh(weld(sacs), new T.MeshLambertMaterial({ vertexColors: true, map: A.sac })));
  const ground = new T.Mesh(new T.CircleGeometry(185, 32).rotateX(-PI / 2), new T.MeshLambertMaterial({ color: 0x7d776a })); ground.position.set(.37, -.3, .23); scene.add(ground);

  // ---- Canlı ---- martılar, baca dumanı, lamba haleleri
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.1, 0, 0, .13, .5, .1, .05, 0, 0, -.1, .5, .1, .05, .55, .1, -.05, .5, .1, .05, 1.15, .02, .12, .55, .1, -.05], 3)); const wm = new T.MeshBasicMaterial({ color: 0x8d9aa5, side: T.DoubleSide }), gulls = Array.from({ length: 3 }, (_, i) => { const g = new T.Group(), l = new T.Mesh(wing, wm), r = new T.Mesh(wing, wm); r.scale.x = -1; g.add(l, r); scene.add(g); return { g, l, r, a: i * 1.1, d: 34 + i * 7, y: 26 + i % 3 * 5, s: .13 + i % 2 * .04 }; });
  const puff = draw(64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), smoke = []; for (const [x, y, z] of [[52, 38, -28]]) for (let i = 0; i < 7; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: puff, color: 0xcfc8bc, transparent: true, depthWrite: false })); scene.add(m); smoke.push({ m, x, y, z, k: i / 7 }); }
  for (const [x, y, z, s] of [[0, 3.6, 0, 1.5], [8.6, 2.4, 11.5, 1.5], [-8.6, 2.4, -11.5, 1.5], ...[-3.6, 0, 3.6].flatMap(k => [[15.9, 4.4, k, 1.1], [-15.9, 4.4, k, 1.1]])]) { const m = new T.Sprite(new T.SpriteMaterial({ map: puff, color: 0xffcf8a, transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending })); m.position.set(x, y - .06, z); m.scale.setScalar(s); scene.add(m); }
  return t => { for (const b of gulls) { const a = b.a + t * b.s; b.g.position.set(sin(a) * b.d, b.y + sin(t * .5 + b.a), cos(a) * b.d); b.g.rotation.y = a + PI / 2; b.g.rotation.z = .25; const f = sin(t * 5 + b.a * 3) * .5 * max(0, sin(t * .6 + b.a * 2) + .4) + .12; b.l.rotation.z = f; b.r.rotation.z = -f; } for (const s of smoke) { const k = (s.k + t * .035) % 1; s.m.position.set(s.x + k * 17, s.y + k * 9, s.z + k * 6); s.m.scale.setScalar(2.4 + k * 11); s.m.material.opacity = .42 * (1 - k) * Math.min(1, k * 8); } };
}
/** Gökyüzü küresi: hazır resmi yöne göre okur */
export const sky = () => new T.Mesh(new T.SphereGeometry(190, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { gok: { value: A.gok }, ters: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform sampler2D gok;uniform float ters;void main(){vec3 v=normalize(d);float e=asin(clamp(v.y,0.,1.))/1.5707963;gl_FragColor=vec4(texture2D(gok,vec2(atan(v.x,v.z)/6.2831853,pow(e,.6666667))).rgb,1.);\n// son işlem açıkken gök, ton eğrisinin tersiyle yazılır: ekranda aynı renk çıkar, güneşin çevresi gerçekten parlak olur\nif(ters>0.){vec3 y=clamp(mat3(0.64304, 0.05927, 0.00596, 0.31119, 0.93144, 0.06393, 0.04578, 0.00929, 0.93012)*gl_FragColor.rgb,0.,.965),a=.983729*y-1.,b=.432951*y-.0245786,c=.238081*y+.000090537;gl_FragColor.rgb=max(vec3(0.),mat3(1.76474, -0.14703, -0.03634, -0.67578, 1.16025, -0.16244, -0.08896, -0.01322, 1.19877)*((-b-sqrt(b*b-4.*a*c))/(2.*a)))*.6/ters;}\n#include <colorspace_fragment>\n}' }));

