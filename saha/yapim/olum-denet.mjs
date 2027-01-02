// Ölüm düşüşü denetimi: gorunum.js'teki Fall sınıfını alır, her duruş ve itme yönünden düşürür, eklemleri sayıyla yoklar.
//   node saha/yapim/olum-denet.mjs
import { readFileSync } from 'node:fs';
const G = await import('../oyun.js?v=45');
const ek = (a, b) => a.map((x, i) => x + b[i]), cik = (a, b) => a.map((x, i) => x - b[i]), ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], boy = a => Math.hypot(...a), birim = a => a.map(x => x / (boy(a) || 1));
const aci = (a, b) => Math.acos(Math.max(-1, Math.min(1, ic(birim(a), birim(b))))) * 180 / Math.PI;
const kaynak = readFileSync(new URL('../gorunum.js', import.meta.url), 'utf8'), govde = kaynak.slice(kaynak.indexOf('class Fall {'), kaynak.indexOf('/** Rakip arka plandan'));
let tohum = 1; const random = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
const Fall = new Function('vec', 'BOXES', 'random', 'al', 'E', 'bones', 'lerp', 'min', 'max', 'PI', 'sin', 'cos', 'abs', 'hypot', 'clamp', 'V', 'T', `${govde}; return Fall;`)({ ...G.vec }, G.BOXES, random, null, null, G.bones, G.lerp, Math.min, Math.max, Math.PI, Math.sin, Math.cos, Math.abs, Math.hypot, G.clamp, null, null);
const OLCU = [
  ['diz ters ya da aşırı bükülü', 155, '°', b => Math.max(...b.legs.map(([k, d, a]) => aci(cik(d, k), cik(a, d))))],
  ['dirsek aşırı bükülü', 155, '°', b => Math.max(...b.arms.map(([o, d, e]) => aci(cik(d, o), cik(e, d))))],
  ['boyun kırılması', 70, '°', b => aci(cik(b.neck, b.chest), cik(b.head, b.neck))],
  ['bel katlanması', 90, '°', b => aci(cik(b.chest, b.hip), cik(b.neck, b.chest))],
  ['kemik uzaması', 4, 'cm', (b, b0) => Math.max(...[...b.arms, ...b.legs].flatMap((l, n) => { const l0 = [...b0.arms, ...b0.legs][n]; return [Math.abs(boy(cik(l[1], l[0])) - boy(cik(l0[1], l0[0]))), Math.abs(boy(cik(l[2], l[1])) - boy(cik(l0[2], l0[1])))]; })) * 100],
  ['yere batma', 4, 'cm', b => Math.max(0, -Math.min(...[b.hip, b.chest, b.head, ...b.arms.flat(), ...b.legs.flat()].map(p => p[1]))) * 100],
];
const son = { yatmıyor: 0, titriyor: 0 }, sonuc = OLCU.map(() => ({ en: 0, say: 0, n: 0, yer: '' })); let adet = 0;
for (const w of [0, 4, 5]) for (const [ad, durum] of [['dur', {}], ['çömelik', { low: 1 }], ['koşu', { v: [0, 0, -7] }], ['yana', { v: [5, 0, 0] }], ['geri', { v: [0, 0, 4] }], ['tepe', { pitch: 1.2 }]]) for (let y = 0; y < 8; y++) for (const guc of [1.5, 5]) {
  const s = G.fresh(14, 10, 0); Object.assign(s, { w }, durum); const b0 = G.bones(s), q = y * Math.PI / 4, f = new Fall(b0, s.v, [Math.sin(q) * guc, .5, Math.cos(q) * guc], w); f.t = 0; adet++;
  let once = null, hareket = 0;
  for (let i = 0; i < 180; i++) { f.step(1 / 60); if (i < 2) continue; OLCU.forEach(([, sinir, , g], n) => { const v = g(f.b, b0), x = sonuc[n]; x.n++; if (v > x.en) { x.en = v; x.yer = `silah ${w} ${ad} yön ${y * 45}° güç ${guc} t=${(i / 60).toFixed(2)}`; } if (v > sinir) x.say++; });
    const p = [f.b.hip, f.b.head, ...f.b.arms.map(a => a[2]), ...f.b.legs.map(l => l[2])].map(p => p.slice()); if (i > 160 && once) hareket = Math.max(hareket, ...p.map((x, k) => boy(cik(x, once[k])))); once = p; }
  // sandığın üstüne düşen sandıkta yatar: yükseklik altındaki zemine göre ölçülür
  const zemin = p => Math.max(0, ...G.BOXES.filter(q => p[0] > q.a[0] - .15 && p[0] < q.b[0] + .15 && p[2] > q.a[2] - .15 && p[2] < q.b[2] + .15 && q.b[1] < p[1]).map(q => q.b[1]));
  if ([f.b.head, f.b.hip].some(p => p[1] - zemin(p) > .6)) son.yatmıyor++; if (hareket > .01) son.titriyor++;
}
console.log(`${adet} düşüş`); console.log('ölçü                          sınır   sorunlu kare %   en kötü');
OLCU.forEach(([a, sinir, br], n) => { const x = sonuc[n]; console.log(a.padEnd(28), String(sinir + br).padStart(6), (100 * x.say / x.n).toFixed(1).padStart(10), `   ${x.en.toFixed(1)}${br}  ${x.say ? x.yer : ''}`); });
console.log(`3 sn sonunda yatmamış: ${son.yatmıyor}, hâlâ titreyen (karede >1 cm): ${son.titriyor}`);
