// Derbi: futbolcunun bedeni ve hareketi. Beden MakeHuman (CC0), koşu ve vuruş Carnegie Mellon hareket kayıtlarından.
// Kemiklerin dinlenme dönüşü sıfırdır: yüz +z, sol taraf +x, yukarı +y.
import * as T from '../saha/three.module.min.js';
const { min, max, abs, sin, cos, PI, floor, hypot } = Math, clamp = (x, a, b) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => k * k * (3 - 2 * k);
let D = null, IX = {}, parca = {}; const geos = {}, srgb = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
export async function load(url) {
  const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true); D = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
  const cut = (A, c) => { const r = new A(b, p, c); p += r.byteLength + (-r.byteLength & 3); return r; };
  for (const [ad, N, M] of D.parca) parca[ad] = { N, M, pos: cut(Int16Array, N * 3), nor: cut(Int8Array, N * 3), uv: cut(Uint16Array, N * 2), si: cut(Uint8Array, N * 4), sw: cut(Uint8Array, N * 4), col: cut(Uint8Array, N * 3), ix: cut(Uint16Array, M * 3) };
  for (const k of Object.values(D.klip)) { k.q = Float32Array.from(cut(Int16Array, k.n * D.kemik.length * 4), x => x / 32767); k.h = Float32Array.from(cut(Int16Array, k.n), x => x / 10000); }
  D.kemik.forEach((k, i) => { IX[k] = i; }); return D;
}
/** Bir futbolcunun bedeni tek parça çizilir: ortak gövde + kendi başı. lod 0 yakın, 1 uzak */
function beden(bas, gk, lod) {
  const key = bas + '|' + gk + '|' + lod; if (geos[key]) return geos[key]; const l = ['forma', 'kolluk', 'sort', 'corap', 'bot', 'ten', gk ? 'eldiven' : 'el', 'bas' + bas].map(k => parca[k + lod]); let N = 0, M = 0; for (const q of l) { N += q.N; M += q.M; }
  const g = new T.BufferGeometry(), pos = new Float32Array(N * 3), nor = new Int8Array(N * 3), uv = new Float32Array(N * 2), si = new Uint8Array(N * 4), sw = new Uint8Array(N * 4), col = new Float32Array(N * 3), ix = new Uint16Array(M * 3); let v = 0, t = 0;
  for (const q of l) { for (let i = 0; i < q.N * 3; i++) { pos[v * 3 + i] = q.pos[i] / 32767 * D.olcek; col[v * 3 + i] = srgb[q.col[i]]; } nor.set(q.nor, v * 3); for (let i = 0; i < q.N * 2; i++) uv[v * 2 + i] = q.uv[i] / 65535; si.set(q.si, v * 4); sw.set(q.sw, v * 4); for (let i = 0; i < q.M * 3; i++) ix[t * 3 + i] = q.ix[i] + v; v += q.N; t += q.M; }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(ix, 1)); return geos[key] = g;
}

// ---- Duruş ---- p.q: kemik başına dördey, p.h: kalça yüksekliği
const NB = 22, fresh = () => ({ q: new Float32Array(NB * 4), h: .95 }), A = fresh(), B = fresh();
function mixQ(o, i, a, ai, b, bi, k) { const d = a[ai] * b[bi] + a[ai + 1] * b[bi + 1] + a[ai + 2] * b[bi + 2] + a[ai + 3] * b[bi + 3], s = d < 0 ? -k : k; let l = 0; for (let j = 0; j < 4; j++) { o[i + j] = a[ai + j] * (1 - k) + b[bi + j] * s; l += o[i + j] ** 2; } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) o[i + j] *= l; }
function sample(o, name, u) { const c = D.klip[name]; let f = c.dongu ? (u - floor(u)) * c.n : clamp(u, 0, 1) * (c.n - 1); const a = floor(f) % c.n, b = c.dongu ? (a + 1) % c.n : min(a + 1, c.n - 1); f -= floor(f); for (let i = 0; i < NB; i++) mixQ(o.q, i * 4, c.q, (a * NB + i) * 4, c.q, (b * NB + i) * 4, f); o.h = lerp(c.h[a], c.h[b], f); }
function blend(a, b, k, only) { for (let i = 0; i < NB; i++) if (!only || only.has(i)) mixQ(a.q, i * 4, a.q, i * 4, b.q, i * 4, k); if (!only) a.h = lerp(a.h, b.h, k); }
const eu = new T.Euler(), qa = new T.Quaternion(), qb = new T.Quaternion();
/** Kemiğe ek dönüş (üst kemiğin ekseninde) */
function add(p, bone, x, y, z) { const i = IX[bone] * 4; qa.setFromEuler(eu.set(x, y, z)); qb.fromArray(p.q, i); qa.multiply(qb).toArray(p.q, i); }
/** Kemiğin dönüşünü büyütür ya da küçültür */
function scale(p, bone, k) { const i = IX[bone] * 4, w = clamp(abs(p.q[i + 3]), 0, 1), s = p.q[i + 3] < 0 ? -1 : 1, a = Math.acos(w), n = sin(a); if (n < 1e-4) return; const m = sin(a * k) / n * s; p.q[i] *= m; p.q[i + 1] *= m; p.q[i + 2] *= m; p.q[i + 3] = cos(a * k); }
// Elle kurulan duruşlar: kemik → [x, y, z]
const pose = (h, o) => { const p = fresh(); p.h = h; for (let i = 0; i < NB; i++) p.q[i * 4 + 3] = 1; for (const k in o) { qa.setFromEuler(eu.set(...o[k], 'YXZ')); qa.toArray(p.q, IX[k] * 4); } eu.order = 'XYZ'; return p; };
let P = null; const poses = () => P ||= {
  hazir: pose(.80, { bel: [.28, 0, 0], sirt: [.12, 0, 0], bas: [-.3, 0, 0], butL: [-.62, .1, .16], butR: [-.62, -.1, -.16], kavalL: [.95, 0, 0], kavalR: [.95, 0, 0], ayakL: [-.33, 0, 0], ayakR: [-.33, 0, 0], kolL: [-.35, 0, -.1], kolR: [-.35, 0, .1], onL: [-.7, 0, .1], onR: [-.7, 0, -.1] }),
  uzan: pose(.95, { bel: [-.1, 0, 0], sirt: [-.1, 0, 0], bas: [.05, 0, -.3], omuzL: [0, 0, .35], kolL: [-.2, 0, 1.95], onL: [-.1, 0, .25], omuzR: [0, 0, -.25], kolR: [-.35, 0, -2.0], onR: [-.15, 0, -.3], butL: [-.15, 0, -.1], kavalL: [.35, 0, 0], butR: [-.75, 0, -.25], kavalR: [1.25, 0, 0], ayakL: [.5, 0, 0], ayakR: [.4, 0, 0] }),
  yukari: pose(.97, { bel: [-.08, 0, 0], omuzL: [0, 0, .35], omuzR: [0, 0, -.35], kolL: [-.35, 0, 2.05], kolR: [-.35, 0, -2.05], onL: [-.1, 0, .2], onR: [-.1, 0, -.2], bas: [-.35, 0, 0], butL: [-.1, 0, 0], kavalL: [.3, 0, 0], butR: [-.9, 0, 0], kavalR: [1.3, 0, 0], ayakL: [.5, 0, 0], ayakR: [.4, 0, 0] }),
  tut: pose(.93, { bel: [.1, 0, 0], kolL: [-.7, .5, -.35], kolR: [-.7, -.5, .35], onL: [-1.15, -.5, -.2], onR: [-1.15, .5, .2], butL: [-.1, 0, .05], butR: [-.1, 0, -.05], kavalL: [.2, 0, 0], kavalR: [.2, 0, 0], ayakL: [-.1, 0, 0], ayakR: [-.1, 0, 0], bas: [-.1, 0, 0] }),
  kay: pose(.26, { kalca: [-.95, .25, 0], bel: [.25, 0, 0], sirt: [.25, 0, 0], bas: [.45, 0, 0], butR: [-.5, 0, 0], kavalR: [.12, 0, 0], ayakR: [.25, 0, 0], butL: [-.55, .5, .35], kavalL: [1.75, 0, 0], kolL: [.7, 0, .5], onL: [-.3, 0, 0], kolR: [-.2, 0, -.9], onR: [-.5, 0, 0] }),
  yer: pose(.17, { kalca: [1.42, 0, 0], bel: [-.1, 0, 0], bas: [-.5, .4, 0], kolL: [-1.5, 0, .9], onL: [-.9, 0, .2], kolR: [-1.3, 0, -.8], onR: [-1.1, 0, -.2], butL: [.05, 0, .18], kavalL: [.5, 0, 0], butR: [-.1, 0, -.1], kavalR: [.2, 0, 0], ayakL: [1, 0, 0], ayakR: [1, 0, 0] }),
  alcak: pose(.84, { bel: [.24, 0, 0], sirt: [.08, 0, 0], bas: [-.1, 0, 0], butL: [-.5, .08, .1], butR: [-.5, -.08, -.1], kavalL: [.8, 0, 0], kavalR: [.8, 0, 0], ayakL: [-.28, 0, 0], ayakR: [-.28, 0, 0], kolL: [-.1, 0, .35], kolR: [-.1, 0, -.35], onL: [-.8, 0, 0], onR: [-.8, 0, 0] }),
  karsi: pose(.79, { bel: [.34, 0, 0], sirt: [.14, 0, 0], bas: [-.32, 0, 0], butL: [-.72, .16, .26], butR: [-.5, -.16, -.22], kavalL: [1, 0, 0], kavalR: [.95, 0, 0], ayakL: [-.28, 0, 0], ayakR: [-.42, 0, 0], kolL: [-.15, 0, .62], kolR: [.05, 0, -.62], onL: [-.75, 0, .1], onR: [-.6, 0, -.1] }),
  ucak: pose(.95, { kolL: [0, 0, .85], kolR: [0, 0, -.85], bel: [.12, 0, 0], bas: [-.25, 0, 0] }),
  zafer: pose(.95, { kolL: [-.2, 0, 1.75], kolR: [-.2, 0, -1.75], onL: [-.25, 0, .15], onR: [-.25, 0, -.15], bel: [-.1, 0, 0], bas: [-.35, 0, 0] }),
  diz: pose(.50, { kalca: [-.12, 0, 0], butL: [.05, 0, .16], butR: [.05, 0, -.16], kavalL: [1.75, 0, 0], kavalR: [1.75, 0, 0], ayakL: [1, 0, 0], ayakR: [1, 0, 0], kolL: [0, 0, 1.5], kolR: [0, 0, -1.5], bel: [-.2, 0, 0], sirt: [-.15, 0, 0], bas: [-.35, 0, 0] }),
  uzgun: pose(.95, { bas: [.45, 0, 0], gogus: [.12, 0, 0], kolL: [-.6, .3, .9], kolR: [-.6, -.3, -.9], onL: [-1.9, 0, -.5], onR: [-1.9, 0, .5] }),
  bacak: pose(.90, { bel: [.15, 0, 0], butR: [-.95, 0, -.1], kavalR: [.35, 0, 0], butL: [-.25, 0, .05], kavalL: [.6, 0, 0], ayakL: [-.35, 0, 0], kolL: [-.3, 0, .55], kolR: [.35, 0, -.45] })
};
const names = s => new Set(s.split(' ').map(k => IX[k])); let UP = null;

/** s: { v: hız, yon: gidiş yönünün bakışa göre açısı, faz, iz (hareket adı), t (hareketin süresi), kol: sol/sağ, yuk: yükseklik 0..1, hazir, top } */
/** ad, kayıttaki temas yeri, sarma hızı (oran/s), oyundaki temas anı */
const KAYIT = { sut: ['sut', .44, 1.2, .185], pas: ['pas', .47, 1.45, .055], orta: ['orta', .45, 1.2, .135], plase: ['plase', .45, 1.2, .135], vole: ['sut', .44, 1.35, .085] };
const zarf = (t, a, L, c) => soft(clamp(t / a, 0, 1)) * soft(clamp((L - t) / c, 0, 1));
const kollar = (o, k) => { add(o, 'kolL', -.15 * k, 0, .8 * k); add(o, 'kolR', -.15 * k, 0, -.8 * k); };
export function posture(o, s, time) {
  UP ||= names('omuzL kolL onL elL omuzR kolR onR elR bel sirt gogus boyun bas'); const v = s.v, Q = poses(); let back = 0, turn = 0;
  if (v < .12) sample(o, 'dur', .5 - .5 * cos(time * .7 + s.tohum)); else {
    const c = v < 1.4 ? ['dur', 'yuru', v / 1.4] : v < 2.7 ? ['yuru', 'kos', (v - 1.4) / 1.3] : ['kos', 'hizli', clamp((v - 2.7) / .9, 0, 1)]; let a = s.yon || 0; if (abs(a) > 1.75) { back = 1; a -= Math.sign(a) * PI; } turn = clamp(a, -1.2, 1.2); const u = back ? 1 - s.faz : s.faz;
    sample(o, c[0], c[0] === 'dur' ? .3 : u); sample(B, c[1], u); blend(o, B, soft(c[2])); const k = clamp((v - 3.6) / 4, 0, 1); if (k > 0) { for (const b of ['butL', 'butR']) scale(o, b, 1 + .34 * k); for (const b of ['kavalL', 'kavalR']) scale(o, b, 1 + .16 * k); for (const b of ['onL', 'onR']) scale(o, b, 1 + .2 * k); add(o, 'bel', .16 * k, 0, 0); add(o, 'bas', -.14 * k, 0, 0); o.h -= .035 * k; }
  }
  if (s.hazir > 0) { blend(o, Q.hazir, s.hazir * (1 - clamp(v / 5, 0, 1) * .75)); }
  if (turn) { add(o, 'kalca', 0, turn, 0); add(o, 'bel', 0, -turn * .55, 0); add(o, 'gogus', 0, -turn * .45, 0); }
  const t = s.t; o.rx = o.rz = 0; o.dy = 0;
  if (s.koru) { const k = abs(s.koru), y = s.koru > 0 ? 'L' : 'R', e = s.koru > 0 ? 1 : -1; add(o, 'bel', .14 * k, 0, 0); add(o, 'kol' + y, .25 * k, 0, e * .95 * k); add(o, 'on' + y, -.35 * k, 0, 0); o.h -= .04 * k; } // topu saklarken kol rakibe açılır
  if (s.top_ && !s.iz) add(o, 'bas', .2 * clamp(1 - v / 7, .25, 1), 0, 0); // top ayaktayken göz topa iner
  switch (s.iz) {
    case 'sut': case 'pas': case 'orta': case 'plase': case 'vole': { // kayıt, temas anı oyundaki vuruş anına denk gelecek biçimde sarılır
      const [ad, m, hiz, tm] = KAYIT[s.iz], L = s.iz === 'pas' ? .42 : .56, k = soft(clamp(t / .06, 0, 1)) * soft(clamp((L - t) / .2, 0, 1)); sample(B, ad, m + (t - tm) * hiz * (t < tm ? 1.75 : 1)); if (s.iz === 'orta') { add(B, 'bel', -.14, 0, 0); add(B, 'kolL', 0, 0, .3); } if (s.iz === 'plase') { add(B, 'gogus', 0, .12, 0); } if (s.iz === 'sut') add(B, 'bel', .12 * (1 - clamp(t / .3, 0, 1)), 0, 0); if (tm > .12) { const w = sin(PI * clamp(t / tm, 0, 1)) * (s.iz === 'sut' ? 1 : .6); add(B, 'butR', .5 * w, 0, 0); add(B, 'kavalR', .55 * w, 0, 0); add(B, 'gogus', -.1 * w, 0, 0); } /* bacak geriye açılır */ if (s.kol < 0) mirror(B); blend(o, B, k); if (s.iz === 'vole') { o.rz = s.kol * .3 * k; add(o, 'kolL', 0, 0, .5 * k); add(o, 'kolR', 0, 0, -.5 * k); } break; }
    // --- çalımlar: gövde yalan söyler, ayak topun çevresinde çalışır (ayakYolu)
    case 'makas': { const w = sin(PI * 2 * clamp(t / .46, 0, 1)), k = zarf(t, .05, .46, .1); blend(o, Q.alcak, .55 * k); add(o, 'bel', .1 * k, s.kol * w * .34 * k, -s.kol * w * .3 * k); add(o, 'gogus', 0, s.kol * w * .22 * k, 0); add(o, 'bas', 0, -s.kol * w * .3 * k, 0); o.rz = -s.kol * w * .13 * k; kollar(o, .5 * k); break; }
    case 'yana': { const k = zarf(t, .05, .38, .14); blend(o, Q.alcak, .5 * k); add(o, 'bel', .06 * k, 0, s.kol * .26 * k); o.rz = s.kol * .17 * k; kollar(o, .6 * k); break; }
    case 'cekis': { const k = zarf(t, .06, .38, .14); blend(o, Q.alcak, .45 * k); add(o, 'bel', .22 * k, s.kol * .3 * k, 0); add(o, 'bas', .18 * k, 0, 0); kollar(o, .55 * k); break; }
    case 'acma': { const k = zarf(t, .05, .38, .16); add(o, 'bel', .24 * k, 0, 0); add(o, 'bas', -.14 * k, 0, 0); kollar(o, .3 * k); break; }
    case 'besli': { const k = zarf(t, .05, .38, .14), w = sin(PI * clamp(t / .3, 0, 1)); add(o, 'bel', .1 * k, -s.kol * .3 * w, s.kol * .2 * w); o.rz = s.kol * .14 * w; kollar(o, .45 * k); break; }
    case 'sahte': { // vurur gibi kurulur, ayak topun üstünde durur, gövde öbür yana döner
      const k = soft(clamp(t / .05, 0, 1)) * soft(clamp((.24 - t) / .1, 0, 1)); sample(B, 'sut', .27 + min(t, .11) * 1.35); if (s.kol < 0) mirror(B); blend(o, B, k); const q = zarf(t - .14, .08, .26, .12); blend(o, Q.alcak, .5 * q); add(o, 'bel', .1 * q, -s.kol * .3 * q, s.kol * .22 * q); kollar(o, .5 * q); break; }
    case 'omuz': { const k = zarf(t, .06, .42, .2); blend(o, Q.alcak, .35 * k); o.rz = -s.kol * .3 * k; add(o, 'bel', .16 * k, 0, 0); const y = s.kol > 0 ? 'L' : 'R', e = s.kol > 0 ? 1 : -1; add(o, 'omuz' + y, 0, 0, e * .2 * k); add(o, 'kol' + y, -.2 * k, 0, -e * .15 * k); add(o, 'on' + y, -.9 * k, 0, 0); break; }
    case 'sendele': { const k = zarf(t, .06, .42, .2), w = sin(t * 17); add(o, 'bel', .34 * k, 0, .12 * w * k); add(o, 'bas', -.18 * k, 0, 0); add(o, 'kolL', -.7 * k, 0, .75 * k + .2 * w * k); add(o, 'kolR', .35 * k, 0, -.75 * k + .2 * w * k); o.rz = .09 * w * k; o.h -= .05 * k; break; }
    case 'kars': { const k = soft(clamp(t / .16, 0, 1)); blend(o, Q.karsi, k * (v < .4 ? 1 : .62)); if (v >= .4) blend(o, Q.karsi, k * .7, UP); break; }
    case 'mudahale': blend(o, Q.bacak, soft(clamp(t / .09, 0, 1) * clamp((.45 - t) / .2, 0, 1))); break;
    case 'kay': { const k = soft(clamp(t / .13, 0, 1) * clamp((1.15 - t) / .3, 0, 1)); blend(o, Q.kay, k); break; }
    case 'dus': { const k = soft(clamp(t / .3, 0, 1) * clamp((1.5 - t) / .45, 0, 1)); blend(o, Q.yer, k); break; }
    case 'dal': { const k = soft(clamp(t / .12, 0, 1) * clamp((1.25 - t) / .4, 0, 1)); mixTo(B, Q.uzan); if (s.kol < 0) mirror(B); blend(o, B, k); const up = clamp(t / .24, 0, 1), air = sin(PI * clamp(t / .62, 0, 1)); o.rz = -s.kol * 1.42 * soft(up) * clamp((1.2 - t) / .4, 0, 1) * (1 - .28 * s.yuk); o.h = lerp(o.h, .24 + air * (.12 + s.yuk * .75), k); o.dy = s.kol * .3 * soft(up) * clamp((1.2 - t) / .4, 0, 1); break; }
    case 'yuksek': { const k = soft(clamp(t / .14, 0, 1) * clamp((.8 - t) / .25, 0, 1)); blend(o, Q.yukari, k); o.h += sin(PI * clamp(t / .6, 0, 1)) * .42 * s.yuk; break; }
    case 'kafa': { const w = clamp(t / .06, 0, 1) * clamp((.42 - t) / .25, 0, 1); add(o, 'bel', .32 * w, 0, 0); add(o, 'gogus', .16 * w, 0, 0); add(o, 'bas', .34 * w, 0, 0); kollar(o, .4 * w); break; }
    case 'at': { mixTo(B, Q.zafer); const k = clamp(t / .15, 0, 1) * clamp((.5 - t) / .25, 0, 1); blend(o, B, k, names('omuzR kolR onR')); add(o, 'kolR', (t - .2) * 5 * k, 0, 0); break; }
    case 'sevin': { const w = s.tarz % 4, k = clamp(t / .35, 0, 1); if (w === 0) { blend(o, Q.ucak, k, UP); add(o, 'bel', 0, 0, sin(time * 3) * .22 * k); } else if (w === 1 && t > 1 && t < 3.2) blend(o, Q.diz, soft(clamp((t - 1) / .25, 0, 1) * clamp((3.2 - t) / .3, 0, 1))); else if (w === 3) { blend(o, Q.zafer, k, UP); if (v < 1) o.h += abs(sin(time * 7)) * .22; } else { blend(o, Q.zafer, k, UP); add(o, 'kolR', sin(time * 9) * .35, 0, 0); } break; }
    case 'uzul': blend(o, Q.uzgun, soft(clamp(t / .6, 0, 1)), UP); break;
    case 'savus': blend(o, Q.ucak, clamp(t / .1, 0, 1) * clamp((.45 - t) / .2, 0, 1) * .7, UP); add(o, 'bel', 0, s.kol * .5 * sin(PI * clamp(t / .4, 0, 1)), 0); break;
  }
  if (s.top) blend(o, Q.tut, 1, v > .5 ? UP : null);
}
const mixTo = (a, b) => { a.q.set(b.q); a.h = b.h; };
const PAIR = ['omuz', 'kol', 'on', 'el', 'but', 'kaval', 'ayak', 'parmak']; const tmp = new Float32Array(NB * 4);
function mirror(p) { tmp.set(p.q); for (let i = 0; i < NB; i++) { const n = D.kemik[i], j = PAIR.includes(n.slice(0, -1)) ? IX[n.slice(0, -1) + (n.endsWith('L') ? 'R' : 'L')] : i; p.q[i * 4] = tmp[j * 4]; p.q[i * 4 + 1] = -tmp[j * 4 + 1]; p.q[i * 4 + 2] = -tmp[j * 4 + 2]; p.q[i * 4 + 3] = tmp[j * 4 + 3]; } }
/** Bir tam adım döngüsünde alınan yol (m) */
export const stride = v => v < 1.4 ? lerp(.8, 1.29, clamp(v / 1.4, 0, 1)) : v < 2.7 ? lerp(1.29, 2, (v - 1.4) / 1.3) : v < 3.6 ? lerp(2, 2.47, (v - 2.7) / .9) : 2.47 + (v - 3.6) * .33;

// ---- Forma ---- hepsi tek dokuda; başın rengi köşelerden gelir, kol ve bacak teni başınkiyle aynıdır (beden.py, BAS)
export const TEN = ['#e0ac85', '#cf9a72', '#7a4a2e', '#c48b62', '#eec3a0', '#d6a37c'], BOT = ['#f4f4f1', '#1a1b1f', '#e9e13c', '#e8502e', '#39b7d9', '#1a1b1f', '#f4f4f1', '#b7e04a', '#d43b6a', '#2a2d33'];
export function kit(k, no, name, i, gk) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.scale(2, 2); const R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, bot = k.bot || BOT[(i * 7 + 3) % 10];
  R(0, 0, 64, 64, TEN[i % 6]); R(64, 0, 64, 64, k.eldiven || '#dfe6ea'); R(128, 0, 64, 64, '#fff');
  // şort: yan şerit, paçada bant, solda numara
  const ek = (k.serit === k.sort ? k.forma : k.serit); for (const x of [0, 96]) { R(x, 96, 96, 128, k.sort); R(x, 194, 96, 5, ek); }
  R(272, 164, 96, 64, k.kol); R(352, 164, 7, 64, k.serit); R(272, 164, 3, 64, '#0000002e'); g.fillStyle = k.serit; g.fillRect(278, 164, 60, 4);
  // yüz: köşe renginin üstüne ince ayrıntı (kaş telleri, dudak çizgisi, sakal); beyaz yer olduğu gibi kalır
  { const [ex, ey, my, sac, sakal] = D.yuz[i % 6], X = x => 448 + x * 800, Y = y => 64 + (1.76 - y) * 640, rnd = q => { const a = Math.sin(q * 91.7) * 43758.5; return a - Math.floor(a); }; R(384, 64, 128, 128, '#fff'); g.lineCap = 'round'; for (const s of [-1, 1]) { g.strokeStyle = '#' + sac + 'c8'; g.lineWidth = 1.5; for (let j = 0; j < 70; j++) { const u = j / 69, bx = ex - .017 + u * .043, by = ey + .0165 + .0035 * Math.sin(min(1, u * 1.35) * 1.9) - .006 * max(0, u - .7) * 3 + (rnd(j) - .5) * .0045 * (1 - u * .6); g.beginPath(); g.moveTo(X(s * bx), Y(by)); g.lineTo(X(s * (bx + .005)), Y(by + .0028 - u * .003)); g.stroke(); } g.strokeStyle = '#1d120dcc'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(s * (ex - .0145)), Y(ey + .0015)); g.quadraticCurveTo(X(s * ex), Y(ey + .0088), X(s * (ex + .0165)), Y(ey + .001)); g.stroke(); } g.strokeStyle = '#4a1f1aa0'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(-.024), Y(my + .0005)); g.quadraticCurveTo(X(0), Y(my - .002), X(.024), Y(my + .0005)); g.stroke(); if (sakal) { g.fillStyle = '#' + sac; for (let j = 0; j < 1500 * sakal; j++) { const x = (rnd(j) - .5) * .13, y = my - .05 + rnd(j + .5) * .075; if (abs(x) < .025 && abs(y - my) < .006 || y > my + .008 && abs(x) < .008 && y > my + .02) continue; g.globalAlpha = .3; g.fillRect(X(x), Y(y), .8, .9); } g.globalAlpha = 1; } }
  R(200, 96, 56, 128, k.corap); R(200, 100, 56, 7, k.serit); R(200, 111, 56, 4, k.serit);
  // ayakkabı: burun, yan çizgi, bağcık, taban
  R(272, 96, 96, 64, bot); g.fillStyle = bot === '#1a1b1f' || bot === '#2a2d33' ? '#f2f2ee' : '#1a1b1f'; g.beginPath(); g.moveTo(296, 144); g.lineTo(306, 144); g.lineTo(326, 112); g.lineTo(316, 112); g.fill(); g.beginPath(); g.moveTo(312, 144); g.lineTo(320, 144); g.lineTo(337, 118); g.lineTo(329, 118); g.fill(); R(272, 147, 96, 13, '#ece9df'); R(272, 155, 96, 5, '#8d5a34');
  for (const x of [0, 256]) {
    R(x, 256, 256, 256, k.forma); g.fillStyle = k.serit; if (k.desen === 'cubuk') for (let j = 1; j < 6; j++) g.fillRect(x + 63.5 + j * 20, 256, 9, 256); else if (k.desen === 'kusak') { g.save(); g.beginPath(); g.rect(x, 256, 256, 256); g.clip(); g.translate(x + 128, 384); g.rotate(-.7); g.fillRect(-200, -20, 400, 40); g.restore(); } else if (k.desen === 'omuz') g.fillRect(x, 256, 256, 58); g.fillStyle = k.kol; g.fillRect(x, 256, 67, 72); g.fillRect(x + 189, 256, 67, 72); /* omuz ucu kolun rengindedir: dikiş düz çizgi olur */
    if (k.desen === 'cubuk') { R(x, 446, 256, 66, k.forma); R(x, 446, 256, 3, k.serit); } // etek düz: kalçada genişleyen yerde çubuklar yamulmaz
    g.strokeStyle = '#0000002a'; g.lineWidth = 1; R(x, 500, 256, 2, '#00000022');
    for (let j = 0; j < 128; j++) { g.fillStyle = j & 1 ? '#ffffff09' : '#0000000b'; g.fillRect(x, 256 + j * 2, 256, 1); } } // örgü
  g.fillStyle = k.kol; g.beginPath(); g.ellipse(128, 262, 26, 17, 0, 0, 7); g.fill(); g.fillStyle = k.kol; g.beginPath(); g.ellipse(384, 260, 27, 7, 0, 0, 7); g.fill(); // yaka
  g.textAlign = 'center'; g.fillStyle = k.yazi; g.strokeStyle = k.cizgi || k.forma; g.lineWidth = 7; g.lineJoin = 'round'; const T1 = (s, x, y, f, w) => { g.font = f; g.strokeText(s, x, y, w); g.fillText(s, x, y, w); }; T1(name.toLocaleUpperCase('tr').slice(0, 11), 384, 312, '800 19px Nova,sans-serif', 104); T1(no, 384, 398, '800 84px Nova,sans-serif', 92); T1(no, 154, 338, '800 24px Nova,sans-serif', 40); g.lineWidth = 3; g.fillStyle = k.sort === '#f3e7d3' || k.sort === '#f2f4ee' ? k.forma : '#ffffff'; g.font = '800 17px Nova,sans-serif'; g.fillText(no, 68, 184);
  g.fillStyle = k.serit; g.strokeStyle = k.cizgi || k.forma; g.beginPath(); g.moveTo(94, 322); g.lineTo(108, 322); g.lineTo(108, 332); g.quadraticCurveTo(107, 339, 101, 342); g.quadraticCurveTo(95, 339, 94, 332); g.closePath(); g.stroke(); g.fill(); // arma
  const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
let puruz = null; /** Parlaklık haritası: ten hafif nemli, kumaş mat, ayakkabı parlak */
function mat_(tex, plain) { if (plain) return new T.MeshLambertMaterial({ map: tex, vertexColors: true, side: T.DoubleSide }); if (!puruz) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), b = (x, y, w, h, r) => { g.fillStyle = `rgb(0,${r * 255 | 0},0)`; g.fillRect(x / 8, y / 8, w / 8, h / 8); }; b(0, 0, 512, 512, .86); b(0, 0, 64, 64, .56); b(128, 0, 64, 64, .6); b(272, 96, 96, 48, .42); puruz = new T.CanvasTexture(c); puruz.flipY = false; } return new T.MeshStandardMaterial({ map: tex, vertexColors: true, roughnessMap: puruz, roughness: 1, side: T.DoubleSide }); }

// ---- Temas ---- ayak ve el topa gerçekten uzanır: duruş kayıttan, son santimler iki kemikli çözümden gelir
/** Bu an hangi uzuv topa ne kadar uzanmalı: { ayak, el, tut } 0..1. p: karedeki futbolcu, b: top, own: top onda mı */
export function uzan(p, b, own) {
  const o = { ayak: 0, el: 0, tut: p.hold ? 1 : 0 }; if (p.hold) return o; const d = hypot(b.x - p.x, b.z - p.z), up = (k, t, len) => soft(clamp(t / k, 0, 1)) * (1 - soft(clamp((t - k) / len, 0, 1)));
  if (KAYIT[p.a]) { const T = KAYIT[p.a][3]; o.ayak = up(T * .95, p.at, .12); } else if (YOL[p.a]) o.ayak = 1; else if (p.a === 'mudahale') o.ayak = d < 1.5 ? up(.07, p.at, .3) : 0; else if (p.a === 'kay') o.ayak = d < 1.3 && p.at < .7 ? soft(clamp((1.3 - d) / .5, 0, 1)) : 0;
  else if (p.a === 'dal' || p.a === 'yuksek') o.el = p.at < .75 ? soft(clamp(1.5 - max(0, hypot(d, b.y - 1) - .9) / max(3, hypot(b.vx - p.vx, b.vz - p.vz)) / .16, 0, 1)) * clamp(p.at / .06, 0, 1) : 0;
  else if (!p.a || p.a === 'savus' || p.a === 'kars') { const rv = hypot(b.vx - p.vx, b.vz - p.vz); if (b.y < .75 && d < 1.05) o.ayak = soft(clamp((1.05 - d) / .38, 0, 1)) * (own ? 0 : clamp(rv / 3, 0, 1)); /* top ayaktayken temas anlıktır: Adam.dokun */ else if (p.gk && rv > 5) o.el = soft(clamp(1.5 - max(0, d - .7) / rv / .16, 0, 1)); }
  return o;
}
/** Çalımda topa göre ayağın yolu: t → [yan (1: s.kol yanı), sağa, yukarı, öne, ağırlık]; ölçü metre, öne = futbolcunun baktığı yön */
const daire = (u, r, h) => { const f = PI * (1 - u); return [cos(f) * -r, .1 + h * sin(PI * u), sin(f) * (r + .04)]; };
export const kemikNo = n => IX[n];
export const KAFA = .1; /** kafanın topa değdiği an: oyun.js wind() ile aynı */
const YOL = {
  makas: t => { const i = t < .22 ? 0 : 1, u = clamp((t - i * .22) / .2, 0, 1), [x, y, z] = daire(u, .24, .15); return [i ? -1 : 1, i ? -x : x, y, z, zarf(t - i * .22, .05, .23, .06)]; },
  yana: t => [-1, -.17, .09, 0, zarf(t, .03, .24, .1)], // öbür ayağın içi topu yana iter
  cekis: t => [1, 0, .25, .02, zarf(t, .05, .28, .1)], // taban topun üstünde
  acma: t => [1, 0, .08, -.16, zarf(t, .02, .16, .1)],
  besli: t => t < .11 ? [1, .15, .08, -.04, zarf(t, .02, .12, .05)] : [-1, -.13, .08, -.1, zarf(t - .11, .03, .16, .08)],
  sahte: t => t < .17 ? [1, .02, .24 - t * .5, -.06, zarf(t, .08, .18, .06)] : [1, .17, .09, 0, zarf(t - .17, .03, .17, .08)]
};
const V = () => new T.Vector3(), vA = V(), vB = V(), vC = V(), vH = V(), vK = V(), vP = V(), vT = V(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion();
/** Kemiği dünya ekseninde döndürür: 'a' yönü 'b' yönüne gelir */
function don(bone, a, b) { q1.setFromUnitVectors(a, b); bone.getWorldQuaternion(q2); bone.parent.getWorldQuaternion(q3).invert(); bone.quaternion.copy(q3.multiply(q1.multiply(q2))); bone.updateMatrixWorld(true); }
/** İki kemik: uç, hedefe k oranında gider; eklem 'kutup' yönüne bükülür */
function coz(b1, b2, b3, hedef, k, kutup) {
  b1.getWorldPosition(vH); b2.getWorldPosition(vK); b3.getWorldPosition(vA); const l1 = vH.distanceTo(vK), l2 = vK.distanceTo(vA); vT.copy(vA).lerp(hedef, k); vB.copy(vT).sub(vH); let d = vB.length(); const en = (l1 + l2) * .995; if (d > en) { d = en; } d = max(d, abs(l1 - l2) + .05); vB.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(max(0, l1 * l1 - x * x));
  vP.copy(vK).sub(vH).addScaledVector(kutup, .25); vP.addScaledVector(vB, -vP.dot(vB)); if (vP.lengthSq() < 1e-6) vP.copy(kutup); vP.normalize(); vC.copy(vH).addScaledVector(vB, x).addScaledVector(vP, h); vP.copy(vH).addScaledVector(vB, d);
  don(b1, vK.sub(vH).normalize(), vB.copy(vC).sub(vH).normalize()); b2.getWorldPosition(vK); b3.getWorldPosition(vA); don(b2, vA.sub(vK).normalize(), vB.copy(vP).sub(vK).normalize());
}

let fz = -1; /** Sol ayağın en önde olduğu adım anı, kayıttan ölçülür */
function faz1() { if (fz >= 0) return fz; const q = fresh(), v = new T.Vector3(), a = new T.Quaternion(), b = new T.Quaternion(); let en = -9; for (let i = 0; i < 48; i++) { sample(q, 'kos', i / 48); a.fromArray(q.q, IX.kalca * 4).multiply(b.fromArray(q.q, IX.butL * 4)); let z = v.set(0, -.42, 0).applyQuaternion(a).z; a.multiply(b.fromArray(q.q, IX.kavalL * 4)); z += v.set(0, -.42, 0).applyQuaternion(a).z; if (z > en) { en = z; fz = i / 48; } } return fz; }
export class Adam {
  /** bas: 0..5 baş ve ten, gk: eldivenli */
  constructor(tex, plain, bas = 0, gk = false) {
    this.bas = bas; this.gk = gk; this.lod = plain ? 1 : 0;
    this.bones = D.kemik.map(k => { const b = new T.Bone(); b.name = k; return b; }); D.kemik.forEach((k, i) => { const p = D.ust[i], a = D.yer[i], o = p < 0 ? [0, 0, 0] : D.yer[p]; this.bones[i].position.set(a[0] - o[0], a[1] - o[1], a[2] - o[2]); if (p >= 0) this.bones[p].add(this.bones[i]); });
    this.g = new T.Group(); this.eğ = this.tilt = new T.Group(); this.g.add(this.tilt); this.mesh = new T.SkinnedMesh(beden(this.bas, this.gk, this.lod), mat_(tex, plain)); this.mesh.add(this.bones[0]); this.tilt.add(this.mesh); this.g.updateMatrixWorld(true); this.mesh.bind(new T.Skeleton(this.bones)); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.p = fresh(); this.old = fresh(); this.first = true; this.faz = Math.random(); this.tohum = Math.random() * 9; this.u = { ayak: 0, el: 0, tut: 0, yan: 1, x: 0, y: 0, z: 0, ox: 0, oz: 0 };
  }
  /** Bir kare: s konum ve hareket, dt süre */
  draw(s, dt, time) {
    s.tohum = this.tohum; if (!this.first) { this.faz = (this.faz + s.v * dt / stride(s.v)) % 1; if (this.kay) { const k = this.kay * min(1, dt * 14); this.faz = (this.faz + k + 1) % 1; this.kay -= k; } } this.dokun(s, dt); s.faz = this.faz; posture(this.p, s, time); const p = this.p, o = this.old; if (this.first) { o.q.set(p.q); o.h = p.h; o.rz = 0; this.first = false; } blend(o, p, 1 - Math.exp(-24 * dt)); o.rz = lerp(o.rz, p.rz, 1 - Math.exp(-34 * dt)); o.dy = lerp(o.dy || 0, p.dy, 1 - Math.exp(-30 * dt));
    for (let i = 0; i < NB; i++) this.bones[i].quaternion.fromArray(o.q, i * 4); this.bones[0].position.set(0, 0, 0); this.mesh.position.y = 0; this.tilt.position.set(o.dy, o.h, 0); this.tilt.rotation.set(s.lean || 0, 0, o.rz + (s.roll || 0)); this.g.position.set(s.x, 0, s.z); this.g.rotation.y = s.yaw; if (s.b) this.temas(s, dt); this.bas_(s, dt);
  }
  /** Top ayaktayken her dokunuş: topun hızı ansızın değiştiyse ayak o an topa uzanır, adım da ona uyar */
  dokun(s, dt) {
    const b = s.b, e = this.tb ||= { x: 0, z: 0, k: 0, t: 0 }; if (!b) return; const f = hypot(b.vx - e.x, b.vz - e.z), d = hypot(b.x - s.x, b.z - s.z); e.x = b.vx; e.z = b.vz; e.t += dt;
    if (s.sahip && f > .7 && d < 1.1 && b.y < .6 && e.t > .1 && !s.iz) { e.t = 0; const yan = (b.x - s.x) * cos(s.yaw) - (b.z - s.z) * sin(s.yaw); e.yan = abs(yan) > .09 ? yan > 0 ? 1 : -1 : -(e.yan || 1); const h = faz1(), hedef = e.yan > 0 ? h : h + .5; let k = (hedef - this.faz) % 1; if (k > .5) k -= 1; if (k < -.5) k += 1; this.kay = clamp(k, -.1, .1); }
    e.k = s.sahip && !s.iz ? 1 - soft(clamp((e.t - .05) / .15, 0, 1)) : 0; if (s.sahip && !s.iz && s.u) s.u.ayak = max(s.u.ayak, e.k * soft(clamp((1.25 - d) / .4, 0, 1)));
  }
  /** Basan ayak yerde kalır: yere inen ayağın burnu o noktaya kilitlenir, beden üstünden geçer, ayak kalkınca bırakılır */
  bas_(s, dt) {
    const K = this.kilit ||= [{ k: 0 }, { k: 0 }], B = this.bones, ok = !s.iz && s.v > .9 && s.v < 9; if (!ok && K[0].k < .02 && K[1].k < .02) { K[0].on = K[1].on = 0; return; } this.g.updateMatrixWorld(true); const t = this.k1 ||= V(), h = this.k2 ||= V(), on = this.k3 ||= V(), y = [0, 0];
    ['L', 'R'].forEach((D, i) => { B[IX['parmak' + D]].getWorldPosition(t); y[i] = t.y; K[i].x1 = t.x; K[i].z1 = t.z; }); ['L', 'R'].forEach((D, i) => { const q = K[i], topta = this.u.ayak > .25 && (this.u.yan > 0) === (D === 'L'), yerde = ok && !topta && (y[i] < y[1 - i] + .015 || this.u.ayak > .25) && y[i] < .1, u = hypot(q.x1 - (q.x ?? 0), q.z1 - (q.z ?? 0));
      if (yerde && !q.on) { q.on = 1; q.x = q.x1; q.z = q.z1; q.k = 1; } else if (q.on && (!yerde && !(u < .3 && !topta && y[i] < .13 && this.u.ayak > .1) || u > .34)) q.on = 0; q.k = q.on ? 1 : q.k * Math.exp(-22 * dt); if (q.k < .03 || u > .6) { q.k = q.on ? q.k : 0; return; } if (u < .004) return; const ay = B[IX['ayak' + D]]; ay.getWorldPosition(h); h.x += q.x - q.x1; h.z += q.z - q.z1; coz(B[IX['but' + D]], B[IX['kaval' + D]], ay, h, q.k, on.set(sin(s.yaw), .2, cos(s.yaw))); });
  }
  /** s.b: top, s.u: uzan() sonucu */
  temas(s, dt) {
    const u = this.u, w = s.u, B = this.bones, b = s.b, f = 1 - Math.exp(-45 * dt), sy = sin(s.yaw), cy = cos(s.yaw), vurdu = KAYIT[s.iz] ? KAYIT[s.iz][3] : 0, yol = YOL[s.iz] && YOL[s.iz](s.t); if (yol) w.ayak = yol[4];  for (const k of ['ayak', 'el', 'tut']) u[k] = lerp(u[k], w[k], w[k] > u[k] ? k === 'el' ? 1 - Math.exp(-70 * dt) : f : 1 - Math.exp(-14 * dt));
    if (!(vurdu && s.t > vurdu + .02) && hypot(b.x - s.x, b.z - s.z) < 2.6) { u.x = b.x - s.x; u.y = b.y; u.z = b.z - s.z; } // vuruştan sonra ayak, topun durduğu yerde kalır
    const X = s.x + u.x, Z = s.z + u.z, yan = (u.x * cy - u.z * sy); if (yol || w.ayak < .05 || abs(yan) > .2) u.yan = yol ? yol[0] * s.kol : s.sahip && !s.iz && this.tb && this.tb.yan ? this.tb.yan : s.iz && s.iz !== 'mudahale' && s.iz !== 'kars' && s.iz !== 'savus' ? s.iz === 'kay' ? -1 : -s.kol : yan > 0 ? 1 : -1;
    if (s.iz === 'kafa') { // alın topa gider: beden zıplar ve eğilir; topu geçtikten sonra yerine döner
      const ud = hypot(b.x - s.x, b.z - s.z); if (s.t < .034 || !this.kizle && !this.kbit) { this.kizle = 1; this.kbit = 0; this.kd = 9; } if (this.kizle && (s.t > KAFA + .05 || ud > this.kd + .02)) { this.kizle = 0; this.kbit = 1; } this.kd = min(this.kd, ud); const tak = this.kizle || s.t < KAFA; const k = this.kf = lerp(this.kf || 0, tak ? 1 : 0, 1 - Math.exp(-(tak ? 70 : 9) * dt)); if (this.kizle) { this.kx = b.x - s.x; this.ky = b.y; this.kz = b.z - s.z; } this.g.updateMatrixWorld(true); const h = this.h1 ||= V(), a = this.h2 ||= V(); B[IX.bas].getWorldPosition(h); a.set(0, .13, .1); h.copy(B[IX.bas].localToWorld(a)); const hx = s.x + this.kx - h.x, hy = this.ky - h.y, hz = s.z + this.kz - h.z, r = hypot(hx, hy, hz) || 1, ek = clamp(r - .1, 0, .8) * k / r; this.tilt.position.x += (hx * cy - hz * sy) * ek * .55; this.tilt.position.z = (hx * sy + hz * cy) * ek * .55; this.tilt.position.y += max(-.16, hy * ek);
      this.g.updateMatrixWorld(true); h.copy(B[IX.bas].localToWorld(a.set(0, .13, .1))); const p = B[IX.bel].getWorldPosition(a), q = this.h3 ||= V(); q.set(lerp(h.x, s.x + this.kx, k) - p.x, lerp(h.y, this.ky, k) - p.y, lerp(h.z, s.z + this.kz, k) - p.z).normalize(); h.sub(p).normalize(); q.lerp(h, .25).normalize(); don(B[IX.bel], h, q); return; } this.kf = this.kizle = this.kbit = 0;
    if (max(u.ayak, u.el, u.tut) < .02) return; const d = hypot(u.x, u.z) || 1;
    // yetişmeyen ayak için beden topa doğru eğilir ve alçalır
    const D = u.yan > 0 ? 'L' : 'R', but = B[IX['but' + D]], kav = B[IX['kaval' + D]], ay = B[IX['ayak' + D]]; if (u.ayak > .02) { const ek = clamp(d - .5, 0, .6) * u.ayak, lx = u.x / d * ek, lz = u.z / d * ek; this.tilt.position.x += lx * cy - lz * sy; this.tilt.position.z = lx * sy + lz * cy; this.tilt.position.y -= ek * .28; }
    this.g.updateMatrixWorld(true); const on = this.on ||= V();
    if (u.ayak > .02) { const h = this.h1 ||= V(); but.getWorldPosition(h); const hx = X - h.x, hz = Z - h.z, hd = hypot(hx, hz) || 1; if (yol) { const sx = yol[1] * s.kol; h.set(X + sx * cy + yol[3] * sy, max(.075, yol[2]), Z - sx * sy + yol[3] * cy); } else h.set(X - hx / hd * .17, max(.075, u.y - .02), Z - hz / hd * .17); coz(but, kav, ay, h, u.ayak, on.set(sy, .2, cy)); }
    // uçan kalecinin eli yetişmiyorsa beden de topa doğru kayar: omuzdan topa uzaklık kol boyunu aşan kadar
    if (u.el > .02 && (s.iz === 'dal' || s.iz === 'yuksek')) { const h = this.h2 ||= V(), g = this.h3 ||= V(); B[IX.kolL].getWorldPosition(h); B[IX.kolR].getWorldPosition(g); h.add(g).multiplyScalar(.5); const hx = X - h.x, hy = u.y - h.y, hz = Z - h.z, r = hypot(hx, hy, hz) || 1, ek = clamp(r - .56, 0, .75) * u.el / r; this.tilt.position.x += (hx * cy - hz * sy) * ek; this.tilt.position.z = (hx * sy + hz * cy) * ek; this.tilt.position.y = max(.2, this.tilt.position.y + hy * ek); this.g.updateMatrixWorld(true); }
    const e = max(u.el, u.tut); if (e > .02) for (const [K, q] of [['L', 1], ['R', -1]]) { const h = this.h1 ||= V(), kol = B[IX['kol' + K]], o2 = B[IX['on' + K]], el = B[IX['el' + K]]; kol.getWorldPosition(h); const hx = X - h.x, hy = u.y - h.y, hz = Z - h.z, hd = hypot(hx, hy, hz) || 1, g = u.tut > u.el ? .1 : .07; h.set(X - hx / hd * .1 + cy * q * g, u.y - hy / hd * .1, Z - hz / hd * .1 - sy * q * g); coz(kol, o2, el, h, e, on.set(cy * q * .8, -.8, -sy * q * .8)); }
  }
  malzeme(plain) { const m = this.mesh.material; this.mesh.material = mat_(m.map, plain); m.dispose(); }
  /** 0 yakın, 1 uzak */
  ayrinti(l) { if (l !== this.lod) { this.lod = l; this.mesh.geometry = beden(this.bas, this.gk, l); } }
  at(bone, v) { return this.bones[IX[bone]].getWorldPosition(v); }
  skin(tex) { const m = this.mesh.material; if (m.map && m.map !== tex) m.map.dispose(); m.map = tex; m.needsUpdate = true; }
}
