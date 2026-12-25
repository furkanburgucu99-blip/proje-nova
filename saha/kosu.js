// Koşu: haritadaki on iki hedefi en kısa sürede vur. Parkur, yıldız ölçüsü ve linke sığan iz burada; ekranla işi yoktur.
const N = 12, ADIM = .25, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const sayi = t => { let a = t; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
const yol = (G, a, b) => { const l = G.route(a, b); let d = 0, p = [a[0], a[2]]; for (const q of l) { d += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return l.length ? d : Infinity; };
// başlarken önü en açık yöne bakılır
const onu = (G, x, z) => { let en = 0, y = 0; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, w = G.ray([x, 1.6, z], [-Math.sin(a), 0, -Math.cos(a)], 40), d = w ? w.t : 40; if (d > en) { en = d; y = a; } } return y; };
const parkurlar = {};
/** Aynı haritada parkur hep aynıdır; kayıtlar böyle karşılaştırılır. hafta verilirse o haftanın hedefleri çıkar, herkeste aynıdır. sure: [altın, gümüş, bronz] saniye */
export function parkur(G, hafta = 0) {
  const ad = G.MAP + '-' + hafta; if (parkurlar[ad]) return parkurlar[ad]; const r = sayi(41 + G.MAP * 97 + hafta * 7919), g = G.nav(), [bx, bz] = G.SPAWNS[0][0], l = []; let n = 0;
  while (l.length < N && n++ < 6000) { const i = g.ok[Math.floor(r() * g.ok.length)], [x, z] = G.spot(i), uz = n < 3000 ? 6.5 : 4.5; if (g.link[i].length < 6 || g.y[i] > 1.4 || Math.hypot(x - bx, z - bz) < 8 || l.some(q => Math.hypot(q[0] - x, q[2] - z) < uz)) continue; l.push([x, g.y[i], z]); }
  // en yakına giden sıra: yıldız süreleri bu yoldan hesaplanır, oyuncu istediği sırayla gider
  let p = [bx, 0, bz], d = 0; const kalan = l.slice(); while (kalan.length) { let en = Infinity, k = 0; kalan.forEach((q, i) => { const y = yol(G, p, q); if (y < en) { en = y; k = i; } }); d += en === Infinity ? 10 : en; p = kalan.splice(k, 1)[0]; }
  const t = d * .82 / 6.2 + N * .55; return parkurlar[ad] = { bas: [bx, bz, onu(G, bx, bz)], hedef: l, sure: [t, t * 1.3, t * 1.8].map(x => Math.round(x)), yol: Math.round(d) };
}
export const yildiz = (sure, ms) => sure.filter(s => ms <= s * 1000).length;
export const sn = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' sn';
/** İz: çeyrek saniyede bir [x, y, z, yön] */
export function izle(iz, t, p, yon) { while (iz.length * ADIM <= t && iz.length < 480) iz.push([p[0], p[1], p[2], yon]); }
export function nerede(iz, t) { const k = t / ADIM, i = Math.min(iz.length - 1, Math.floor(k)), a = iz[i], b = iz[Math.min(iz.length - 1, i + 1)], u = Math.min(1, k - i); if (!a) return null; const d = Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3])); return { p: [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * u), yon: a[3] + d * u, hiz: Math.hypot(b[0] - a[0], b[2] - a[2]) / ADIM, bitti: i >= iz.length - 1 }; }
const iki = v => { v = Math.max(0, Math.min(4095, Math.round(v))); return ABC[v >> 6] + ABC[v & 63]; }, coz2 = s => ABC.indexOf(s[0]) * 64 + ABC.indexOf(s[1]);
/** Link: sürüm, harita, süre, ad, iz. Hepsi adresin # kısmındadır, hiçbir sunucuya gitmez */
export function sar(h, ms, ad, iz, hafta = 0) { const a = [...new TextEncoder().encode(ad)].slice(0, 40); return (hafta ? 'K2' + iki(hafta) : 'K1') + ABC[h] + iki(ms / 100) + ABC[a.length] + a.map(iki).join('') + iz.map(([x, y, z, yon]) => iki((x + 32) * 63) + iki((z + 32) * 63) + ABC[Math.max(0, Math.min(63, Math.round(y * 8)))] + ABC[(Math.round(yon / (2 * Math.PI) * 64) % 64 + 64) % 64]).join(''); }
export function ac(s, harita) {
  if (!/^K[12][A-Za-z0-9_-]{6,3200}$/.test(s)) return null; let hafta = 0; if (s[1] === '2') { hafta = coz2(s.slice(2, 4)); if (!hafta) return null; s = 'K1' + s.slice(4); } const h = ABC.indexOf(s[2]), ms = coz2(s.slice(3, 5)) * 100, n = ABC.indexOf(s[5]); let i = 6, ad = 'Arkadaşın'; if (h < 0 || h >= harita || n > 40 || ms < 3000) return null;
  try { ad = new TextDecoder().decode(new Uint8Array(Array.from({ length: n }, (_, k) => coz2(s.slice(i + k * 2, i + k * 2 + 2)) & 255))).replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 14) || ad; } catch {} i += n * 2;
  const iz = []; for (; i + 6 <= s.length; i += 6) iz.push([coz2(s.slice(i, i + 2)) / 63 - 32, ABC.indexOf(s[i + 4]) / 8, coz2(s.slice(i + 2, i + 4)) / 63 - 32, ABC.indexOf(s[i + 5]) / 64 * 2 * Math.PI]); return { h, ms, ad, iz, hafta };
}
