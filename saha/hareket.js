// Hareket klipleri (klip.js: Quaternius Universal Animation Library, CC0) oyunun iskelet ölçülerine.
// Bütün işlevler saftır: aynı durum aynı duruşu verir (isabet bölgesi çizilen bedenle aynı kalır).
// Yerel eksen: x sağ, y yerden yükseklik, z ileri; metre.
import * as K from './klip.js';

const { atan2, floor, min, max, hypot } = Math;
export const E = { pel: 0, ch: 1, nk: 2, hd: 3, hipL: 4, kneeL: 5, footL: 6, ballL: 7, shL: 8, elL: 9, hL: 10, hipR: 11, kneeR: 12, footR: 13, ballR: 14, shR: 15, elR: 16, hR: 17 };
const N = K.EK, OLCEK = 1.08;   // klibin bacağı .828 m, oyununki .895 m
const lerp = (a, b, t) => a + (b - a) * t;
const ayikla = d => { const l = []; for (let f = 0; f < d.length / 3 / N; f++) { const p = []; for (let e = 0; e < N; e++) { const i = (f * N + e) * 3; p.push([d[i] / 1000 * OLCEK, (d[i + 1] / 1000 - .104) * OLCEK + .075, d[i + 2] / 1000 * OLCEK]); } l.push(p); } return l; };
const KLIP = {}; for (const k in K) if (k !== 'EK') KLIP[k] = ayikla(K[k]);

/** klibin u (0..1) anındaki 18 eklemi */
export function al(ad, u, dongu = false) {
  const l = KLIP[ad], n = l.length, x = dongu ? (u - floor(u)) * n : min(1, max(0, u)) * (n - 1), i = min(n - 1, floor(x)), j = dongu ? (i + 1) % n : min(n - 1, i + 1), t = x - i;
  return l[i].map((p, e) => { const q = l[j][e]; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; });
}

// gövde ölçüleri: omurga yönü, boyun ve baş yönü, omuz ve kalça dönüşü
const birim = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
export const govdeAl = p => ({ x: p[E.pel][0], y: p[E.pel][1], z: p[E.pel][2], bel: birim(p[E.pel], p[E.ch]), boyun: birim(p[E.ch], p[E.nk]), bas: birim(p[E.nk], p[E.hd]),
  omuz: atan2(p[E.shR][2] - p[E.shL][2], p[E.shR][0] - p[E.shL][0]), kalca: atan2(p[E.hipR][2] - p[E.hipL][2], p[E.hipR][0] - p[E.hipL][0]), yatis: atan2(p[E.hipR][1] - p[E.hipL][1], p[E.hipR][0] - p[E.hipL][0]) });

// yürüyüş döngüleri: sol ayağın yerde kaldığı pay (klibin bilek yüksekliğinden), ortalama kalça ve gövde
const DONGU = { yuru: ['Walk_Loop', 19 / 32], kos: ['Jog_Fwd_Loop', 7 / 32], depar: ['Sprint_Loop', 11 / 32], comel: ['Crouch_Fwd_Loop', 14 / 32] };
for (const k in DONGU) {
  const [ad, beta] = DONGU[k], n = KLIP[ad].length, ileri = u => { const p = al(ad, u, true); return p[E.footL][2] - p[E.pel][2]; }, z0 = ileri(0), z1 = ileri(beta), ort = [0, 1, 2].map(() => 0);
  let y = 0, omuz = 0, kalca = 0; for (let i = 0; i < n; i++) { const g = govdeAl(al(ad, i / n, true)); y += g.y / n; omuz += g.omuz / n; kalca += g.kalca / n; }
  DONGU[k] = { ad, beta, orta: (z0 + z1) / 2, yari: (z0 - z1) / 2, y, omuz, kalca };
}

/** döngünün evredeki gövdesi. Kalçanın yüksekliği döngü ortalamasıdır: inip kalkma oyunun kendi basışına kilitlenir (oyun.js bones) */
export function govde(k, evre) {
  const d = DONGU[k], g = govdeAl(al(d.ad, evre, true));
  g.y = d.y; g.omuz -= d.omuz; g.kalca -= d.kalca; return g;
}

/** sol ayak: basışta z 0..1 yere değişten kalkışa, savruluşta kalkıştan değişe. [ileri (basış yarısına oranla), bileğin yerdeki hâlinden yüksekliği, burun açısı]
 *  Basışta parmak yerde kalır, topuk bilek açısı kadar kalkar (klipte ayak yerden birkaç santim yukarıda süzülüyor) */
export function ayak(k, yerde, z) {
  const d = DONGU[k], oku = u => { const p = al(d.ad, u, true), f = p[E.footL], b = p[E.ballL]; return [(f[2] - p[E.pel][2] - d.orta) / d.yari, f[1] - .075, atan2(b[1] - f[1], b[2] - f[2]) + .54]; };
  const kalk = a => min(.11, max(0, -a) * .11);
  if (yerde) { const a = oku(z * d.beta)[2]; return [1 - 2 * z, kalk(a), a]; }
  const [n, y, a] = oku(d.beta + z * (1 - d.beta)), [, y0, a0] = oku(d.beta), [, y1, a1] = oku(0);
  // geriye savruluş sınırda donmasın: sert kırpma yerine yumuşak sıkıştırma (ayak klipteki gibi hep hareket eder)
  return [n < -1 ? -1 - .6 * Math.tanh((-1 - n) / .7) : min(1.35, n), max(0, y * .9 + lerp(kalk(a0) - y0 * .9, kalk(a1) - y1 * .9, z)) + .03 * min(1, 5 * z, 5 * (1 - z)), a];
}

/** koşma hızına göre döngü ağırlıkları: yürüyüş, koşu, depar, çömelik */
export function agirlik(hiz, c, yum) {
  const a = yum(2.2, 3.6, hiz), b = yum(5.4, 6.5, hiz);
  return [['yuru', (1 - a) * (1 - c)], ['kos', a * (1 - b) * (1 - c)], ['depar', b * (1 - c)], ['comel', c]].filter(x => x[1] > 1e-3);
}
