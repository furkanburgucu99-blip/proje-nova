// Saha: bomba kurma modu. Turların kuralı (BombaMaci, yalnız kuranda çalışır) ve botların tur planı (Plan). Görüntüden bağımsızdır
import * as G from './oyun.js?v=37';
const { hypot, min, max, floor, random, abs } = Math, { sees, route, nav, spot, yon } = G;

/** Süreler (saniye), alanın yarıçapı, imha uzaklığı. devre: taraflar bu kadar turdan sonra değişir */
export const KS = { hazir: 5, tur: 90, bomba: 35, kur: 3, imha: 7, ara: 5, kaz: 6, devre: 5, r: 3, yakin: 1.7, etki: 11, bos: 15, final: 10.5 };
/** Kurulu bombanın bip anları, patlamaya kalan saniye olarak: ara 1 saniyeden 0,1 saniyeye iner. Herkes aynı listeyi kullanır; ses, bombanın ışığı ve ekrandaki süre birlikte atar */
export const BIPLER = (() => { const l = []; for (let t = KS.bomba - 1; t > .92; t -= .1 + .9 * t / KS.bomba) l.push(t); return l; })();
export const asama = left => left > 20 ? 0 : left > 10 ? 1 : left > KS.imha ? 2 : 3;
/** Aşamanın neresinde: 0 başı, 1 sonu */
export const basamak = left => { const [a, b] = [[KS.bomba, 20], [20, 10], [10, KS.imha], [KS.imha, 0]][asama(left)]; return min(1, max(0, (a - left) / (a - b))); };
export const HARF = ['A', 'B'], BOYLAR = [3, 5], siteler = () => G.MAPS[G.MAP].site;
/** Hangi alanın içinde: 0, 1 ya da -1 */
export const alanda = p => siteler().findIndex(([x, z, y = 0]) => hypot(p[0] - x, p[2] - z) < KS.r && abs(p[1] - y) < .6);
/** Bombaya duvar arkasından uzanılmaz */
const gorur = (p, b) => sees([p[0], p[1] + 1, p[2]], [b[0], b[1] + .35, b[2]]);
/** Bu kişi şu anda ne yapabilir: 'kur', 'imha' ya da null. d: durum */
export const yapar = (d, id, team, p) => !d || !p ? null : d.faz === 'oyna' && d.tas === id && team === d.sal && alanda(p) >= 0 ? 'kur' : d.faz === 'kurulu' && team !== d.sal && d.yer && hypot(p[0] - d.yer[0], p[2] - d.yer[2]) < KS.yakin && abs(p[1] - d.yer[1]) < 1.2 && gorur(p, d.yer) ? 'imha' : null;

/** Savunana giden durumda bombanın kimde olduğu yazmaz */
export const gizle = (d, team) => d && d.tas && team !== d.sal ? { ...d, tas: null } : d;
export class BombaMaci extends G.Match {
  constructor(size, emit) { super(size, emit, 'kur'); this.goal = KS.kaz; this.no = 0; this.faz = 'ara'; this.left = 0; this.sal = 0; this.tas = null; this.yer = null; this.alan = -1; this.is = null; this.son = null; }
  join(...a) { const m = super.join(...a); m.gec = true; return m; }
  /** Herkese giden tur durumu; her olayda bütünü gider, kaçan bir olay sonrakiyle düzelir */
  durum() { return { no: this.no, sal: this.sal, faz: this.faz, left: Math.round(this.left * 10) / 10, tas: this.tas, yer: this.yer && this.yer.map(x => Math.round(x * 100) / 100), alan: this.alan, is: this.is && { id: this.is.id, k: this.is.k, t: Math.round(this.is.t * 100) / 100 }, son: this.son, kesin: !!this.kesin }; }
  /** Kuran değişince: yeni kuran son bilinen durumdan sürdürür */
  surdur(d, left = d && d.left) { if (!d) return; Object.assign(this, { no: d.no, sal: d.sal, faz: d.faz, left: max(1, left), tas: d.tas, yer: d.yer, alan: d.alan, son: d.son, kesin: !!d.kesin, is: null }); this.kayip = !d.tas && !d.yer && (d.faz === 'hazir' || d.faz === 'oyna') ? 4 : 0; }
  /** Savunan kuran bombanın kimde olduğunu bilmez; saldıranlardan biri söyler, söyleyen olmazsa bir saldırana verilir */
  bilgi(kim, id) { const m = this.men.get(id), k = this.men.get(kim); if (this.kayip > 0 && m && k && k.team === this.sal && m.team === this.sal && !m.dead) { this.kayip = 0; this.tas = id; this.duyur('al'); } }
  ver() { for (const m of this.men.values()) if (!m.dead && !m.away && m.team === this.sal) { this.tas = m.id; this.duyur('al'); return; } }
  /** Taşıyan bombayı bırakır; başından ayrılmadan geri alamaz */
  at(id) { const m = this.men.get(id); if (!m || m.dead || this.faz !== 'oyna' || this.tas !== id) return false; if (this.is && this.is.id === id) this.birak(); m.almaz = true; m.kul = false; this.dus(m); return true; }
  duyur(n) { this.emit({ e: 'kur', n, d: this.durum(), score: this.score.slice() }); }
  dolum() { return G.KUR.dolum || 1e9; }
  fired(id, w, now) { return this.faz !== 'hazir' && super.fired(id, w, now); }
  throws(id, k, now) { return this.faz !== 'hazir' && super.throws(id, k, now); }
  sag(t) { let n = 0; for (const m of this.men.values()) if (m.team === t && !m.dead) n++; return n; }
  dogur(m, i) { const l = G.SPAWNS[m.team === this.sal ? 0 : 1], [x, z] = l[i % l.length]; m.yer = [x, z, yon(x, z)]; this.spawn(m); m.yer = null; m.gec = false; m.kul = m.almaz = false; m.dur = null; }
  /** Araya giren oyuncunun yerini tuttuğu bot çıkar; bomba ondaysa ortada kalmaz */
  buda() { for (const t of [0, 1]) for (const m of [...this.men.values()]) if (m.bot && m.team === t && [...this.men.values()].filter(x => x.team === t).length > this.size) { this.men.delete(m.id); if (this.tas === m.id) this.tas = null; this.emit({ e: 'cikti', id: m.id }); } }
  turBas() {
    this.no++; this.sal = this.no > KS.devre * 2 ? floor(random() * 2) : this.no > KS.devre ? 1 : 0; this.faz = 'hazir'; this.left = KS.hazir; this.yer = this.is = this.son = null; this.alan = -1; this.tas = null; this.kesin = false;
    this.buda();
    const n = [0, 0], bas = [floor(random() * 6), floor(random() * 6)]; const l = [];
    for (const m of this.men.values()) { m.kul = false; if (m.away || m.yuk) { m.dead = true; m.wait = 1e9; m.gec = true; } else { this.dogur(m, bas[m.team] + n[m.team]++); if (m.team === this.sal) l.push(m); } }
    // bomba bu devrede en az taşımış olana verilir
    if (l.length) { l.sort((a, b) => (a.tasidi || 0) - (b.tasidi || 0) || random() - .5); l[0].tasidi = (l[0].tasidi || 0) + 1; this.tas = l[0].id; } this.duyur('bas');
  }
  dus(m) { const p = m.p || [0, 0, 0]; this.tas = null; this.yer = [p[0], max(0, p[1] - max(0, min(8, G.bosluk(p)))), p[2]]; this.duyur('dus'); }
  bit(kaz, neden) { this.score[kaz]++; this.is = null; this.son = { kaz, neden }; this.faz = 'ara'; this.left = this.score[kaz] >= this.goal ? 3 : KS.ara; this.duyur('bitti'); }
  /** Bir taraf tükendi mi. Bomba kuruluyken savunan tükenirse tur kesinleşir: bomba son saniyelere atlar ve patlar */
  bak() { if (this.over) return; if (this.faz === 'oyna') { if (!this.sag(1 - this.sal)) this.bit(this.sal, 'hepsi'); else if (!this.sag(this.sal)) this.bit(1 - this.sal, 'hepsi'); } else if (this.faz === 'kurulu' && !this.sag(1 - this.sal) && !this.kesin) { this.kesin = true; this.is = null; this.left = min(this.left, KS.final); this.duyur('kesin'); } }
  hit(from, to, w, part, dmg) { if (this.faz === 'hazir') return false; const y = super.hit(from, to, w, part, dmg), b = this.men.get(to); if (y && b.dead) this.oldu(b); return y; }
  oldu(b) { b.wait = 1e9; b.kul = false; if (this.is && this.is.id === b.id) this.birak(); if (this.tas === b.id) this.dus(b); this.bak(); }
  birak() { this.is = null; this.duyur('birak'); }
  kullan(id, on) { const m = this.men.get(id); if (m) m.kul = !!on; }
  /** Oyuncu gitti ya da yerine başkası geçti: bomba ve yarım iş ortada kalmaz */
  cikar(id) { const m = this.men.get(id); if (!m) return; this.men.delete(id); if (this.is && this.is.id === id) this.birak(); if (this.tas === id) { if (this.faz === 'hazir') this.tas = null; else this.dus(m); } this.bak(); }
  /** Ayrılanın yerine geçen bot onun canını, yerini ve bombasını alır */
  devral(id, x) { const m = this.men.get(id); this.men.delete(id); if (!m) return; Object.assign(x, { k: m.k, d: m.d, y: m.y, hasar: m.hasar, tasidi: m.tasidi, wait: 1e9, gec: m.gec }); if (this.is && this.is.id === id) this.birak(); if (m.dead || !m.p) return; x.yer = [m.p[0], m.p[2], 0]; const y = m.p[1], hp = m.hp; this.spawn(x); x.yer = null; x.hp = hp; x.p[1] = y; x.gec = false; this.emit({ e: 'can', id: x.id, hp }); if (this.tas === id) { this.tas = x.id; this.duyur('al'); } return { y, hp }; }
  tick(dt) {
    if (this.over) return; this.t += dt; this.left -= dt; for (const m of this.men.values()) m.safe = max(0, m.safe - dt);
    if (this.faz === 'ara') { if (this.left <= 0) { if (max(...this.score) >= this.goal) return this.end(); this.turBas(); } return; }
    if (this.kayip > 0 && (this.kayip -= dt) <= 0) this.ver();
    if (this.faz === 'hazir') { let i = 0; for (const m of this.men.values()) { i++; if (m.gec && m.dead && !m.away && !m.yuk) { this.dogur(m, i); this.buda(); } }
      if (!this.tas && !(this.kayip > 0)) this.ver();
      if (this.left <= 0) { this.faz = 'oyna'; this.left = KS.tur; this.duyur('basla'); this.bak(); } return; }
    // Kıpırdamayan taşıyanın bombası yere düşer, arkadaşları alabilsin
    const c = this.faz === 'oyna' && this.men.get(this.tas); if (c && c.p) { if (!c.dur || c.kul || hypot(c.p[0] - c.dur[0], c.p[2] - c.dur[1]) > .8) c.dur = [c.p[0], c.p[2], 0]; else if ((c.dur[2] += dt) > KS.bos && !c.bot && this.sag(this.sal) > 1) { c.dur = null; this.at(c.id); } }
    if (this.faz === 'oyna' && this.yer) for (const m of this.men.values()) if (m.almaz && m.p && hypot(m.p[0] - this.yer[0], m.p[2] - this.yer[2]) > 2) m.almaz = false; else if (!m.almaz && !m.dead && !m.away && m.team === this.sal && m.p && hypot(m.p[0] - this.yer[0], m.p[2] - this.yer[2]) < 1.1 && abs(m.p[1] - this.yer[1]) < 1.2) { this.tas = m.id; this.yer = null; this.duyur('al'); break; }
    this.isle(dt); if (this.faz !== 'oyna' && this.faz !== 'kurulu' || this.left > 0) return;
    // kurma sürerken süre biterse kurma tamamlanamaz: süre herkes için aynı anda biter
    if (this.faz === 'oyna') this.bit(1 - this.sal, 'sure'); else this.patla();
  }
  isle(dt) {
    const d = this;
    if (this.is) { const w = this.is, m = this.men.get(w.id); if (!m || m.dead || m.away || !m.kul || !m.p || hypot(m.p[0] - w.p[0], m.p[2] - w.p[2]) > .8 || yapar(d, m.id, m.team, m.p) !== w.k) return this.birak(); if ((w.t += dt) < KS[w.k]) return; this.is = null;
      if (w.k === 'kur') { m.kurma = (m.kurma || 0) + 1; this.alan = alanda(m.p); this.yer = m.p.slice(); this.tas = null; this.faz = 'kurulu'; this.left = KS.bomba; m.kul = false; this.duyur('kuruldu'); this.bak(); } else { m.imha = (m.imha || 0) + 1; m.kul = false; this.bit(1 - this.sal, 'imha'); } return; }
    for (const m of this.men.values()) { if (!m.kul || m.dead || m.away || !m.p) continue; const k = yapar(d, m.id, m.team, m.p); if (k) { this.is = { id: m.id, k, t: 0, p: m.p.slice() }; this.duyur('is'); return; } }
  }
  patla() {
    const p = this.yer, kesin = this.kesin; this.bit(this.sal, kesin ? 'hepsi' : 'patladi'); const o = [p[0], p[1] + .4, p[2]];
    for (const m of this.men.values()) { if (m.dead || !m.p) continue; const u = hypot(m.p[0] - p[0], m.p[2] - p[2]); if (u > KS.etki || u > 5 && !sees(o, [m.p[0], m.p[1] + 1.2, m.p[2]])) continue; m.hp = 0; m.dead = true; m.deadT = this.t; if (!kesin) m.d++; m.run = 0; m.wait = 1e9; this.emit({ e: 'olum', id: m.id, by: m.id, w: G.PATLAMA, part: 'govde', dmg: 100, score: this.score.slice(), hp: 0, al: 0, ver: 0, far: Math.round(u), ast: null, oc: 0, seri: 0, adim: [0, 0], c4: 1 }); }
  }
}

// ---- Botların tur planı ----
const uz = (a, b) => hypot(a[0] - b[0], a[2] - b[2]), sec = l => l[floor(random() * l.length)];
/** Bir noktayı gören, belli uzaklıkta, sırtı kapalı ve öteki seçilenlerden ayrı bir kare */
function bekle(p, en, son, dolu) {
  const g = nav(), o = [p[0], p[1] + 1, p[2]]; let best = null, v = -1e9; for (let i = 0; i < 260; i++) { const c = sec(g.ok), [x, z] = spot(c), d = hypot(x - p[0], z - p[2]); if (d < en || d > son || abs(g.y[c] - p[1]) > 1.6 || !sees([x, g.y[c] + 1.5, z], o)) continue; let k = random() * 1.5 + (g.link[c].length < 8 ? 1.2 : 0); for (const q of dolu) if (hypot(q[0] - x, q[2] - z) < 3) k -= 3; if (k > v) { v = k; best = [x, g.y[c], z]; } } return best || p.slice();
}
/** Buradan bakınca o yönden gelenin ilk görüneceği yer */
function bakis(p, dogru) { const o = [p[0], p[1] + 1.55, p[2]]; let son = null; for (const [x, z] of route(p, dogru)) { const q = [x, p[1] + 1.4, z]; if (sees(o, q)) son = q; else if (son) break; } return son; }
/** oteki: aynı alanın öbür girişi, o da görülüyorsa çapraz ateş kurulur. Bir girişi tutma yeri: girişten alana gelen yolu uzaktan ve uzun süre gören, gövdesi siperde kalan kare. Dönen: { p, bak } */
function tut(yol, S, dolu, oteki) {
  const g = nav(), iz = y => route([y[0], 0, y[1]], S).filter((_, i) => i % 2 === 0).map(([x, z]) => [x, g.y[G.kare(x, z)] + 1.3, z]), P = iz(yol), R = oteki ? iz(oteki) : []; let best = null, v = -1e9;
  for (let i = 0; i < 150; i++) { const c = sec(g.ok), [x, z] = spot(c), d = hypot(x - S[0], z - S[2]); if (d > 10 || abs(g.y[c] - S[1]) > 1.2) continue; const o = [x, g.y[c] + 1.5, z]; let n = 0, ilk = null; for (const q of P) { const u = hypot(q[0] - x, q[2] - z); if (u < 5 || !sees(o, q)) continue; n += u > 8 ? 1 : .5; ilk ||= q; } if (!ilk) continue; let m = 0; for (const q of R) if (hypot(q[0] - x, q[2] - z) > 5 && sees(o, q)) m++;
    let k = min(n, 6) + min(m, 5) + random() - d * .1 + (sees([ilk[0], ilk[1] + .2, ilk[2]], [x, g.y[c] + .7, z]) ? 0 : 2.5); for (const q of dolu) if (hypot(q[0] - x, q[2] - z) < 3) k -= 4; if (k > v) { v = k; best = { p: [x, g.y[c], z], bak: ilk }; } }
  if (best) return best; const y = bekle(S, 1.5, 7.5, dolu); return { p: y, bak: bakis(y, [yol[0], 0, yol[1]]) };
}
const DUY = 16, BEK = 6;   // koşu sesinin duyulduğu uzaklık (m), yardıma gelenlerin birbirini en çok bekleyeceği süre (sn)
export class Plan {
  static bas = 25;   // geri alma en geç bu kadar saniye kala başlar
  constructor() { this.no = -1; }
  /** Saldıranın hücumu beklediği yer: kendi yarısında, karşı yarıdan en az görünen köşe */
  topla(dolu, h) {
    const g = nav(), k = this.kars ||= Array.from({ length: 34 }, () => { let c; do c = sec(g.ok); while (spot(c)[1] > -1); const [x, z] = spot(c); return [x, g.y[c] + 1.5, z]; }); let best = h, v = 1e9;
    for (let i = 0; i < 46; i++) { const c = sec(g.ok), [x, z] = spot(c); if (z < G.HALF[1] / 4 || z > G.HALF[1] - 5 || g.y[c] > .3) continue; const o = [x, g.y[c] + 1.5, z]; let n = hypot(x - h[0], z - h[2]) * .06; for (const q of k) if (sees(o, q)) n++; for (const q of dolu) if (hypot(q[0] - x, q[2] - z) < 2) n += 3; if (n < v) { v = n; best = [x, g.y[c], z]; } } return best;
  }
  /** Yolları yazılı haritada: girişin saldıran yanında, alandan görünmeyen toplanma yeri */
  kapi(y, h, dolu) { const g = nav(); let best = [y[0], 0, y[1]], v = 1e9; for (let i = 0; i < 220; i++) { const c = sec(g.ok), [x, z] = spot(c), d = hypot(x - y[0], z - y[1]); if (d > 6 || z < y[1] - 1.5) continue; let n = d * .2 + (sees([x, g.y[c] + 1.5, z], [h[0], h[1] + 1.5, h[2]]) ? 3 : 0); for (const q of dolu) if (hypot(q[0] - x, q[2] - z) < 1.6) n += 3; if (n < v) { v = n; best = [x, g.y[c], z]; } } return best; }
  /** Savunanın bakacağı yön: haritada yazılı girişlerden biri, yoksa saldıranın doğma yeri */
  gelen(a) { const Y = G.MAPS[G.MAP].yol; if (Y) { const [x, z] = sec(Y[a]); return [x, 0, z]; } const q = sec(G.SPAWNS[0]); return [q[0], 0, q[1]]; }
  yeni(mac) {
    this.no = mac.no; this.faz = ''; this.alan = Plan.hep ?? floor(random() * 2); this.hucum = 10 + random() * 16; this.ara = new Map(); this.yer = new Map(); this.nobet = new Map(); this.takviye = -1; this.t = 0; this.gezgin = null; this.bastan = 0; this.gelir = new Set(); this.gelT = 0; const Y = G.MAPS[G.MAP].yol, bol = random(), ilk = floor(random() * 2); let sira = 0;
    const S = siteler().map(([x, z, y = 0]) => [x, y, z]), dolu = [], topl = []; let i = floor(random() * 2); const i0 = i;
    // yolları yazılı haritada beş kişiden biri öteki alana baskı yapar: savunan hangi alanın asıl hedef olduğunu hemen bilemez
    if (Y && mac.size > 3 && random() < .75) { const l = [...mac.men.values()].filter(m => m.bot && !m.dead && m.team === mac.sal && m.id !== mac.tas); if (l.length > 2) this.gezgin = sec(l).id; }
    for (const m of mac.men.values()) { if (!m.bot) continue; if (m.team === mac.sal) { const kars = m.id === this.gezgin, yol = kars ? sec(Y[1 - this.alan]) : Y && Y[this.alan][bol < .3 ? ilk : (ilk + sira++) % 2], y = yol ? this.kapi(yol, S[kars ? 1 - this.alan : this.alan], topl) : this.topla(topl, S[this.alan]); topl.push(y); this.ara.set(m.id, y); }
      else { // savunma 2-1-2 dizilir: beşinci kişi ortayı tutar, hangi alana baskı gelirse oraya döner; aynı alandakiler ayrı girişlere bakar
        const O = G.MAPS[G.MAP].orta, son = O && i - i0 === 4, a = i++ % 2, w = son ? tut(sec([[O[2], O[3]], [-O[2], O[3]]]), [O[0], 0, O[1]], dolu) : Y ? tut(Y[a][(i - i0 - 1 >> 1) % Y[a].length], S[a], dolu, Y[a][(i - i0 + 1 >> 1) % Y[a].length]) : null, y = w ? w.p : bekle(S[a], 1.5, 7.5, dolu); dolu.push(y); this.nobet.set(m.id, son ? -1 : a); this.yer.set(m.id, w || { p: y, bak: bakis(y, this.gelen(a)) }); } }
  }
  /** Tur evresi değişince görevler yeniden dağıtılır */
  evre(mac, bot) {
    this.faz = mac.faz + (mac.yer ? 1 : 0); this.bas = false; if (mac.faz !== 'kurulu') return; const dolu = []; for (const m of bot) { const y = bekle(mac.yer, m.team === mac.sal ? 3 : 1.6, m.team === mac.sal ? 9 : 4.5, dolu), q = sec(G.SPAWNS[1]); dolu.push(y); this.yer.set(m.id, { p: y, bak: m.team === mac.sal ? bakis(y, [q[0], 0, q[1]]) : null }); m.ai.path = []; }
  }
  /** Her adımda: botun gideceği yer, bakacağı yön ve kurma/imha isteği. bot: [{ id, team, s, ai, alive }], insan: canlı insanlar */
  yonet(mac, men, dt) {
    if (mac.no !== this.no) this.yeni(mac); const bot = men.filter(m => m.bot && m.alive && m.ai); if (mac.faz === 'hazir' || mac.faz === 'ara') { for (const m of bot) m.ai.want = m.ai.nobet = null; return; } this.t += dt; if (mac.faz + (mac.yer ? 1 : 0) !== this.faz) this.evre(mac, bot);
    const S = siteler().map(([x, z, y = 0]) => [x, y, z]), P = m => m.s.p, tas = men.find(m => m.id === mac.tas), gorev = (m, p, bak, esik) => { const a = m.ai; if (!a.want || uz(a.want, p) > 1) a.path = []; if (a.nobet !== (bak || null)) a.dik = !!bak && !sees([p[0], p[1] + 1.1, p[2]], [bak[0], max(bak[1], p[1] + 1), bak[2]]); a.ince = !!G.MAPS[G.MAP].yol; a.want = p; a.nobet = bak || null;   // çömelince siperin ardını göremiyorsa ayakta bekler
      a.esik = esik || 1.6; };
    if (mac.faz === 'oyna') {
      if (tas && !tas.bot && tas.alive) { const d = S.map(q => uz(P(tas), q)), i = d[0] < d[1] ? 0 : 1; if (d[i] < 15) this.alan = i; }   // bombayı insan taşıyorsa botlar onun gittiği alana gelir
      const temas = bot.some(m => m.team === mac.sal && m.ai.vis), hucum = this.t > this.hucum || temas || this.hazir; if (temas) this.hazir = 1; if (this.t < 1) this.hazir = 0;
      const alan = bot.filter(m => m.team === mac.sal), al = mac.yer && alan.slice().sort((a, b) => uz(P(a), mac.yer) - uz(P(b), mac.yer))[0]; let k = 0;
      for (const m of alan) { m.kul = false; if (m === al) gorev(m, mac.yer, null, .7); else if (m.id === this.gezgin && hucum && (this.bastan ||= this.t) + 9 > this.t && alan.length > 2) gorev(m, S[1 - this.alan]); else if (!hucum) gorev(m, this.ara.get(m.id) || S[this.alan], S[this.alan]); else if (m.id === mac.tas) { gorev(m, S[this.alan], null, 1.2); m.kul = alanda(P(m)) >= 0 && !m.ai.vis && uz(P(m), S[alanda(P(m))]) < KS.r - .4; } else { const u = k++ * 2.1, h = S[this.alan]; const c = [h[0] + Math.cos(u) * 2, h[1], h[2] + Math.sin(u) * 2]; gorev(m, G.sees([h[0], h[1] + 1, h[2]], [c[0], c[1] + 1, c[2]]) ? c : h); } }
      // savunma: bir alanda çatışma başlarsa öteki alandan biri kalır, gerisi yardıma gelir
      const sav = bot.filter(m => m.team !== mac.sal), duyulan = a => men.filter(x => x.team === mac.sal && x.alive && hypot(x.s.v[0], x.s.v[2]) > 5.5 && uz(P(x), S[a]) < DUY + 8 && sav.some(m => this.nobet.get(m.id) === a && uz(P(m), P(x)) < DUY)).length > 1;   // iki kişinin koşu sesi, daha görünmeden yardım çağırtır
      if (this.takviye < 0) for (const a of [0, 1]) if (sav.some(m => this.nobet.get(m.id) === a && m.ai.vis && uz(P(m), S[a]) < 15) || mac.is && alanda(mac.is.p) === a || G.MAPS[G.MAP].yol && duyulan(a)) { this.takviye = a; let kal = mac.is || men.filter(m => m.team === mac.sal && m.alive && sav.some(x => x.ai.mark === m.id && x.ai.vis)).length > 1 ? 0 : 1; for (const m of sav) if (this.nobet.get(m.id) !== a && (this.nobet.get(m.id) < 0 || !(kal-- > 0))) { this.nobet.set(m.id, a); this.gelir.add(m.id); this.gelT = this.t; const y = bekle(S[a], 2, 8, sav.map(P)); this.yer.set(m.id, { p: y, bak: bakis(y, this.gelen(a)) }); } break; }
      // yardıma gelenler alana tek tek girmez: arkadaki buluşma yerinde birleşir, kurma başlayınca ya da altı saniye sonra beklemeden girer
      const R = G.MAPS[G.MAP].bulus, gl = R && sav.filter(m => this.gelir.has(m.id)); if (gl && gl.length && (mac.is || this.t - this.gelT > BEK || gl.every(m => hypot(P(m)[0] - R[0], P(m)[2] - R[1]) < 5))) this.gelir.clear();
      for (const m of sav) { m.kul = false; if (gl && this.gelir.has(m.id)) { gorev(m, [R[0], 0, R[1]], S[this.takviye], 2.5); continue; } const y = this.yer.get(m.id); y ? gorev(m, y.p, y.bak) : gorev(m, S[0]); }
    } else {
      const b = mac.yer, sav = bot.filter(m => m.team !== mac.sal), insan = men.some(m => !m.bot && m.alive && mac.is && mac.is.id === m.id), yak = insan ? null : sav.slice().sort((x, y) => (mac.is && mac.is.id === x.id ? -9 : 0) - (mac.is && mac.is.id === y.id ? -9 : 0) || uz(P(x), b) - uz(P(y), b))[0];
      // geri alma birlikte yapılır: savunanlar yaklaşınca birbirini bekler, vakit azalınca beklemeden girer
      if (!this.bas) { const u = sav.map(m => uz(P(m), b)); this.bas = mac.left < Plan.bas || sav.some(m => m.ai.vis) || u.every(x => x < 17); }
      for (const m of bot) { m.kul = false; const y = this.yer.get(m.id) || { p: b }; if (m.team === mac.sal) { gorev(m, (mac.kesin ? mac.left < 9 : mac.left < 6) && uz(P(m), b) < KS.etki + 2 ? [G.SPAWNS[0][0][0], 0, G.SPAWNS[0][0][1]] : y.p, y.bak); continue; }
        const gec = !(mac.is && mac.is.id === m.id) && mac.left < KS.imha - .5; if (gec) { gorev(m, [G.SPAWNS[1][0][0], 0, G.SPAWNS[1][0][1]]); continue; } if (!this.bas && uz(P(m), b) < 14) { gorev(m, P(m).slice(), b); continue; } if (m === yak) { const ok = uz(P(m), b) < KS.yakin - .3 && gorur(P(m), b); gorev(m, b, null, ok ? 1.1 : .5); m.kul = ok && (!m.ai.vis || mac.left < KS.imha + 1.5 || mac.is && mac.is.t > KS.imha - 1.5); } else gorev(m, y.p); } }
    for (const m of bot) mac.kullan(m.id, m.kul);
  }
}
