// Saha: bombalar. Üçü de gerçek boyda: çelik gövdeli el bombası (emniyet kolu, halka, dikiş), delikli gövdeli flaş, boyalı sis kutusu.
// Ölçüler elin duruşlarına uyar (yapim/el): gövde yarıçapları eski modellerle aynıdır.
import * as T from './three.module.min.js';
const { PI, sin, cos } = Math;
const at = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), C = (r, l, n = 20, r2 = r) => new T.CylinderGeometry(r2, r, l, n), B = (w, h, d) => new T.BoxGeometry(w, h, d), torna = (P, n = 28) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n);
const CELIK = 0xa2a6a8, KOYU = 0x3b3f40, PIRINC = 0xb99a55;
/** Şerit: noktalar boyunca kıvrılan sac (emniyet kolu) */
function sac(P, w, k = .0011) {
  const v = [], n = [], x = []; P.forEach(([y, z, e = 1], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ny = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const [s, d] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { v.push(s * w * e / 2, y + ny * k * d, z + nz * k * d); n.push(s * .35, ny * (d ? 1 : -1), nz * (d ? 1 : -1)); } if (i) { const q = i * 4, r = q - 4; for (let j = 0; j < 4; j++) { const m = (j + 1) % 4; x.push(r + j, r + m, q + m, r + j, q + m, q + j); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(x); return g;
}
function resim(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t; }
let s0 = 11; const rnd = () => (s0 = s0 * 16807 % 2147483647) / 2147483647;
/** Boya: ton farkı, dökülme, sürtünme izi */
function boya(g, w, h, taban, alt) {
  g.fillStyle = taban; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h, r = 12 + rnd() * 46, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rnd() < .6 ? '0,0,0' : '255,255,230'},.1)`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,240'},${rnd() * .13})`; g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
  for (let i = 0; i < 46; i++) { g.fillStyle = alt; g.globalAlpha = .35 + rnd() * .5; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, .8 + rnd() * 3.4, .6 + rnd() * 1.8, rnd() * 6, 0, 7); g.fill(); } g.globalAlpha = 1;
}
const yazi = (g, m, x, y, b, c) => { g.font = `700 ${b}px "Barlow Condensed",Arial Narrow,sans-serif`; g.fillStyle = c; g.textAlign = 'center'; g.fillText(m, x, y); };
let hazir = null;
/** weld: gorunum.js'in geometri birleştiricisi. Çıktı: üç bombanın parçaları [geometri, malzeme] */
export function bombalar(weld) {
  if (hazir) return hazir; const mad = new T.MeshStandardMaterial({ vertexColors: true, roughness: .36, metalness: .75 }), govde = (map, r = .55, k = .15) => new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: .5, roughness: r, metalness: k });
  const halka = (x, y, z, ry) => [[new T.TorusGeometry(.0115, .0011, 8, 26), at(x, y, z, 0, ry), CELIK], [C(.0012, .026, 8), at(x * .35, y + .0105, z * .35, ry ? PI / 2 : 0, 0, ry ? 0 : PI / 2), CELIK]];
  // el bombası
  const P = []; for (let i = 0; i <= 22; i++) { const a = -PI / 2 + i / 22 * (PI - .38), r = .0312 * cos(a), y = -.0165 + .0318 * sin(a); P.push([Math.max(.0004, r), y]); } P.splice(12, 0); const el = torna(P, 40), boyaE = resim(512, 256, (g, w, h) => { boya(g, w, h, '#515a38', '#8d8f86'); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * .5 - 2, w, 4); g.fillStyle = 'rgba(255,255,220,.13)'; g.fillRect(0, h * .5 + 2, w, 2); for (const x of [.25, .75]) { yazi(g, 'EL BOMBASI', w * x, h * .3, 21, '#d8b93f'); yazi(g, 'PARÇA TESİRLİ', w * x, h * .4, 15, '#d8b93f'); yazi(g, 'PN-07  3-26', w * x, h * .66, 14, '#cbb866'); } });
  const elM = [[torna([[.0145, .009], [.0155, .012], [.0155, .0165], [.012, .018], [.0112, .031], [.0125, .032], [.0125, .037], [.0004, .037]]), at(0, 0, 0), 0x6d7168], [B(.0135, .0125, .02), at(0, .0425, .002), KOYU], [C(.003, .017, 12), at(0, .0445, .0095, 0, 0, PI / 2), CELIK], [sac([[.049, -.008, .8], [.0505, .002], [.05, .011], [.044, .0185], [.034, .0225], [.02, .027], [.004, .0322], [-.012, .0338], [-.026, .0325], [-.034, .0302, .7]], .0125), at(0, 0, 0), 0x7c8078], [sac([[.0515, -.005, .45], [.052, .002, .45], [.0515, .009, .45]], .0125, .0006), at(0, 0, 0), 0x5b5f58], ...halka(-.0195, .0335, -.003, 0), [new T.TorusGeometry(.0138, .0009, 6, 24, 5), at(0, .0245, 0, PI / 2), PIRINC]];
  // flaş: altıgen kapaklar, delikli boru, içte koyu gövde
  const kapak = (y, h) => [C(.0235, h, 6), at(0, y, 0), 0x5b6165], pah = (y, u) => [C(u > 0 ? .0235 : .019, .0025, 6, u > 0 ? .019 : .0235), at(0, y, 0), 0x70767a];
  const boru = torna([[.0184, -.04], [.0184, .032]], 32), boyaF = resim(512, 256, (g, w, h) => { boya(g, w, h, '#8a9094', '#c9cccd'); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = (i + (j % 2) * .5 + .25) / 6 * w, y = h * (.16 + j * .225), q = g.createRadialGradient(x - 2, y - 3, 3, x, y, 17); q.addColorStop(0, '#07090a'); q.addColorStop(.8, '#111516'); q.addColorStop(.86, '#d3d7d8'); q.addColorStop(1, 'rgba(120,126,130,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, 17, 20, 0, 0, 7); g.fill(); } g.fillStyle = '#2f8f96'; g.fillRect(0, h * .475, w, 9); });
  const flM = [kapak(-.0445, .009), pah(-.0502, -1), pah(-.0388, 1), kapak(.036, .008), pah(.0308, -1), pah(.0412, 1), [C(.0105, .012, 20), at(0, .048, 0), KOYU], [B(.013, .012, .019), at(0, .0585, .001), 0x4a4f50], [C(.0028, .016, 12), at(0, .0605, .0085, 0, 0, PI / 2), CELIK], [sac([[.0652, -.008, .8], [.0665, .002], [.066, .01], [.06, .0165], [.05, .021], [.035, .0262], [.015, .0272], [-.012, .0268], [-.03, .026, .7]], .0118), at(0, 0, 0), 0xa9adaa], ...halka(-.0185, .0505, -.003, 0)];
  // sis kutusu
  const kutu = torna([[.0004, -.05], [.0222, -.05], [.0236, -.0485], [.0236, -.0465], [.0228, -.0455], [.0228, .036], [.0236, .037], [.0236, .039], [.0215, .0405], [.0004, .0405]], 36), boyaS = resim(512, 256, (g, w, h) => { boya(g, w, h, '#7d857c', '#b9bdb8'); g.fillStyle = '#d9ddd6'; g.fillRect(0, h * .3, w, h * .1); g.fillStyle = 'rgba(0,0,0,.4)'; for (const y of [.1, .9]) g.fillRect(0, h * y, w, 2); for (const x of [.25, .75]) { yazi(g, 'SİS', w * x, h * .6, 44, '#e8ebe4'); yazi(g, 'BEYAZ DUMAN', w * x, h * .72, 17, '#e8ebe4'); } });
  const siM = [...[0, 1, 2, 3].map(i => [C(.0032, .0008, 12), at(cos(i * PI / 2 + .78) * .0155, .0408, sin(i * PI / 2 + .78) * .0155), 0x0c0d0d]), [C(.0105, .012, 20), at(0, .0465, 0), KOYU], [B(.013, .013, .019), at(0, .0585, .001), 0x4a4f50], [C(.0028, .016, 12), at(0, .061, .0085, 0, 0, PI / 2), CELIK], [sac([[.0657, -.008, .8], [.067, .002], [.0665, .01], [.0605, .0165], [.051, .0208], [.041, .0247], [.02, .0262], [-.01, .0262], [-.028, .0256, .7]], .0118), at(0, 0, 0), 0x8d928a], ...halka(-.0185, .0515, -.003, 0)];
  return hazir = [[[el, govde(boyaE)], [weld(elM), mad]], [[boru, govde(boyaF, .4, .5)], [weld(flM), mad]], [[kutu, govde(boyaS, .5, .25)], [weld(siM), mad]]];
}
