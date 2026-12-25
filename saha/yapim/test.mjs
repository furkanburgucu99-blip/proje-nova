// Saha: kural testleri. node saha/yapim/test.mjs   (tarayıcı gerekmez, birkaç saniye sürer; hata varsa çıkış kodu 1)
import assert from 'node:assert/strict'; import * as G from '../oyun.js?v=19'; import * as K from '../kosu.js?v=1';
let n = 0, kotu = 0; const dene = (ad, f) => { try { f(); n++; } catch (e) { kotu++; console.log('OLMADI', ad, '|', e.message.split('\n')[0]); } finally { G.kural(0); G.pickMap(0); } };
const mac = (tur = 'takim', kural = 0, boy = 1) => { G.kural(kural); const olay = [], m = new G.Match(boy, e => olay.push(e), tur); m.join('a', 'a', 0); m.join('b', 'b', 1); for (const x of m.men.values()) { m.spawn(x); x.safe = 0; } return { m, olay, a: m.men.get('a'), b: m.men.get('b') }; };
for (let h = 0; h < G.MAPS.length; h++) {
  const ad = G.MAPS[h].ad, kur = f => () => { G.pickMap(h); f(); };
  dene(ad + ': doğma yerleri birbirini görmez', kur(() => { for (const [x, z] of G.SPAWNS[0]) for (const [u, v] of G.SPAWNS[1]) assert(!G.sees([x, 1.63, z], [u, 1.4, v]), `${x},${z}`); }));
  dene(ad + ': her doğma yerinden karşıya yol var', kur(() => { for (const [x, z] of G.SPAWNS[0]) for (const [u, v] of G.SPAWNS[1]) assert(G.route([x, 0, z], [u, 0, v]).length > 0); }));
  dene(ad + ': bölgelere iki takım da yürür', kur(() => { for (const [x, z, y] of G.ZONES) for (const t of [0, 1]) assert(G.route([G.SPAWNS[t][0][0], 0, G.SPAWNS[t][0][1]], [x, y, z]).length > 0); }));
  dene(ad + ': koşu parkuru 12 hedef, hepsine yol var', kur(() => { const p = K.parkur(G); assert.equal(p.hedef.length, 12); for (const q of p.hedef) assert(G.route([p.bas[0], 0, p.bas[1]], q).length > 0); assert(p.sure[0] < p.sure[1] && p.sure[1] < p.sure[2]); }));
  for (const k of [0, 1, 5]) dene(`${ad}: ${G.KURAL[k].ad} kuralında saha dışına çıkılamaz`, kur(() => { G.kural(k); for (let i = 0; i < 25; i++) { const [x, y, z] = G.roam(), s = G.fresh(x, z, i); s.p[1] = y + .01; for (let j = 0; j < 500; j++) { G.move(s, { x: 0, z: 1, sprint: true, jump: j % 20 === 0, low: j % 200 < 40 }, 1 / 60); if (j % 80 === 0) s.yaw = i + j; assert(Math.abs(s.p[0]) < 18 && Math.abs(s.p[2]) < 24 && s.p[1] > -.1, s.p.join()); } } }));
}
dene('bomba hakkı kuranda sayılır', () => { const { m } = mac(); let c = 0; for (let t = 0; t < 10; t += .1) if (m.throws('a', 0, 100 + t)) c++; assert.equal(c, 1); });
dene('sol kol hiçbir silahta boyunu aşmaz', () => { for (const w of [...G.SILAH, G.BICAK]) for (const low of [0, 1]) for (const p of [-.6, 0, .6]) { const s = G.fresh(0, 0, 0); s.w = w; s.low = low; s.pitch = p; for (const [a, , c] of G.bones(s).arms) { const l = Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]); assert(l < .585, `silah ${w} çömelme ${low} bakış ${p}: ${l.toFixed(2)}`); } } });
dene('duvara bakarak doğulmaz', () => { for (let h = 0; h < G.MAPS.length; h++) { G.pickMap(h); for (const [x, z] of G.SPAWNS.flat()) { const w = G.ray([x, 1.6, z], G.look(G.yon(x, z), 0), 40); assert(!w || w.t > 8, `${G.MAPS[h].ad} ${x},${z}: ${w && w.t}`); } } G.pickMap(0); });
dene('Ağır dururken 15 ve 25 metrede Tüfek kadar az mermiyle, daha hızlı öldürür', () => { for (const d of [15, 25]) { const s = w => { const g = G.GUNS[w]; return (Math.ceil(100 / G.damage(w, 'govde', d) - 1e-6) - 1) * 60 / g.rate; }; assert(s(8) < s(0) * .9); } });
dene('kafa avı', () => { const { m, b } = mac('takim', 2); m.hit('a', 'b', 0, 'govde', 28); assert(b.hp > 80); m.hit('a', 'b', 0, 'kafa', 60); assert(b.dead); });
dene('cam gibi', () => { const { m, b } = mac('takim', 3); m.hit('a', 'b', 0, 'govde', 28); assert.equal(b.hp, 30); });
dene('Magnum gecesi başka silahı kabul etmez', () => { const { m } = mac('takim', 4); assert(!m.fired('a', 0, 1)); assert(m.fired('a', 9, 1)); });
dene('can çalan', () => { const { m, a, olay } = mac('takim', 7); a.hp = 20; m.hit('a', 'b', 2, 'govde', 112); assert.equal(a.hp, 70); assert(olay.some(e => e.e === 'can' && e.id === 'a')); });
dene('haftanın kuralı bir haftada değişir, sırayla döner', () => { const l = [...Array(8)].map((_, i) => G.haftaKurali(Date.UTC(2026, 0, 5) + i * 7 * 864e5)); assert.equal(new Set(l).size, 8); assert(!l.includes(0)); });
dene('koşu linki gidip gelir', () => { const iz = [...Array(120)].map((_, i) => [Math.sin(i / 9) * 15, i % 5 ? 0 : 1.2, i / 4 - 17, i / 10]), a = K.ac(K.sar(2, 34500, 'Ayşe', iz), 4); assert.equal(a.ad, 'Ayşe'); assert.equal(a.ms, 34500); assert(a.iz.every((q, i) => Math.abs(q[0] - iz[i][0]) < .02 && Math.abs(q[2] - iz[i][2]) < .02)); });
dene('bozuk koşu linki reddedilir', () => { for (const x of ['', 'K1zzz', 'K1A<script>', 'K1CAA' + 'A'.repeat(4000), 'K1D__A']) assert.equal(K.ac(x, 3), null); });
console.log(kotu ? `${kotu} test geçmedi, ${n} geçti` : `${n} testin hepsi geçti`); process.exit(kotu ? 1 : 0);
