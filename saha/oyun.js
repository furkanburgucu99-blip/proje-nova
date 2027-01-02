import * as H_ from './hareket.js?v=3';
// Saha: oyunun çekirdeği. Harita, hareket fiziği, isabet bölgeleri, silahlar, botlar ve maç kuralları.
// Çizim ve ağ bilmez; node içinde de çalışır. Metre, saniye, radyan. Bakış 0 iken yön −z.
import { INCE } from './ince.js?v=1';
import { DOLGU } from './dolgu.js?v=1';
export { DOLGU };
export const { PI, sin, cos, abs, min, max, hypot, sqrt, atan2, floor, random } = Math;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrap = a => a - 2 * PI * Math.round(a / (2 * PI));
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vec = { add, sub, dot, len, unit, cross };
export const look = (yaw, pitch) => [-sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)];

// ---- Haritalar ---- Liman'ın iki yarısı birbirinin 180° dönmüş hâli, Fabrika'nınki aynadaki görüntüsü: iki takım da eşit saha görür
/** Seçili haritanın yarı eni ve yarı boyu (m); pickMap değiştirir */
export const HALF = [18, 24];
// kutu: { a, b, m: malzeme, c: boya rengi, g: çizim türü }. Sac kutular boyalı konteyner parçalarıdır.
const liman = () => {
  const l = [], one = (x, z, w, d, h, m, y = 0, c, g) => l.push({ a: [x - w / 2, y, z - d / 2], b: [x + w / 2, y + h, z + d / 2], m, c, g }), two = (x, z, ...r) => { one(x, z, ...r); one(-x, -z, r[0], r[1], r[2], r[3], r[4], IKI[r[5]] || r[5], r[6]); };
  // iki yarı iki ayrı renktir: oyuncu nerede olduğunu konteynerden anlar. Turuncu ve mavi yalnız takımlarındır
  const KOYU = 0x7f9186, ACIK = 0x94a398, KUM = 0xb3a78f, KUM2 = 0xc0b6a2, GRI = 0xa3a8a7, IKI = { [KOYU]: KUM, [ACIK]: KUM2 }, W = 2.44, T = .08;
  // içinden geçilen konteyner: iki yan sac, çatı, tahta taban
  const tunnel = (x, z, y, c, gap) => { one(x, z, 6.2, W, .1, 'sac', y + 2.5, c, 'cati'); one(x, z, 6.2, W - 2 * T, .05, 'tahta', y); for (const s of [-1, 1]) { const q = z + s * (W - T) / 2; if (!gap) one(x, q, 6.2, T, 2.5, 'sac', y, c); else { one(x - s * 1.4, q, 3.4, T, 2.5, 'sac', y, c); one(x + s * 2.6, q, 1, T, 2.5, 'sac', y, c); } } };
  l.push({ a: [-40, -1, -40], b: [40, 0, 40], m: 'zemin' });
  two(18.5, 0, 1, 50, 5, 'duvar'); two(0, 24.5, 36, 1, 5, 'duvar');
  // orta: yükleme rampası ve üstünde yan kapıları açık konteyner
  one(0, 0, 8, 5, 1.2, 'beton'); for (let i = 0; i < 3; i++) two(4.2 + .4 * i, 0, .4, 3, .9 - .3 * i, 'beton');
  tunnel(0, 0, 1.2, KUM, true);
  // yan yükselti: çatılı ambar sundurması
  two(16, 0, 4, 12, 1.8, 'beton'); for (let i = 0; i < 5; i++) two(16, 6.2 + .4 * i, 2.6, .4, 1.5 - .3 * i, 'beton');
  two(14.1, 1.5, .2, 5, .95, 'metal', 1.8); two(15.9, 0, 4.2, 12.4, .14, 'sac', 4.7, GRI, 'cati'); for (const z of [-5.8, 5.8]) two(14.15, z, .2, .2, 2.9, 'direk', 1.8);
  // konteyner koridoru: üst üste iki dolu, karşısında içinden geçilen
  two(-9.5, 9, W, 6.2, 2.6, 'sac', 0, KOYU, 'dolu'); two(-9.5, 9, W, 6.2, 2.6, 'sac', 2.6, ACIK, 'dolu');
  for (const s of [-1, 1]) tunnel(8.6 * s, 11.5 * s, 0, s > 0 ? ACIK : KUM2);
  // siperler
  for (const y of [0, 1.15]) two(1.2, 9.6, 1.3, 1.3, 1.15, 'sandik', y); two(2.8, 9.4, 1.9, .6, 1.3, 'beton', 0, 0, 'bariyer'); two(7.4, 5.2, .6, 4, 1.3, 'beton', 0, 0, 'bariyer'); two(13.9, 12.6, W, 3, 2.6, 'sac', 0, KOYU, 'dolu'); two(-13.4, 15.6, 3, .6, 1.3, 'beton', 0, 0, 'bariyer');
  two(-3.6, 15.5, 1.3, 1.3, 1.15, 'sandik'); two(-2.3, 15.5, 1.3, 1.3, 1.15, 'sandik'); two(-2.95, 15.5, 1.3, 1.3, 1.15, 'sandik', 1.15);
  two(-9.5, 13.4, 1.3, 1.3, 1.15, 'sandik'); two(-7.6, 4.4, 1.3, 1.3, 1.15, 'sandik');
  two(-5.2, 9.2, 6.2, W, 2.6, 'sac', 0, ACIK, 'dolu');
  // yan koridorların ortası: baştan başa görüşü keser, çatışma yakın ve iki yanından dolaşılır olur
  for (const x of [7.35, 8.65]) for (const y of [0, 1.15]) two(x, 1, 1.3, 1.3, 1.15, 'sandik', y);
  for (const y of [0, 1.15]) { two(4.6, 14.2, 1.3, 1.3, 1.15, 'sandik', y); two(5.9, 14.2, 1.3, 1.3, 1.15, 'sandik', y); }
  // rampadan doğma çıkışlarına bakışı keser: doğar doğmaz ölme payı ölçülerek yerleştirildi
  // doğma yerlerini rakip yarıdan saklayan sıra
  two(-10.6, 18.6, 6.2, W, 2.6, 'sac', 0, ACIK, 'dolu'); two(2.2, 18.6, 6.2, W, 2.6, 'sac', 0, KOYU, 'dolu'); two(2.2, 18.6, 6.2, W, 2.6, 'sac', 2.6, ACIK, 'dolu'); two(12.6, 18.6, 6.2, W, 2.6, 'sac', 0, ACIK, 'dolu');
  return l;
};
/* Fabrika: batıda bahçe, ortada iki ucu kapılı beton yol, doğuda bina. Binanın ortası galerili lobi, bir kanadı yemekhane, öbür kanadı üretimdir; iki kanadın
   çarpışma kutuları aynadaki gibi aynı, görünüşleri ayrıdır. Dış görünüş OpenStreetMap'teki bina izinden ve herkese açık karelerden esinlenir, üretim yerleşimi
   kurgusaldır. Görüntüsünün tamamı yapim/fabrika.py ile hazırlanır; g: oradaki parçanın adı */
const fabrika = () => {
  const l = [], one = (x, z, w, d, h, m, g, y = 0) => l.push({ a: [x - w / 2, y, z - d / 2], b: [x + w / 2, y + h, z + d / 2], m, g }), two = (x, z, ...r) => { one(x, z, ...r); one(x, -z, ...r); };
  l.push({ a: [-40, -1, -40], b: [40, 0, 40], m: 'zemin' });
  one(-18.5, 0, 1, 50, 3, 'metal', 'cit'); two(-7.1, 24.5, 22, 1, 3, 'metal', 'cit'); two(11, 24.5, 14.2, 1, 7, 'beton', 'duvar'); one(18.5, 0, 1, 50, 7, 'beton', 'duvar');
  // cephe: döner kapılı ana giriş, ateş edilebilen pencereler, kepenkli kapılar, uç kapılar; üst kat boydan boya
  for (const [a, b, h] of [[2.2, 6.7, 2.8], [6.7, 9.1, 1.1], [9.1, 12.4, 2.8], [15.6, 19.6, 2.8], [21.8, 24, 2.8]]) two(4, (a + b) / 2, .3, b - a, h, 'beton', 'duvar'); one(4, 0, .3, 48, 4.2, 'beton', 'duvar', 2.8); for (const z of [3.45, 10.4]) two(3.5, z, .7, 2.6, 2.8, 'beton', 'kule'); one(11, 0, 14, 48, .2, 'sac', 'tavan', 7);
  // oda duvarları: ön koridor kapısı, servis penceresi, arka kapı
  for (const [a, b, h] of [[4.15, 5.4, 2.8], [8, 9.7, 2.8], [9.7, 11.9, 1.1], [11.9, 14, 2.8], [16, 18, 2.8]]) two((a + b) / 2, 6.45, b - a, .3, h, 'beton', 'bolum'); two(11.075, 6.45, 13.85, .3, 4.2, 'beton', 'bolum', 2.8);
  // lobi: döner kapı, danışma bankosu, iki merdivenli galeri, ağaçlar, saksılar
  one(4, 0, 1.9, 1.9, 2.5, 'metal', 'doner'); one(11.9, 0, .9, 3, 1.1, 'tahta', 'banko'); one(15.9, 0, 4.2, 3.6, 2.1, 'beton', 'galeri'); for (let i = 0; i < 6; i++) two(17, 2 + .4 * i, 1.9, .4, 1.8 - .3 * i, 'beton', 'basamak'); one(13.87, 0, .1, 3.6, .95, 'metal', 'korkuluk', 2.1); two(14.95, 1.76, 2.1, .08, .95, 'metal', 'yankorkuluk', 2.1);
  two(6.7, 3.5, 2.6, .24, 2.4, 'beton', 'sergi'); two(9, 5.3, 1.3, 1.3, 1.1, 'tahta', 'noel'); two(9, 5.3, .7, .7, 1.5, 'tahta', 'yok', 1.1); two(10.8, 4.6, .8, .8, 7, 'beton', 'kolon'); two(9.4, 2.7, 1.1, 1.1, 1.05, 'tahta', 'saksi');
  // kanatlar: her kutu bir yanda yemekhane, öbür yanda üretim eşyasıdır
  two(8.9, 9.35, 1, 2.7, 2.3, 'sac', 'hucre'); two(4.75, 11.4, 1.2, 1, 2.3, 'sac', 'dolap'); two(11.9, 10.2, 1.3, 4.2, .95, 'metal', 'hat'); two(17.1, 9.9, .8, 3.6, 2.1, 'sac', 'raf'); two(14.9, 12.9, 1, 2.2, .95, 'metal', 'tezgah'); two(9.2, 14.4, 1.8, 1.6, 1.15, 'metal', 'robot'); two(9.2, 14.4, .36, .36, 1.15, 'metal', 'yok', 1.15); two(11.6, 14.4, .7, .7, 7, 'beton', 'kolon'); two(13.1, 15.2, 1.3, 1, 2.3, 'sac', 'pano'); two(6.9, 12.2, 1.1, 1.5, 1.15, 'sandik', 'palet');
  two(9.1, 17.8, 5.2, .9, 2.3, 'sac', 'uzunraf'); two(15, 17.8, 3.8, .9, 2.3, 'sac', 'uzunraf'); one(11.075, 15.3, 13.85, 17.4, .2, 'sac', 'tavan', 4.6);   // yemekhanenin asma tavanı
  // yol: forklift ve minibüs, sevk sandıkları, güvenlik kulübeleri, cephe dibindeki bitkiler
  one(-3.8, 0, 1.6, 2.6, 2.3, 'sandik', 'sandikC'); two(-6.6, 4.9, 1.2, 1.9, 1.15, 'metal', 'forklift'); two(-6.6, 3.7, 1.2, .5, 2.1, 'metal', 'direk'); two(-1.4, 6.8, 1.5, 1.2, 1.15, 'sandik', 'sandikA'); two(-.5, 3.3, 2.6, 1.6, 2.3, 'sandik', 'sandikD'); two(-4.6, 12.2, 2, 4.8, 2, 'sac', 'minibus');
  two(3.05, 3.5, 1, 2, .9, 'tahta', 'cali'); two(3.05, 10.4, 1, 3, .9, 'tahta', 'cali'); two(3.15, 17, .9, 1.6, 2.3, 'tahta', 'calib');
  two(-8, 18.4, 5, 2.6, 2.8, 'beton', 'kulube'); two(-1.3, 18.4, 5.8, 1.3, 2.3, 'sandik', 'sandikB');
  // bahçe: kamelya, alçak duvar, üstü örtülü oturma yerleri (bir yanda ahşap tavan, öbür yanda çardak), ağaçlar, budanmış çitler
  for (const x of [-15.7, -11.5]) { two(x, 2.1, .2, .2, 2.6, 'tahta', 'yok'); one(x, 0, .12, 4, .95, 'tahta', 'yok'); } two(-14.9, 2.1, 1.4, .12, .95, 'tahta', 'yok'); two(-12.3, 2.1, 1.4, .12, .95, 'tahta', 'yok'); one(-13.6, 0, 4.4, 4.4, .16, 'tahta', 'yok', 2.6); one(-13.6, 0, 1.5, .8, .76, 'tahta', 'yok');
  two(-9.6, 4.4, .35, 3.6, .85, 'beton', 'bahceduvar'); two(-9.6, 11, .35, 4.4, .85, 'beton', 'bahceduvar'); two(-14.4, 8, 4.4, .6, 1.35, 'beton', 'yazi'); for (const x of [-17.2, -11.2]) for (const z of [5.6, 11.6]) two(x, z, .16, .16, 3, 'metal', 'direk2'); two(-14.2, 8.6, 6.4, 6.6, .14, 'tahta', 'ortu', 3); two(-13.4, 10.4, 1.7, .9, .78, 'tahta', 'bahcemasa'); two(-11.4, 13.6, .3, .3, 3.2, 'tahta', 'agac');
  two(-15.3, 18.4, 5.4, 1.1, 2.2, 'tahta', 'cit2'); two(-12.4, 15.4, 4, 1.1, 2.2, 'tahta', 'cit2');
  return l;
};
/* Kasaba: çeşmeli bir meydan, iki yanında dar sokaklar. Her yarıda içine girilen bir ev ve dolu bir ev vardır, öbür yarı onun yarım tur dönmüşüdür. Yakın
   çatışma haritasıdır; Liman uzun bakışlı, Fabrika karışıktır. s: yüzeyin dokusu, g: çizimde eklenecek ayrıntı */
const kasaba = () => {
  const KREM = 0xe4dccb, TAS = 0xc9ccc6, KOYU = 0xc4c2ba, l = [], es = c => c === KREM ? TAS : c, one = (x, z, w, d, h, m, y = 0, c, g, s) => l.push({ a: [x - w / 2, y, z - d / 2], b: [x + w / 2, y + h, z + d / 2], m, c, g, s }), two = (x, z, w, d, h, m, y = 0, c, g, s) => { one(x, z, w, d, h, m, y, c, g, s); one(-x, -z, w, d, h, m, y, es(c), g, s); };
  const wall = (x, z, w, d, h, y = 0, g, s = 'siva') => two(x, z, w, d, h, 'beton', y, s === 'tas' ? KOYU : KREM, g, s);
  l.push({ a: [-40, -1, -40], b: [40, 0, 40], m: 'zemin', s: 'parke' }); two(18.5, 0, 1, 50, 5, 'duvar', 0, 0, 0, 'tas'); two(0, 24.5, 36, 1, 5, 'duvar', 0, 0, 0, 'tas');
  // meydan: çeşme
  one(0, 0, 4.4, 4.4, .55, 'beton', 0, KOYU, 'havuz', 'tas'); one(0, 0, 1.2, 1.2, 2.1, 'beton', .55, KOYU, 'cesme', 'tas');
  // içine girilen ev: dört kapı, üç pencere; arka sokaktan meydana kestirme. [baş, son, tür] 0 duvar, 1 pencere, 2 kapı
  const X0 = 7, X1 = 14, Z0 = 5, Z1 = 12, K = .3, run = (at, along, list) => { for (const [a, b, t] of list) { const m = (a + b) / 2, w = b - a, put = (h, y, g) => along ? wall(m, at, w, K, h, y, g) : wall(at, m, K, w, h, y, g); if (!t) put(3, 0); else if (t === 1) { put(1.05, 0); put(.85, 2.15, 'pencere'); } else put(.7, 2.3, 'kapi'); } };
  run(X0 + K / 2, 0, [[Z0, 5.8, 0], [5.8, 7.6, 1], [7.6, 8.7, 0], [8.7, 10.3, 2], [10.3, Z1, 0]]); run(X1 - K / 2, 0, [[Z0, 6.7, 0], [6.7, 8.3, 2], [8.3, 9.7, 0], [9.7, 11.2, 1], [11.2, Z1, 0]]);
  run(Z0 + K / 2, 1, [[X0 + K, 8.7, 0], [8.7, 10.3, 2], [10.3, 11.4, 0], [11.4, 13, 1], [13, X1 - K, 0]]); run(Z1 - K / 2, 1, [[X0 + K, 9.7, 0], [9.7, 11.3, 2], [11.3, X1 - K, 0]]);
  two(10.5, 8.5, 7.5, 7.5, .3, 'beton', 3, KREM, 'dam', 'siva'); two(12.4, 10.5, 1.3, 1.3, 1.15, 'sandik'); two(11.6, 7.2, .8, 1.4, .78, 'tahta', 0, 0, 'masa');
  // dolu ev ve doğma yerlerini saklayan sıra
  wall(-10.2, 9, 7.6, 8, 5.2, 0, 'ev'); wall(-10, 17.6, 8, 2, 3.4, 0, 'dukkan'); wall(1.7, 17.6, 7.4, 2, 3.8, 0, 'dukkan'); wall(11.9, 17.6, 5.6, 2, 3.4, 0, 'dukkan');
  // sokakları bölen kemerli geçitler: köşeden köşeye uzun bakış kalmaz
  wall(14.85, 11.85, 1.7, .3, 3, 0, 'kemer'); wall(16.85, 11.85, 2.3, .3, .7, 2.3, 'kemer'); wall(-17.05, 5.6, 1.9, .3, 3, 0, 'kemer'); wall(-15.05, 5.6, 2.1, .3, .7, 2.3, 'kemer'); wall(6.4, 13.6, .3, 3.2, 2.6, 0, 'kemer', 'tas'); wall(-3.4, 14.9, .3, 3.4, 2.6, 0, 'kemer', 'tas');
  // sokak uçlarında set: basamakla çıkılır, ortasındaki duvar boydan boya bakışı keser
  two(15.4, 0, 5.2, 6, 1.2, 'beton', 0, KOYU, 'set', 'tas'); for (let i = 0; i < 3; i++) { two(16.2, 3.2 + .4 * i, 3.6, .4, .9 - .3 * i, 'beton', 0, KOYU, '', 'tas'); two(16.2, -3.2 - .4 * i, 3.6, .4, .9 - .3 * i, 'beton', 0, KOYU, '', 'tas'); } wall(15.6, 0, 2.6, .5, 2.3, 1.2, 'cami'); two(12.95, 1.7, .3, 2.6, .95, 'beton', 1.2, KOYU, '', 'tas');
  // meydanın siperleri: tezgâh, saksı duvarı, yalak, sandıklar
  two(-3.2, 8.4, 3, 1.1, 1.1, 'tahta', 0, 0, 'tezgah'); two(-3.2, 8.4, 3.4, 1.8, .06, 'tahta', 2.45, 0, 'tente'); wall(3.9, 6.6, .4, 4.4, 2.6, 0, 'kemer', 'tas'); wall(-3.4, 5, 3.2, .4, 2.6, 0, 'kemer', 'tas'); two(.6, 12.6, 3.6, .6, 1.3, 'beton', 0, KOYU, 'saksi', 'tas'); two(8.6, 1.4, 1.3, 1.3, 1.15, 'sandik'); two(8.6, .1, 1.3, 1.3, 1.15, 'sandik'); two(8.6, 1.4, 1.3, 1.3, 1.15, 'sandik', 1.15); two(-16.9, 9.4, 1.3, 1.3, 1.15, 'sandik'); two(-15, 13.6, .6, 2.4, 1.3, 'beton', 0, KOYU, 'saksi', 'tas'); two(9.6, 15.2, 1.3, 1.3, 1.15, 'sandik');
  return l;
};
/* Gar: karlı bir tren istasyonu. Ortada yerden yüksek bekleme salonu, iki yanında birer tren: vagonların birinin içinden geçilir, öbürü doludur. Öbür yarı
   bunun yarım tur dönmüşüdür; yeşil tren güney, vişne tren kuzey yarıyı gösterir */
const gar = () => {
  const SARI = 0xd8cdb4, TAS = 0xc2c4c4, YESIL = 0x6c7f78, VISNE = 0x8a6a68, KUTUK = 0xb59a7c, l = [], es = c => c === YESIL ? VISNE : c, one = (x, z, w, d, h, m, y = 0, c, g, s) => l.push({ a: [x - w / 2, y, z - d / 2], b: [x + w / 2, y + h, z + d / 2], m, c, g, s }), two = (x, z, w, d, h, m, y = 0, c, g, s) => { one(x, z, w, d, h, m, y, c, g, s); one(-x, -z, w, d, h, m, y, es(c), g, s); };
  l.push({ a: [-40, -1, -40], b: [40, 0, 40], m: 'zemin', s: 'kar' }); two(18.5, 0, 1, 50, 5, 'duvar', 0, TAS, 0, 'tas'); two(0, 24.5, 36, 1, 5, 'duvar', 0, TAS, 0, 'tas');
  // bekleme salonu: tabanı 60 cm yüksek, dört kapı, dört pencere. [baş, son, tür] 0 duvar, 1 pencere, 2 kapı
  const X = 5, Z = 5.5, K = .3, F = .6, D = (x, z, w, d, h, y, g) => two(x, z, w, d, h, 'beton', y, SARI, g, 'siva'), run = (at, along, list) => { for (const [a, b, t] of list) { const m = (a + b) / 2, w = b - a, put = (h, y, g) => along ? D(m, at, w, K, h, y, g) : D(at, m, K, w, h, y, g); if (!t) put(3.2, F); else if (t === 1) { put(1.05, F); put(1.05, F + 2.15, 'pencere'); } else put(.9, F + 2.3, 'kapi'); } };
  one(0, 0, 2 * X, 2 * Z, F, 'beton', 0, TAS, 'taban', 'tas'); run(Z - K / 2, 1, [[-X, -3.3, 0], [-3.3, -1.1, 1], [-1.1, 1.7, 0], [1.7, 3.3, 2], [3.3, X, 0]]); run(X - K / 2, 0, [[-Z + K, -3.3, 0], [-3.3, -1.7, 2], [-1.7, 1.2, 0], [1.2, 3.4, 1], [3.4, Z - K, 0]]); one(0, 0, 2 * X + .9, 2 * Z + .9, .25, 'beton', F + 3.2, SARI, 'dam', 'siva');
  two(2.5, Z + .3, 2.4, .6, .3, 'beton', 0, TAS, 'basamak', 'tas'); two(X + .3, -2.5, .6, 2.4, .3, 'beton', 0, TAS, 'basamak', 'tas'); one(0, 0, 1.5, 3.6, 2.4, 'tahta', F, 0, 'gise'); two(-2.9, 0, .7, 2.2, .95, 'tahta', F, 0, 'bank');
  // yolcu vagonu: iki yanda ikişer kapı, aralarında pencere; koltuklar koridoru kıvırır
  const V = 1.45, Q = .12, vagon = (x, side, list) => { for (const [a, b, t] of list) { const w = b - a, m = (a + b) / 2, put = (h, y, g) => two(x + side * (V - Q / 2), m, Q, w, h, 'sac', y, YESIL, g, 'vagon'); if (!t) put(2.65, .3); else if (t === 1) { put(.95, .3); put(.75, 2.2, 'camust'); } else put(.35, 2.6, 'vkapi'); } };
  two(-10, 4.3, 2 * V, 12, .3, 'tahta', 0, 0, 'vtaban'); vagon(-10, -1, [[-1.7, 1.7, 0], [1.7, 3.3, 2], [3.3, 3.9, 0], [3.9, 7.1, 1], [7.1, 7.7, 0], [7.7, 9.3, 2], [9.3, 10.3, 0]]); vagon(-10, 1, [[-1.7, -.3, 0], [-.3, 1.3, 2], [1.3, 1.9, 0], [1.9, 5.1, 1], [5.1, 5.7, 0], [5.7, 7.3, 2], [7.3, 10.3, 0]]);
  for (const z of [-1.7 + Q / 2, 10.3 - Q / 2]) two(-10, z, 2 * V - 2 * Q, Q, 2.65, 'sac', .3, YESIL, 'vuc', 'vagon'); two(-10, 4.3, 2 * V + .1, 12.1, .16, 'sac', 2.95, YESIL, 'vcati', 'vagon'); two(-10.85, 5.55, .95, 1.1, 1, 'tahta', .3, 0, 'koltuk'); two(-9.15, 3.5, .95, 1.1, 1, 'tahta', .3, 0, 'koltuk');
  // dolu yük vagonu
  two(-10, -8.3, 2 * V, 10, 2.1, 'sac', 1, YESIL, 'yuk', 'vagon'); two(-10, -8.3, 1.5, 9.4, 1, 'metal', 0, 0x2b2e30, 'yukalt', 'gizli');
  // doğma yerlerini saklayan ambar sırası
  for (const [x, w, h] of [[-10, 8, 3.2], [1.7, 7.4, 3.6], [11.9, 5.6, 3.2]]) two(x, 17.6, w, 2, h, 'tahta', 0, KUTUK, 'ambar', 'tahta');
  // dış yollar: yük rampası, kar duvarı, kütük istifi
  two(-16.2, -8, 3.6, 6, 1.2, 'beton', 0, TAS, 'rampa', 'tas'); for (let i = 0; i < 3; i++) for (const e of [1, -1]) two(-16.2, -8 + e * (3.2 + .4 * i), 2.4, .4, .9 - .3 * i, 'beton', 0, TAS, '', 'tas'); two(-16.6, -8, 2.8, .5, 2.3, 'beton', 1.2, TAS, 'siperduvar', 'tas');
  two(-16.1, 5.5, 3.8, .5, 2.6, 'beton', 0, TAS, 'duvar2', 'tas'); two(-12.6, -.2, 2.3, 2.2, 2.3, 'tahta', 0, KUTUK, 'kutuk', 'gizli'); two(-13.6, 11.6, 2.4, .6, 1.3, 'beton', 0, 0, 'karset', 'kar2');
  // peronlar: pano, bagaj, kar siperleri
  two(-7.75, -6.4, 1.6, .5, 2.4, 'tahta', 0, 0, 'pano'); two(-5.8, 8.4, 1.6, .5, 2.4, 'tahta', 0, 0, 'pano'); two(-6, -11.2, 1.8, .5, 2.4, 'tahta', 0, 0, 'pano'); two(-2.2, 9.6, 3.4, .7, 1.3, 'beton', 0, 0, 'karset', 'kar2'); two(3.9, 10.4, 1.3, 1.3, 1.15, 'sandik'); two(5.2, 10.4, 1.3, 1.3, 1.15, 'sandik'); two(5.2, 10.4, 1.3, 1.3, 1.15, 'sandik', 1.15); two(.8, 13.6, 3.4, .5, 2.5, 'beton', 0, TAS, 'duvar2', 'tas'); two(-6.6, 13.4, .5, 3.2, 2.5, 'beton', 0, TAS, 'duvar2', 'tas'); two(14.3, 14.6, .5, 3, 2.5, 'beton', 0, TAS, 'duvar2', 'tas');
  return l;
};
/* Kervan: yalnız bomba modu için. Üç yol, iki alan: doğuda Uzun yol, ortada Han kapısı, batıda üstü örtülü Mahzen. Her alana saldıranın iki, savunanın iki
   girişi vardır ve orta yol ikisine de açılır. Ölçüler ve süreler yapim/kervan.mjs ile denetlenir, dayanakları KARARLAR.md 18. turdadır.
   Dolu yapılar elle yazılmaz: OYUK açık yerlerin listesidir [x1, z1, x2, z2], geri kalan her yer binadır */
const OYUK = [
  [-12, 26, 12, 35], [-10, -35, 10, -27],                                                                  // başlangıç avluları
  [12, 27, 28, 33], [21, 22, 25, 27], [20, 12, 28, 22], [24.4, 9, 28, 12], [20, 0, 28, 9], [20, -3, 23.6, 0], [20, -7, 28, -3],                                                     // Uzun yol
  [-5, 20, 0, 26], [-5, -12, 5, 20], [-1.9, -27, 1.9, -12],                                                  // Orta
  [5, -4, 13, 1], [10, -7, 13, -4],                                                                         // Kestirme
  [-12, -10.6, -5, -7.6],                                                                                     // Han geçidi
  [-26, 27, -12, 33], [-19, 20, -15, 27], [-27, 6, -15, 20], [-26, -6, -23, 6], [-15, 9, -5, 13],         // Mahzen ve kolu
  [10, -26, 28, -7], [1.9, -24, 10, -20.5], [10, -34, 20, -29], [11, -29, 15.5, -26],                                              // A
  [-28, -26, -12, -6], [-12, -19, -1.9, -15.5], [-20, -34, -10, -29], [-15.5, -29, -11, -26]                                         // B
];
/** Açık yerlerin dışında kalan alanı az sayıda dikdörtgene böler */
const dolgu = (oyuk, X, Z) => {
  const ek = (i, H) => [...new Set([-H, H, ...oyuk.flatMap(o => [o[i], o[i + 2]])])].sort((a, b) => a - b), xs = ek(0, X), zs = ek(1, Z), W = xs.length - 1, D = zs.length - 1, l = [];
  const v = Array.from({ length: W * D }, (_, i) => { const x = (xs[i % W] + xs[i % W + 1]) / 2, z = (zs[floor(i / W)] + zs[floor(i / W) + 1]) / 2; return !oyuk.some(o => x > o[0] && x < o[2] && z > o[1] && z < o[3]); });
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { if (!v[j * W + i]) continue; let a = i, b = j; while (a + 1 < W && v[j * W + a + 1]) a++; const dolu = k => { for (let c = i; c <= a; c++) if (!v[k * W + c]) return false; return true; }; while (b + 1 < D && dolu(b + 1)) b++; for (let k = j; k <= b; k++) for (let c = i; c <= a; c++) v[k * W + c] = false; l.push([xs[i], zs[j], xs[a + 1], zs[b + 1]]); }
  return l;
};
const kervan = () => {
  const TAS = 0xeae6de, KIREC = 0xe9e3d6, KOYU = 0xcfcac0, l = [], one = (x, z, w, d, h, m, y = 0, c, g, s) => l.push({ a: [x - w / 2, y, z - d / 2], b: [x + w / 2, y + h, z + d / 2], m, c, g, s }), kut = (x1, z1, x2, z2, h, y, g, c = TAS, s = 'tas', m = 'beton') => one((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1, h, m, y, c, g, s);
  const san = (x, z, n = 1) => { for (let i = 0; i < n; i++) one(x, z, 1.3, 1.3, 1.15, 'sandik', i * 1.15); }, set = (x, z, w, d, g = 'saksi') => one(x, z, w, d, 1.3, 'beton', 0, KOYU, g, 'tas');
  l.push({ a: [-60, -1, -60], b: [60, 0, 60], m: 'zemin', s: 'parke' });
  dolgu(OYUK, 32, 36).forEach(([a, b, c, d], i) => kut(a, b, c, d, [5.4, 6.2, 5, 5.8][i % 4], 0, 'bina', i % 3 ? TAS : KIREC, i % 3 ? 'tas' : 'siva'));
  // kemerler: dar geçitlerin üstü kapalıdır
  for (const [a, b, c, d] of [[21, 23, 25, 24], [-5, 22, 0, 23], [-1.9, -21, 1.9, -20], [-9, -10.6, -8, -7.6], [11, -28, 15.5, -27], [-15.5, -28, -11, -27]]) kut(a, b, c, d, 2.4, 2.8, 'kemer');
  // Han kapısı: ortayı kesen duvar, ortasında iki kanadı yarı açık tahta kapı. Yan boşluk yoktur; kanat 7 cm tahtadır, mermi geçer
  kut(-5, 1.4, -1.9, 2.6, 4.6, 0, 'han'); kut(1.9, 1.4, 5, 2.6, 4.6, 0, 'han'); kut(-1.9, 1.4, 1.9, 2.6, 1.6, 3, 'kemer'); l.push(...kanatAc(-1.86, 1.46, cos(-.66), sin(-.66), 1.82, 2.96, .07), ...kanatAc(1.86, 1.46, -cos(1.26), -sin(1.26), 1.82, 2.96, .07)); kut(-2.6, -10, 2.6, -9.2, 3, 0, 'perde'); kut(-5, 16.4, -.4, 17.2, 3, 0, 'perde');
  // Kestirme: 90 cm yüksek, iki ucu basamaklı
  kut(6.2, -4, 13, 1, .9, 0, 'set', KOYU); kut(10, -6, 13, -4, .9, 0, 'set', KOYU); for (let i = 0; i < 2; i++) { kut(5.4 + .4 * i, -4, 5.8 + .4 * i, 1, .3 + .3 * i, 0, '', KOYU); kut(10, -6.8 + .4 * i, 13, -6.4 + .4 * i, .3 + .3 * i, 0, '', KOYU); }
  // Mahzen: ortasında ışık bacası olan çatılar [x1, z1, x2, z2, baca x1, z1, x2, z2], direkler. Bacalar rakibi karanlıkta bırakmaz
  for (const [a, b, c, d, e, f, g, h] of [[-27, 6, -15, 20, -22.6, 11.6, -19.4, 14.4], [-26, -6, -23, 6, -25.2, -1.2, -23.8, 1.6], [-15, 9, -5, 13, -11.4, 10.3, -8.6, 11.7], [-19, 20, -15, 27, -17.8, 22, -16.2, 24.6]]) for (const q of [[a, b, c, f], [a, h, c, d], [a, f, e, h], [g, f, c, h]]) kut(...q, .3, 3.2, 'tonoz', TAS);
  for (const [x, z] of [[-23, 9.8], [-19, 9.8], [-23, 16.2], [-19, 16.2]]) one(x, z, .8, .8, 3.2, 'beton', 0, KOYU, 'sutun', 'tas');
  // A: yerden 60 cm yüksek döşeme, dört yanı basamaklı; savunan yanına yakın durur, saldıran açıktan geçer
  kut(11.5, -21.5, 18.5, -15, .6, 0, 'set', KOYU); kut(11.1, -21.5, 11.5, -15, .3, 0, '', KOYU); kut(18.5, -21.5, 18.9, -15, .3, 0, '', KOYU); kut(11.5, -15, 18.5, -14.6, .3, 0, '', KOYU); kut(11.5, -21.9, 18.5, -21.5, .3, 0, '', KOYU);
  for (let i = 0; i < 2; i++) one(17.7, -16.2, 1.3, 1.3, 1.15, 'sandik', .6 + i * 1.15); one(17.7, -17.5, 1.3, 1.3, 1.15, 'sandik', .6); one(12.1, -16.6, .6, 1.8, 1.3, 'beton', .6, KOYU, 'saksi', 'tas');
  kut(20, -7.6, 24.4, -7, 3, 0, 'perde'); set(20.6, -11.2, .6, 2.6); san(26.9, -18.6, 2); set(22.6, -21.4, 2.8, .6); san(21, -25); san(26.9, -24.8);
  // B: kuyu, sandıklar, alçak duvarlar. Girişlerin önü açıktır: saldıranın çıkışındaki siperler sökülünce saldıran payı ölçümde %8 düştü
  one(-23.6, -14.6, 2.2, 2.2, 1.1, 'beton', 0, KOYU, 'kuyu', 'tas'); san(-19.6, -16.4, 2); san(-19.6, -17.7); san(-26.9, -11.2, 2); set(-22.4, -20.8, .6, 2.6); san(-19.4, -24.8, 2); san(-26.9, -22.6); kut(-23.8, -6.9, -23, -6.3, 3, 0, 'perde');
  // Uzun yol
  san(26.9, 18.4, 2); set(21.6, 16, 3, .6); san(27.2, 6.4); san(27.2, 5.1, 2); set(21.4, 4.4, 2.8, .6); san(27.2, -4.4);
  // Orta
  san(3.9, 14.2, 2); set(-3.4, 7.4, 2.6, .6); san(-4.2, -3.4); set(3.4, -5.6, 2.6, .6); san(4.2, 17.6);
  // Mahzen
  san(-26, 13); san(-26, 14.3, 2); san(-26.2, 18.8); san(-10.8, 9.8, 2);
  // başlangıç avluları ve yan yollar
  kut(-.3, 28.4, .3, 31.4, 3, 0, 'perde'); san(-8, 28.6); san(9, 28.4, 2); kut(13.6, 29.6, 14.2, 33, 3, 0, 'perde'); kut(-14.2, 27, -13.6, 30.4, 3, 0, 'perde'); set(19, 29.6, .6, 2.4); set(-20, 31, .6, 2.4); san(-7.4, -29, 2); san(7.6, -29.2);
  return l;
};
const ters = l => [l, l.map(([x, z]) => [-x, -z])], ayna = l => [l, l.map(([x, z]) => [x, -z])];
/** alan: Bölge modunun yerleri [x, z, zemin]; hedef: atış alanındaki hedefler [x, z, tür]; lamba: hazır ışığa giren lambalar [x, y, z, güç] */
export const MAPS = [
  { ad: 'Liman', not: 'Konteyner avlusu, üç koridor.', kutu: liman, site: [[-16.5, -14.5], [13.5, -8.5]], dog: ters([[-12.5, 21.5], [-10, 21.6], [.5, 21.5], [3.5, 22], [14.5, 22], [12.3, 21.2]]), alan: [[0, 0, 1.25], [-11, 1.5, 0], [0, 0, 1.25], [11, -1.5, 0]], hedef: [[-12.5, 6, 1], [-11, 1, 2], [-13, -3, 1], [-12.5, -14.5, 2], [-3.5, 14.3, 2]], lamba: [[0, 3.6, 0], [8.6, 2.4, 11.5], [-8.6, 2.4, -11.5], [16, 4.6, 0], [-16, 4.6, 0]] },
  { ad: 'Fabrika', not: 'Bahçe, cephe yolu, galerili lobi, yemekhane ve üretim.', kutu: fabrika, ic: .8, site: [[13.5, -7.5], [-8.5, -14]], dog: ayna([[-15.6, 21.5], [-10.6, 21.8], [-2.2, 21.8], [.6, 21.8], [10.4, 21.6], [14.6, 21.4]]), alan: [[-.5, 0, 0], [15.9, 0, 2.15], [-12.2, 0, 0], [7.6, 0, 0]], hedef: [[-16.6, 9.6, 1], [-6.6, 8.6, 2], [-13, -4.5, 1], [-6.6, -9, 2], [-1.4, 13.6, 2]], lamba: [] },
  { ad: 'Kasaba', not: 'Çeşmeli meydan, dar sokaklar, içine girilen evler. Yakın çatışma.', kutu: kasaba, site: [[16, -13], [-16, -12]], dog: ters([[-12.5, 21.5], [-8, 21.8], [.5, 21.6], [3.8, 21.9], [14.4, 21.8], [11.2, 21.4]]), alan: [[0, 0, .6], [-14, 6.5, 0], [0, 0, .6], [14, -6.5, 0]], hedef: [[-16, 5, 1], [-3.2, 11, 2], [4.5, -3, 1], [-2, -11, 2], [5.4, 9, 2]], lamba: [[10.5, 2.7, 8.5], [-10.5, 2.7, -8.5]] },
  { ad: 'Gar', not: 'Karlı istasyon: bekleme salonu, içinden geçilen vagonlar, uzun peronlar.', kutu: gar, site: [[15.5, -13], [-16.5, -1.5]], dog: ters([[-12.5, 21.5], [-8, 21.8], [.5, 21.6], [3.8, 21.9], [14.4, 21.8], [11.2, 21.4]]), alan: [[0, 0, .6], [-6.7, 1.5, 0], [0, 0, .6], [6.7, -1.5, 0]], hedef: [[-15, 3, 1], [-3.2, 11.6, 2], [-6.6, -2, 1], [-2, -13, 2], [6.4, 7.6, 2]], lamba: [[2.4, 3.4, 0], [-2.4, 3.4, 0], [-10, 2.7, 1.3], [-10, 2.7, 7], [10, 2.7, -1.3], [10, 2.7, -7]] },
  { ad: 'Kervan', not: 'Bomba moduna özel büyük harita: uzun yol, han kapısı, mahzen ve iki alan.', kutu: kervan, yari: [32, 36], isik: 15, tur: 'kur', site: [[15, -18.6, .6], [-16, -21]],
    dog: [[[-9, 32.5], [-5.4, 33.6], [-1.8, 32.5], [1.8, 33.6], [5.4, 32.5], [9, 33.6]], [[-8, -32.5], [-4.8, -33.6], [-1.6, -32.5], [1.6, -33.6], [4.8, -32.5], [8, -33.6]]],
    // her alanın girişleri: botlar hücumdan önce burada toplanır, savunan buraya bakar
    yol: [[[23, 16], [2.5, 7]], [[-21, 14], [-2.5, 7]]], bulus: [0, -20], orta: [0, -17, 3.8, 7], alan: [[0, -2, 0]], hedef: [], lamba: [[-24.8, 3, 9.4], [-24.8, 3, 17], [-17.4, 3, 9.6], [-17.2, 3, 17], [-24.5, 3, -4], [-24.5, 3, 4], [-13.4, 3, 11], [-6.6, 3, 11], [-17, 3, 21], [-17, 3, 25.8]] }
];
export let MAP = 0, BOXES = [], SPAWNS = [], ZONES = []; let KATI = new Map(), SOLID = BOXES, ISIN = [], KANAT = [], grid = null; const hazir = [];
/** Haritayı değiştirir: bütün hesaplar bundan sonra yeni kutularla yürür */
// Oda adları: [ad, x1, z1, x2, z2]
export const ROOMS = [[['Ambar', 13.8, -6, 18, 6], ['Ambar', -18, -6, -13.8, 6], ['Doğu koridoru', 6, -24, 18, 24], ['Batı koridoru', -18, -24, -6, 24], ['Orta avlu', -6, -24, 6, 24]], [['Yemekhane', 4, 6.45, 18, 24], ['Üretim', 4, -24, 18, -6.45], ['Lobi', 4, -6.45, 18, 6.45], ['Cephe yolu', -9.6, -24, 4, 24], ['Bahçe', -18, -24, -9.6, 24]], [['Doğu evi', 7, 5, 14, 12], ['Batı evi', -14, -12, -7, -5], ['Çeşme meydanı', -6.4, -13, 6.4, 13], ['Doğu seti', 12.8, -4.2, 18, 4.2], ['Batı seti', -18, -4.2, -12.8, 4.2], ['Güney sokağı', -18, 13, 18, 24], ['Kuzey sokağı', -18, -24, 18, -13], ['Doğu sokağı', 6.4, -24, 18, 24], ['Batı sokağı', -18, -24, -6.4, 24]], [['Bekleme salonu', -5, -5.5, 5, 5.5], ['Yeşil vagon', -11.5, -1.7, -8.5, 10.3], ['Vişne vagon', 8.5, -10.3, 11.5, 1.7], ['Güney ambarları', -18, 14.5, 18, 24], ['Kuzey ambarları', -18, -24, 18, -14.5], ['Batı peronu', -8.6, -14.5, -5, 14.5], ['Doğu peronu', 5, -14.5, 8.6, 14.5], ['Batı yükleme yolu', -18, -24, -8.5, 24], ['Doğu yükleme yolu', 8.5, -24, 18, 24], ['Güney meydanı', -18, 5, 18, 24], ['Kuzey meydanı', -18, -24, 18, -5]]];
ROOMS[4] = [['Kestirme', 5, -7, 13, 1], ['Han geçidi', -12, -10.6, -5, -7.6], ['A geçidi', 1.9, -24, 10, -20.5], ['B geçidi', -12, -19, -1.9, -15.5], ['Arka geçit', -1.9, -27, 1.9, -12], ['Han kapısı', -5, 0, 5, 4], ['Orta yol', -5, -12, 5, 26], ['Mahzen', -27, -6, -5, 27], ['Uzun yol', 20, -7, 28, 27], ['A alanı', 10, -29, 28, -7], ['B alanı', -28, -29, -10, -6], ['Kuzey avlusu', -20, -35, 20, -27], ['Güney avlusu', -26, 26, 28, 35]];
export const place = p => (ROOMS[MAP].find(([, a, b, c, d]) => p[0] >= a && p[0] <= c && p[2] >= b && p[2] <= d) || [''])[0];
export function pickMap(i) { i = MAPS[i] ? i : 0; const m = MAPS[i]; MAP = i; SOLID = BOXES = hazir[i] ||= incelt(i, m.kutu()); KANAT = [...new Set(BOXES.map(q => q.kanat).filter(Boolean))]; KATI = izgara(DOLGU[i] || []); ISIN = [...BOXES.filter(q => !q.kanat), ...KANAT]; SPAWNS = m.dog; ZONES = m.alan; grid = null; HALF[0] = m.yari ? m.yari[0] : 18; HALF[1] = m.yari ? m.yari[1] : 24; NX = 2 * HALF[0]; NZ = 2 * HALF[1]; }
let NX = 36, NZ = 48;   // yol ızgarası: bir metrelik kareler
pickMap(0);

// Delikli eşyanın (masa, raf, araç) yürüyüşte büyük kutusu, mermide ve görüşte ekrandaki biçimine uyan ince parçaları kullanılır
function izgara(l) { const m = new Map(); for (const v of l) { const q = { a: v.slice(0, 3), b: v.slice(3) }; for (let i = Math.floor(q.a[0] / 2); i <= Math.floor(q.b[0] / 2); i++) for (let j = Math.floor(q.a[2] / 2); j <= Math.floor(q.b[2] / 2); j++) { const k = i * 99 + j; m.get(k)?.push(q) || m.set(k, [q]); } } return m; }
function incelt(i, l) { for (const q of l) { const s = INCE[i] && INCE[i][q.a.map(v => +v.toFixed(2)).join()]; if (s) q.ince = s.split(',').map(k => { const [a, b, c, d, e, f] = k.split(' ').map(v => v / 100); return { a: [q.a[0] + a, q.a[1] + b, q.a[2] + c], b: [q.a[0] + d, q.a[1] + e, q.a[2] + f], m: q.m, g: q.g, ana: q }; }); } return l; }
// Yarı açık kapı kanadı: yürüyüşte basamak basamak kutular, mermide ve görüşte gerçek eğik tahta (hx, hz: menteşe; c, s: kanadın yönü)
const kanatAc = (hx, hz, c, s, L, H, t) => { const K = { x: hx, z: hz, c, s, a: [0, 0, -t / 2], b: [L, H, t / 2], m: 'tahta', g: 'kanat', kal: t }, n = Math.ceil(L / .13), l = []; K.kanat = K; for (let i = 0; i < n; i++) { const u = (i + .5) * L / n, w = (abs(c) * L / n + abs(s) * t) / 2, d = (abs(s) * L / n + abs(c) * t) / 2; l.push({ a: [hx + c * u - w, 0, hz + s * u - d], b: [hx + c * u + w, H, hz + s * u + d], m: 'tahta', g: 'kanat', kanat: K }); } return l; };
const kYer = (K, p) => { const x = p[0] - K.x, z = p[2] - K.z; return [x * K.c + z * K.s, p[1], z * K.c - x * K.s]; }, kYon = (K, d) => [d[0] * K.c + d[2] * K.s, d[1], d[2] * K.c - d[0] * K.s], geri = (K, n) => [n[0] * K.c - n[2] * K.s, n[1], n[0] * K.s + n[2] * K.c];
/** Yüzey yönünü tek sayıya çevirir ve geri açar: 0–5 eksenler, 6 ve üstü kapı kanatlarının iki yüzü */
export const yonKod = n => { const i = n.findIndex(x => abs(x) > .999); if (i >= 0) return i * 2 + (n[i] > 0 ? 1 : 0); let en = -1, b = .99; KANAT.forEach((K, k) => { const v = dot(n, geri(K, [0, 0, 1])); if (abs(v) > b) { b = abs(v); en = 6 + k * 2 + (v > 0 ? 1 : 0); } }); return en; };
export const yonAc = k => { if (k < 0) return null; if (k < 6) { const v = [0, 0, 0]; v[k >> 1] = k & 1 ? 1 : -1; return v; } const K = KANAT[(k - 6) >> 1]; return K ? geri(K, [0, 0, k & 1 ? 1 : -1]) : null; };
let EKS = 0; function giris(q, o, d, t) { let lo = 0, hi = t; EKS = -1; for (let i = 0; i < 3; i++) { if (abs(d[i]) < 1e-9) { if (o[i] < q.a[i] || o[i] > q.b[i]) return -1; continue; } let x = (q.a[i] - o[i]) / d[i], y = (q.b[i] - o[i]) / d[i]; if (x > y) { const z = x; x = y; y = z; } if (x > lo) { lo = x; EKS = i; } if (y < hi) hi = y; if (lo > hi) return -1; } return lo; }
/** Işının kutulara ilk çarptığı yer: { t, n, box } ya da null */
export function ray(o, d, far = 200, skip = null) {
  let box = null, t = far, ax = 0;
  for (const q of ISIN) {
    if (q === skip) continue; const lo = q.kanat ? giris(q, kYer(q, o), kYon(q, d), t) : giris(q, o, d, t); if (lo < 0) continue;
    if (!q.ince) { if (EKS >= 0 && lo < t) { t = lo; ax = EKS; box = q; } continue; }
    for (const k of q.ince) { if (k === skip) continue; const l = giris(k, o, d, t); if (l >= 0 && EKS >= 0 && l < t) { t = l; ax = EKS; box = k; } }
  }
  if (!box) return null; const n = [0, 0, 0], e = box.kanat ? kYon(box, d) : d; n[ax] = e[ax] > 0 ? -1 : 1; return { t, n: box.kanat ? geri(box, n) : n, box };
}
export const sees = (a, b) => { const d = sub(b, a), l = len(d); return !ray(a, unit(d), l - .01); };

// Işının bir kutudan çıktığı yer
/** Merminin girdiği eşyadan çıktığı yer; bitişik parçalar tek kalınlıktır */
function cikis(o, d, q) { let c = leave(o, d, q); for (let k = 0; k < 60; k++) { const p = add(o, d, c.t + .004), y = q.ana && q.ana.ince.find(w => p[0] > w.a[0] - .003 && p[0] < w.b[0] + .003 && p[1] > w.a[1] - .003 && p[1] < w.b[1] + .003 && p[2] > w.a[2] - .003 && p[2] < w.b[2] + .003); if (!y) break; const n = leave(o, d, y); if (n.t <= c.t + 1e-4) break; c = n; } return c; }
function leave(o, d, q) { if (q.kanat) { const r = leave(kYer(q, o), kYon(q, d), { a: q.a, b: q.b }); r.n = geri(q, r.n); return r; } let hi = 1e9, ax = 0; for (let i = 0; i < 3; i++) { if (abs(d[i]) < 1e-9) continue; const y = max((q.a[i] - o[i]) / d[i], (q.b[i] - o[i]) / d[i]); if (y < hi) { hi = y; ax = i; } } const n = [0, 0, 0]; n[ax] = d[ax] > 0 ? 1 : -1; return { t: hi, n }; }
/** Bir noktadaki yüzeyin malzemesi: ayak sesi ve mermi izi buna göre seçilir */
export function stuff(p, n = [0, 1, 0]) { const x = p[0] - n[0] * .03, y = p[1] - n[1] * .03, z = p[2] - n[2] * .03; for (let i = SOLID.length - 1; i >= 0; i--) { const q = SOLID[i]; if (x > q.a[0] && x < q.b[0] && y > q.a[1] && y < q.b[1] && z > q.a[2] && z < q.b[2]) return q.m; } return 'zemin'; }

// ---- Hareket ----
export const BODY = { r: .3, h: 1.8, low: 1.2, step: .42, vault: .36 }, RUN = { walk: 5, sprint: 7, crouch: 2.5, ads: 3.2, slide: 9.4, jump: 6.95, g: 19 };
const tall = s => lerp(BODY.h, BODY.low, s.low);
// çakışan kutuların en yükseği: ince tabanla duvar birlikteyken duvar kazanır
// 'bina' kutusunun damına hiçbir kuralda çıkılamaz; mermi ve bomba üstünden geçer
function hits(x, y, z, h) { let k = null; const bak = q => { if (x + BODY.r > q.a[0] && x - BODY.r < q.b[0] && z + BODY.r > q.a[2] && z - BODY.r < q.b[2] && y + h > q.a[1] + 1e-5 && (y < q.b[1] - 1e-5 || q.g === 'bina') && (!k || q.b[1] > k.b[1])) k = q; };
  for (const q of SOLID) bak(q);
  // dolgu kutuları çok ve küçük: yalnız çevredeki kareler taranır
  if (KATI.size) for (let i = Math.floor((x - BODY.r) / 2); i <= Math.floor((x + BODY.r) / 2); i++) for (let j = Math.floor((z - BODY.r) / 2); j <= Math.floor((z + BODY.r) / 2); j++) for (const q of KATI.get(i * 99 + j) || []) bak(q);
  return k; }
export const fresh = (x, z, yaw) => ({ p: [x, 0, z], v: [0, 0, 0], yaw, pitch: 0, low: 0, ground: true, air: 0, want: 0, slide: 0, rest: 0, step: 0, ads: 0, dip: 0, tag: 0, vur: null });
/** Vurulan yavaşlar: ani fren ve kısa süren ağırlık */
export function stagger(s, k = 1) { s.tag = max(s.tag, k); s.v[0] *= 1 - .45 * k; s.v[2] *= 1 - .45 * k; }
/** Metre başına adım evresi (rad). Adım boyu hızla uzar; insan kaydından ölçüldü (CMU 07_01 yürüyüş 1,5 m/sn: 0,75 m; 09_02 koşu 3,6 m/sn: 1,36 m). 7 m/sn'de saniyede 3,2 adım.
 *  low: çömelik adım kısadır; yan: yana gidiş payı 0..1, yana adım daha sık atılır */
export const adimHizi = (v, low = 0, yan = 0) => PI / (clamp(.31 + .28 * v, .7, 2.2) * (1 - .2 * low) * (1 - .2 * yan));
// Bir ayağın adım döngüsünde yerde kaldığı pay, hıza göre [m/sn, pay]. Yürüyüşte yarıdan çoktur (bir ayak hep yerde), koşu hızlandıkça azalır
const PAY = [[2, .5], [3.2, .37], [5, .26], [7, .2]];   // üst sınır bacağın yetiştiği yol: uzun basışta ayak yere değemez
/** Basışın ölçüsü: yol, basan ayağın gövdenin önüne ve arkasına uzandığı metre; bas, basışın evre uzunluğu (rad). yan = |yana hız| / hız */
export function basis(v, low, yan) {
  let i = 0; while (i < PAY.length - 2 && v > PAY[i + 1][0]) i++; const [a, x] = PAY[i], [b, y] = PAY[i + 1], pay = lerp(lerp(x, y, clamp((v - a) / (b - a), 0, 1)), .5, low), st = adimHizi(v, low, yan);
  let yol = PI * pay / st; yol = lerp(yol, min(yol, .16), yan * yan * yan) * min(1, v / 2);   // yana adım kısadır: ayaklar birbirine girmez
  const bas = clamp(2 * yol * st, .3, 5); return { yol: bas / (2 * st), bas };
}
/** Kalçanın ve bacakların nişandan gidiş yönüne döndüğü açı (rad, sağa artı). Hızlı yana giden insan kalçasını çevirip koşar, gövdesi hedefte kalır:
 *  sağa 70°'ye, sola 57°'ye kadar gidişi izler (silahlı omuz zaten sağa dönük durur, bel daha çok burulmasın); geri giderken ters yana döner (geri geri koşar). Yönün sürekli fonksiyonudur, açı değişirken bacak atlamaz */
export function donus(s) {
  const a = Math.atan2(s.v[0] * cos(s.yaw) - s.v[2] * sin(s.yaw), -s.v[0] * sin(s.yaw) - s.v[2] * cos(s.yaw)), A = Math.abs(a), M = a < 0 ? .88 : 1.22, d = A <= M ? A : A <= 1.745 ? M : A <= 2.356 ? lerp(M, -(PI - 2.356), yum(1.745, 2.356, A)) : -(PI - A);
  return Math.sign(a) * d * yum(1.5, 3.5, hypot(s.v[0], s.v[2]));
}
/** bacakların kendi yönüne göre yana gidiş payı: 0 ileri ya da geri, 1 tam yana */
export const yanPay = s => { const y = s.yaw - donus(s); return Math.abs(s.v[0] * cos(y) - s.v[2] * sin(y)) / (hypot(s.v[0], s.v[2]) || 1); };
/** Bir oyuncuyu dt kadar ilerletir. q: { x, z (−1..1, yerel), sprint, jump, low, ads, hiz (silahın ağırlığı) } */
export function move(s, q, dt) {
  const f = [-sin(s.yaw), -cos(s.yaw)], r = [cos(s.yaw), -sin(s.yaw)], m = min(1, hypot(q.x, q.z)), n = hypot(q.x, q.z) || 1, wx = (r[0] * q.x + f[0] * q.z) / n, wz = (r[1] * q.x + f[1] * q.z) / n, sp = hypot(s.v[0], s.v[2]);
  s.rest = max(0, s.rest - dt); s.want = q.jump ? .12 : max(0, s.want - dt); s.air = s.ground ? 0 : s.air + dt; s.tag = max(0, s.tag - dt * 1.8);
  // koşarken çömelince kayma
  if (q.low && !s.held && s.ground && sp > 5.6 && !s.slide && !s.rest) { s.slide = .65; s.v[0] *= RUN.slide / sp; s.v[2] *= RUN.slide / sp; }
  s.held = q.low; if (s.slide) { s.slide = max(0, s.slide - dt); if (!q.low || sp < 2.6) s.slide = 0; if (!s.slide) s.rest = .7; }
  const bent = q.low || s.slide > 0 || (s.low > .02 && hits(s.p[0], s.p[1], s.p[2], BODY.h)); s.low = clamp(s.low + (bent ? 1 : -1) * dt / .14, 0, 1); s.ads = clamp(s.ads + (q.ads ? 1 : -1) * dt / (q.aim || .18), 0, 1);
  const run = q.sprint && q.z > .5 && s.low <= .5 && !q.ads, top = (s.low > .5 ? RUN.crouch : q.ads ? RUN.ads : run ? RUN.sprint : RUN.walk) * (q.hiz || 1) * (KUR.hiz || 1) * (1 - .5 * s.tag);
  if (s.ground) { const drop = s.slide ? 1.2 * sp * dt : max(sp, 2) * 9 * dt, k = sp > 0 ? max(0, sp - drop) / sp : 0; s.v[0] *= k; s.v[2] *= k; }
  if (!s.slide) { const goal = top * m, now = s.v[0] * wx + s.v[2] * wz, gain = clamp(goal - now, 0, (s.ground ? run && sp > RUN.walk ? 11 : 13 : 2.4) * top * dt); s.v[0] += wx * gain; s.v[2] += wz * gain; }
  if (s.want && s.air < .1 && !s.leapt) { s.v[1] = RUN.jump; s.ground = false; s.want = 0; s.leapt = true; s.air = 1; s.slide = 0; }
  s.v[1] = max(-30, s.v[1] - RUN.g * (KUR.g || 1) * dt);
  const h = tall(s), was = s.ground; let q1;
  for (const i of [0, 2]) {
    const old = s.p[i], to = old + s.v[i] * dt, at = i ? [s.p[0], to] : [to, s.p[2]]; q1 = hits(at[0], s.p[1], at[1], h);
    if (abs(to) > HALF[i ? 1 : 0] - .1 && abs(to) > abs(old)) { s.v[i] = 0; continue; }
    if (!q1) { s.p[i] = to; continue; }
    const up = q1.b[1] - s.p[1]; if (up > 0 && up <= (was ? BODY.step : BODY.vault) && s.v[1] < 4 && !hits(at[0], q1.b[1] + .001, at[1], h)) { s.dip += up; s.p[1] = q1.b[1] + .001; s.p[i] = to; continue; }
    s.p[i] = s.v[i] > 0 ? q1.a[i] - BODY.r - 1e-4 : q1.b[i] + BODY.r + 1e-4; s.v[i] = 0; if (hits(s.p[0], s.p[1], s.p[2], h)) s.p[i] = old;
  }
  const y = s.p[1] + s.v[1] * dt; q1 = hits(s.p[0], y, s.p[2], h); s.ground = false; s.land = 0;
  if (q1) { if (s.v[1] <= 0) { if (!was) { s.land = -s.v[1]; if (s.land > 5) { const k = clamp(1.25 - s.land * .06, .45, 1); s.v[0] *= k; s.v[2] *= k; } } s.p[1] = q1.b[1]; s.ground = true; s.leapt = false; } else s.p[1] = max(s.p[1], q1.a[1] - h - 1e-4); s.v[1] = 0; }
  else { s.p[1] = y; if (was && s.v[1] <= 0) { const d = hits(s.p[0], y - BODY.step, s.p[2], h); if (d) { s.dip -= max(0, s.p[1] - d.b[1]); s.p[1] = d.b[1]; s.v[1] = 0; s.ground = true; } } }
  s.dip = s.dip * Math.exp(-14 * dt); if (s.ground && !s.slide) { const hz = hypot(s.v[0], s.v[2]); s.step += hz * dt * adimHizi(hz, s.low, yanPay(s)); }
  return s;
}
export const eye = s => [s.p[0], s.p[1] + lerp(1.63, 1.1, s.low), s.p[2]];
/** Karakterler katıdır: s, örtüştüğü bedenlerden yana itilir. Aradaki en az yol duruşa bağlıdır: karşıdakinin yüzü ve silahı sana dönükse
 *  uzaktan durdurur (silah bedenin ve gözün içine girmesin). pay: örtüşmenin bu tarafa düşen kısmı; iki beden de kendi yarısını çekilir. Duvarın içine itilmez */
export const ARA = { yan: .66, on: .16 };
export function ayril(s, others, dt, pay = .5) {
  for (const o of others) {
    if (s.p[1] > o.p[1] + tall(o) - .15 || o.p[1] > s.p[1] + tall(s) - .15) continue;
    let dx = s.p[0] - o.p[0], dz = s.p[2] - o.p[2], d = hypot(dx, dz); if (d > ARA.yan + 2 * ARA.on) continue;
    if (d < 1e-4) { dx = cos(s.yaw); dz = -sin(s.yaw); d = 0; } else { dx /= d; dz /= d; }
    const ara = ARA.yan + ARA.on * (max(0, -sin(o.yaw) * dx - cos(o.yaw) * dz) + max(0, sin(s.yaw) * dx + cos(s.yaw) * dz)); if (d >= ara) continue;
    const ic = s.v[0] * dx + s.v[2] * dz; if (ic < 0) { s.v[0] -= dx * ic; s.v[2] -= dz * ic; }   // içine doğru hız kesilir, yanından kayılır
    const it = min((ara - d) * pay, 8 * dt), h = tall(s);
    for (const [i, k] of [[0, dx], [2, dz]]) { const to = s.p[i] + k * it; if (abs(to) > HALF[i ? 1 : 0] - .1 && abs(to) > abs(s.p[i])) continue; if (!hits(i ? s.p[0] : to, s.p[1], i ? to : s.p[2], h)) s.p[i] = to; }
  }
  return s;
}

// ---- Beden ---- çizilen iskelet ile isabet bölgeleri aynı eklemlerden çıkar; gördüğün yere ateş edersin
// her silah ve elde bileğin rahat olduğu ön kol yönü (bilekten dirseğe; sağa, yukarı, geriye). el.bin duruşlarından: yeni eldivende hareket-denet.mjs bunu yoklar
const BILEK = [[[-.558, -.658, .506], [.199, -.164, .966]], [[-.511, -.596, .619], [.688, -.225, .69]], [[-.474, -.636, .609], [.607, -.165, .778]], [[-.508, -.513, .693], [.556, -.126, .822]], [[-.555, -.222, .802], [.484, -.223, .847]], [null, [-.23, .49, .84]], [null, null], [[-.473, -.407, .782], [.553, -.146, .82]], [[-.462, -.454, .762], [.55, -.161, .82]], [[-.555, -.222, .802], [.385, -.183, .905]]];
/** Bilek zorlanacaksa dirsek, omuz-bilek ekseninin çevresinde rahat yöne doğru döner (el yerinden oynamaz); en çok `en` radyan */
const dirsekCevir = (a, e, c, yon, en) => { const u = unit(sub(c, a)), o = add(a, u, dot(sub(e, a), u)), r1 = sub(e, o), h = sub(add(c, yon, KOL[1]), o), r2 = add(h, u, -dot(h, u)), yan = cross(u, r1), fi = Math.atan2(dot(yan, r2), dot(r1, r2)),
  kirik = Math.acos(clamp(dot(unit(sub(e, c)), yon), -1, 1)), t = clamp(fi, -en, en) * yum(.08, .38, kirik) * (1 - yum(2.5, 3.1, abs(fi)));
  return add(add(o, r1, Math.cos(t)), yan, Math.sin(t)); };
/** Bıçağın yeri elden çıkar: bıçak yönü ön kolu izler; `kin`: kınına götürülüyor (q yol payı, elde değilse bıçak beldedir) */
function bicakTut([, dirsek, el], kin, aim, f) {
  const on = unit(sub(el, dirsek)); let gaim = unit(lerp3(on, aim, min(.25, .12 / Math.max(.01, Math.acos(clamp(dot(on, aim), -1, 1)))))); const ust = Math.abs(gaim[1]) > .9 ? [-f[0], 0, -f[2]] : [0, 1, 0]; let up = unit(add(ust, gaim, -dot(ust, gaim))), gr = cross(gaim, up);   // nişan ön koldan uzaksa bilek 8°'den çok kırılmaz
  if (kin) { gaim = unit(lerp3(gaim, kin.g, kin.q)); const u = lerp3(up, kin.u, kin.q); up = unit(add(u, gaim, -dot(u, gaim))); gr = cross(gaim, up); }
  const grip = add(add(add(el, gaim, .091), up, -.043), gr, -.015);
  if (kin && !kin.elde) return { gaim: kin.g, up: kin.u, gr: cross(kin.g, kin.u), grip: kin.yer, avuc: add(el, unit(sub(el, dirsek)), .085) };
  return { gaim, up, gr, grip, avuc: add(grip, gaim, .035) };
}
const two = (a, c, l1, l2, pole) => { const d = sub(c, a), D = clamp(len(d), .05, l1 + l2 - .002), u = unit(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = sqrt(max(0, l1 * l1 - x * x)), k = unit(add(pole, u, -dot(pole, u))); return add(add(a, u, x), k, h); };
/** Bileklerin kabzaya göre yeri: sağa, yukarı, ileri (m); yapim/el/yaz.py hesaplar. Kol 0,53 m'dir, bilek bunu aşmaz */
const SAG = [[.023, -.018, -.086], [.023, -.032, -.08], [.039, .015, -.093], [.028, .005, -.078], [.023, .036, -.098], [.015, .043, -.091], [0, 0, 0], [.031, .017, -.085], [.026, -.003, -.081], [.026, -.053, -.099]], SOL = [[-.043, .034, .2], [-.04, -.012, .289], [-.04, .003, .218], [-.038, -.001, .157], [-.045, -.04, -.079], [0, 0, 0], [0, 0, 0], [-.039, -.027, .202], [-.042, -.026, .235], [-.042, -.129, -.08]];
/** Silahı tutan el (silah modelinin kendi eli): her silahta [sol, sağ] el ekseni (bilekten orta parmak köküne; sağ, yukarı, ileri). Bilek yeri SOL / SAG'dır. null: eldiven (el.bin) tutar */
const EKSEN = [[[.64, .02, .77], [.08, .15, .98]], [[.64, .02, .77], [.08, .15, .98]], [[.64, .02, .77], [.08, .15, .98]], [[.64, .28, .71], [.08, .0, 1.0]], [[.38, .29, .88], [.08, .04, 1.0]], null, null, [[.17, .26, .95], [.08, .03, 1.0]], [[.26, .23, .94], [.08, -.02, 1.0]], [[.38, .29, .88], [.09, .03, 1.0]]];
export const tutus = (w, i) => EKSEN[w]?.[i] ? { p: (i ? SAG : SOL)[w], a: EKSEN[w][i] } : null;
/** Kabzanın göğüs üstündeki yüksekliği: nişangâh göz hizasına gelir */
const KAB = [.035, .1, .07, .025, .13, .08, .1, .015, .035, .155];
/** Nişan alan baş silaha eğilir: yanak dipçiğe oturur (aşağı, m). Dipçik omuz çukuruna inince göz nişan hizasında kalır */
const EGIK = [.06, .05, .06, .045, 0, 0, 0, .075, .06, 0];
const SOLA = { 0: [0, .015, .01], 2: [-.018, .034, .0345], 7: [-.012, .022, .018], 8: [.004, .022, -.004] }, TEPE = { 0: [-.02, 0, 0], 2: [-.032, 0, .012], 7: [-.015, -.005, .03] }, KOS = { 0: [0, .01, 0], 7: [.007, .004, .003], 8: [0, .015, 0] };
const OMUZ = { 0: [.08, .02, 0], 1: [.02, 0, 0], 2: [.09, .02, .04], 3: [.04, 0, .02], 7: [.088, .018, .08], 8: [.042, .02, .03] };
export const KOL = [.262, .27], yum = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Adımın havadaki yarısı, gerçek hareket kaydından (CMU 07_01 yürüyüş, 35_17 ve 35_20 koşu; bacak boyuna oranlı). Basışta ayak yerde kilitli kalır.
const KALDIR = [[.01, .05, .12, .2, .225, .165, .085, .03, 0], [.08, .2, .355, .455, .47, .405, .29, .17, .11, .07, 0]];   // bileğin yerden yüksekliği (koşu: CMU 09_02 ve 35_22; topuk kalçaya doğru toplanır)
// savruluşta ayağın öne-arkaya yolu (-1 kalkış, 1 iniş). Doğrusal değildir: ayak önce geride kalır, sonra iniş noktasını geçip geri gelir. CMU 07_01 (yürüyüş), 09_02 ve 35_22 (koşu)
const ILERI = [[-1, -.93, -.75, -.49, -.2, .14, .54, .94, 1.18, 1.14, 1], [-1, -1.24, -1.3, -1.06, -.66, -.26, .11, .57, 1.08, 1.27, 1]];
const BURUN = [[.5, .84, 1.34, 1.5, 1.35, 1.08, .66, .2, 0], [.3, .6, .98, 1.06, 1.01, 1.0, 1.2, .9, 0]];   // burun aşağı açı (rad)
const tablo = (t, z) => { const x = clamp(z, 0, 1) * (t.length - 1), i = min(t.length - 2, floor(x)); return lerp(t[i], t[i + 1], x - i); };
// Şarjör değiştiren sol el: kabza eksenlerinde [sağa, yukarı, ileri]; 'k' kemerdeki yedek şarjör
const SARJOR = [[0, 's'], [.15, [-.02, -.11, .06]], [.36, 'k'], [.5, 'k'], [.67, [-.02, -.12, .06]], [.74, [-.02, -.07, .06]], [.87, [-.05, .07, .02]], [1, 's']];
export function bones(s) {
  const f = [-sin(s.yaw), 0, -cos(s.yaw)], r = [cos(s.yaw), 0, -sin(s.yaw)], U = [0, 1, 0], c = s.low, J = s.vur && s.vur.k > .02 ? s.vur : null, at = (x, y, z) => [s.p[0] + r[0] * x + f[0] * z, s.p[1] + y, s.p[2] + r[2] * x + f[2] * z];
  const sp = s.ground ? min(1, hypot(s.v[0], s.v[2]) / 6) : 0, fw = (s.v[0] * f[0] + s.v[2] * f[2]) / (hypot(s.v[0], s.v[2]) || 1), sd = (s.v[0] * r[0] + s.v[2] * r[2]) / (hypot(s.v[0], s.v[2]) || 1), hiz = hypot(s.v[0], s.v[2]), slide = s.slide > 0 ? 1 : 0, kisa = kisaMi(s.w), bicak = s.w === 5;
  // yerde kayma 0,14 saniyede oturur, biterken 0,15 saniyede çömelişe döner
  const ky = slide ? yum(0, .15, .65 - s.slide) : s.ground && s.rest > .45 ? clamp((s.rest - .45) / .25, 0, 1) : 0, kz = slide ? yum(0, .31, .65 - s.slide) : ky;   // kz: ayağın ileri uzanışı; gövde inerken ayak daha uzun yol alır
  // havaya geçiş 0,12 saniyede; yere inişte dizler kırılır (hava, inis, sert: görüntünün tuttuğu süreler, bkz. gorunum.js)
  const hv = s.ground ? 0 : s.hava === undefined ? 1 : yum(0, .18, s.hava), inis = s.ground && s.inis < .3 ? sin(PI * s.inis / .3) * s.sert * (1 - ky) : 0;
  // bacak ekseni: fl ileri, rl sağ. Havada, kayarken ve diz çökmüşken nişanla aynıdır
  const don_ = donus(s) * (1 - hv) * (1 - ky) * (1 - (s.hare && (s.hare.k === 'kur' || s.hare.k === 'imha') && s.ground ? yum(0, .3, s.hare.t) : 0)), fl = [-sin(s.yaw - don_), 0, -cos(s.yaw - don_)], rl = [cos(s.yaw - don_), 0, -sin(s.yaw - don_)], atL = (x, y, z) => [s.p[0] + rl[0] * x + fl[0] * z, s.p[1] + y, s.p[2] + rl[2] * x + fl[2] * z];
  const fwL = (s.v[0] * fl[0] + s.v[2] * fl[2]) / (hiz || 1), sdL = (s.v[0] * rl[0] + s.v[2] * rl[2]) / (hiz || 1);
  // gövde atışa yan durur: sol omuz önde, dipçik sağ omuzda. Açılar gerçek hareket kaydından (CMU 080_03, 079_96: uzun silahla nişan)
  const don = (kisa ? .16 : bicak ? .3 : .9) * (1 - .3 * sp);
  // kosu: yürüyüşten koşu adımına; tasi: hızlı koşuda silah göğse çapraz iner (oyunda da koşudan sonra doğrultmak süre alır)
  const kosu = yum(2.2, 3.6, hiz), tasi = s.ground && !slide && !bicak && !s.dol ? yum(5.4, 6.3, hiz) * (1 - (s.ads || 0)) : 0;
  const lat = Math.abs(sdL) * (1 - .4 * c), { yol: adim, bas: basma } = basis(hiz, c, Math.abs(sdL));
  // kalça koşarken basışın ortasında en alçakta, yürürken en yüksekte (silahlı askerde iniş kalkış küçük tutulur)
  const yaylan = -lerp(-.012, .027, yum(2.2, 3.6, hiz)) * (1 - .55 * c) * (1 - .3 * (s.ads || 0)) * (1 - .5 * lat) * cos(2 * s.step - basma);
  // gövde: dururken ve yürürken/koşarken klipten (kalça yüksekliği ve salınımı, dönüşü, yatışı, omurga eğimi, boyun, baş)
  const H = s.hare, git = min(1, hiz / 2), git0 = git * (1 - ky) * (1 - hv), evre = s.step / (2 * PI), W = H_.agirlik(hiz, c, yum);
  const dur0 = H_.govdeAl(H_.al('Idle_Loop', (s.soluk || 0) / 2.5, true)), dur1 = H_.govdeAl(H_.al('Crouch_Idle_Loop', (s.soluk || 0) / 2.93, true));
  const G0 = { y: lerp(dur0.y + .03, dur1.y, c), x: 0, z: 0, omuz: 0, kalca: 0, yatis: 0, bel: lerp3(dur0.bel, dur1.bel, c), boyun: lerp3(dur0.boyun, dur1.boyun, c), bas: lerp3(dur0.bas, dur1.bas, c) };
  if (git0 > 0) { const t = { y: 0, x: 0, z: 0, omuz: 0, kalca: 0, yatis: 0, bel: [0, 0, 0], boyun: [0, 0, 0], bas: [0, 0, 0] };
    for (const [k, w] of W) { const g = H_.govde(k, evre); for (const a of ['y', 'x', 'omuz', 'kalca', 'yatis']) t[a] += g[a] * w; for (const a of ['bel', 'boyun', 'bas']) t[a] = add(t[a], g[a], w); }
    t.y += .03 * (1 - c) + .11 * c + yaylan; for (const a of ['y', 'x', 'omuz', 'kalca', 'yatis']) G0[a] = lerp(G0[a], t[a], git0); for (const a of ['bel', 'boyun', 'bas']) G0[a] = lerp3(G0[a], t[a], git0); }
  // silah tutan omuz ve kalça serbest koşudakinden az döner
  const tut = (bicak ? .8 : .4) * (1 - .6 * (s.ads || 0)), omuzDon = G0.omuz * tut * (1 - min(1, max(0, -don_) / .6)), kalcaDon = G0.kalca * .55, yatis = G0.yatis * .6, aktar = G0.x;
  // kurma ve imha: diz çöker (Fixing_Kneeling)
  const cok = H && (H.k === 'kur' || H.k === 'imha') && s.ground ? yum(0, .3, H.t) : 0, diz = cok ? H_.al('Fixing_Kneeling', H.t < .9 ? H.t / .9 * .25 : .25 + .5 * (1 - Math.abs(1 - ((H.t - .9) * .44) % 2))) : null;   // ileri geri: başa atlamaz
  const hy = lerp(lerp(lerp(G0.y, lerp(.915, .52, c), hv), diz ? diz[H_.E.pel][1] + .02 : 0, cok), .34, ky) - .17 * inis * (1 - .6 * c) - .03 * git0 * (1 - c) * (1 - yum(5, 6.5, hiz));   // silahla giderken dizler hafif kırık
  const bel = unit(lerp3(lerp3([G0.bel[0] * .6, G0.bel[1], G0.bel[2] * (1 - .35 * (s.ads || 0)) + .02], diz ? H_.govdeAl(diz).bel : [0, 1, 0], cok), [0, 1, -.32], ky));
  if (inis) bel[2] += .22 * inis;
  if (!bicak && !slide) bel[2] += .14 * (1 - sp) * (1 - c);   // atış duruşu: göğüs kalçanın önünde (yaklaşık 12°)
  // kalça döndükçe yan duruş payı silinir; göğüs yan duruşunu korur (sola yürürken dönerse destek eli el kundağına 14 cm yetişemiyordu)
  const eksen = p => [cos(s.yaw - p), 0, -sin(s.yaw - p)], tr = eksen(don - omuzDon + .3 * max(0, don_) + .46 * min(0, don_)), kr = eksen((don * (kisa || bicak ? .5 : .82) * (1 - sp) - kalcaDon) * (1 - min(1, Math.abs(don_) / .8)) + don_);
  const hip = at(aktar, hy, -.03 - .04 * c), jolt = (p, k) => J ? add(p, J.d, J.k * k) : p, yerel = (p, v, k) => add(add(add(p, r, v[0] * k), U, v[1] * k), f, v[2] * k);
  let chest = jolt(add(add(add(hip, r, bel[0] * .436), U, bel[1] * .436), fl, bel[2] * .436), .08), neck = jolt(yerel(chest, unit(add(G0.boyun, [0, 1, 0], .6)), .126), .01), head = jolt(add(yerel(neck, unit(add(G0.bas, [0, 1, 0], 1.2)), .128), look(s.yaw, s.pitch), .02), J && J.kafa ? .12 : -.01);
  // yukarı ve aşağı nişanda göğüs, omuz ve baş silahla birlikte belden eğilir (açının yarısından çoğu); yoksa silah kafanın içinden geçer, boyun kırılır
  const egil = clamp(s.pitch || 0, -1.25, 1.25) * .6 * (1 - cok) * (1 - ky), bel_ = add(hip, U, .06), eg = v => { const ileri_ = dot(v, f), yuk = v[1], c_ = Math.cos(egil), s_ = Math.sin(egil); return add(add(v, f, ileri_ * (c_ - 1) - yuk * s_), U, ileri_ * s_ + yuk * (c_ - 1)); };
  chest = add(bel_, eg(sub(chest, bel_))); neck = add(bel_, eg(sub(neck, bel_))); head = add(bel_, eg(sub(head, bel_)));
  const Ug = eg(U);
  // ayaklar: dururken sol ayak önde ve ayak uçları hafif dışa; yürürken topuk basar, burun iter
  // havada: yükselirken dizler toplanır (Jump_Start), inerken ayaklar yere uzanır (Jump_Land); slide yerdeki duruş
  const yukari = yum(-.5, .5, (s.v[1] || 0) / RUN.jump), zip = s.ground ? null : [H_.al('Jump_Land', 0), H_.al('Jump_Start', .3)];
  const ayak = [], leg = k => {
    // Basış: ayak yere değdiği yerde kalır, gövde üstünden geçer (geriye hızı gövdenin hızına eşittir). Savruluş: ayak havadan öne gelir. Adım sesi değdiği andadır
    const ph = s.step + (k > 0 ? PI : 0), u = ph - 2 * PI * floor(ph / (2 * PI)), yol = adim * (1 - hv), bas = basma, yerde = u < bas, z = yerde ? u / bas : (u - bas) / (2 * PI - bas);
    // ileri giderken ayağın yolu, yüksekliği ve bilek açısı klipten; geri ve yana adım gerçek yürüyüş kaydının tablolarından
    const F = max(0, fwL) * (1 - .5 * lat); let cf = 0, cy = 0, cp = 0; for (const [ad, w] of W) { const a = H_.ayak(ad, yerde, z); cf += a[0] * w; cy += a[1] * w; cp += a[2] * w; }
    const eski = yerde ? 0 : lerp(tablo(KALDIR[0], z) * .895, sin(PI * z) * .13, c) * (1 - .6 * lat) + (.035 + .04 * lat) * min(1, 6 * sin(PI * z));
    const ileri = yerde ? 1 - 2 * z : lerp(-cos(PI * z), clamp(cf, -1.45, lerp(1.04, 1.3, yum(3.6, 6.4, hiz))), F * (1 - .7 * c)), w = yol * ileri, up = lerp(eski, cy, F) * min(1, hiz / 1.2) * (bicak ? 1 : lerp(.55, .8, yum(2.5, 6, hiz))), dur = (1 - sp) * (1 - c);
    // geri ve yana adımda önce ayağın ucu değer, sonra topuk iner
    const uc = -.35 * git * (1 - .7 * c) * (yerde ? 1 - yum(0, .3, z) : yum(.5, 1, z)), ilerip = yerde ? -git * (1 - .6 * c) * yum(.55, 1, z) * .75 : -tablo(BURUN[0], z) * git * (1 - .7 * c);
    const eskiP = lerp(ilerip, uc, max(yum(0, .5, -fwL), lat));
    const a = add(add(hip, kr, k * .105), U, -.015 + k * yatis * .105);
    // yanlar arası açıklık: ileri giderken 21 cm; yana ve çapraz giderken ayaklar birbirini geçmeyecek kadar açılır
    let foot = atL(k * max(lerp(lerp(.13 + .035 * dur, .105, git * abs(fwL)), .22, git * lat), (.085 + abs(sdL) * adim * 1.1) * git) + sdL * w, .075 + up + (k > 0 ? .05 * c * (1 - git) : 0), fwL * w + (k > 0 ? -.15 : .13) * dur + c * (k > 0 ? -.3 : .22) * (1 - .85 * git));
    let burun = lerp(eskiP, cp * git, F) - (k > 0 ? .75 * c * (1 - git) : 0);
    if (zip) { const e = k < 0 ? H_.E.footL : H_.E.footR, p = lerp3(zip[0][e], zip[1][e], yukari); foot = lerp3(foot, at(p[0] * .8, p[1], p[2]), hv); burun = lerp(burun, -.5, hv); }
    if (diz) { const p = diz[k < 0 ? H_.E.footL : H_.E.footR]; foot = lerp3(foot, at(p[0], max(.075, p[1]), p[2]), cok); burun = lerp(burun, k > 0 ? -.9 : 0, cok); }
    if (ky) { const son = k > 0 ? at(.13, .075, .72) : at(-.10, .10, -.30), y = lerp(foot[1], son[1], ky); foot = lerp3(foot, son, kz); foot[1] = y; burun = lerp(burun, k > 0 ? .45 : -1.35, ky); }
    if (ky < 1) { const dx = foot[0] - a[0], dz = foot[2] - a[2], h = sqrt(max(.04, .799 - dx * dx - dz * dz)); if (a[1] - foot[1] > h) foot[1] = a[1] - h; }   // bacak uzayamaz: yetişmeyen ayağın topuğu kalkar
    { const d = sub(foot, a), l = len(d); if (l > .87) foot = add(a, d, (.87 + .02 * Math.tanh((l - .87) / .02)) / l); else if (l < .285) foot = add(a, d, .285 / l); }   // bacak boyundan uzağa basılmaz (kayışın başında hız adımı aşar)
    ayak.push([burun, -k * (.16 * (1 - .65 * git) + .16 * dur * (k > 0 ? 1 : .3))]); let kutup = add(fl, rl, k * lerp(.3, .07, git)); if (ky && k < 0) { const ic = sub([a[0] + f[0] * .28 - r[0] * .1, s.p[1] + .085, a[2] + f[2] * .28 - r[2] * .1], a), d1 = two(a, foot, .443, .452, kutup), d2 = two(a, foot, .443, .452, ic); kutup = sub(lerp3(d1, d2, ky), lerp3(a, foot, .5)); }   // kayarken alttaki diz yere yatar
    let diz2 = two(a, foot, .443, .452, kutup); const taban = s.p[1] + .06;
    // diz yerin içine giremez: kayarken yere yatan diz, döşemede kalacak kadar öne döner
    if (ky && s.ground && diz2[1] < taban) { const u = unit(sub(foot, a)), o = add(a, u, dot(sub(diz2, a), u)), r1 = sub(diz2, o), boy = len(r1), yukari = unit(add([0, 1, 0], u, -u[1])), don = t => add(o, unit(lerp3(unit(r1), yukari, t)), boy);
      let alt = 0, ust = 1; for (let i = 0; i < 8; i++) { const t = (alt + ust) / 2; if (don(t)[1] < taban) alt = t; else ust = t; } diz2 = don(ust); }
    return [a, diz2, foot];
  };
  const aim = look(s.yaw, s.pitch);
  // silahın ekseni: nişan yönü; hızlı koşuda sola aşağı; şarjör değiştirirken namlu hafif kalkar ve silah yan yatar
  const D = GUNS[s.w] && (GUNS[s.w].reload || .55), p = s.dol && !bicak ? s.dolT === undefined ? .15 : (s.dolT / D) % 1 : 0, egim = s.dol && !bicak ? yum(0, .12, p) * (1 - yum(.88, 1, p)) : 0;
  let gaim = tasi ? unit(add(add([aim[0] * (1 - tasi), aim[1] * (1 - tasi), aim[2] * (1 - tasi)], f, (kisa ? 1 : .62) * tasi), add([-r[0] * .3, -.25, -r[2] * .3], U, 0), tasi)) : aim;
  gaim = egim ? unit(add(gaim, U, .28 * egim)) : gaim;
  let gr = tasi ? unit(cross(gaim, U)) : egim ? unit(add(r, U, .45 * egim)) : r, up = cross(gr, gaim), gun = q => add(add(add(grip, gr, q[0]), up, q[1]), gaim, q[2]);
  // el hareketleri (görüntü, olaydan beri geçen saniyeyle): bomba atma, bıçak savurma, bombayla uğraşma
  const tep = H && H.k === 'ates' ? Math.exp(-H.t / .06) : 0, tasir = bicak && H && (H.k === 'at' || H.k === 'kur'), T = !H ? 0 : tasir ? max(0, H.t - (H.k === 'at' ? .12 : .18)) : H.t, hk = !H || H.k === 'ates' ? 0 : H.k === 'kur' ? yum(0, .25, T) : yum(0, .07, T) * (1 - yum(.34, .58, T)), yer = (x, y, z) => add(add(add(chest, r, x), U, y), f, z);
  const yol = l => { let i = 1; while (i < l.length - 1 && l[i][0] < T) i++; const [t0, ...a] = l[i - 1], [t1, ...b] = l[i]; return lerp3(yer(...a), yer(...b), yum(t0, t1, T)); };
  const askida = hk && H.k !== 'bicak';   // atarken ve kurarken silah göğüste askıda, sola aşağı bakar
  if (askida) { gaim = unit(lerp3(gaim, unit(add(add(add([0, 0, 0], f, .3), r, -.65), U, -.7)), hk)); gr = unit(lerp3(gr, unit(cross(gaim, U)), hk)); up = cross(gr, gaim); }
  if (tep > .01) { gaim = unit(add(gaim, U, .09 * tep)); up = cross(gr, gaim); }   // sekme: namlu kalkar, silah omza oturur
  // OMUZ: dipçik omuz ve yelekten dışarıda kalsın diye silah başına kaydırma (sağa, yukarı, ileri; m). Ölçüm: yapim/goruntu/denet.cjs OPT=1
  // uzun silah çömelirken, yukarı bakarken, sola ve geri giderken yeleğe giriyordu: bu duruşlarda biraz daha dışarı alınır
  const dis = kisa || bicak || s.w === 1 || s.w === 3 ? 0 : min(1, c + (s.w === 2 ? yum(.55, 1.2, s.pitch) : yum(.3, 1, s.pitch)) + (s.w === 8 || s.w === 0 ? 1 : .7) * min(1, max(0, -don_) / .8) + (s.w === 2 ? 0 : max(0, -fwL) * min(1, hiz / 3))), om = (OMUZ[s.w] || [0, 0, 0]).map((v, i) => v + (s.w === 2 ? [.028, 0, .02] : [.035, 0, .045])[i] * dis), sola = max(0, -sd) * min(1, hiz / 3), tepe = yum(.8, 1.2, s.pitch), kos = max(0, fw) * sp,
    // sola yürürken, koşarken ve tepeye bakarken dipçik yeleğe girmesin (denet.cjs OPT=1 ölçümü)
    ek = SOLA[s.w] ? SOLA[s.w].map((v, i) => (v * sola + (TEPE[s.w]?.[i] || 0) * tepe + (KOS[s.w]?.[i] || 0) * kos) * (1 - (s.ads || 0))) : [0, 0, 0],
    nisanda = add(add(add(chest, aim, (kisa ? .56 : bicak ? .3 : .25) + om[2] + ek[2]), r, (bicak ? .2 : kisa ? .03 : .085) + om[0] + ek[0]), cross(r, aim), (KAB[s.w] ?? .1) - .03 * (1 - (s.ads || 0)) + om[1] + ek[1]);
  const dik = kisa ? max(0, aim[1]) : 0;   // yukarı nişanda tabanca yüzün önüne uzanır
  let grip0 = add(add(nisanda, f, .24 * dik), U, .1 * dik);
  // dik nişanda uzun silah yüzün içinden geçmez: öne (yukarı bakarken biraz da aşağı) açılır
  if (!bicak && !kisa) grip0 = add(add(grip0, f, .13 * max(0, aim[1]) + .07 * max(0, -aim[1])), U, -.05 * max(0, aim[1]));
  let grip = tasi ? lerp3(grip0, add(add(add(chest, f, kisa ? .31 : .17), r, .11), U, -.09), tasi) : grip0;
  if (tasi) grip = add(add(grip, U, sin(2 * s.step) * .018 * tasi), r, cos(s.step) * .022 * tasi);
  // bıçakla yürüyüp koşarken boştaki sol kol koşu klibindeki gibi sallanır
  const salla = bicak && git0 ? git0 * (1 - c) : 0;
  if (askida) grip = lerp3(grip, yer(.0, -.2, .2), hk);
  if (tep > .01) grip = add(grip, aim, -.045 * tep);
  // bıçakta hazır duruş: bıçak eli belden yukarıda önde, boş el göğsün önünde korumada
  let sag = bicak ? yer(.24, -.17, .27) : gun(SAG[s.w] || SAG[0]), sol = bicak ? yer(-.12 - .06 * yum(.6, 1.2, s.pitch), -.13, .23 + .06 * yum(.6, 1.2, s.pitch)) : gun(SOL[s.w] || SOL[0]);
  const elde = (p, e) => { const d = sub(p[e], p[H_.E.ch]); return yerel(chest, d, 1); };
  if (salla) { let el = [0, 0, 0], top = 0; for (const [ad, w] of W) if (ad !== 'comel') { el = add(el, elde(H_.al(ad === 'depar' ? 'Sprint_Loop' : ad === 'kos' ? 'Jog_Fwd_Loop' : 'Walk_Loop', evre, true), H_.E.hL), w); top += w; }
    if (top) sol = lerp3(sol, add([0, 0, 0], el, 1 / top), salla);
    const geri = (chest[0] - sol[0]) * f[0] + (chest[2] - sol[2]) * f[2]; if (geri > 0) sol[1] = min(sol[1], chest[1] - .1 - geri * .4); }   // geriye savrulan el omza kalkmaz
  // bıçaklıyken atarken ve kurarken el bıçağı beldeki kınına götürüp bırakır, işi bitince (atışta) dönüp alır; bıçak hiç elsiz uçmaz
  let kin = null;
  if (tasir) { const yer_ = add(add(add(hip, r, .255), U, .02), f, .03), g = unit([f[0] * .75 - r[0] * .5, -1, f[2] * .75 - r[2] * .5]), u0 = unit(add(f, g, -dot(f, g))), u = add(add([0, 0, 0], u0, cos(-2.6)), cross(g, u0), sin(-2.6)), yan_ = cross(g, u), ofs = add(add([g[0] * .091, g[1] * .091, g[2] * .091], u, -.043), yan_, -.015);
    const q = H.k === 'kur' ? yum(0, .18, H.t) : yum(0, .12, H.t) * (1 - yum(.66, .76, H.t)), elde = H.k === 'kur' ? H.t < .18 : H.t < .12 || H.t >= .66;
    kin = { yer: yer_, g, u, ofs, q, elde }; sag = lerp3(sag, sub(yer_, ofs), q); }
  if (s.dol && !bicak) {
    const yerde = gun(SOL[s.w] || SOL[0]), kemer = add(add(add(hip, f, .15), r, -.15), U, .09), nokta = q => q === 's' ? yerde : q === 'k' ? kemer : gun(q);
    if (s.dolT === undefined) sol = gun([-.09, -.13, .03]);
    else if (s.w === 1) { const t = .5 - .5 * cos(2 * PI * p); sol = lerp3(gun([-.02, -.07, .07]), kemer, t); }   // pompalı: fişek fişek
    else { let i = 1; while (SARJOR[i][0] < p) i++; const [t0, a] = SARJOR[i - 1], [t1, b] = SARJOR[i]; sol = lerp3(nokta(a), nokta(b), yum(t0, t1, p)); }
  }
  if (hk) {
    // sağ elin yolu [saniye, sağa, yukarı, ileri (göğse göre)]: bomba omuz üstünden atılır (el başın yanında kurulur, yukarıdan öne bırakılır,
    // karşı kalçaya iner); bıçak dışarıdan içeri savrulur. Klipten alınmaz: klipte gövde yarım tur döner, el yolu gövdesiz anlamsızlaşıyordu
    if (H.k === 'at') sag = lerp3(sag, yol([[0, .24, .02, .2], [.06, .36, .3, -.15], [.13, .18, .37, .3], [.27, -.02, -.02, .38], [.6, -.06, -.22, .26]]), hk);
    else if (H.k === 'bicak') sag = lerp3(sag, yol([[0, .24, -.17, .27], [.06, .34, .1, .14], [.13, .04, .0, .46], [.27, -.18, -.15, .31], [.6, .24, -.17, .27]]), hk);
    else if (diz) { const yetis = (p, k) => { const o = add(add(chest, tr, k * .185), U, .04), d = sub(p, o), l = len(d); return l > .52 ? add(o, d, .52 / l) : p; };   // kol boyundan uzağa uzanmaz
      sag = lerp3(sag, yetis(elde(diz, H_.E.hR), 1), hk); sol = lerp3(sol, yetis(elde(diz, H_.E.hL), -1), hk); }
  }
  if (egim) { head = add(add(head, U, -.035 * egim), f, .02 * egim); neck = add(add(neck, U, -.01 * egim), f, .012 * egim); }
  { const e = (EGIK[s.w] || 0) * (1 - tasi) * (1 - hk) * (1 - min(1, Math.abs(s.pitch || 0) / 1.1)); if (e) { head = add(add(head, U, -e), f, e * .35); neck = add(add(neck, U, -e * .4), f, e * .2); } }
  // tüfek yürürken adımla, dururken nefesle hafifçe oynar (nişanda durulur)
  if (!bicak && !tasi && !hk) { const serbest = 1 - .85 * (s.ads || 0), soluk = sin((s.soluk || 0) * 2.5) * .004 * (1 - git0), oyna = add(add(add([0, 0, 0], U, (sin(2 * s.step) * .009 * git0 + soluk) * serbest), r, cos(s.step) * .007 * git0 * serbest), f, 0);
    grip = add(grip, oyna); sag = add(sag, oyna); sol = add(sol, oyna); }
  const uzan = s.w === 7 ? .03 * sola : 0;   // menzillide sola yürürken destek omzu (kürek kemiği) birkaç santim daha öne uzanır
  const arm = (k, to) => { let a = add(add(chest, tr, k * .185), Ug, k > 0 ? .05 : .035); // köprücük: omuz uzanan ele doğru öne gelir
    if (k > 0 && !kisa && !bicak) a = add(a, U, .016 * (1 - hk) * (1 - yum(.25, .5, s.pitch || 0)));   // atış omzu dipçiği karşılamak için biraz kalkar ve öne gelir: dirsek yana açılmaz
    a = add(a, unit(sub(to, a)), clamp((len(sub(to, a)) - .34) * .16, 0, .032) + (k < 0 ? uzan : 0));
    { const y = sub(to, a), u = len(y); if (u < .142) to = add(a, y, .142 / u); }   // dirsek 150 dereceden çok katlanamaz
    const d = sub(to, a), l = len(d), M = KOL[0] + KOL[1] - .012; if (l > M) a = add(a, d, (l - M) / l); let kutup = add([0, -1, 0], r, k > 0 ? kisa || bicak ? .5 : .45 + .9 * max(0, -aim[1]) + (s.w === 7 ? .8 * yum(.5, .8, s.pitch) : 0) : -.24); if (k < 0 && bicak) kutup = add(add([0, -.4, 0], f, -1), r, -.3 - .7 * max(0, sd));   // sallanan kolun dirseği geriye bakar
    if (k > 0 && kin) kutup = lerp3(kutup, add(add([0, 0, 0], r, .3), f, -1), kin.q);   // kına uzanırken dirsek geride kalır
    if (k > 0 && hk && H.k === 'at') kutup = lerp3(kutup, add(add([r[0], r[1], r[2]], U, -.25), f, -.35), hk);   // atarken dirsek dışarıda ve geride
    let dirsek = two(a, to, KOL[0], KOL[1], kutup); const rahat = !bicak && BILEK[s.w]?.[k > 0 ? 1 : 0];
    // el silahtan ayrıldıkça (şarjör, atış) dönüş söner: bir karede açılıp kapanmaz
    const pay = k < 0 ? 1 - yum(.02, .16, len(sub(to, gun(SOL[s.w] || SOL[0])))) : 1 - hk;
    if (rahat) { const yon = unit(add(add(add([0, 0, 0], gr, rahat[0]), up, rahat[1]), gaim, -rahat[2])), en = (k > 0 ? 1.2 * (1 - yum(.6, 1.1, s.pitch || 0)) : 1.3) * pay;
      // sağ dirsek bilek düzelsin diye yana fırlamaz: üst kol düşeyden yaklaşık 60 dereceyi geçmeyecek kadar döner (en büyük pay ikiye bölerek bulunur)
      const uygun = e => (a[1] - e[1]) / len(sub(e, a)) >= lerp(.45, .22, yum(.2, 1.1, -(s.pitch || 0))); let d = dirsekCevir(a, dirsek, to, yon, en);   // aşağı nişanda dirsek doğal olarak açılır
      if (k > 0 && !uygun(d)) { let alt = 0, ust = en; for (let i = 0; i < 7; i++) { const o = (alt + ust) / 2; if (uygun(dirsekCevir(a, dirsek, to, yon, o))) alt = o; else ust = o; } d = dirsekCevir(a, dirsek, to, yon, alt); }
      dirsek = d; }
    return [a, dirsek, to]; };
  // destek eli yetişemiyorsa omuz yerinden çıkmaz, el kundakta geriye kayar
  if (!bicak && !kisa && !s.dol && !hk) { const o = add(add(chest, tr, -.185), Ug, .035), fazla = len(sub(sol, o)) - (KOL[0] + KOL[1] - .012) - .045 - uzan; if (fazla > 0) sol = add(sol, gaim, -fazla); }
  const kollar = [arm(-1, sol), arm(1, sag)], avuc = [bicak ? add(sol, unit(sub(sol, kollar[0][1])), .09) : s.dol ? add(sol, gaim, .09) : kisa ? add(add(sol, gaim, .085), gr, .02) : add(add(sol, gaim, .085), gr, .07), add(grip, gaim, .035)];
  // bıçak elde tutulur: yönü ön kolu izler (nişana göre sabit kalırsa el kalkınca bıçak elden ayrılır)
  if (bicak) { const t = bicakTut(kollar[1], kin, aim, f); ({ gaim, up, gr, grip } = t); avuc[1] = t.avuc; }
  // silahı bırakan elin avcu ön kolun ucundadır
  if (askida) for (const i of H.k === 'at' && s.w !== 4 && s.w !== 9 ? [1] : [0, 1]) { const [, dirsek, el] = kollar[i]; avuc[i] = lerp3(avuc[i], add(el, unit(sub(el, dirsek)), .085), hk); }
  return { kin: bicak ? { k: kin, f } : null, taban: s.ground ? s.p[1] : null, hip, chest, neck, head, legs: [leg(-1), leg(1)], arms: kollar, avuc, grip, aim, gaim, up, r, gr, tr, kr, lr: rl, ayak, dol: !!s.dol && !bicak, p, bos: (tasir ? !kin.elde : askida && hk > .35) ? H.k === 'at' ? [s.w === 4 || s.w === 9, true] : [true, true] : null, egik: kisa || bicak ? .03 : .15 };
}
const lerp3 = (a, b, k) => add(a, sub(b, a), k);
/** Çizilen beden: oyun fiziği yönü 0,1 saniyede çevirir (yaklaşık 5 g); bacaklar bunu izlerse ayak bir karede yarım metre sıçrar. Görüntü, ivmesi sınırlı bir hızı izler */
export function gorunur(m, s, w, dt) {
  const v = m.v ||= [s.v[0], s.v[2]], dx = s.v[0] - v[0], dz = s.v[2] - v[1], l = hypot(dx, dz), en = 13 * dt, k = l > en && l < 12 ? en / l : 1;
  v[0] += dx * k; v[1] += dz * k;
  return akit(m, bones(k < 1 ? { ...s, v: [v[0], s.v[1], v[1]] } : s), s, w, dt);
}
/** Görüntüde geçiş: duruş bir karede sıçrarsa (silah değişti, çömelip kalktı, yön ters döndü) bütün eklemler birlikte eski yerinden yenisine akar.
 *  m: o askerin belleği. Kemik boyları korunur, el silahla birlikte gider. Vuruş hesabı bunu kullanmaz */
export function akit(m, b, s, w, dt) {
  const noktalar = [b.hip, b.chest, b.neck, b.head, ...b.legs.flat(), ...b.arms.flat(), b.grip, ...b.avuc], yonler = [b.gaim, b.up, b.gr];
  const ham = noktalar.map(p => sub(p, s.p)).concat(yonler.map(p => p.slice())), n = noktalar.length, k = max(1, dt * 60);
  let g = m.gec; if (!g || abs(wrap(s.yaw - g.yaw)) > .5) g = m.gec = { ham, fark: ham.map(() => [0, 0, 0]), yaw: s.yaw };
  // savrulan ayak koşarken karede 25 cm yol alır ama hızı düzgün değişir: ayakta sıçrama, uzun yolun bir karede başlamasıdır; gövde ve kol 8 cm'yi, silah yönü 15°'yi ancak sıçrayarak aşar
  const ayak = i => i >= 4 && i < 10, yol = ham.map((p, i) => sub(p, g.ham[i])), sicradi = yol.some((d, i) => len(d) > (i >= n ? .26 : ayak(i) ? .3 : .085) * k || ayak(i) && len(d) > .14 * k && (!g.yol || len(sub(d, g.yol[i])) > .09 * k)) || w !== g.w && g.w !== undefined;
  if (sicradi) g.fark = g.fark.map((f, i) => add(f, sub(g.ham[i], ham[i])));
  const sonum = 1 - Math.exp(-dt / .06);
  g.fark = g.fark.map((f, i) => { const l = len(f); if (l < .003) return [0, 0, 0]; const azal = min(l * sonum, (i >= n ? .2 : ayak(i) ? .11 : .045) * k); return add([0, 0, 0], f, (l - azal) / l); });
  g.yol = yol; g.ham = ham; g.yaw = s.yaw; g.w = w;
  if (!g.fark.some(f => f[0] || f[1] || f[2]) && !g.duz?.some(x => x)) { g.dirsek = [sub(b.arms[0][1], s.p), sub(b.arms[1][1], s.p)]; return b; }
  const yeni = noktalar.map((p, i) => add(p, g.fark[i])), [kalca, gogus, boyun, bas] = yeni;
  const bacaklar = [4, 7].map(i => { const a = yeni[i], c = yeni[i + 2], d = sub(c, a), l = len(d), ayak_ = l > .89 ? add(a, d, .89 / l) : l < .285 ? add(a, d, .285 / l) : c; return [a, two(a, ayak_, .443, .452, sub(yeni[i + 1], lerp3(a, ayak_, .5))), ayak_]; });
  const kollar = [10, 13].map((i, n) => { let a = yeni[i], c = yeni[i + 2]; const d = sub(c, a), l = len(d), M = KOL[0] + KOL[1] - .012; if (l > M) a = add(a, d, (l - M) / l); if (l < .142 && l > 0) { c = add(a, d, .142 / l); yeni[i + 2] = c; } const orta = lerp3(a, c, .5); let e = two(a, c, KOL[0], KOL[1], sub(yeni[i + 1], orta));
    // kol düzleşirken dirsek bir karede öbür yana geçmesin: kare başına en çok 9 cm döner
    const once = g.dirsek?.[n] && add(g.dirsek[n], s.p), yol = once ? len(sub(e, once)) : 0; if (yol > .09 * k) e = two(a, c, KOL[0], KOL[1], sub(lerp3(once, e, .09 * k / yol), orta)); (g.dirsek ||= [])[n] = sub(e, s.p); return [a, e, c]; });
  const ileri = unit(add(b.gaim, g.fark[n])), ust0 = add(b.up, g.fark[n + 1]), ust = unit(add(ust0, ileri, -dot(ust0, ileri)));
  // geçişte iki duruş harmanlanırken el ile bıçak yönü ayrı ayrı akar: bıçak yine ön koldan kurulur
  if (b.kin) { const t = bicakTut(kollar[1], b.kin.k, b.aim, b.kin.f); return { ...b, hip: kalca, chest: gogus, neck: boyun, head: bas, legs: bacaklar, arms: kollar, grip: t.grip, avuc: [yeni[17], t.avuc], gaim: t.gaim, up: t.up, gr: t.gr }; }
  // harman sırasında silah ile dirsek ayrı yollardan akar: bilek 38°'yi aşarsa dirsek yalnız aşan kadar döner (sınırda sıfırdan başladığı için sıçratmaz)
  const sagi = cross(ileri, ust);
  kollar.forEach(([a, e, c], n) => { const r = BILEK[w]?.[n], duz = (g.duz ||= [0, 0]); if (!r || b.bos?.[n]) { duz[n] = 0; return; }
    const yon = unit(add(add(add([0, 0, 0], sagi, r[0]), ust, r[1]), ileri, -r[2])), kirik = d => Math.acos(clamp(dot(unit(sub(d, c)), yon), -1, 1));
    let ist = 0; if (!(b.dol && !n) && len(sub(c, yeni[16])) <= .42 && kirik(e) > .66) { let alt = 0, son = .6; for (let i = 0; i < 7; i++) { const o = (alt + son) / 2; if (kirik(dirsekCevir(a, e, c, yon, o)) > .66) alt = o; else son = o; } ist = son; }
    duz[n] += clamp(ist - duz[n], -.06 * k, .08 * k); if (duz[n] < .005) duz[n] = 0; else kollar[n] = [a, dirsekCevir(a, e, c, yon, duz[n]), c]; });
  return { ...b, hip: kalca, chest: gogus, neck: boyun, head: bas, legs: bacaklar, arms: kollar, grip: yeni[16], avuc: [yeni[17], yeni[18]], gaim: ileri, up: ust, gr: cross(ileri, ust) };
}
// bölge: [ad, a, b, yarıçap]
// Ölçüler çizilen askerin silüetine sayısal olarak oturtuldu (yapim/mekanik/oturt.mjs, taranmış asker): görünen yer vurulur, boşluk vurulmaz
export function shape(s) {
  const b = bones(s), U = [0, 1, 0], y = (p, h) => [p[0], p[1] + h, p[2]], on = cross(U, b.lr), orta = lerp3(b.hip, b.chest, .5), bel = lerp3(b.hip, b.chest, .45), l = [['kafa', y(b.neck, -.01), lerp3(b.neck, b.head, .5), .06], ['kafa', y(b.head, -.055), y(b.head, .005), .121], ['govde', y(add(b.chest, b.tr, -.128), .03), y(add(b.chest, b.tr, .128), .03), .122], ['karin', add(b.hip, b.kr, -.082), add(b.hip, b.kr, .082), .132]];
  for (const k of [-1, 1]) l.push(['govde', add(orta, b.tr, k * .07), add(b.chest, b.tr, k * .07), .183], ['karin', add(b.hip, b.kr, k * .066), add(bel, b.tr, k * .066), .157]);
  b.arms.forEach(([a, k, c], i) => l.push(['kol', a, k, .054], ['kol', k, c, .05], ['kol', c, b.avuc[i], .036]));
  b.legs.forEach(([a, k, c], i) => { const o = lerp3(a, k, .5), e = b.ayak[i][0]; l.push(['bacak', a, o, .108], ['bacak', o, k, .087], ['bacak', k, c, .076], ['bacak', c, y(add(c, on, .116 * cos(e)), -.03 + .116 * sin(e)), .045]); }); return l;   // ayak bölgesi ayakla birlikte döner
}
export const PART = { kafa: 4, karin: 1.25, govde: 1, kol: 1, bacak: .75, sirt: 2 };
function capsule(o, d, a, b, r) {
  const ba = sub(b, a), oa = sub(o, a), bb = dot(ba, ba), bd = dot(ba, d), bo = dot(ba, oa), od = dot(d, oa), oo = dot(oa, oa), A = bb - bd * bd, B = bb * od - bo * bd, C = bb * oo - bo * bo - r * r * bb, H = B * B - A * C;
  if (H >= 0 && A > 1e-9) { const t = (-B - sqrt(H)) / A, y = bo + t * bd; if (y > 0 && y < bb) return t; const oc = y <= 0 ? oa : sub(o, b), e = dot(d, oc), h = e * e - dot(oc, oc) + r * r; return h > 0 ? -e - sqrt(h) : -1; }
  if (A <= 1e-9) { let best = -1; for (const q of [a, b]) { const oc = sub(o, q), e = dot(d, oc), h = e * e - dot(oc, oc) + r * r; if (h > 0) { const t = -e - sqrt(h); if (t > 0 && (best < 0 || t < best)) best = t; } } return best; } return -1;
}
/** Işının bir bedende ilk değdiği bölge */
export function strike(o, d, s, far) { const c = [s.p[0], s.p[1] + .9, s.p[2]], oc = sub(c, o), t = dot(oc, d); if (t < -1.3 || len(sub(oc, [d[0] * t, d[1] * t, d[2] * t])) > 1.3) return null; let best = null; for (const [part, a, b, r] of shape(s)) { const t = capsule(o, d, a, b, r); if (t > 0 && t < far && (!best || t < best.t)) best = { t, part }; } return best; }

// ---- Silahlar ----
// Değerler Counter-Strike 2'nin oyun dosyasından, yelek payı düşülmüş hâliyle; tabancanınki Valorant'ın Ghost'undan.
// dmg yelekli gövdeye verilen hasar, head kafa çarpanı, mod her 12,7 metrede kalan pay (Counter-Strike 2'nin 500 birimi), run yürürken açılan saçılma,
// hiz taşıyanın yürüyüşü, pen tahta ya da ince sacın arkasında kalan pay, raise koşudan sonra silahı doğrultma süresi
// pen: [namlu çıkış enerjisi (J), çam tahtada santimetre başına kayıp (J), sac çelikte milimetre başına kayıp (J)]; dayanağı KARARLAR.md 21. tur
export const GUNS = [
  { ad: 'Tüfek', dmg: 28, head: 4, mod: .86, near: 18, rate: 600, mag: 30, reload: 2.4, auto: true, aim: .19, hip: .95, ads: .08, bloom: .16, cool: 3.2, max: 1.8, run: 2.3, kick: [.58, .3], zoom: 1.35, hiz: 1, pen: [2010, 33, 315], raise: .15, n: 1, draw: .5 },
  { ad: 'Pompalı', dmg: 15, head: 1.8, mod: .7, near: 7.5, rate: 76, mag: 6, reload: 0, shell: .5, auto: false, aim: .17, hip: 2.3, ads: 1.9, bloom: 0, cool: 3, max: 0, run: .8, kick: [2.8, .35], zoom: 1.15, hiz: 1.05, pen: [270, 20, 380], raise: .17, n: 9, draw: .6 },
  { ad: 'Keskin', dmg: 112, head: 4, mod: .99, near: 0, rate: 41, mag: 5, reload: 3.6, auto: false, aim: .28, hip: 4.6, ads: .02, bloom: 0, cool: 3, max: 0, run: 6, kick: [3.2, .35], zoom: 4, hiz: .92, pen: [4700, 42, 330], raise: .2, n: 1, draw: .75 },
  { ad: 'Makineli', dmg: 25, head: 2.6, mod: .76, near: 8, rate: 850, mag: 32, reload: 1.9, auto: true, aim: .15, hip: .8, ads: .25, bloom: .1, cool: 3.4, max: 1.5, run: 1.1, kick: [.4, .32], zoom: 1.2, hiz: 1.05, pen: [550, 21, 405], raise: .1, n: 1, draw: .38 },
  { ad: 'Tabanca', dmg: 30, head: 3.5, mod: .85, near: 25, rate: 380, mag: 13, reload: 1.45, auto: false, aim: .13, hip: .7, ads: .12, bloom: .55, cool: 4.5, max: 2, run: 1, kick: [1.05, .3], zoom: 1.2, hiz: 1.08, pen: [480, 21, 405], raise: .07, n: 1, draw: .25 },
  { ad: 'Bıçak', dmg: 34, back: 76, stab: 55, stabBack: 153, stabRate: 60, head: 1, mod: 1, near: 9, rate: 120, mag: 1, reload: 0, auto: true, aim: .15, hip: 0, ads: 0, bloom: 0, cool: 3, max: 0, run: 0, kick: [0, 0], zoom: 1, hiz: 1.14, pen: null, raise: 0, n: 1, draw: .3, reach: 2 }
  // 6 numara bombanındır (PATLAMA), burada boş kalır
];
GUNS[7] = { ad: 'Menzilli', dmg: 51, head: 2.2, mod: .96, near: 32, rate: 205, mag: 12, reload: 2.6, auto: false, aim: .24, hip: 2.6, ads: .04, bloom: .5, cool: 2.4, max: 1.6, run: 3.4, kick: [1.5, .4], zoom: 2.4, hiz: .96, pen: [3400, 33, 315], raise: .18, n: 1, draw: .6 };
GUNS[8] = { ad: 'Ağır', dmg: 29, head: 3, mod: .88, near: 20, rate: 680, mag: 75, reload: 4.6, auto: true, aim: .33, hip: 2.1, ads: .16, bloom: .07, cool: 2.2, max: 1.2, run: 3.2, kick: [.5, .38], zoom: 1.3, hiz: .86, pen: [2100, 33, 315], raise: .24, n: 1, draw: .85 };
GUNS[9] = { ad: 'Magnum', dmg: 54, head: 2.4, mod: .8, near: 14, rate: 165, mag: 7, reload: 2.1, auto: false, aim: .17, hip: 1.2, ads: .1, bloom: .9, cool: 3.4, max: 2, run: 1.2, kick: [2.9, .5], zoom: 1.25, hiz: 1.03, pen: [1450, 30, 420], raise: .1, n: 1, draw: .4 };
/** Seçilebilen ateşli silahlar, sayfadaki sırayla. durbun: nişanda dürbün açılır, kurma: her atışta mekanizma çekilir, kisa: tek elle tutulan boy */
export const SILAH = [0, 3, 8, 7, 2, 1, 9, 4], durbunlu = w => w === 2 || w === 7, kisaMi = w => w === 4 || w === 9;
/** 0-1: hasarın yüzde yetmişe indiği uzaklık, 60 m ve üstü tam */
export const menzil = w => { const g = GUNS[w]; return min(1, (g.near + 12.7 * Math.log(.7) / Math.log(g.mod)) / 60); };
export const BICAK = 5, PATLAMA = 6, adi = w => w === PATLAMA ? 'Bomba' : GUNS[w].ad;
export const HP = 100, times = (w, part) => part === 'kafa' ? GUNS[w].head : PART[part], damage = (w, part, dist) => { const g = GUNS[w]; return g.dmg * times(w, part) * Math.pow(g.mod, max(0, dist - g.near) / 12.7); };
/** Tek atışın bir bedene verebileceği en yüksek hasar: kuran, gelen isabeti bununla sınırlar */
export const most = (w, part) => { const g = GUNS[w]; return g.reach ? part === 'sirt' ? g.stabBack : g.stab : g.dmg * g.n * (part === 'kafa' ? g.head : 1.25); };
export const arm = () => ({ w: 0, ammo: GUNS.map(g => g.reach ? Infinity : g.mag), wait: 0, load: 0, bloom: 0, back: [0, 0], push: [0, 0], ease: 1, shots: 0, seri: 0, t: 0, hz: {}, down: false, raise: 0, all: 1 });
/** Silah değiştirip dönmek kurma süresini kısaltmaz: hz, her silahın yeniden hazır olacağı an */
export function swap(a, w) { if (a.w === w || !GUNS[w]) return false; a.w = w; a.load = 0; a.wait = max(GUNS[w].draw, (a.hz[w] || 0) - a.t); a.bloom = 0; a.shots = a.seri = 0; return true; }
// Geri tepme deseni: her seride aynıdır, öğrenilip karşılanabilir. Önce yukarı, sonra sağa sola. Derece döndürür.
// Tüfek: ilk dokuz mermi hızlanarak yükselir, sonra geniş bir sağ-sol salınıma geçer.
export const pattern = (w, n) => { const [v, h] = GUNS[w].kick; return !GUNS[w].auto ? [v, h * (n % 2 ? 1 : -1)] : [v * (n < 1 ? .55 : n < 2 ? .8 : n < 9 ? 1.08 : .2), h * (n < 3 ? .15 : sin((n - 3) * .42))]; };
/** Oyuncu tepmeyi eliyle karşıladıysa o pay sonradan bir daha geri alınmaz */
export function hold(a, dyaw, dpitch) { const b = a.back; if (dpitch < 0) b[0] = max(0, b[0] + dpitch); if (dyaw * b[1] < 0) b[1] = abs(dyaw) >= abs(b[1]) ? 0 : b[1] + dyaw; }
// Saçılma: durunca ilk mermi nişangâha gider. Yürüme hızının üçte birine kadar ceza yoktur, üstünde hızla açılır; havada tutturulmaz
const wander = (a, s) => { if (GUNS[a.w].reach) return .4; const g = GUNS[a.w], v = hypot(s.v[0], s.v[2]), mv = clamp((v - .34 * RUN.walk) / (.66 * RUN.walk), 0, 1.5), z = lerp(1, .35, s.ads); return (lerp(g.hip, g.ads, s.ads) + a.bloom * z + (s.ground ? g.run * mv : 2 + g.run) * z) * (s.low > .5 && s.ground ? .75 : 1); };
const refill = a => { const g = GUNS[a.w]; a.load = a.all = g.shell ? g.shell + .2 : g.reload; a.seri = 0; a.ev = 'doldur'; };
/** Tetik, şarjör, saçılma ve geri tepme. Ateş edilirse mermi yönlerini döndürür. */
export function trigger(a, s, q, dt) {
  const g = GUNS[a.w]; a.t += dt; a.wait = max(-dt, a.wait - dt); if (abs(a.wait) < 1e-6) a.wait = 0; a.raise = q.sprint ? g.raise : max(0, a.raise - dt); a.bloom = max(0, a.bloom - g.cool * dt); a.ev = '';
  // adım arasına düşen artık süre sonraki mermiye sayılır, yoksa hız 1/60 saniyeye yuvarlanır. Geri tepmenin bir kısmı kendiliğinden geri gelir
  const b = a.back, u0 = a.push, j = 1 - Math.exp(-48 * dt), dp = u0[0] * j, dy = u0[1] * j, p0 = s.pitch; s.pitch = clamp(p0 + dp, -1.5, 1.5); s.yaw += dy; b[0] += s.pitch - p0; b[1] += dy; u0[0] -= dp; u0[1] -= dy;
  if (!q.fire || !g.auto || a.load) { const k = 1 - Math.exp(-7 * dt), h = 1 - Math.exp(-10 * dt); s.pitch -= b[0] * k; s.yaw -= b[1] * h; b[0] *= 1 - k; b[1] *= 1 - h; if (!q.fire && a.wait <= 0) { a.shots = max(0, a.shots - 30 * dt); a.seri = max(0, a.seri - 30 * dt); } }
  if (a.load) {
    if (g.shell && q.fire && !a.down && a.ammo[a.w]) { a.load = 0; a.wait = .18; a.ev = 'kes'; }  // fişek fişek dolan silah yarıda kesilip ateşlenebilir
    else { a.load = max(0, a.load - dt); if (!a.load) { if (!g.shell) { a.ammo[a.w] = g.mag; a.ev = 'doldu'; } else if (++a.ammo[a.w] < g.mag) { a.load = a.all = g.shell; a.ev = 'fisek'; } else { a.wait = .4; a.ev = 'kapat'; } } }
  } else if (!a.ammo[a.w] && a.wait <= 0) refill(a);
  if (q.reload && !a.load && a.ammo[a.w] < g.mag) refill(a);
  const agir = !!g.reach && !!q.stab, pull = agir || q.fire && (g.auto || !a.down); if (!pull || a.wait > 0 || a.load || a.raise) { if (!q.fire) a.down = false; if (!pull || a.load || a.raise) a.wait = max(0, a.wait); return null; }
  a.down = true; if (!a.ammo[a.w]) { refill(a); return null; }
  a.ammo[a.w]--; a.span = 60 / (agir ? g.stabRate : g.rate); a.wait += a.span; a.hz[a.w] = a.t + a.wait; const wide = wander(a, s) * PI / 180, o = eye(s), dirs = [], f = look(s.yaw, s.pitch), r = [cos(s.yaw), 0, -sin(s.yaw)], u = cross(r, f);
  for (let i = 0; i < g.n; i++) { const t = 2 * PI * random(), m = wide * sqrt(random()); dirs.push(unit(add(add(f, r, cos(t) * m), u, sin(t) * m))); }
  a.bloom = min(g.max, a.bloom + g.bloom); const [kp, ky] = pattern(a.w, floor(a.seri)), kk = a.ease * lerp(1, .85, s.ads) * (s.low > .5 ? .85 : 1) * PI / 180; a.shots++; a.seri++; a.agir = agir; u0[0] += kp * kk; u0[1] += ky * kk; return { w: a.w, o, dirs, agir };
}
export const spread = wander;
// Tepme alıştırması: serideki her merminin nişan yönü ile serinin başladığı yön arasındaki açı. ic derece 20 metrede gövde yarı genişliğidir (±21 cm)
export const DRILL = { ic: .6, az: 8 };
export const drillNote = (ilk, l) => { const a = l.map(d => Math.acos(clamp(d[0] * ilk[0] + d[1] * ilk[1] + d[2] * ilk[2], -1, 1)) * 180 / PI), ic = a.filter(x => x <= DRILL.ic).length; return { n: a.length, ic, yuzde: Math.round(100 * ic / a.length) }; };
// Bıçak: önündeki dar bir yelpazede en yakın rakip. Hızlı kesik ya da ağır saplama; arkadan çok daha sert
function stab(shot, foes, g) {
  const d = shot.dirs[0], r = unit(cross(d, [0, 1, 0])), wall = ray(shot.o, d, g.reach); let best = null, who = null; for (const k of [0, -.18, .18, -.36, .36]) for (const y of [0, -.3]) { const u = unit(add(add(d, r, k), [0, 1, 0], y)); for (const e of foes) { const h = strike(shot.o, u, e.s, g.reach + (k ? -.2 : 0)); if (h && (!best || h.t < best.t - .1) && sees(shot.o, add(shot.o, u, h.t - .05))) { best = { t: h.t, u }; who = e; } } }
  if (!who) return { ends: wall ? [{ p: add(shot.o, d, wall.t), n: wall.n, m: wall.box.m }] : [], hits: [] }; const f = look(who.s.yaw, 0), part = f[0] * d[0] + f[2] * d[2] > .4 ? 'sirt' : 'govde'; return { ends: [{ p: add(shot.o, best.u, best.t), n: null, m: 'et' }], hits: [{ id: who.id, dmg: part === 'sirt' ? shot.agir ? g.stabBack : g.back : shot.agir ? g.stab : g.dmg, part, dist: best.t, wall: 0 }] };
}
// ---- Mermi delme ---- Mermi enerji taşır, engel onu yer: tahtada yol uzunluğuyla, sacda kalınlıkla orantılı. Hasar kalan enerji payıyla çarpılır.
/** Bir engelin mermiye karşılığı: { od: giriş ve çıkıştaki tahta (cm), ce: toplam sac (mm), ic: içindeki dolgunun tahtaya oranı } ya da null (delinmez) */
export function karsilik(q) {
  if (q.eng !== undefined) return q.eng; const T = min(q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2] - q.a[2]), ince = T <= .25; let r = null;
  if (q.kal) r = { od: 0, ce: 0, ic: 1 };
  else if (q.m === 'sandik' || q.m === 'palet') r = { od: 4.8, ce: 0, ic: .1 };                              // iki yanı 24 mm tahta, içi paketli mal
  else if (q.m === 'tahta') r = q.g === 'saksi' ? null : ince ? { od: 0, ce: 0, ic: min(1, .05 / T) } : { od: 4, ce: 0, ic: .06 };   // toprak dolu saksı durdurur
  else if (q.m === 'sac') r = q.g === 'dolu' || q.g === 'yuk' ? null : ince ? { od: 0, ce: 1.6, ic: 0 } : { od: 0, ce: 2, ic: .05 };      // konteyner sacı 1,6 mm; yüklü konteyner durdurur
  else if (q.m === 'metal') r = ince ? { od: 0, ce: 2, ic: 0 } : { od: 0, ce: 8, ic: .05 };                       // korkuluk; makine gövdesi
  else if (q.m === 'varil') r = { od: 0, ce: 2.4, ic: .02 }; else if (q.m === 'lastik') r = { od: 0, ce: 0, ic: .3 };
  return q.eng = r;
}
const SOLUK = 270, KATMAN = 4;   // havada enerjinin 1/e'ye indiği yol (m); bir merminin geçebildiği en çok engel
/** Engeli geçerken harcanan enerji (J); eğik girişte sac kalınlaşır. L: engelin içindeki yol (m), c: giriş açısının kosinüsü */
const kayip = (g, e, L, c) => { const k = min(4, 1 / max(.05, c)); return g.pen[1] * (e.od * k + e.ic * L * 100) + g.pen[2] * e.ce * k; };
/** Havadaki hız kaybından sonra elde kalan enerji (J) */
export const enerji = (g, m) => g.pen[0] * Math.exp(-m / SOLUK);
/** Delinen engelden çıkan mermi yolundan sapar: en çok 1,5 derece, kayıpla orantılı; yön çıkış yerinden hesaplanır, her cihazda aynıdır */
const sap = (d, p, k) => { const h = i => { const v = sin(p[0] * 91.7 + p[1] * 37.3 + p[2] * 57.1 + i * 19.9) * 43758.5; return (v - floor(v)) * 2 - 1; }, a = .026 * (1 - k); return unit([d[0] + h(1) * a, d[1] + h(2) * a, d[2] + h(3) * a]); };
/** a'dan b'ye atılan merminin b'ye varan enerji payı: 1 açık çizgi, 0 ulaşmaz */
export function gecis(g, a, b) {
  const v = sub(b, a), l = len(v), d = unit(v); let o = a, git = 0, k = 1, skip = null; for (let j = 0; j <= KATMAN; j++) { const h = ray(o, d, l - git - .01, skip); if (!h) return k; const e = g.pen && j < KATMAN && karsilik(h.box); if (!e) return 0; const c = cikis(o, d, h.box), E = enerji(g, git + h.t) * k, r = E - kayip(g, e, c.t - h.t, abs(dot(h.n, d))); if (r < E * .06 || r < 25) return 0; k *= r / E; if (git + c.t >= l) return k; git += c.t - .001; o = add(o, d, c.t - .001); skip = h.box; } return 0;
}
/** İsabet iddiası olabilir mi: atan ile hedefin son yerleri [x, y, z, çömelme] arasında açık bir çizgi varsa 1, yalnız delinebilir engelden geçiliyorsa kalan hasar payı, yoksa 0. Gecikme için hedefin son 0,7 saniyesindeki, atanın son dört yerine bakılır */
export function fair(from, to, w) {
  const g = GUNS[w]; if (!g || !from.length || !to.length) return 0; let best = 0; const pick = l => l.filter((_, i) => i % 2 === (l.length - 1) % 2), A = from.slice(-4), B = pick(to.slice(-14));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) { const a = A[i], b = B[j], d = hypot(a[0] - b[0], a[2] - b[2]); if (g.reach) { if (d < g.reach + 1.2 && Math.abs(a[1] - b[1]) < 2) return 1; continue; }
    const k = d ? .26 / d : 0, sx = (b[2] - a[2]) * k, sz = (a[0] - b[0]) * k; for (const y of [lerp(1.6, 1.08, b[3]), .9, .25]) for (const q of [0, 1, -1]) { const o = [a[0], a[1] + lerp(1.63, 1.1, a[3]), a[2]], t = [b[0] + sx * q, b[1] + y, b[2] + sz * q], v = sub(t, o), l = len(v), n = unit(v), k2 = gecis(g, o, t); if (k2 >= 1) return 1; best = max(best, min(1, k2 * 1.2)); } }
  return best;
}
/** Mermileri dünyada izler. Tahta, sac ve varil enerjisi yettikçe delinir (en çok dört engel); beton, taş, toprak ve dolu konteyner durdurur. foes: [{ id, s }]. Sonuç: uçlar ve hedef başına toplanmış isabetler */
export function shoot(shot, foes) {
  const ends = [], sum = new Map(), g = GUNS[shot.w]; if (g.reach) return stab(shot, foes, g); for (const d0 of shot.dirs) {
    let o = shot.o, d = d0, gone = 0, k = 1, skip = null; for (let j = 0; j <= KATMAN; j++) {
      const wall = ray(o, d, 120 - gone, skip); let t = wall ? wall.t : 120 - gone, who = null, part = ''; for (const e of foes) { const h = strike(o, d, e.s, t); if (h) { t = h.t; who = e; part = h.part; } }
      const end = { p: add(o, d, t), n: who ? null : wall && wall.n, m: who ? 'et' : wall ? wall.box.m : '' }; ends.push(end);
      if (who) { end.kafa = part === 'kafa'; const x = sum.get(who.id) || { id: who.id, dmg: 0, part: 'bacak', dist: gone + t, wall: j }; x.dmg += damage(shot.w, part, gone + t) * k; if (PART[part] > PART[x.part]) x.part = part; sum.set(who.id, x); break; }
      const e = wall && j < (g.n > 1 ? 1 : KATMAN) && karsilik(wall.box); if (!e) break; const out = cikis(o, d, wall.box), E = enerji(g, gone + t) * k, r = E - kayip(g, e, out.t - t, abs(dot(wall.n, d))); if (r < E * .06 || r < 25) break;
      end.x = 1; const p = add(o, d, out.t); ends.push({ p, n: out.n, m: wall.box.m, x: 1 }); k *= r / E; gone += out.t; o = add(o, d, out.t - .001); d = sap(d, p, r / E); skip = wall.box;
    }
  }
  return { ends, hits: [...sum.values()] };
}

// ---- Bombalar ---- atış noktası ve hızı duyurulur, her telefon aynı adımlarla aynı yolu hesaplar
export const BOMB = [{ ad: 'El bombası', fuse: 2.2, n: 1 }, { ad: 'Sis', fuse: 1.7, n: 1 }, { ad: 'Flaş', fuse: 1.5, n: 2 }], REFILL = 22, BLAST = 7, SMOKE = { r: 3.1, t: 11 };
const r2 = x => Math.round(x * 100) / 100;
/** yakin: elden yakına bırakma */
export function toss(s, yakin) { const f = look(s.yaw, s.pitch), o = eye(s), k = ray(o, f, .5) ? .1 : .45, h = yakin ? 6.5 : 15.5; return { p: add(o, f, k).map(r2), v: [f[0] * h + s.v[0] * .5, f[1] * h + (yakin ? 1.6 : 2.6), f[2] * h + s.v[2] * .5].map(r2) }; }
const inside = (p, r = .07) => { const v = q => p[0] > q.a[0] - r && p[0] < q.b[0] + r && p[1] > q.a[1] - r && p[1] < q.b[1] + r && p[2] > q.a[2] - r && p[2] < q.b[2] + r; for (const q of BOXES) if (v(q)) { if (!q.ince) return q; const k = q.ince.find(v); if (k) return k; } return null; };
/** Bombayı bir adım (1/60 sn) uçurur; sekmişse çarptığı malzemeyi döndürür */
export function fly(b) { let m = null; for (let k = 0; k < 2; k++) { b.v[1] -= 14 / 120; for (let i = 0; i < 3; i++) { const o = b.p[i]; b.p[i] += b.v[i] / 120; const q = inside(b.p) || (i !== 1 && abs(b.p[i]) > (i ? HALF[1] : HALF[0]) - .1 ? BOXES[0] : null); if (q) { b.p[i] = o; if (abs(b.v[i]) > 1.2) m = q.m; b.v[i] *= i === 1 ? -.36 : -.45; for (let j = 0; j < 3; j++) if (j !== i) b.v[j] *= i === 1 ? .8 : .9; if (i === 1 && abs(b.v[1]) < .5) b.v[1] = 0; } } } return m; }
/** Patlamanın bir bedene verdiği hasar: siper arkasındakine değmez */
export function blast(p, at, low = 0) { const o = [p[0], p[1] + .15, p[2]], d = hypot(at[0] - p[0], at[1] + .8 - p[1], at[2] - p[2]); if (d > BLAST) return 0; const seen = [1.5 - .5 * low, .9 - .3 * low, .3].filter(y => sees(o, [at[0], at[1] + y, at[2]])).length; return seen ? 135 * Math.pow(1 - d / BLAST, 1.25) * (.55 + .15 * seen) : 0; }
/** Flaşın bir göze etkisi, 0..1: uzaklık ve bakış yönü */
export function dazzle(p, s) { const e = eye(s), o = [p[0], p[1] + .15, p[2]], v = sub(o, e), d = len(v); if (d > 24 || !clear(e, o)) return 0; const c = dot(unit(v), look(s.yaw, s.pitch)); return clamp((c > .5 ? 1 : c > 0 ? .6 : .2) * (1.25 - d / 24), 0, 1); }
export const fogs = [];   // { p, r }: sis bulutları, görüş çizgisini keser
export const hazy = (a, b) => fogs.some(f => { const d = sub(b, a), l = len(d) || 1, u = unit(d), t = clamp(dot(sub(f.p, a), u), 0, l), q = len(sub(add(a, u, t), f.p)); return q < f.r * .8; });
export const clear = (a, b) => sees(a, b) && !hazy(a, b);

// ---- Yol bulma ---- bir metrelik kareler, her karede basılabilen en yüksek yüzey
const cell = (x, z) => clamp(floor(x + HALF[0]), 0, NX - 1) + NX * clamp(floor(z + HALF[1]), 0, NZ - 1), spot = i => [i % NX - HALF[0] + .5, floor(i / NX) - HALF[1] + .5];
export function nav() {
  if (grid) return grid; const y = new Float32Array(NX * NZ).fill(99);
  for (let i = 0; i < y.length; i++) { const [x, z] = spot(i); const l = SOLID.filter(q => x + .34 > q.a[0] && x - .34 < q.b[0] && z + .34 > q.a[2] && z - .34 < q.b[2]); y[i] = [0, ...l.map(q => q.b[1])].sort((a, b) => a - b).find(t => !l.some(q => t + BODY.h > q.a[1] && t < q.b[1] - 1e-5 && q.b[1] > 0)) ?? 99; }
  // yalnız yürüyerek çıkılabilen yerler: komşu arası yükseklik basamaklar boyunca denenir
  // deneme yürüyüşü en çok 2,2 metredir: yalnız yakındaki kutulara bakmak aynı sonucu kat kat hızlı verir
  const hep = SOLID, link = Array.from(y, () => []); for (let i = 0; i < y.length; i++) { if (y[i] > 2.3) continue; const [x, z] = spot(i); SOLID = hep.filter(q => x + 3 > q.a[0] && x - 3 < q.b[0] && z + 3 > q.a[2] && z - 3 < q.b[2]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const cx = i % NX + a, cz = floor(i / NX) + b; if (cx < 0 || cz < 0 || cx >= NX || cz >= NZ) continue; const j = cx + NX * cz; if (y[j] > 2.3) continue; if (walkable(x, z, y[i], x + a, z + b, y[j])) link[i].push([j, a && b ? 1.42 : 1]); } }
  SOLID = hep;
  // sahadan erişilemeyen adacıklar dışarıda kalır
  const ok = new Set([cell(...SPAWNS[0][2])]), q = [...ok]; while (q.length) for (const [j] of link[q.pop()]) if (!ok.has(j)) { ok.add(j); q.push(j); } return grid = { y, link, ok: [...ok] };
}
function walkable(x, z, y, x2, z2, y2) { const s = fresh(x, z, atan2(-(x2 - x), -(z2 - z))); s.p[1] = y; if (hits(x, y, z, BODY.h)) return false; for (let i = 0; i < 26; i++) { move(s, { x: 0, z: 1 }, 1 / 60); if (hypot(s.p[0] - x2, s.p[2] - z2) < .3 && s.p[1] > y2 - .3) return true; } return false; }
/** kac: bu gözün gördüğü kareler pahalıdır, yol siper arkasından dolanır */
export function route(from, to, kac) {
  const acik = new Map(), bedel = i => { if (!kac) return 0; let v = acik.get(i); if (v === undefined) { const [x, z] = spot(i); acik.set(i, v = sees(kac, [x, nav().y[i] + 1.5, z]) ? 9 : 0); } return v; };
  const g = nav(), near = p => { let b = 0, d = 1e9; for (const i of g.ok) { const [x, z] = spot(i), e = hypot(x - p[0], z - p[2]) + 2 * abs(g.y[i] - p[1]); if (e < d && (e > 3 || sees([p[0], p[1] + .5, p[2]], [x, g.y[i] + .5, z]))) { d = e; b = i; } } return b; }, a = near(from), b = near(to), [bx, bz] = spot(b), cost = new Map([[a, 0]]), prev = new Map(), open = [[0, a]], bitti = new Set();
  // ikili yığın: açık liste sıralı tutulmaz, en ucuz kare hep başta durur
  const koy = v => { let i = open.push(v) - 1; while (i) { const u = i - 1 >> 1; if (open[u][0] <= v[0]) break; open[i] = open[u]; i = u; } open[i] = v; }, al = () => { const o = open[0], v = open.pop(), n = open.length; if (n) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && open[c + 1][0] < open[c][0]) c++; if (open[c][0] >= v[0]) break; open[i] = open[c]; i = c; } open[i] = v; } return o; };
  while (open.length) { const [, i] = al(); if (i === b) break; if (bitti.has(i)) continue; bitti.add(i); for (const [j, c] of g.link[i]) { const e = cost.get(i) + c + bedel(j); if (e < (cost.get(j) ?? 1e9)) { cost.set(j, e); prev.set(j, i); const [x, z] = spot(j); koy([e + hypot(x - bx, z - bz), j]); } } }
  if (a !== b && !prev.has(b)) return []; const l = []; for (let i = b; i !== a; i = prev.get(i)) l.push(spot(i)); return l.reverse();
}
// ic: gezinirken binanın içini seçme payı; açık yol daha geniş diye botlar hep oraya yığılmaz
export const roam = () => { const g = nav(), k = MAPS[MAP].ic, ev = random() < k; let i, x, z, n = 0; do { i = g.ok[floor(random() * g.ok.length)]; [x, z] = spot(i); } while (k && x > 4 !== ev && n++ < 40); return [x, g.y[i], z]; };

/** Dengeli takım: kişileri güçlerine göre iki eşit kalabalık takıma böler. l: [{ id, guc, team }]; aynı dengede en az kişinin yer değiştirdiği bölünme seçilir. Dönen: id → takım */
export function dengele(l) {
  const n = l.length, h = n >> 1, top = l.reduce((a, x) => a + x.guc, 0); let en = null; for (let m = 0; m < 1 << n; m++) { let k = 0, g = 0, d = 0; for (let i = 0; i < n; i++) { const b = m >> i & 1; k += b; if (b) g += l[i].guc; if (b !== l[i].team) d++; } if (k !== h && k !== n - h) continue; const f = Math.round(abs(top / 2 - g) * 1e4); if (!en || f < en.f || f === en.f && d < en.d) en = { f, d, m }; }
  return new Map(l.map((x, i) => [x.id, en.m >> i & 1]));
}

// ---- Sesin yolu ---- ses.js sorar: ne kadar engelli, hangi açıklıktan dolaşıyor, dinleyenin çevresi ne kadar kapalı
/** Sesin geldiği noktanın ve çevresinin ne kadarı engelli: 0 açık, 1 tümüyle duvar arkası */
export function engel(a, b) { const d = hypot(b[0] - a[0], b[2] - a[2]) || 1, x = (b[2] - a[2]) / d * .55, z = (a[0] - b[0]) / d * .55; let n = 0; for (const q of [b, [b[0] + x, b[1], b[2] + z], [b[0] - x, b[1], b[2] - z], [b[0], b[1] + .9, b[2]]]) if (!sees(a, q)) n++; return n / 4; }
const yollar = new Map();
/** Duvar arkasındaki sesin dolaştığı yol: görülen son köşe ve toplam uzunluk. Bir metrelik karelerde bir süre hatırlanır */
export function dolas(a, b, t) {
  const k = MAP + ':' + cell(a[0], a[2]) + ':' + cell(b[0], b[2]), o = yollar.get(k); if (o && t - o.t < 4) return o.y; if (yollar.size > 300) yollar.clear();
  const l = route([a[0], a[1] - 1.6, a[2]], b), g = nav(); let y = null; if (l.length > 1) { let d = 0, e = [a[0], a[2]], son = null; for (const q of l) { d += hypot(q[0] - e[0], q[1] - e[1]); e = q; const p = [q[0], g.y[cell(...q)] + 1.4, q[1]]; if (sees(a, p)) son = p; } if (son) y = { p: son, d }; } yollar.set(k, { t, y }); return y;
}
/** Dinleyenin yeri: ic 1 kapalı oda, 0 açık alan; boy çevredeki duvarların ortalama uzaklığı (m) */
export function oda(p) { const r = ROOMS[MAP].find(([, a, b, c, d]) => p[0] >= a && p[0] <= c && p[2] >= b && p[2] <= d); let n = 0; for (let i = 0; i < 8; i++) { const w = ray(p, [sin(i * PI / 4), 0, cos(i * PI / 4)], 25); n += w ? w.t : 25; } return { ic: r && /evi|vagon|salonu|Mahzen|Yemekhane|Üretim|Lobi|Ambar$/.test(r[0]) || ray(p, [0, 1, 0], 6) ? 1 : 0, boy: n / 8 }; }

// ---- Botlar ----
export const SKILL = [{ ad: 'Kolay', see: .75, turn: 3.2, err: 5.5, calm: .9, burst: 4, move: .55, duy: .95, taktik: 0 }, { ad: 'Orta', see: .42, turn: 5.5, err: 3, calm: .6, burst: 6, move: .85, duy: .5, taktik: .75 }, { ad: 'Zor', see: .22, turn: 9, err: 1.5, calm: .35, burst: 9, move: 1, duy: .28, taktik: 1 }, { ad: 'Dengeli' }];
const mix = v => { v = clamp(v, 0, 2); const i = min(1, floor(v)), a = SKILL[i], b = SKILL[i + 1]; return Object.fromEntries(['see', 'turn', 'err', 'calm', 'burst', 'move', 'duy', 'taktik'].map(k => [k, lerp(a[k], b[k], v - i)])); };
/** Çatışma yeri seçimi: hedefi gören, arkadaşların açısından uzak, siperi yakın ve yolu kısa olan kare kazanır */
function mevki(s, h, pals) {
  const g = nav(), o = [h[0], h[1] + 1.4, h[2]], yakin = pals.map(m => m.s.p).filter(p => hypot(p[0] - h[0], p[2] - h[2]) < 20).map(p => atan2(p[0] - h[0], p[2] - h[2])); let best = null, en = -1e9;
  for (let i = 0, n = 0; i < 90 && n < 14; i++) { const c = g.ok[floor(random() * g.ok.length)], [x, z] = spot(c), d = hypot(x - h[0], z - h[2]); if (d < 5 || d > 15) continue; n++; let v = -.09 * hypot(x - s.p[0], z - s.p[2]) + (g.link[c].length < 8 ? .7 : 0) + .4 * g.y[c]; if (sees(o, [x, g.y[c] + 1.5, z])) v += 3; const a = atan2(x - h[0], z - h[2]); for (const b of yakin) v += 2.4 * min(1, abs(wrap(a - b)) / 1.6) / yakin.length; if (v > en) { en = v; best = [x, g.y[c], z]; } }
  return best || h;
}
/** Kuşatma: çatışan arkadaşın açısından en az 60 derece uzakta, rakibi gören bir yer ve oraya rakibin göremediği yoldan gidiş; yoksa null */
function dolan(s, h, dost) {
  const g = nav(), o = [h[0], h[1] + 1.5, h[2]], ana = atan2(dost[0] - h[0], dost[2] - h[2]), l = []; for (let i = 0; i < 160 && l.length < 12; i++) { const c = g.ok[floor(random() * g.ok.length)], [x, z] = spot(c), d = hypot(x - h[0], z - h[2]), a = abs(wrap(atan2(x - h[0], z - h[2]) - ana)); if (d < 4 || d > 14 || a < 1.05 || !sees(o, [x, g.y[c] + 1.5, z])) continue; l.push([hypot(x - s.p[0], z - s.p[2]) - 3 * min(a, 2), [x, g.y[c], z]]); }
  l.sort((a, b) => a[0] - b[0]); for (const [, p] of l.slice(0, 2)) { const y = route(s.p, p, o); if (y.length && y.length < 32) return y; } return null;
}
/** Birkaç adımda varılan, hedefin göremediği en yakın yer; yoksa null */
function siper(s, foe) {
  const g = nav(), o = eye(foe); let best = null, en = 99; for (let i = 0; i < 40; i++) { const x = s.p[0] + (random() - .5) * 13, z = s.p[2] + (random() - .5) * 13, c = cell(x, z), y = g.y[c]; if (!g.link[c].length || y > 2.3) continue; const [a, b] = spot(c), d = hypot(a - s.p[0], b - s.p[2]); if (d < 1 || d >= en || d > 7 || sees(o, [a, y + 1.5, b]) || sees(o, [a, y + .8, b])) continue; en = d; best = [a, y, b]; }
  if (!best) return null; const l = route(s.p, best); return l.length && l.length < 9 ? l : null;
}
export class Bot {
  constructor(level = 1, base = 1) { this.tune(level === 3 ? base : level); this.kit = [0, 1]; this.reset(); }
  /** Ustalık 0 (kolay) ile 2 (zor) arasında sürekli ayarlanır */
  tune(v) { this.k = mix(v); }
  reset() { this.path = []; this.mark = null; this.saw = 0; this.lost = 0; this.side = 1; this.flip = 0; this.off = [0, 0]; this.hold = 0; this.rest = 0; this.stuck = 0; this.think = 0; this.last = null; this.blind = 0; this.bekle = 0; this.nade = 1; this.wary = 2 + random() * 5; this.ses = null; this.tut = 0; this.bak = null; this.gizli = 0; this.korun = 0; }
  /** Bir ses duyuldu: ateş 45 m; koşu adımı açıkta 16, duvar arkasında 11 m; yürüyüş 9 ve 6 m. Yer tahmini uzaklıkla ve duvarla bozulur; sessiz yürüyen ve çömelen duyulmaz */
  duy(p, tur, s, acik) { const d = hypot(p[0] - s.p[0], p[2] - s.p[2]), guc = tur === 'ates' ? 2 : 1; if (this.dummy || d > (guc > 1 ? 45 : (tur === 'kosu' ? 16 : 9) * (acik ? 1 : .68)) || this.ses && this.ses.guc > guc && this.ses.yas < 1.5) return; const e = d * (acik ? .08 : .2), q = [p[0] + (random() - .5) * e, p[1], p[2] + (random() - .5) * e]; if (this.ses && this.ses.yas < 1.5) { this.ses.p = q; this.ses.guc = guc; this.ses.yas = 0; } else this.ses = { p: q, guc, yas: 0, bekle: this.k.duy * (.75 + random() * .5) }; }
  /** Vurulan, merminin geldiği yeri bilir */
  vuruldu(p, s) { if (!this.vis) { this.ses = { p: p.slice(), guc: 3, yas: 0, bekle: min(this.ses ? this.ses.bekle : 9, this.k.duy * .6) }; } }
  yuru(s, q, dt) { const n = this.path[0]; if (!n) return false; const x = n[0] - s.p[0], z = n[1] - s.p[2]; if (hypot(x, z) < .45) { this.path.shift(); this.stuck = 0; } const e = atan2(-x, -z) - s.yaw; q.x = -sin(e); q.z = cos(e); this.stuck += dt; if (this.stuck > .9) { q.jump = true; if (this.stuck > 1.6) { this.path = []; this.stuck = 0; } } return true; }
  /** s bedeni, a silahı, foes görünen dünyadaki rakipler; komutları döndürür */
  drive(s, a, foes, dt, hp = 100, pals = []) {
    const K = this.k, me = eye(s), q = { x: 0, z: 0, sprint: false, jump: false, low: false, ads: false, fire: false, reload: false }; this.think -= dt; this.wary -= dt; this.korun -= dt; if (this.ses) { this.ses.bekle -= dt; if ((this.ses.yas += dt) > 4) this.ses = null; }
    if (this.dummy) { this.flip -= dt; if (this.flip <= 0) { this.flip = 1 + random() * 1.6; this.side = -this.side; } if (this.dummy > 1) q.x = this.side * .6; return q; }
    if (this.blind > 0) { this.blind -= dt; this.vis = false; this.saw = 0; q.x = this.side; s.yaw += this.side * dt * .8; return q; }
    if (this.think <= 0) { this.think = .1; let best = null, d = 1e9; for (const e of foes) { const h = eye(e.s), v = sub(h, me), l = len(v), front = dot(unit(v), look(s.yaw, s.pitch)) > .25 || l < 5 || this.mark === e.id; if (front && l < d && clear(me, h)) { d = l; best = e; } } if (best) { if (this.mark !== best.id) { const v = sub(eye(best.s), me); this.mark = best.id; this.saw = this.tetik && abs(wrap(atan2(-v[0], -v[2]) - s.yaw)) < .3 ? K.see * .5 : 0; this.tetik = 0; /* beklediği açıdan çıkana daha çabuk tepki verir: tek seçenekli tepki süresi, seçmeli tepkinin yarısı kadardır */ this.off = [(random() - .5) * 2, (random() - .5) * 2]; } this.lost = 0; this.last = best.s.p.slice(); this.vis = true; this.ses = null; } else { this.vis = false; // arkadaşın gördüğü rakibin yeri kısa bir gecikmeyle öğrenilir
        if (!this.ses && !this.last && this.k.taktik) for (const m of pals) if (m.ai && m.ai.vis && m.ai.last) { this.ses = { p: m.ai.last.slice(), guc: 1.5, yas: 0, bekle: this.k.duy + .35, dost: true }; break; } } }
    const foe = foes.find(e => e.id === this.mark);
    if (foe && this.vis) {
      this.saw += dt; const body = bones(foe.s), t = lerp3(body.hip, body.chest, .55), v = sub(t, me), l = len(v), grow = K.err * (.35 + Math.exp(-this.saw / K.calm)) * PI / 180, wy = atan2(-v[0], -v[2]) + this.off[0] * grow, wp = atan2(v[1], hypot(v[0], v[2])) + this.off[1] * grow * .6;
      if (random() < dt * 2.2) this.off = [(random() - .5) * 2, (random() - .5) * 2]; const dy = wrap(wy - s.yaw), dp = wp - s.pitch, m = K.turn * dt; s.yaw += clamp(dy * min(1, 14 * dt), -m, m); s.pitch += clamp(dp * min(1, 14 * dt), -m, m);
      const want = l < 5.5 ? 1 : 0; if (a.w !== want && this.kit.includes(want) && !a.load) swap(a, want); q.ads = l > (durbunlu(a.w) ? 4 : 9) && a.w !== 1 && a.w !== 5; this.flip -= dt; if (this.flip <= 0) { this.flip = .5 + random() * .9; this.side = random() < .5 ? -1 : 1; if (random() < .12 * K.move) this.hop = true; }
      q.x = this.side * K.move; q.z = a.w === 1 && l > 4.5 ? .9 : l > 13 ? .7 : l < 4 ? -.5 : 0; if (a.w === 5) { q.x *= .25; q.z = 1; q.sprint = l > 4; this.stuck += dt; if (this.stuck > 1.2) { this.stuck = 0; q.jump = true; } } else if ((hp < 30 || a.load) && K.taktik > .5 && l > 4) { if (!this.gizli && this.korun <= 0) { this.korun = 2.5; const y = siper(s, foe.s); if (y) { this.path = y; this.gizli = 1; } } if (!(this.gizli && this.yuru(s, q, dt))) { q.z = -.8; q.x *= .6; } } q.jump = !!this.hop; this.hop = false;
      if (this.saw > K.see && abs(dy) < .07 + .25 / l && (a.w !== 5 || l < 1.9)) { if (this.rest > 0) this.rest -= dt; else { q.fire = GUNS[a.w].auto || !a.down; this.hold += dt; if (l > 7) q.x *= .15; if (this.hold > K.burst / 10) { this.hold = 0; this.rest = .18 + random() * .3; } } }
      if (!this.gizli || !a.load && hp >= 30 || !this.path.length) { this.path = []; this.gizli = 0; } this.bak = null;
    } else {
      if (this.gizli) { // sipere girdi: şarjör dolana ya da soluklanana dek bekler, bakışı gelinen yönde kalır
        this.gizli += dt; q.reload = a.ammo[a.w] < GUNS[a.w].mag * .7; if (this.gizli < 9 && this.path.length && this.gizli < 3 && this.yuru(s, q, dt)) { q.hiz = GUNS[a.w].hiz; return q; } this.path = []; q.low = true; if (!a.load && !q.reload && this.gizli > 1.1 || this.gizli > 4) this.gizli = 0; if (this.last) { const g = atan2(-(this.last[0] - s.p[0]), -(this.last[2] - s.p[2])), m = K.turn * dt; s.yaw += clamp(wrap(g - s.yaw) * min(1, 8 * dt), -m, m); } if (!this.ses || this.ses.guc < 3) { q.hiz = GUNS[a.w].hiz; return q; } this.gizli = 0; }
      // duyulan yere döner, sonra başka bir açıdan yaklaşır
      if (this.ses && this.ses.bekle <= 0 && !this.ses.alindi) { this.ses.alindi = true; this.bak = { p: this.ses.p, t: .9 }; if (K.taktik && !this.want && !this.last) { this.last = null; const h = this.ses.p, m = pals.find(m => m.ai ? m.ai.vis : clear(eye(m.s), [h[0], h[1] + 1.3, h[2]])), y = m && random() < K.taktik && dolan(s, h, m.s.p); this.path = y || route(s.p, random() < K.taktik ? mevki(s, h, pals) : h); this.hedef = h; this.kusat = y ? 1 : 0; } }
      this.lost += dt; this.saw = 0; if (this.lost > 5) { this.mark = null; this.last = null; } if (a.ammo[a.w] < GUNS[a.w].mag * .5) q.reload = true;
      // köşeye çekilen rakibin son görüldüğü yere bomba
      if (this.last) this.seen = this.last; if (this.nade && this.wary <= 0 && this.seen && this.lost > .5 && this.lost < 2.5) { this.wary = 3; const v = sub(this.seen, me), L = hypot(v[0], v[2]), yaw = atan2(-v[0], -v[2]); if (L > 8 && L < 21 && random() < .3 + .3 * K.move) for (let p = -.1; p < .9; p += .05) if (!ray(me, look(yaw, p), 4)) {
        // bombanın uçuşu önce hesaplanır: hedefe yakın, kendinden patlama boyundan uzak duracaksa atılır
        const b = toss({ ...s, yaw, pitch: p }), n = Math.ceil(BOMB[0].fuse * 60); for (let i = 0; i < n; i++) fly(b); if (hypot(b.p[0] - this.seen[0], b.p[2] - this.seen[2]) < 3.5 && hypot(b.p[0] - s.p[0], b.p[2] - s.p[2]) > BLAST + .5) { this.nade--; q.bomb = { yaw, pitch: p }; this.bekle = 2.3; break; }
      } }
      if (this.ses && this.ses.bekle > 0 && this.ses.guc < 3 && K.taktik && !this.want && !this.last && pals.some(m => m.ai && m.ai.vis)) { q.hiz = GUNS[a.w].hiz; return q; }   // arkadaşı çatışırken gelişigüzel açığa çıkmaz, önce nereden gideceğine karar verir
      this.tetik = 0; const w = this.want; if (w && hypot(w[0] - s.p[0], w[2] - s.p[2]) < (this.esik || 2.2)) { this.path = []; const nb = this.nobet; if (nb) { this.flip -= dt; if (this.flip <= 0) { this.flip = .9 + random() * 1.6; this.side = (random() - .5) * (this.ince ? .3 : 1.1); } this.tetik = 1; const h = this.ses && this.ses.bekle <= 0 ? this.ses.p : nb, g = atan2(-(h[0] - s.p[0]), -(h[2] - s.p[2])) + (h === nb ? this.side : 0), m = K.turn * dt; s.yaw += clamp(wrap(g - s.yaw) * min(1, 5 * dt), -m, m); s.pitch *= 1 - min(1, 5 * dt); q.low = K.move > .8 && !this.dik; q.hiz = GUNS[a.w].hiz; if (a.ammo[a.w] < GUNS[a.w].mag * .7) q.reload = true; return q; } this.flip -= dt; if (this.flip <= 0) { this.flip = .8 + random() * 1.4; this.side = random() < .5 ? -1 : 1; } s.yaw += this.side * dt * 1.3; q.low = K.move > .8; q.hiz = GUNS[a.w].hiz; return q; }
      if (!this.path.length) { // seçtiği yere varınca bir an bakar, sonra üstüne gider
        if (this.hedef && !w) { this.tut ||= .35 + random() * .45; if ((this.tut -= dt) > 0) { const h = this.hedef, g = atan2(-(h[0] - s.p[0]), -(h[2] - s.p[2])), m = K.turn * dt; s.yaw += clamp(wrap(g - s.yaw) * min(1, 8 * dt), -m, m); q.hiz = GUNS[a.w].hiz; return q; } this.tut = 0; this.path = route(s.p, this.hedef); this.hedef = null; }
        if (!this.path.length) { const h = !w && this.last; if (h && random() < K.taktik) { this.path = route(s.p, mevki(s, h, pals)); this.hedef = h; } else this.path = route(s.p, w || h || roam()); this.last = null; } }
      const n = this.path[0]; if (n) { const x = n[0] - s.p[0], z = n[1] - s.p[2]; if (hypot(x, z) < .45) { this.path.shift(); this.stuck = 0; } const yaw = atan2(-x, -z), far = this.path[min(3, this.path.length - 1)] || n, g = atan2(-(far[0] - s.p[0]), -(far[1] - s.p[2])), m = K.turn * dt; const b = this.bak && (this.bak.t -= dt) > 0 ? this.bak.p : null, g2 = b ? atan2(-(b[0] - s.p[0]), -(b[2] - s.p[2])) : g; s.yaw += clamp(wrap(g2 - s.yaw) * min(1, 9 * dt), -m, m); s.pitch *= 1 - min(1, 5 * dt); const e = yaw - s.yaw; q.x = -sin(e); q.z = cos(e); q.sprint = !b && K.move > .6 && this.path.length > 4; if ((this.bekle -= dt) > 0) { q.x = q.z = 0; q.sprint = false; q.low = true; return q; } this.stuck += dt; if (this.stuck > .9) { q.jump = true; if (this.stuck > 1.6) { this.path = []; this.stuck = 0; } } }
    }
    q.hiz = GUNS[a.w].hiz; return q;
  }
}

// Doğunca bakış önündeki konteynere değil, en yakın açıklığa döner
/** Doğunca bakış: ortaya giden yolun gözle görülen en uzak köşesi. Duvara bakarak doğulmaz, yol kendiliğinden bulunur */
/** Bir rakibin gözü ve birkaç adım sonra bakabileceği yerler */
const gozler = p => { const o = [[p[0], p[1] + 1.6, p[2]]]; for (let k = 0; k < 8; k++) { const a = k * PI / 4, q = [p[0] + sin(a) * 5, p[1] + 1.6, p[2] + cos(a) * 5]; if (sees(o[0], q)) o.push(q); } return o; };
/** Ayağın altındaki en yakın zemine uzaklık; kenarda duran beden için köşelerine de bakılır */
export const bosluk = p => min(...[[0, 0], [.3, .3], [.3, -.3], [-.3, .3], [-.3, -.3]].map(([a, b]) => { const w = ray([p[0] + a, p[1] + .3, p[2] + b], [0, -1, 0], 40); return w ? w.t - .3 : 40; }));
export function yon(x, z) { const o = [x, 1.6, z]; let c = null; if (hypot(x, z) > 6) for (const [a, b] of route([x, 0, z], [0, 0, 0])) { if (hypot(a - x, b - z) > 1.5 && !sees(o, [a, 1.5, b])) break; c = [a, b]; } const y = c ? atan2(x - c[0], z - c[1]) : z > 0 ? 0 : PI, son = facing(x, z, y, c && hypot(c[0] - x, c[1] - z) > 5 ? 2 : c ? 5 : 7), w = ray(o, look(son, 0), 9); return w ? facing(x, z, y, 11) : son; }
function facing(x, z, yaw, en = 7) { let best = yaw, far = -1; for (let i = -en; i <= en; i++) { const a = yaw + i * .2, open = min(...[-.09, 0, .09].map(k => { const w = ray([x, 1.6, z], look(a + k, 0), 26); return w ? w.t : 26; })) - abs(i) * .5 - 1.1 * [-.5, -.4, -.3, -.2, .2, .3, .4, .5].filter(k => { const w = ray([x, 1.6, z], look(a + k, 0), 3); return !!w; }).length; if (open > far) { far = open; best = a; } } return wrap(best); }

// ---- Maç ---- yalnız maçı kuran telefonda çalışır; sonuçları olay olarak duyurur
export const MODES = { 1: { ad: '1v1', goal: 10 }, 2: { ad: '2v2', goal: 25 }, 3: { ad: '3v3', goal: 40 }, 5: { ad: '5v5', goal: 60 } }, BOY = [1, 2, 3, 5], EN = 10, TIME = 300, BACK = 2.6, SAFE = 1.5, GOLD = 45;
/** Bu kalabalığa yeten en küçük maç boyu */
export const boyu = (n, en = 1) => BOY.find(b => b >= en && b * 2 >= n) || 5;
// solo: herkes kendi takımıdır, takım numarası 0..9
export const TUR = {
  takim: { ad: 'Takım', not: 'Rakip takımı vur, sayıya ilk ulaşan kazanır.' },
  tek: { ad: 'Herkes tek', not: 'Takım yok, herkes rakip.', solo: true },
  yaris: { ad: 'Silah yarışı', not: 'Her öldürmede silahın değişir, son silah bıçak. Bıçakla vurduğun bir basamak geriler.', solo: true },
  bolge: { ad: 'Bölge', not: 'İşaretli alanda kalabalık olan takım saniyede bir sayı alır. Alan 40 saniyede bir taşınır.' },
  kur: { ad: 'Bomba kur', not: 'Bir takım A ya da B alanına bomba kurar, öteki alanları korur. Vurulan, tur bitene kadar dönmez.' },
  talim: { ad: 'Atış alanı', not: 'Ateş etmeyen hedefler.' }
};
export const RACE = [3, 3, 0, 8, 1, 1, 7, 2, 9, 4, 5], ZONE = { r: 3.6, t: 40 };
/** Maç kuralı: kuran seçer, herkeste aynı işler. Her hafta biri öne çıkar ama hepsi her zaman açıktır */
export const KURAL = [{ ad: 'Olağan', not: 'Ek kural yok.' }, { ad: 'Ay yürüyüşü', not: 'Yerçekimi düşük: uzağa ve yükseğe zıplarsın.', g: .6 }, { ad: 'Kafa avı', not: 'Kafadan vuruş öldürür, gövdeye vuruş az can götürür.', kafa: true }, { ad: 'Cam gibi', not: 'Her isabet iki buçuk kat ağır.', guc: 2.5 }, { ad: 'Magnum gecesi', not: 'Herkeste yalnız Magnum ve bıçak var.', sil: 9 }, { ad: 'Hızlı ayak', not: 'Herkes dörtte bir daha hızlı koşar.', hiz: 1.25 }, { ad: 'Rastgele silah', not: 'Her doğuşta başka iki silah gelir.', zar: true }, { ad: 'Can çalan', not: 'Öldüren 50 can kazanır.', can: 50 }, { ad: 'Bomba yağmuru', not: 'Bomba dört saniyede yenilenir.', dolum: 4 }];
export const hafta = (t = Date.now()) => floor((t / 864e5 + 3) / 7), haftaKurali = t => 1 + hafta(t) % (KURAL.length - 1); export let KUR = KURAL[0]; export const kural = i => { KUR = KURAL[i] || KURAL[0]; return KURAL.indexOf(KUR); };
export const goalOf = (tur, size) => tur === 'tek' ? [10, 15, 20, 20, 20][size - 1] : tur === 'yaris' ? RACE.length : tur === 'bolge' ? [40, 60, 60, 60, 60][size - 1] : tur === 'talim' ? Infinity : tur === 'kur' ? 6 : MODES[size].goal;
const top = l => { const a = max(...l); return l.filter(x => x === a).length > 1 ? -1 : l.indexOf(a); };
export class Match {
  constructor(size, emit, tur = 'takim', help = false) { this.size = size; this.tur = tur; this.solo = !!TUR[tur].solo; this.goal = goalOf(tur, size); this.help = help; this.emit = emit; this.men = new Map(); this.score = this.solo ? Array(EN).fill(0) : [0, 0]; this.left = tur === 'talim' ? 900 : TIME; this.over = false; this.gold = false; this.zone = 0; this.zoneT = ZONE.t; this.own = -1; this.sec = [0, 0]; this.t = 0; }
  join(id, name, team, bot = false) { const m = { id, name, team, bot, hp: 0, k: 0, d: 0, y: 0, adim: 0, kafa: 0, uzak: 0, run: 0, seri: 0, bomba: 0, bicak: 0, hasar: 0, alan: 0, oc: 0, kotu: 0, from: new Map(), foe: null, dead: true, wait: 0, safe: 0, away: false, deadT: -9, p: null }; this.men.set(id, m); return m; }
  spot(m) {
    // Tek başına oyunda rakip her yöndedir: sahanın her yerinden, kimsenin görmediği uzak bir yer aranır
    if (this.solo) { const g = nav(), l = SPAWNS.flat(); for (let i = 0; i < 40; i++) { const c = g.ok[floor(random() * g.ok.length)]; if (g.y[c] < .1 && g.link[c].length > 5) l.push(spot(c)); } let best = null, en = -1e9; for (const [x, z] of l) { let v = random() * 2; for (const e of this.men.values()) if (e !== m && !e.dead && e.p) { const d = hypot(e.p[0] - x, e.p[2] - z); v -= 60 / max(2, d); if (d < 11) v -= (11 - d) * 1.5; if ([1.6, .8].some(y => sees([e.p[0], e.p[1] + 1.6, e.p[2]], [x, y, z]))) v -= 25; } if (v > en) { en = v; best = [x, z]; } } return [...best, yon(best[0], best[1])]; }
    // Takımda: kendi yarısı ve güvenli ara yerler. Rakibin şimdi gördüğü yer kadar, birkaç adım sonra göreceği yer de elenir
    const g = nav(), l = SPAWNS.flatMap((s, t) => s.map(p => [...p, t === m.team ? 4 : 0])), foes = [], pals = [];
    for (const e of this.men.values()) if (e !== m && !e.dead && e.p) (e.team === m.team ? pals : foes).push(e.p);
    if (foes.length) for (let i = 0; i < 24; i++) { const c = g.ok[floor(random() * g.ok.length)]; if (g.y[c] < .1 && g.link[c].length > 5) l.push([...spot(c), 0]); }
    const eyes = foes.map(gozler);
    let best = null, score = -1e9; for (const [x, z, own] of l) { let v = own + random() * 2, d = 30; for (const p of pals) if (hypot(p[0] - x, p[2] - z) < 2) v -= 15;
      foes.forEach((p, i) => { const r = hypot(p[0] - x, p[2] - z), o = eyes[i]; d = min(d, r); if (r < 12) v -= (12 - r) * 1.5; if (sees(o[0], [x, 1.6, z]) || sees(o[0], [x, .8, z])) v -= 22; let n = 0; for (let k = 1; k < o.length; k++) if (sees(o[k], [x, 1.5, z])) n++; if (o.length > 1) v -= 14 * n / (o.length - 1); });
      v += d; if (v > score) { score = v; best = [x, z]; } }
    return [...best, yon(best[0], best[1])];
  }
  /** Üst üste ölen biraz daha uzun korunur (en çok 2,5 sn) */
  spawn(m) { const at = m.yer || this.spot(m); m.hp = HP; m.dead = false; m.bom = null; m.safe = SAFE + (this.solo && this.size > 3 ? 1.2 : 0) + min(1, max(0, m.kotu - 1) * .5); m.from.clear(); m.p = [at[0], 0, at[1]]; this.emit({ e: 'dogus', id: m.id, at, safe: m.safe, adim: m.adim }); }
  /** Denge yardımı: geride kalanın hasarı en çok beşte bir artar, ekranda yazar */
  aid(team) { if (!this.help) return 1; const l = this.score, gap = (max(...l) - l[team]) / (this.goal || 1); return 1 + clamp((gap - .15) * .7, 0, .2); }
  tick(dt) {
    if (this.over) return; this.left -= dt; this.t += dt;
    for (const m of this.men.values()) { m.safe = max(0, m.safe - dt); if (m.dead && !m.away && !m.yuk) { m.wait -= dt; if (m.wait <= 0) this.spawn(m); } }   // can ölene kadar geri gelmez
    if (this.tur === 'bolge') { this.zoneT -= dt; if (this.zoneT <= 0) { this.zone = (this.zone + 1) % ZONES.length; this.zoneT = ZONE.t; this.own = -1; this.emit({ e: 'alan', i: this.zone }); } const [x, z] = ZONES[this.zone], n = [0, 0]; for (const m of this.men.values()) if (!m.dead && m.p && hypot(m.p[0] - x, m.p[2] - z) < ZONE.r) { n[m.team]++; m.alan += dt; } const own = n[0] > n[1] ? 0 : n[1] > n[0] ? 1 : n[0] ? 2 : -1; if (own !== this.own) { this.own = own; this.emit({ e: 'sahip', o: own }); } if (own === 0 || own === 1) { this.sec[own] += dt; if (this.sec[own] >= 1) { this.sec[own] -= 1; this.score[own]++; this.emit({ e: 'puan', score: this.score.slice() }); this.done(own); } } }
    if (this.left <= 0) { if (!this.gold && this.tur !== 'talim' && top(this.score) < 0) { this.gold = true; this.left = GOLD; this.emit({ e: 'altin', left: GOLD }); } else this.end(); }
  }
  done(team) { if (!this.over && (this.score[team] >= this.goal || this.gold && top(this.score) >= 0)) this.end(); }
  /** Yarışta yalnız o basamağın silahı ya da bıçak geçerlidir; yolda olan son mermi için bir önceki de sayılır */
  allowed(m, w) { if (KUR.sil && this.tur !== 'yaris' && this.tur !== 'talim') return w === KUR.sil || w === BICAK; return this.tur !== 'yaris' || w === BICAK || w === RACE[m.adim] || w === RACE[max(0, m.adim - 1)] || w === RACE[min(RACE.length - 1, m.adim + 1)]; }
  /** Atıştan önce: atan canlı mı, silahın hızını aşıyor mu. Bağlantı takılınca biriken mermiler bir saniyelik pay içinde kabul edilir;
      ölmeden hemen önce sıkılan mermi de sayılır (yolda geçen süre atanın kusuru değildir) */
  fired(id, w, now) { const m = this.men.get(id), g = GUNS[w]; if (!m || m.dead && this.t - m.deadT > .2 || !g || this.over || !this.allowed(m, w)) return false; m.safe = 0; const gap = 60 / g.rate, next = (m.next || 0); if (now < next - .25) return false; m.next = max(now - 1, next) + gap * .9; return true; }
  /** Bomba atabilir mi: can başına hak, sonra bekleme */
  throws(id, k, now) { const m = this.men.get(id); if (!m || m.dead || this.over || this.tur === 'yaris' || !BOMB[k] || now < (m.nadeT || 0)) return false; const b = m.bom ||= { n: BOMB[k].n, t: now }, sure = this.dolum() - 1; while (b.n < BOMB[k].n && now - b.t >= sure) { b.n++; b.t += sure + 1; } if (b.n < 1) return false; if (b.n >= BOMB[k].n) b.t = now; b.n--; m.safe = 0; m.nadeT = now + .5; return true; }
  dolum() { return this.tur === 'talim' ? 2 : KUR.dolum || REFILL; }
  /** El bombası patladı */
  boom(id, p) { const l = []; for (const m of this.men.values()) if (!m.dead && m.p) { const d = blast(p, m.p, m.low || 0) * (m.id === id ? .6 : 1); if (d > 3) l.push([m.id, d]); } for (const [to, d] of l) this.hit(id, to, PATLAMA, 'govde', d); }
  hit(from, to, w, part, dmg) {
    const a = this.men.get(from), b = this.men.get(to), g = GUNS[w], self = from === to && w === PATLAMA; if (!a || !b || !g && w !== PATLAMA || this.over || b.dead || b.away || b.safe > 0 || a.team === b.team && !self || !(part in PART) || !(dmg > 0)) return false;
    dmg = max(1, Math.round(min(dmg, g ? most(w, part) : 135) * (self ? 1 : this.aid(a.team)) * (self ? 1 : KUR.guc || 1) * (KUR.kafa && g && !g.reach ? part === 'kafa' ? 4 : .4 : 1))); if (this.kosu) dmg = b.hp; const lost = min(dmg, b.hp); b.hp -= dmg; if (!self) { b.from.set(from, (b.from.get(from) || 0) + lost); a.hasar += lost; }
    if (b.hp > 0) { this.emit({ e: 'yara', id: to, by: from, hp: b.hp, part, dmg: lost, w }); return true; }
    b.hp = 0; b.dead = true; b.deadT = this.t; b.wait = this.kosu ? 1e9 : this.tur === 'talim' ? 1 : BACK; b.d++; b.run = 0; b.kotu++; let ast = null, big = 34; for (const [id, x] of b.from) if (id !== from && x > big && this.men.has(id)) { big = x; ast = id; } if (ast) this.men.get(ast).y++;
    const far = a.p && b.p ? hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) : 0, back = a.foe === to;
    if (!self) { a.k++; a.kotu = 0; a.run++; a.seri = max(a.seri, a.run); b.foe = from; if (back) { a.foe = null; a.oc++; } if (part === 'kafa') a.kafa++; if (w === PATLAMA) a.bomba++; else if (w === BICAK) a.bicak++; else a.uzak = max(a.uzak, Math.round(far)); if (KUR.can && !a.dead) { a.hp = min(HP, a.hp + KUR.can); this.emit({ e: 'can', id: from, hp: a.hp }); } }
    if (this.tur === 'yaris') { if (!self) { a.adim++; this.score[a.team] = a.adim; if (w === BICAK && b.adim) { b.adim--; this.score[b.team] = b.adim; } } } else if (this.tur !== 'bolge' && this.tur !== 'kur' && !self) this.score[a.team]++;
    this.emit({ e: 'olum', id: to, by: from, w, part, dmg: lost, score: this.score.slice(), hp: Math.ceil(max(0, a.hp)), al: b.from.get(from) || lost, ver: a.from.get(to) || 0, far: Math.round(far), ast, oc: back ? 1 : 0, seri: a.run, adim: [a.adim, b.adim] }); if (!self && this.tur !== 'bolge' && this.tur !== 'kur') this.done(a.team); return true;
  }
  end() { this.over = true; this.emit({ e: 'bitti', win: top(this.score), score: this.score.slice(), men: this.table() }); }
  table() { return [...this.men.values()].map(m => ({ id: m.id, name: m.name, team: m.team, bot: m.bot, k: m.k, d: m.d, y: m.y, kafa: m.kafa, uzak: m.uzak, seri: m.seri, bomba: m.bomba, bicak: m.bicak, hasar: Math.round(m.hasar), alan: Math.round(m.alan), oc: m.oc, kurma: m.kurma || 0, imha: m.imha || 0 })); }
}
// Maç sonunda herkes en öne çıktığı işle anılır; bir unvan bir kişiye gider
const TITLES = [['imha', 'Soğukkanlı', v => `${v} kez bombayı imha etti`, 1], ['kurma', 'Kurucu', v => `${v} kez bomba kurdu`, 1], ['kafa', 'Keskin göz', v => `${v} kafadan öldürme`, 2], ['alan', 'Nöbetçi', v => `alanda ${v} saniye`, 15], ['uzak', 'Uzak görüşlü', v => `${v} metreden öldürme`, 16], ['bicak', 'Sessiz', v => `${v} bıçakla öldürme`, 1], ['bomba', 'Bombacı', v => `${v} bombayla öldürme`, 1], ['y', 'Takım oyuncusu', v => `${v} yardım`, 2], ['seri', 'Durdurulamaz', v => `üst üste ${v} öldürme`, 3], ['oc', 'Rövanşçı', v => `${v} kez hesabı kapattı`, 2], ['hasar', 'Yorulmaz', v => `${v} hasar`, 1]];
export function honours(men, tur) { const out = new Map(), left = new Set(men.map(m => m.id)); for (const [k, ad, f, least] of TITLES) { const l = men.filter(m => left.has(m.id) && (m[k] || 0) >= least && m[k] === max(...men.map(x => x[k] || 0))); if (l.length === 1) { out.set(l[0].id, [ad, f(l[0][k])]); left.delete(l[0].id); } } for (const m of men) if (left.has(m.id) && (m.k || m.d)) { const [k, ad, f] = TITLES.filter(([k, , , n]) => (m[k] || 0) >= n).sort((a, b) => m[b[0]] / b[3] - m[a[0]] / a[3])[0] || (m.d ? ['d', 'Pes etmez', () => tur ? 'sonuna kadar oynadı' : 'her seferinde geri döndü'] : ['d', 'Ele geçmez', () => 'hiç vurulmadı']); out.set(m.id, [k === 'd' ? ad : 'İyi iş', f(m[k])]); } return out; }

export { spot, cell as kare };
