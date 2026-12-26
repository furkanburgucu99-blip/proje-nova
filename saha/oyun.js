// Saha: oyunun çekirdeği. Harita, hareket fiziği, isabet bölgeleri, silahlar, botlar ve maç kuralları.
// Çizim ve ağ bilmez; node içinde de çalışır. Metre, saniye, radyan. Bakış 0 iken yön −z.
export const { PI, sin, cos, abs, min, max, hypot, sqrt, atan2, floor, random } = Math;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrap = a => a - 2 * PI * Math.round(a / (2 * PI));
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vec = { add, sub, dot, len, unit, cross };
export const look = (yaw, pitch) => [-sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)];

// ---- Haritalar ---- Liman'ın iki yarısı birbirinin 180° dönmüş hâli, Fabrika'nınki aynadaki görüntüsü: iki takım da eşit saha görür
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
const ters = l => [l, l.map(([x, z]) => [-x, -z])], ayna = l => [l, l.map(([x, z]) => [x, -z])];
/** alan: Bölge modunun yerleri [x, z, zemin]; hedef: atış alanındaki hedefler [x, z, tür]; lamba: hazır ışığa giren lambalar [x, y, z, güç] */
export const MAPS = [
  { ad: 'Liman', not: 'Konteyner avlusu, üç koridor.', kutu: liman, dog: ters([[-12.5, 21.5], [-10, 21.6], [.5, 21.5], [3.5, 22], [14.5, 22], [12.3, 21.2]]), alan: [[0, 0, 1.25], [-11, 1.5, 0], [0, 0, 1.25], [11, -1.5, 0]], hedef: [[-12.5, 6, 1], [-11, 1, 2], [-13, -3, 1], [-12.5, -14.5, 2], [-3.5, 14.3, 2]], lamba: [[0, 3.6, 0], [8.6, 2.4, 11.5], [-8.6, 2.4, -11.5], [16, 4.6, 0], [-16, 4.6, 0]] },
  { ad: 'Fabrika', not: 'Bahçe, cephe yolu, galerili lobi, yemekhane ve üretim.', kutu: fabrika, ic: .8, dog: ayna([[-15.6, 21.5], [-10.6, 21.8], [-2.2, 21.8], [.6, 21.8], [10.4, 21.6], [14.6, 21.4]]), alan: [[-.5, 0, 0], [15.9, 0, 2.15], [-12.2, 0, 0], [7.6, 0, 0]], hedef: [[-16.6, 9.6, 1], [-6.6, 8.6, 2], [-13, -4.5, 1], [-6.6, -9, 2], [-1.4, 13.6, 2]], lamba: [] },
  { ad: 'Kasaba', not: 'Çeşmeli meydan, dar sokaklar, içine girilen evler. Yakın çatışma.', kutu: kasaba, dog: ters([[-12.5, 21.5], [-8, 21.8], [.5, 21.6], [3.8, 21.9], [14.4, 21.8], [11.2, 21.4]]), alan: [[0, 0, .6], [-14, 6.5, 0], [0, 0, .6], [14, -6.5, 0]], hedef: [[-16, 5, 1], [-3.2, 11, 2], [4.5, -3, 1], [-2, -11, 2], [5.4, 9, 2]], lamba: [[10.5, 2.7, 8.5], [-10.5, 2.7, -8.5]] },
  { ad: 'Gar', not: 'Karlı istasyon: bekleme salonu, içinden geçilen vagonlar, uzun peronlar.', kutu: gar, dog: ters([[-12.5, 21.5], [-8, 21.8], [.5, 21.6], [3.8, 21.9], [14.4, 21.8], [11.2, 21.4]]), alan: [[0, 0, .6], [-6.7, 1.5, 0], [0, 0, .6], [6.7, -1.5, 0]], hedef: [[-15, 3, 1], [-3.2, 11.6, 2], [-6.6, -2, 1], [-2, -13, 2], [6.4, 7.6, 2]], lamba: [[2.4, 3.4, 0], [-2.4, 3.4, 0], [-10, 2.7, 1.3], [-10, 2.7, 7], [10, 2.7, -1.3], [10, 2.7, -7]] }
];
export let MAP = 0, BOXES = [], SPAWNS = [], ZONES = []; let SOLID = BOXES, grid = null; const hazir = [];
/** Haritayı değiştirir: bütün hesaplar bundan sonra yeni kutularla yürür */
// Oda adları: [ad, x1, z1, x2, z2]
export const ROOMS = [[['Ambar', 13.8, -6, 18, 6], ['Ambar', -18, -6, -13.8, 6], ['Doğu koridoru', 6, -24, 18, 24], ['Batı koridoru', -18, -24, -6, 24], ['Orta avlu', -6, -24, 6, 24]], [['Yemekhane', 4, 6.45, 18, 24], ['Üretim', 4, -24, 18, -6.45], ['Lobi', 4, -6.45, 18, 6.45], ['Cephe yolu', -9.6, -24, 4, 24], ['Bahçe', -18, -24, -9.6, 24]], [['Doğu evi', 7, 5, 14, 12], ['Batı evi', -14, -12, -7, -5], ['Çeşme meydanı', -6.4, -13, 6.4, 13], ['Doğu seti', 12.8, -4.2, 18, 4.2], ['Batı seti', -18, -4.2, -12.8, 4.2], ['Güney sokağı', -18, 13, 18, 24], ['Kuzey sokağı', -18, -24, 18, -13], ['Doğu sokağı', 6.4, -24, 18, 24], ['Batı sokağı', -18, -24, -6.4, 24]], [['Bekleme salonu', -5, -5.5, 5, 5.5], ['Yeşil vagon', -11.5, -1.7, -8.5, 10.3], ['Vişne vagon', 8.5, -10.3, 11.5, 1.7], ['Güney ambarları', -18, 14.5, 18, 24], ['Kuzey ambarları', -18, -24, 18, -14.5], ['Batı peronu', -8.6, -14.5, -5, 14.5], ['Doğu peronu', 5, -14.5, 8.6, 14.5], ['Batı yükleme yolu', -18, -24, -8.5, 24], ['Doğu yükleme yolu', 8.5, -24, 18, 24], ['Güney meydanı', -18, 5, 18, 24], ['Kuzey meydanı', -18, -24, 18, -5]]];
export const place = p => (ROOMS[MAP].find(([, a, b, c, d]) => p[0] >= a && p[0] <= c && p[2] >= b && p[2] <= d) || [''])[0];
export function pickMap(i) { i = MAPS[i] ? i : 0; const m = MAPS[i]; MAP = i; SOLID = BOXES = hazir[i] ||= m.kutu(); SPAWNS = m.dog; ZONES = m.alan; grid = null; }
pickMap(0);

/** Işının kutulara ilk çarptığı yer: { t, n, box } ya da null */
export function ray(o, d, far = 200, skip = null) {
  let best = null, t = far;
  for (const q of SOLID) {
    if (q === skip) continue; let lo = 0, hi = t, ax = -1; for (let i = 0; i < 3; i++) { if (abs(d[i]) < 1e-9) { if (o[i] < q.a[i] || o[i] > q.b[i]) { lo = 1; hi = 0; break; } continue; } let x = (q.a[i] - o[i]) / d[i], y = (q.b[i] - o[i]) / d[i]; if (x > y) [x, y] = [y, x]; if (x > lo) { lo = x; ax = i; } if (y < hi) hi = y; if (lo > hi) break; }
    if (lo <= hi && ax >= 0 && lo < t) { t = lo; const n = [0, 0, 0]; n[ax] = d[ax] > 0 ? -1 : 1; best = { t, n, box: q }; }
  }
  return best;
}
export const sees = (a, b) => { const d = sub(b, a), l = len(d); return !ray(a, unit(d), l - .01); };

// Işının bir kutudan çıktığı yer
function leave(o, d, q) { let hi = 1e9, ax = 0; for (let i = 0; i < 3; i++) { if (abs(d[i]) < 1e-9) continue; const y = max((q.a[i] - o[i]) / d[i], (q.b[i] - o[i]) / d[i]); if (y < hi) { hi = y; ax = i; } } const n = [0, 0, 0]; n[ax] = d[ax] > 0 ? 1 : -1; return { t: hi, n }; }
/** Bir noktadaki yüzeyin malzemesi: ayak sesi ve mermi izi buna göre seçilir */
export function stuff(p, n = [0, 1, 0]) { const x = p[0] - n[0] * .03, y = p[1] - n[1] * .03, z = p[2] - n[2] * .03; for (let i = SOLID.length - 1; i >= 0; i--) { const q = SOLID[i]; if (x > q.a[0] && x < q.b[0] && y > q.a[1] && y < q.b[1] && z > q.a[2] && z < q.b[2]) return q.m; } return 'zemin'; }

// ---- Hareket ----
export const BODY = { r: .3, h: 1.8, low: 1.2, step: .42, vault: .36 }, RUN = { walk: 5, sprint: 7, crouch: 2.5, ads: 3.2, slide: 9.4, jump: 6.95, g: 19 };
const tall = s => lerp(BODY.h, BODY.low, s.low);
// çakışan kutuların en yükseği: ince tabanla duvar birlikteyken duvar kazanır
function hits(x, y, z, h) { let k = null; for (const q of SOLID) if (x + BODY.r > q.a[0] && x - BODY.r < q.b[0] && z + BODY.r > q.a[2] && z - BODY.r < q.b[2] && y + h > q.a[1] + 1e-5 && y < q.b[1] - 1e-5 && (!k || q.b[1] > k.b[1])) k = q; return k; }
export const fresh = (x, z, yaw) => ({ p: [x, 0, z], v: [0, 0, 0], yaw, pitch: 0, low: 0, ground: true, air: 0, want: 0, slide: 0, rest: 0, step: 0, ads: 0, dip: 0, tag: 0, vur: null });
/** Vurulan yavaşlar: ani fren ve kısa süren ağırlık */
export function stagger(s, k = 1) { s.tag = max(s.tag, k); s.v[0] *= 1 - .45 * k; s.v[2] *= 1 - .45 * k; }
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
  if (q1) { if (s.v[1] <= 0) { if (!was) { s.land = -s.v[1]; if (s.land > 5) { const k = clamp(1.25 - s.land * .06, .45, 1); s.v[0] *= k; s.v[2] *= k; } } s.p[1] = q1.b[1]; s.ground = true; s.leapt = false; } else s.p[1] = q1.a[1] - h - 1e-4; s.v[1] = 0; }
  else { s.p[1] = y; if (was && s.v[1] <= 0) { const d = hits(s.p[0], y - BODY.step, s.p[2], h); if (d) { s.dip -= max(0, s.p[1] - d.b[1]); s.p[1] = d.b[1]; s.v[1] = 0; s.ground = true; } } }
  s.dip = s.dip * Math.exp(-14 * dt); if (s.ground && !s.slide) s.step += hypot(s.v[0], s.v[2]) * dt * 2.1;
  return s;
}
export const eye = s => [s.p[0], s.p[1] + lerp(1.63, 1.1, s.low), s.p[2]];

// ---- Beden ---- çizilen iskelet ile isabet bölgeleri aynı eklemlerden çıkar; gördüğün yere ateş edersin
const two = (a, c, l1, l2, pole) => { const d = sub(c, a), D = clamp(len(d), .05, l1 + l2 - .002), u = unit(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = sqrt(max(0, l1 * l1 - x * x)), k = unit(add(pole, u, -dot(pole, u))); return add(add(a, u, x), k, h); };
/** Bileklerin kabzaya göre yeri: sağa, yukarı, ileri (m); yapim/el/yaz.py hesaplar. Kol 0,53 m'dir, bilek bunu aşmaz */
const SAG = [[.039, -.015, -.082], [.043, .054, -.112], [.049, .035, -.126], [.03, -.025, -.076], [.031, -.012, -.074], [.015, .043, -.091], [0, 0, 0], [.033, .021, -.058], [.019, -.019, -.098], [.03, -.045, -.09]], SOL = [[-.069, .022, .251], [-.068, -.035, .276], [-.062, .024, .256], [-.076, .027, .201], [-.063, .003, -.058], [0, 0, 0], [0, 0, 0], [-.058, .017, .304], [-.069, .027, .261], [-.062, -.024, -.06]];
/** Kabzanın göğüs üstündeki yüksekliği: nişangâh göz hizasına gelir */
const KAB = [.095, .15, .135, .07, .13, .08, .1, .12, .095, .155];
export const KOL = [.262, .27], yum = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function bones(s) {
  const f = [-sin(s.yaw), 0, -cos(s.yaw)], r = [cos(s.yaw), 0, -sin(s.yaw)], U = [0, 1, 0], c = s.low, J = s.vur && s.vur.k > .02 ? s.vur : null, at = (x, y, z) => [s.p[0] + r[0] * x + f[0] * z, s.p[1] + y, s.p[2] + r[2] * x + f[2] * z];
  const sp = s.ground ? min(1, hypot(s.v[0], s.v[2]) / 6) : 0, fw = (s.v[0] * f[0] + s.v[2] * f[2]) / (hypot(s.v[0], s.v[2]) || 1), sd = (s.v[0] * r[0] + s.v[2] * r[2]) / (hypot(s.v[0], s.v[2]) || 1), slide = s.slide > 0 ? 1 : 0, kisa = kisaMi(s.w), bicak = s.w === 5;
  // gövde atışa yarım dönük: sol omuz önde, dipçik sağ omuzda; kalça bunun yarısı kadar döner
  const don = (kisa ? .16 : bicak ? .3 : .5) * (1 - .25 * sp), tr = unit(add(r, f, -Math.tan(don))), kr = unit(add(r, f, -Math.tan(don * .5 * (1 - sp))));
  const bob = abs(sin(s.step)) * .035 * sp, hy = lerp(.905, .38, c) - bob, lean = .06 + .1 * c + .07 * sp - .25 * slide, hip = at(0, hy, -.05 - .02 * c), jolt = (p, k) => J ? add(p, J.d, J.k * k) : p, cy = lerp(.465, .44, c), chest = jolt(at(0, hy + cy, lean), .08), neck = jolt(at(.004, hy + cy + .13, lean + .025), .09), head = jolt(add(at(kisa || bicak ? .006 : .026, hy + cy + .275, lean + .06), look(s.yaw, s.pitch), .02), J && J.kafa ? .19 : .07);
  // ayaklar: dururken sol ayak önde ve ayak uçları hafif dışa; yürürken topuk basar, burun iter
  const ayak = [], leg = k => {
    const ph = s.step + (k > 0 ? PI : 0), w = sin(ph), up = max(0, cos(ph)), air = s.ground ? 0 : 1, a = add(add(hip, kr, k * .105), U, -.015), dur = (1 - sp) * (1 - c), ite = yum(-.35, -1, w) * sp * (1 - c), top = yum(.55, 1, w) * sp * up;
    const foot = slide ? at(k * .11, .12, k > 0 ? .85 : .5) : at(k * (.105 + .035 * dur) + sd * w * .32 * sp + k * .025, .075 + up * .17 * sp + ite * .075 + air * (k > 0 ? .22 : .1) + (k > 0 ? .05 * c * (1 - sp) : 0), fw * w * .4 * sp + (k > 0 ? -.15 : .13) * dur + c * (k > 0 ? -.3 : .22) + air * (k > 0 ? -.15 : .1));
    ayak.push([slide ? .5 : (fw < -.3 ? 0 : -ite * .75 + top * .35) - air * .4 - (k > 0 ? .75 * c * (1 - sp) : 0), -k * (.16 + .16 * dur * (k > 0 ? 1 : .3))]); return [a, two(a, foot, .443, .452, add(f, r, k * .3)), foot];
  };
  const aim = look(s.yaw, s.pitch), up = cross(r, aim), gun = q => add(add(add(grip, r, q[0]), up, q[1]), aim, q[2]), grip = add(add(add(chest, aim, kisa ? .4 : bicak ? .3 : .25), r, bicak ? .2 : kisa ? .03 : .085), up, (KAB[s.w] ?? .1) - .03 * (1 - (s.ads || 0)));
  const sag = gun(SAG[s.w] || SAG[0]), sol = bicak ? add(add(add(chest, aim, .27), r, -.15), up, .03) : s.dol ? gun([-.09, -.13, .03]) : gun(SOL[s.w] || SOL[0]);
  const arm = (k, to) => { let a = add(add(chest, tr, k * .185), U, k > 0 ? .05 : .035); const d = sub(to, a), l = len(d), M = KOL[0] + KOL[1] - .012; if (l > M) a = add(a, d, (l - M) / l); return [a, two(a, to, KOL[0], KOL[1], add([0, -1, 0], r, k > 0 ? .5 : -.22)), to]; };
  const kollar = [arm(-1, sol), arm(1, sag)], avuc = [bicak ? add(sol, unit(sub(sol, kollar[0][1])), .09) : s.dol ? add(sol, aim, .09) : kisa ? add(add(sol, aim, .085), r, .02) : add(add(sol, aim, .085), r, .07), add(grip, aim, .035)];
  return { hip, chest, neck, head, legs: [leg(-1), leg(1)], arms: kollar, avuc, grip, aim, up, r, tr, kr, ayak, dol: !!s.dol && !bicak, egik: kisa || bicak ? .03 : .15 };
}
const lerp3 = (a, b, k) => add(a, sub(b, a), k);
// bölge: [ad, a, b, yarıçap]
// Ölçüler çizilen askerin silüetine sayısal olarak oturtuldu (yapim/mekanik/oturt.mjs): görünen yer vurulur, boşluk vurulmaz
export function shape(s) {
  const b = bones(s), U = [0, 1, 0], y = (p, h) => [p[0], p[1] + h, p[2]], on = cross(U, b.r), orta = lerp3(b.hip, b.chest, .5), bel = lerp3(b.hip, b.chest, .45), l = [['kafa', y(b.neck, -.01), lerp3(b.neck, b.head, .5), .054], ['kafa', y(b.head, -.056), y(b.head, .004), .117], ['govde', y(add(b.chest, b.tr, -.104), .03), y(add(b.chest, b.tr, .104), .03), .122], ['karin', add(b.hip, b.kr, -.07), add(b.hip, b.kr, .07), .115]];
  for (const k of [-1, 1]) l.push(['govde', add(orta, b.tr, k * .038), add(b.chest, b.tr, k * .038), .116], ['karin', add(b.hip, b.kr, k * .043), add(bel, b.tr, k * .043), .113]);
  // sırt çantası: bütün görünüşlerde aynı, görünüş isabeti değiştirmez
  { const g = add(b.chest, cross(U, b.tr), -.158); for (const k of [-1, 1]) l.push(['govde', y(add(g, b.tr, k * .079), -.206), y(add(g, b.tr, k * .079), -.019), .123]); }
  b.arms.forEach(([a, k, c], i) => l.push(['kol', a, k, .053], ['kol', k, c, .048], ['kol', c, b.avuc[i], .045]));
  for (const [a, k, c] of b.legs) { const o = lerp3(a, k, .5); l.push(['bacak', a, o, .113], ['bacak', o, k, .098], ['bacak', k, c, .087], ['bacak', c, y(add(c, on, .173), -.03), .042]); } return l;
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
export const GUNS = [
  { ad: 'Tüfek', dmg: 28, head: 4, mod: .86, near: 18, rate: 600, mag: 30, reload: 2.4, auto: true, aim: .19, hip: .95, ads: .08, bloom: .16, cool: 3.2, max: 1.8, run: 2.3, kick: [.58, .3], zoom: 1.35, hiz: 1, pen: .5, raise: .15, n: 1, draw: .5 },
  { ad: 'Pompalı', dmg: 15, head: 1.8, mod: .7, near: 7.5, rate: 76, mag: 6, reload: 0, shell: .5, auto: false, aim: .17, hip: 2.3, ads: 1.9, bloom: 0, cool: 3, max: 0, run: .8, kick: [2.8, .35], zoom: 1.15, hiz: 1.05, pen: 0, raise: .17, n: 9, draw: .6 },
  { ad: 'Keskin', dmg: 112, head: 4, mod: .99, near: 0, rate: 41, mag: 5, reload: 3.6, auto: false, aim: .28, hip: 4.6, ads: .02, bloom: 0, cool: 3, max: 0, run: 6, kick: [3.2, .35], zoom: 4, hiz: .92, pen: .75, raise: .2, n: 1, draw: .75 },
  { ad: 'Makineli', dmg: 25, head: 2.6, mod: .76, near: 8, rate: 850, mag: 32, reload: 1.9, auto: true, aim: .15, hip: .8, ads: .25, bloom: .1, cool: 3.4, max: 1.5, run: 1.1, kick: [.4, .32], zoom: 1.2, hiz: 1.05, pen: .3, raise: .1, n: 1, draw: .38 },
  { ad: 'Tabanca', dmg: 30, head: 3.5, mod: .85, near: 25, rate: 380, mag: 13, reload: 1.45, auto: false, aim: .13, hip: .7, ads: .12, bloom: .55, cool: 4.5, max: 2, run: 1, kick: [1.05, .3], zoom: 1.2, hiz: 1.08, pen: .35, raise: .07, n: 1, draw: .25 },
  { ad: 'Bıçak', dmg: 34, back: 76, stab: 55, stabBack: 153, stabRate: 60, head: 1, mod: 1, near: 9, rate: 120, mag: 1, reload: 0, auto: true, aim: .15, hip: 0, ads: 0, bloom: 0, cool: 3, max: 0, run: 0, kick: [0, 0], zoom: 1, hiz: 1.14, pen: 0, raise: 0, n: 1, draw: .3, reach: 2 }
  // 6 numara bombanındır (PATLAMA), burada boş kalır
];
GUNS[7] = { ad: 'Menzilli', dmg: 51, head: 2.2, mod: .96, near: 32, rate: 205, mag: 12, reload: 2.6, auto: false, aim: .24, hip: 2.6, ads: .04, bloom: .5, cool: 2.4, max: 1.6, run: 3.4, kick: [1.5, .4], zoom: 2.4, hiz: .96, pen: .6, raise: .18, n: 1, draw: .6 };
GUNS[8] = { ad: 'Ağır', dmg: 29, head: 3, mod: .88, near: 20, rate: 680, mag: 75, reload: 4.6, auto: true, aim: .33, hip: 2.1, ads: .16, bloom: .07, cool: 2.2, max: 1.2, run: 3.2, kick: [.5, .38], zoom: 1.3, hiz: .86, pen: .65, raise: .24, n: 1, draw: .85 };
GUNS[9] = { ad: 'Magnum', dmg: 54, head: 2.4, mod: .8, near: 14, rate: 165, mag: 7, reload: 2.1, auto: false, aim: .17, hip: 1.2, ads: .1, bloom: .9, cool: 3.4, max: 2, run: 1.2, kick: [2.9, .5], zoom: 1.25, hiz: 1.03, pen: .5, raise: .1, n: 1, draw: .4 };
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
// Bıçak: önündeki dar bir yelpazede en yakın rakip. Hızlı kesik ya da ağır saplama; arkadan çok daha sert
function stab(shot, foes, g) {
  const d = shot.dirs[0], r = unit(cross(d, [0, 1, 0])), wall = ray(shot.o, d, g.reach); let best = null, who = null; for (const k of [0, -.18, .18, -.36, .36]) for (const y of [0, -.3]) { const u = unit(add(add(d, r, k), [0, 1, 0], y)); for (const e of foes) { const h = strike(shot.o, u, e.s, g.reach + (k ? -.2 : 0)); if (h && (!best || h.t < best.t - .1) && sees(shot.o, add(shot.o, u, h.t - .05))) { best = { t: h.t, u }; who = e; } } }
  if (!who) return { ends: wall ? [{ p: add(shot.o, d, wall.t), n: wall.n, m: wall.box.m }] : [], hits: [] }; const f = look(who.s.yaw, 0), part = f[0] * d[0] + f[2] * d[2] > .4 ? 'sirt' : 'govde'; return { ends: [{ p: add(shot.o, best.u, best.t), n: null, m: 'et' }], hits: [{ id: who.id, dmg: part === 'sirt' ? shot.agir ? g.stabBack : g.back : shot.agir ? g.stab : g.dmg, part, dist: best.t, wall: 0 }] };
}
const SOFT = { sandik: 1, palet: 1, tahta: 1, metal: .8, sac: .8, varil: .7, lastik: .7 };
/** İsabet iddiası olabilir mi: atan ile hedefin son yerleri [x, y, z, çömelme] arasında açık bir çizgi varsa 1, yalnız delinebilir engelden geçiliyorsa kalan hasar payı, yoksa 0. Gecikme için hedefin son 0,7 saniyesindeki, atanın son dört yerine bakılır */
export function fair(from, to, w) {
  const g = GUNS[w]; if (!g || !from.length || !to.length) return 0; let best = 0; const pick = l => l.filter((_, i) => i % 2 === (l.length - 1) % 2), A = from.slice(-4), B = pick(to.slice(-14));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) { const a = A[i], b = B[j], d = hypot(a[0] - b[0], a[2] - b[2]); if (g.reach) { if (d < g.reach + 1.2 && Math.abs(a[1] - b[1]) < 2) return 1; continue; }
    const k = d ? .26 / d : 0, sx = (b[2] - a[2]) * k, sz = (a[0] - b[0]) * k; for (const y of [lerp(1.6, 1.08, b[3]), .9, .25]) for (const q of [0, 1, -1]) { const o = [a[0], a[1] + lerp(1.63, 1.1, a[3]), a[2]], t = [b[0] + sx * q, b[1] + y, b[2] + sz * q], v = sub(t, o), l = len(v), n = unit(v), h = ray(o, n, l - .01); if (!h) return 1; if (g.pen && SOFT[h.box.m] && best < g.pen * SOFT[h.box.m]) { const x = leave(o, n, h.box); if (x.t - h.t <= 2 && (x.t >= l || !ray(add(o, n, x.t), n, l - x.t - .01, h.box))) best = g.pen * SOFT[h.box.m]; } } }
  return best;
}
/** Mermileri dünyada izler; tahta, ince sac ve varil delinir, konteyner gibi kalın engel delinmez. foes: [{ id, s }]. Sonuç: uçlar ve hedef başına toplanmış isabetler */
export function shoot(shot, foes) {
  const ends = [], sum = new Map(), g = GUNS[shot.w]; if (g.reach) return stab(shot, foes, g); for (const d of shot.dirs) {
    let o = shot.o, gone = 0, k = 1, skip = null; for (let j = 0; j < 2; j++) {
      const wall = ray(o, d, 120 - gone, skip); let t = wall ? wall.t : 120 - gone, who = null, part = ''; for (const e of foes) { const h = strike(o, d, e.s, t); if (h) { t = h.t; who = e; part = h.part; } }
      const end = { p: add(o, d, t), n: who ? null : wall && wall.n, m: who ? 'et' : wall ? wall.box.m : '' }; ends.push(end);
      if (who) { end.kafa = part === 'kafa'; const x = sum.get(who.id) || { id: who.id, dmg: 0, part: 'bacak', dist: gone + t, wall: j }; x.dmg += damage(shot.w, part, gone + t) * k; if (PART[part] > PART[x.part]) x.part = part; sum.set(who.id, x); break; }
      if (j || !wall || !g.pen || !SOFT[wall.box.m]) break; const out = leave(o, d, wall.box); if (out.t - t > 2) break; end.x = 1; ends.push({ p: add(o, d, out.t), n: out.n, m: wall.box.m, x: 1 }); o = add(o, d, out.t); gone += out.t; k = g.pen * SOFT[wall.box.m]; skip = wall.box;
    }
  }
  return { ends, hits: [...sum.values()] };
}

// ---- Bombalar ---- atış noktası ve hızı duyurulur, her telefon aynı adımlarla aynı yolu hesaplar
export const BOMB = [{ ad: 'El bombası', fuse: 2.2, n: 1 }, { ad: 'Sis', fuse: 1.7, n: 1 }, { ad: 'Flaş', fuse: 1.5, n: 2 }], REFILL = 22, BLAST = 7, SMOKE = { r: 3.1, t: 11 };
const r2 = x => Math.round(x * 100) / 100;
/** yakin: elden yakına bırakma */
export function toss(s, yakin) { const f = look(s.yaw, s.pitch), o = eye(s), k = ray(o, f, .5) ? .1 : .45, h = yakin ? 6.5 : 15.5; return { p: add(o, f, k).map(r2), v: [f[0] * h + s.v[0] * .5, f[1] * h + (yakin ? 1.6 : 2.6), f[2] * h + s.v[2] * .5].map(r2) }; }
const inside = (p, r = .07) => { for (const q of BOXES) if (p[0] > q.a[0] - r && p[0] < q.b[0] + r && p[1] > q.a[1] - r && p[1] < q.b[1] + r && p[2] > q.a[2] - r && p[2] < q.b[2] + r) return q; return null; };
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
const NX = 36, NZ = 48, cell = (x, z) => clamp(floor(x + 18), 0, NX - 1) + NX * clamp(floor(z + 24), 0, NZ - 1), spot = i => [i % NX - 17.5, floor(i / NX) - 23.5];
export function nav() {
  if (grid) return grid; const y = new Float32Array(NX * NZ).fill(99);
  for (let i = 0; i < y.length; i++) { const [x, z] = spot(i); const l = SOLID.filter(q => x + .34 > q.a[0] && x - .34 < q.b[0] && z + .34 > q.a[2] && z - .34 < q.b[2]); y[i] = [0, ...l.map(q => q.b[1])].sort((a, b) => a - b).find(t => !l.some(q => t + BODY.h > q.a[1] && t < q.b[1] - 1e-5 && q.b[1] > 0)) ?? 99; }
  // yalnız yürüyerek çıkılabilen yerler: komşu arası yükseklik basamaklar boyunca denenir
  const link = Array.from(y, () => []); for (let i = 0; i < y.length; i++) { if (y[i] > 2.3) continue; const [x, z] = spot(i); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const cx = i % NX + a, cz = floor(i / NX) + b; if (cx < 0 || cz < 0 || cx >= NX || cz >= NZ) continue; const j = cx + NX * cz; if (y[j] > 2.3) continue; if (walkable(x, z, y[i], x + a, z + b, y[j])) link[i].push([j, a && b ? 1.42 : 1]); } }
  // sahadan erişilemeyen adacıklar dışarıda kalır
  const ok = new Set([cell(0, 21.5)]), q = [...ok]; while (q.length) for (const [j] of link[q.pop()]) if (!ok.has(j)) { ok.add(j); q.push(j); } return grid = { y, link, ok: [...ok] };
}
function walkable(x, z, y, x2, z2, y2) { const s = fresh(x, z, atan2(-(x2 - x), -(z2 - z))); s.p[1] = y; if (hits(x, y, z, BODY.h)) return false; for (let i = 0; i < 26; i++) { move(s, { x: 0, z: 1 }, 1 / 60); if (hypot(s.p[0] - x2, s.p[2] - z2) < .3 && s.p[1] > y2 - .3) return true; } return false; }
export function route(from, to) {
  const g = nav(), near = p => { let b = 0, d = 1e9; for (const i of g.ok) { const [x, z] = spot(i), e = hypot(x - p[0], z - p[2]) + 2 * abs(g.y[i] - p[1]); if (e < d && (e > 3 || sees([p[0], p[1] + .5, p[2]], [x, g.y[i] + .5, z]))) { d = e; b = i; } } return b; }, a = near(from), b = near(to), [bx, bz] = spot(b), cost = new Map([[a, 0]]), prev = new Map(), open = [[0, a]];
  while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, i] = open.splice(k, 1)[0]; if (i === b) break; for (const [j, c] of g.link[i]) { const e = cost.get(i) + c; if (e < (cost.get(j) ?? 1e9)) { cost.set(j, e); prev.set(j, i); const [x, z] = spot(j); open.push([e + hypot(x - bx, z - bz), j]); } } }
  if (a !== b && !prev.has(b)) return []; const l = []; for (let i = b; i !== a; i = prev.get(i)) l.push(spot(i)); return l.reverse();
}
// ic: gezinirken binanın içini seçme payı; açık yol daha geniş diye botlar hep oraya yığılmaz
export const roam = () => { const g = nav(), k = MAPS[MAP].ic, ev = random() < k; let i, x, z, n = 0; do { i = g.ok[floor(random() * g.ok.length)]; [x, z] = spot(i); } while (k && x > 4 !== ev && n++ < 40); return [x, g.y[i], z]; };

// ---- Botlar ----
export const SKILL = [{ ad: 'Kolay', see: .75, turn: 3.2, err: 5.5, calm: .9, burst: 4, move: .55 }, { ad: 'Orta', see: .42, turn: 5.5, err: 3, calm: .6, burst: 6, move: .85 }, { ad: 'Zor', see: .22, turn: 9, err: 1.5, calm: .35, burst: 9, move: 1 }, { ad: 'Dengeli' }];
const mix = v => { v = clamp(v, 0, 2); const i = min(1, floor(v)), a = SKILL[i], b = SKILL[i + 1]; return Object.fromEntries(['see', 'turn', 'err', 'calm', 'burst', 'move'].map(k => [k, lerp(a[k], b[k], v - i)])); };
export class Bot {
  constructor(level = 1, base = 1) { this.tune(level === 3 ? base : level); this.kit = [0, 1]; this.reset(); }
  /** Ustalık 0 (kolay) ile 2 (zor) arasında sürekli ayarlanır */
  tune(v) { this.k = mix(v); }
  reset() { this.path = []; this.mark = null; this.saw = 0; this.lost = 0; this.side = 1; this.flip = 0; this.off = [0, 0]; this.hold = 0; this.rest = 0; this.stuck = 0; this.think = 0; this.last = null; this.blind = 0; this.bekle = 0; this.nade = 1; this.wary = 2 + random() * 5; }
  /** s bedeni, a silahı, foes görünen dünyadaki rakipler; komutları döndürür */
  drive(s, a, foes, dt, hp = 100) {
    const K = this.k, me = eye(s), q = { x: 0, z: 0, sprint: false, jump: false, low: false, ads: false, fire: false, reload: false }; this.think -= dt; this.wary -= dt;
    if (this.dummy) { this.flip -= dt; if (this.flip <= 0) { this.flip = 1 + random() * 1.6; this.side = -this.side; } if (this.dummy > 1) q.x = this.side * .6; return q; }
    if (this.blind > 0) { this.blind -= dt; this.vis = false; this.saw = 0; q.x = this.side; s.yaw += this.side * dt * .8; return q; }
    if (this.think <= 0) { this.think = .1; let best = null, d = 1e9; for (const e of foes) { const h = eye(e.s), v = sub(h, me), l = len(v), front = dot(unit(v), look(s.yaw, s.pitch)) > .25 || l < 5 || this.mark === e.id; if (front && l < d && clear(me, h)) { d = l; best = e; } } if (best) { if (this.mark !== best.id) { this.mark = best.id; this.saw = 0; this.off = [(random() - .5) * 2, (random() - .5) * 2]; } this.lost = 0; this.last = best.s.p.slice(); this.vis = true; } else this.vis = false; }
    const foe = foes.find(e => e.id === this.mark);
    if (foe && this.vis) {
      this.saw += dt; const body = bones(foe.s), t = lerp3(body.hip, body.chest, .55), v = sub(t, me), l = len(v), grow = K.err * (.35 + Math.exp(-this.saw / K.calm)) * PI / 180, wy = atan2(-v[0], -v[2]) + this.off[0] * grow, wp = atan2(v[1], hypot(v[0], v[2])) + this.off[1] * grow * .6;
      if (random() < dt * 2.2) this.off = [(random() - .5) * 2, (random() - .5) * 2]; const dy = wrap(wy - s.yaw), dp = wp - s.pitch, m = K.turn * dt; s.yaw += clamp(dy * min(1, 14 * dt), -m, m); s.pitch += clamp(dp * min(1, 14 * dt), -m, m);
      const want = l < 5.5 ? 1 : 0; if (a.w !== want && this.kit.includes(want) && !a.load) swap(a, want); q.ads = l > (durbunlu(a.w) ? 4 : 9) && a.w !== 1 && a.w !== 5; this.flip -= dt; if (this.flip <= 0) { this.flip = .5 + random() * .9; this.side = random() < .5 ? -1 : 1; if (random() < .12 * K.move) this.hop = true; }
      q.x = this.side * K.move; q.z = a.w === 1 && l > 4.5 ? .9 : l > 13 ? .7 : l < 4 ? -.5 : 0; if (a.w === 5) { q.x *= .25; q.z = 1; q.sprint = l > 4; this.stuck += dt; if (this.stuck > 1.2) { this.stuck = 0; q.jump = true; } } else if ((hp < 20 || a.load) && K.move > .8 && l > 4) { q.z = -.8; q.x *= .6; } q.jump = !!this.hop; this.hop = false;
      if (this.saw > K.see && abs(dy) < .07 + .25 / l && (a.w !== 5 || l < 1.9)) { if (this.rest > 0) this.rest -= dt; else { q.fire = GUNS[a.w].auto || !a.down; this.hold += dt; if (l > 7) q.x *= .15; if (this.hold > K.burst / 10) { this.hold = 0; this.rest = .18 + random() * .3; } } }
      this.path = [];
    } else {
      this.lost += dt; this.saw = 0; if (this.lost > 5) { this.mark = null; this.last = null; } if (a.ammo[a.w] < GUNS[a.w].mag * .5) q.reload = true;
      // köşeye çekilen rakibin son görüldüğü yere bomba
      if (this.last) this.seen = this.last; if (this.nade && this.wary <= 0 && this.seen && this.lost > .5 && this.lost < 2.5) { this.wary = 3; const v = sub(this.seen, me), L = hypot(v[0], v[2]), yaw = atan2(-v[0], -v[2]); if (L > 8 && L < 21 && random() < .3 + .3 * K.move) for (let p = -.1; p < .9; p += .05) if (!ray(me, look(yaw, p), 4)) {
        // bombanın uçuşu önce hesaplanır: hedefe yakın, kendinden patlama boyundan uzak duracaksa atılır
        const b = toss({ ...s, yaw, pitch: p }), n = Math.ceil(BOMB[0].fuse * 60); for (let i = 0; i < n; i++) fly(b); if (hypot(b.p[0] - this.seen[0], b.p[2] - this.seen[2]) < 3.5 && hypot(b.p[0] - s.p[0], b.p[2] - s.p[2]) > BLAST + .5) { this.nade--; q.bomb = { yaw, pitch: p }; this.bekle = 2.3; break; }
      } }
      const w = this.want; if (w && hypot(w[0] - s.p[0], w[2] - s.p[2]) < 2.2) { this.path = []; this.flip -= dt; if (this.flip <= 0) { this.flip = .8 + random() * 1.4; this.side = random() < .5 ? -1 : 1; } s.yaw += this.side * dt * 1.3; q.low = K.move > .8; q.hiz = GUNS[a.w].hiz; return q; }
      if (!this.path.length) { this.path = route(s.p, w || this.last || roam()); this.last = null; }
      const n = this.path[0]; if (n) { const x = n[0] - s.p[0], z = n[1] - s.p[2]; if (hypot(x, z) < .45) { this.path.shift(); this.stuck = 0; } const yaw = atan2(-x, -z), far = this.path[min(3, this.path.length - 1)] || n, g = atan2(-(far[0] - s.p[0]), -(far[1] - s.p[2])), m = K.turn * dt; s.yaw += clamp(wrap(g - s.yaw) * min(1, 9 * dt), -m, m); s.pitch *= 1 - min(1, 5 * dt); const e = yaw - s.yaw; q.x = -sin(e); q.z = cos(e); q.sprint = K.move > .6 && this.path.length > 4; if ((this.bekle -= dt) > 0) { q.x = q.z = 0; q.sprint = false; q.low = true; return q; } this.stuck += dt; if (this.stuck > .9) { q.jump = true; if (this.stuck > 1.6) { this.path = []; this.stuck = 0; } } }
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
export const MODES = { 1: { ad: '1v1', goal: 10 }, 2: { ad: '2v2', goal: 25 }, 3: { ad: '3v3', goal: 40 } }, TIME = 300, BACK = 2.6, SAFE = 1.5, GOLD = 45;
// solo: herkes kendi takımıdır, takım numarası 0..5
export const TUR = {
  takim: { ad: 'Takım', not: 'Rakip takımı vur, sayıya ilk ulaşan kazanır.' },
  tek: { ad: 'Herkes tek', not: 'Takım yok, herkes rakip.', solo: true },
  yaris: { ad: 'Silah yarışı', not: 'Her öldürmede silahın değişir, son silah bıçak. Bıçakla vurduğun bir basamak geriler.', solo: true },
  bolge: { ad: 'Bölge', not: 'İşaretli alanda kalabalık olan takım saniyede bir sayı alır. Alan 40 saniyede bir taşınır.' },
  talim: { ad: 'Atış alanı', not: 'Ateş etmeyen hedefler.' }
};
export const RACE = [3, 3, 0, 8, 1, 1, 7, 2, 9, 4, 5], ZONE = { r: 3.6, t: 40 };
/** Maç kuralı: kuran seçer, herkeste aynı işler. Her hafta biri öne çıkar ama hepsi her zaman açıktır */
export const KURAL = [{ ad: 'Olağan', not: 'Ek kural yok.' }, { ad: 'Ay yürüyüşü', not: 'Yerçekimi düşük: uzağa ve yükseğe zıplarsın.', g: .6 }, { ad: 'Kafa avı', not: 'Kafadan vuruş öldürür, gövdeye vuruş az can götürür.', kafa: true }, { ad: 'Cam gibi', not: 'Her isabet iki buçuk kat ağır.', guc: 2.5 }, { ad: 'Magnum gecesi', not: 'Herkeste yalnız Magnum ve bıçak var.', sil: 9 }, { ad: 'Hızlı ayak', not: 'Herkes dörtte bir daha hızlı koşar.', hiz: 1.25 }, { ad: 'Rastgele silah', not: 'Her doğuşta başka iki silah gelir.', zar: true }, { ad: 'Can çalan', not: 'Öldüren 50 can kazanır.', can: 50 }, { ad: 'Bomba yağmuru', not: 'Bomba dört saniyede yenilenir.', dolum: 4 }];
export const hafta = (t = Date.now()) => floor((t / 864e5 + 3) / 7), haftaKurali = t => 1 + hafta(t) % (KURAL.length - 1); export let KUR = KURAL[0]; export const kural = i => { KUR = KURAL[i] || KURAL[0]; return KURAL.indexOf(KUR); };
export const goalOf = (tur, size) => tur === 'tek' ? [10, 15, 20][size - 1] : tur === 'yaris' ? RACE.length : tur === 'bolge' ? [40, 60, 60][size - 1] : tur === 'talim' ? Infinity : MODES[size].goal;
const top = l => { const a = max(...l); return l.filter(x => x === a).length > 1 ? -1 : l.indexOf(a); };
export class Match {
  constructor(size, emit, tur = 'takim', help = false) { this.size = size; this.tur = tur; this.solo = !!TUR[tur].solo; this.goal = goalOf(tur, size); this.help = help; this.emit = emit; this.men = new Map(); this.score = this.solo ? Array(6).fill(0) : [0, 0]; this.left = tur === 'talim' ? 900 : TIME; this.over = false; this.gold = false; this.zone = 0; this.zoneT = ZONE.t; this.own = -1; this.sec = [0, 0]; this.t = 0; }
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
  spawn(m) { const at = m.yer || this.spot(m); m.hp = HP; m.dead = false; m.bom = null; m.safe = SAFE + min(1, max(0, m.kotu - 1) * .5); m.from.clear(); m.p = [at[0], 0, at[1]]; this.emit({ e: 'dogus', id: m.id, at, safe: m.safe, adim: m.adim }); }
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
    if (this.tur === 'yaris') { if (!self) { a.adim++; this.score[a.team] = a.adim; if (w === BICAK && b.adim) { b.adim--; this.score[b.team] = b.adim; } } } else if (this.tur !== 'bolge' && !self) this.score[a.team]++;
    this.emit({ e: 'olum', id: to, by: from, w, part, dmg: lost, score: this.score.slice(), hp: Math.ceil(max(0, a.hp)), al: b.from.get(from) || lost, ver: a.from.get(to) || 0, far: Math.round(far), ast, oc: back ? 1 : 0, seri: a.run, adim: [a.adim, b.adim] }); if (!self && this.tur !== 'bolge') this.done(a.team); return true;
  }
  end() { this.over = true; this.emit({ e: 'bitti', win: top(this.score), score: this.score.slice(), men: this.table() }); }
  table() { return [...this.men.values()].map(m => ({ id: m.id, name: m.name, team: m.team, bot: m.bot, k: m.k, d: m.d, y: m.y, kafa: m.kafa, uzak: m.uzak, seri: m.seri, bomba: m.bomba, bicak: m.bicak, hasar: Math.round(m.hasar), alan: Math.round(m.alan), oc: m.oc })); }
}
// Maç sonunda herkes en öne çıktığı işle anılır; bir unvan bir kişiye gider
const TITLES = [['kafa', 'Keskin göz', v => `${v} kafadan öldürme`, 2], ['alan', 'Nöbetçi', v => `alanda ${v} saniye`, 15], ['uzak', 'Uzak görüşlü', v => `${v} metreden öldürme`, 16], ['bicak', 'Sessiz', v => `${v} bıçakla öldürme`, 1], ['bomba', 'Bombacı', v => `${v} bombayla öldürme`, 1], ['y', 'Takım oyuncusu', v => `${v} yardım`, 2], ['seri', 'Durdurulamaz', v => `üst üste ${v} öldürme`, 3], ['oc', 'Rövanşçı', v => `${v} kez hesabı kapattı`, 2], ['hasar', 'Yorulmaz', v => `${v} hasar`, 1]];
export function honours(men) { const out = new Map(), left = new Set(men.map(m => m.id)); for (const [k, ad, f, least] of TITLES) { const l = men.filter(m => left.has(m.id) && (m[k] || 0) >= least && m[k] === max(...men.map(x => x[k] || 0))); if (l.length === 1) { out.set(l[0].id, [ad, f(l[0][k])]); left.delete(l[0].id); } } for (const m of men) if (left.has(m.id) && (m.k || m.d)) { const [k, ad, f] = TITLES.filter(([k, , , n]) => (m[k] || 0) >= n).sort((a, b) => m[b[0]] / b[3] - m[a[0]] / a[3])[0] || (m.d ? ['d', 'Pes etmez', () => 'her seferinde geri döndü'] : ['d', 'Ele geçmez', () => 'hiç vurulmadı']); out.set(m.id, [k === 'd' ? ad : 'İyi iş', f(m[k])]); } return out; }

export { spot };
