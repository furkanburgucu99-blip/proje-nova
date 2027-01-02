// Hareket denetimi: her silahla her hareketi ve hareketler arası geçişleri 60 karede yürütür, eklemleri sayıyla yoklar.
//   node saha/yapim/hareket-denet.mjs            özet tablo
//   node saha/yapim/hareket-denet.mjs -v         sınırı aşan ilk örnekler
import { readFileSync } from 'node:fs';
const G = await import('../oyun.js?v=47'), V = process.argv.includes('-v');
const ek = (a, b) => a.map((x, i) => x + b[i]), cik = (a, b) => a.map((x, i) => x - b[i]), ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], boy = a => Math.hypot(...a), birim = a => a.map(x => x / (boy(a) || 1));
const aci = (a, b) => Math.acos(Math.max(-1, Math.min(1, ic(birim(a), birim(b))))) * 180 / Math.PI;
/** iki doğru parçasının en yakın uzaklığı */
const parca = (a, b, c, d) => { let en = 9; for (let i = 0; i <= 12; i++) { const p = ek(a, cik(b, a).map(x => x * i / 12)); const v = cik(d, c), t = Math.max(0, Math.min(1, ic(cik(p, c), v) / (ic(v, v) || 1))); en = Math.min(en, boy(cik(p, ek(c, v.map(x => x * t))))); } return en; };

// ---- eldiven: silaha sabit duran elin gerçek bilek yeri ve ekseni (el.bin başlığından) ----
const ham = readFileSync(new URL('../el.bin', import.meta.url)), H = JSON.parse(ham.subarray(4, 4 + ham.readUInt32LE(0)).toString());
const dondur = (v, [x, y, z, w]) => { const t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; };
// silah modelinin kendi eli için doğal ön kol: bilekten dirseğe [sağ el, sol el] (sağ, yukarı, ileri), birinci şahıs modelinden ölçüldü
const DOGAL = { 0: [[.199, -.164, -.966], [-.558, -.658, -.506]], 1: [[.688, -.225, -.69], [-.511, -.596, -.619]], 2: [[.139, -.188, -.972], [-.474, -.636, -.609]], 3: [[.556, -.126, -.822], [-.508, -.513, -.693]], 4: [[.484, -.223, -.847], [-.555, -.222, -.802]], 7: [[.553, -.146, -.82], [-.473, -.407, -.782]], 8: [[.55, -.161, -.82], [-.462, -.454, -.762]], 9: [[.385, -.183, -.905], [-.555, -.222, -.802]] };
/** i: 0 sol, 1 sağ. Boş ya da serbest elde (bıçağın sol eli, şarjör, atış) eldiven bileği izler: ölçülmez */
function el(b, s, i) {
  if (b.bos?.[i] || !i && (s.w === 5 || b.dol)) return null; const d = H.durus[s.w + (i ? 'sag' : 'sol')]; if (!d) return null;
  const t = G.tutus(s.w, i);
  if (t) {   // silah modelinin kendi eli (gorunum.js): 6 cm'den çok ayrılınca serbest eldivene geçilir
    const yer = ek(b.grip, [0, 1, 2].map(k => b.gr[k] * t.p[0] + b.up[k] * t.p[1] + b.gaim[k] * t.p[2])), eksen = [0, 1, 2].map(k => b.gr[k] * t.a[0] + b.up[k] * t.a[1] + b.gaim[k] * t.a[2]);
    const kopuk = boy(cik(yer, b.arms[i][2])) * 100;
    const g = DOGAL[s.w]?.[1 - i], h = g && [0, 1, 2].map(k => b.gr[k] * g[0] + b.up[k] * g[1] + b.gaim[k] * g[2]);
    return { kirik: (g ? aci(h, cik(b.arms[i][1], b.arms[i][2])) : aci(eksen, cik(b.arms[i][2], b.arms[i][1]))) * (1 - Math.min(1, Math.max(0, kopuk - 3) / 15)), kopuk };
  }
  const ay = i ? -1 : 1, yerel = v => [ic(v, b.gr), ic(v, b.up), -ic(v, b.gaim)], dirsek = yerel(cik(b.arms[i][1], b.grip)); dirsek[0] *= ay;
  const kirik = aci(dondur(H.eksen, d.q), cik(d.p, dirsek)), yer = ek(b.grip, [0, 1, 2].map(k => b.gr[k] * d.p[0] * ay + b.up[k] * d.p[1] - b.gaim[k] * d.p[2]));
  // gorunum.js: el silahtan 3 cm'den çok ayrılınca eldiven ön kolun yönüne döner (18 cm'de tamamen)
  const kopuk = boy(cik(yer, b.arms[i][2])) * 100;
  return { kirik: kirik * (1 - Math.min(1, Math.max(0, kopuk - 3) / 15)), kopuk };
}

// ---- ölçüler: [ad, sınır, birim, değer(b, s, once) ] (büyük olan kötü) ----
const OLCU = [
  ['dirsek bükülmesi', 150, '°', b => Math.max(...b.arms.map(([o, d, e]) => aci(cik(d, o), cik(e, d))))],
  ['diz bükülmesi', 145, '°', b => Math.max(...b.legs.map(([k, d, a]) => aci(cik(d, k), cik(a, d))))],
  ['sağ bilek kırılması', 40, '°', (b, s) => el(b, s, 1)?.kirik || 0],
  ['sol bilek kırılması', 40, '°', (b, s) => el(b, s, 0)?.kirik || 0],
  ['el silahtan ayrılıyor', 5, 'cm', (b, s) => Math.max(el(b, s, 0)?.kopuk || 0, el(b, s, 1)?.kopuk || 0)],
  ['kol uzaması', 1.5, 'cm', b => Math.max(...b.arms.map(([o, d, e]) => Math.max(Math.abs(boy(cik(d, o)) - G.KOL[0]), Math.abs(boy(cik(e, d)) - G.KOL[1])))) * 100],
  ['baldır uzaması', 1.5, 'cm', b => Math.max(...b.legs.map(([k, d, a]) => Math.max(Math.abs(boy(cik(d, k)) - .443), Math.abs(boy(cik(a, d)) - .452)))) * 100],
  ['boyun kırılması', 60, '°', b => aci(cik(b.neck, b.chest), cik(b.head, b.neck))],
  ['bel burulması', 70, '°', b => aci([b.tr[0], 0, b.tr[2]], [b.lr[0], 0, b.lr[2]])],
  ['bacaklar iç içe', 5, 'cm', b => { const [[, dl, al], [, dr, ar]] = b.legs; return Math.max(0, .11 - parca(dl, al, dr, ar)) * 100; }],
  ['ayak yere batıyor', 3, 'cm', (b, s) => s.ground && !(s.slide > 0) ? Math.max(0, .075 - Math.min(b.legs[0][2][1], b.legs[1][2][1]) + s.p[1]) * 100 : 0],
  // dururken ağırlık merkezi ayak tabanlarının üstünde (Ajian Motion denetimindeki ölçü, MIT): bölüm ağırlıkları Winter'ın tablosundan
  ['ağırlık ayakların dışında', 5, 'cm', (b, s) => s.ground && !(s.slide > 0) && Math.hypot(s.v[0], s.v[2]) < .05 && !s.hare && !(s.inis < .4) ? denge(b, s) : 0],
  ['ani sıçrama (gövde, kol)', 12, 'cm', (b, s, once) => once ? Math.max(...uclar(b, s).slice(0, 7).map((p, i) => boy(cik(p, once[i])))) * 100 : 0],
  ['ani sıçrama (diz, ayak)', 22, 'cm', (b, s, once) => once ? Math.max(...uclar(b, s).slice(7).map((p, i) => boy(cik(p, once[i + 7])))) * 100 : 0],
];
const orta = (a, b, t = .5) => a.map((x, i) => x + (b[i] - x) * t);
function denge(b, s) {
  const P = [[orta(b.hip, b.chest), .355], [b.head, .081], [b.hip, .142], ...b.arms.flatMap(([o, d, e]) => [[orta(o, d, .44), .028], [orta(d, e, .43), .016], [e, .006]]), ...b.legs.flatMap(([k, d, a]) => [[orta(k, d, .43), .1], [orta(d, a, .43), .0465], [a, .0145]])];
  const top = P.reduce((t, x) => t + x[1], 0), m = [0, 2].map(i => P.reduce((t, [p, a]) => t + p[i] * a, 0) / top), f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], r = [Math.cos(s.yaw), -Math.sin(s.yaw)];
  const K = b.legs.flatMap(l => [[.14, .06], [.14, -.06], [-.07, .05], [-.07, -.05]].map(([i, y]) => [l[2][0] + f[0] * i + r[0] * y, l[2][2] + f[1] * i + r[1] * y]));
  K.sort((a, c) => a[0] - c[0] || a[1] - c[1]); const don = l => { const h = []; for (const p of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const H = don(K).concat(don(K.slice().reverse())); let ic_ = true, en = 9; for (let i = 0; i < H.length; i++) { const a = H[i], c = H[(i + 1) % H.length], d = [c[0] - a[0], c[1] - a[1]], q = [m[0] - a[0], m[1] - a[1]]; if (d[0] * q[1] - d[1] * q[0] < 0) ic_ = false; const t = Math.max(0, Math.min(1, (q[0] * d[0] + q[1] * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1))); en = Math.min(en, Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t)); }
  return ic_ ? 0 : en * 100;
}
const uclar = (b, s) => [b.hip, b.chest, b.head, ...b.arms.flatMap(a => [a[1], a[2]]), ...b.legs.flatMap(l => [l[1], l[2]])].map(p => cik(p, s.p));

// ---- senaryolar: her biri [ad, süre (sn), t anındaki girdi] ----
const yur = (x, z, o = {}) => ({ x, z, ...o });
const SENARYO = [
  ['dur→yürü→koş→dur', 4, t => t < .5 ? {} : t < 1.5 ? yur(0, 1) : t < 3 ? yur(0, 1, { sprint: 1 }) : {}],
  ['sola↔sağa', 4, t => yur(t % 1.6 < .8 ? -1 : 1, 0)], ['ileri↔geri', 4, t => yur(0, t % 1.6 < .8 ? 1 : -1)],
  ['çapraz dönüş', 4, t => yur([-1, 0, 1, 1, 1, 0, -1, -1][t * 2 % 8 | 0], [1, 1, 1, 0, -1, -1, -1, 0][t * 2 % 8 | 0])],
  ['çömel-kalk', 4, t => t % 2 < 1 ? { low: 1 } : {}], ['çömelik yürü', 4, t => yur(t % 2 < 1 ? 1 : -1, t % 3 < 1.5 ? 1 : 0, { low: 1 })],
  ['zıpla-in', 3, t => ({ ...yur(0, t > 1.5 ? 1 : 0), zipla: Math.abs(t - .5) < .01 || Math.abs(t - 2) < .01 })],
  ['koşup kay', 3, t => yur(0, 1, { sprint: t < 1.4, low: t > 1.2 && t < 2.2 })],
  ['nişan al-bırak', 3, t => ({ ads: t % 1 < .5 })], ['yukarı-aşağı bak', 4, t => ({ pitch: Math.sin(t * Math.PI) * 1.3 })],
  ['hızlı dön', 3, t => ({ yaw: t < 1 ? 0 : t < 2 ? (t - 1) * 6 : 6 })], ['dönerken koş', 3, t => ({ ...yur(0, 1, { sprint: 1 }), yaw: t * 2.5 })],
  ['ateş', 2, t => ({ hare: t % .15 < .1 ? { k: 'ates', t: t % .15 } : null })],
  ['şarjör', 3, t => ({ dol: t > .5 && t < 2.4 })], ['koşarken şarjör', 3, t => ({ ...yur(0, 1, { sprint: 1 }), dol: t > .8 && t < 2.6 })],
  ['bomba at', 2, t => ({ hare: t > .5 && t < 1.1 ? { k: 'at', t: t - .5 } : null })], ['bıçak savur', 2, t => ({ hare: t > .5 && t < 1.28 ? { k: 'bicak', t: t - .5 } : null })],
  ['kur (çök-kalk)', 5, t => ({ hare: t > .5 && t < 3.5 ? { k: 'kur', t: t - .5 } : null })], ['silah değiştir', 3, t => ({ w: t < 1 ? null : t < 2 ? 4 : null })],
];

const iz = [], pop = { en: 0, say: 0, yer: '' };
/** Ajian Motion'ın "pop" ölçüsü: beş karelik üçüncü dereceden yoldan sapma; çevresindeki çeyrek saniyenin dört katını aşıyorsa tek başına bir sıçramadır */
function patlama(k) { if (k.length < 5) return; const off = k.map((x, i) => i < 2 || i > k.length - 3 ? x.p.map(() => 0) : x.p.map((p, j) => boy(p.map((v, a) => -k[i - 2].p[j][a] + 4 * k[i - 1].p[j][a] - 6 * v + 4 * k[i + 1].p[j][a] - k[i + 2].p[j][a])) / 6 * 100));
  for (let i = 0; i < k.length; i++) for (let j = 0; j < off[i].length; j++) { const v = off[i][j]; if (v < 1) continue; const c = off.slice(Math.max(0, i - 8), i + 8).map(x => x[j]).sort((a, b) => a - b), ort = c[c.length >> 1]; if (v < 4 * ort) continue; pop.say++; if (v > pop.en) { pop.en = v; pop.yer = `${ADLAR[j]} · ${k[i].yer}`; } } }
const dok = {}, ADLAR = ['kalça', 'göğüs', 'baş', 'sol dirsek', 'sol bilek', 'sağ dirsek', 'sağ bilek', 'sol diz', 'sol ayak', 'sağ diz', 'sağ ayak'];
const sonuc = Object.fromEntries(OLCU.map(([a]) => [a, { en: 0, say: 0, yer: '' }])); let kare = 0;
for (const w of [0, 1, 2, 3, 4, 5, 7, 8, 9]) for (const [ad, sure, girdi] of SENARYO) {
  const s = G.fresh(14, 10, 0), m = {}; s.w = w; let once = null, dolT = 0, hava = 0, inis = 9, sert = 0;
  for (let i = 0; i < sure * 60; i++) { const t = i / 60, q = girdi(t), dt = 1 / 60;
    if (q.zipla) s.want = .1; s.yaw = q.yaw || 0; s.pitch = q.pitch || 0; s.w = q.w ?? w;
    G.move(s, { x: q.x || 0, z: q.z || 0, sprint: !!q.sprint, low: !!q.low, ads: !!q.ads }, dt); s.p[0] = 14; s.p[2] = 10;
    if (s.ground) { if (hava > .15) { inis = 0; sert = Math.min(1, hava / .55); } hava = 0; inis += dt; } else hava += dt;
    dolT = q.dol ? dolT + dt : 0; Object.assign(s, { hava, inis, sert, soluk: t, dol: !!q.dol, dolT: q.dol ? dolT : undefined, hare: q.hare || undefined });
    const b = G.akit(m, G.bones(s), s, s.w, dt); if (i < 6) { once = uclar(b, s); continue; } kare++;
    // silah değiştirme, atış ve savurma bilerek hızlıdır: sıçrama sınırı o senaryolarda iki katı
    for (const [a, sinir, br, f] of OLCU) { const v = f(b, s, once), lim = a.startsWith('ani') && /bomba|bıçak|değiştir|kay/.test(ad) ? sinir * 2 : sinir, x = sonuc[a];
      if (v > x.en) { x.en = v; x.yer = `silah ${s.w} · ${ad} · ${t.toFixed(2)} sn`; } if (v > lim) { x.say++; const d = (dok[`${a} | ${ad}`] ||= { say: 0, en: 0 }); d.say++; if (v > d.en) { d.en = v; let ek_ = ''; if (a.startsWith('ani')) { const ayak = a.includes('ayak'), l = uclar(b, s).map((p, i) => ayak === i >= 7 ? boy(cik(p, once[i])) : 0); ek_ = ' ' + ADLAR[l.indexOf(Math.max(...l))]; } d.yer = `silah ${s.w} t=${t.toFixed(2)}${ek_}`; } if (V && x.say <= 3) console.log(a, v.toFixed(1), `silah ${s.w} · ${ad} · ${t.toFixed(2)} sn`); } }
    once = uclar(b, s); iz.push({ p: once, yer: `silah ${s.w} · ${ad} · ${t.toFixed(2)} sn` }); }
  patlama(iz.splice(0));
}
console.log(`${kare} kare`); console.log('ölçü                        sınır    sorunlu kare   en kötü');
for (const [a, sinir, br] of OLCU) { const x = sonuc[a]; console.log(a.padEnd(26), String(sinir + br).padStart(6), String(x.say).padStart(10), `   ${x.en.toFixed(1)}${br}  ${x.say ? x.yer : ''}`); }
console.log('tek karelik sıçrama'.padEnd(26), '1cm'.padStart(6), String(pop.say).padStart(10), `   ${pop.en.toFixed(1)}cm  ${pop.say ? pop.yer : ''}`);
if (process.argv.includes('-d')) for (const [k, d] of Object.entries(dok).sort()) console.log(k.padEnd(44), String(d.say).padStart(5), d.en.toFixed(1).padStart(7), d.yer);
