// Derbi: maçın yayını ve karşı telefonda pürüzsüz oynatılması. Ağdan ve çizimden bağımsızdır, yapim/hal.mjs ile denenir.
import { HEAD, PER, HILE, hizlan, rota, WALK, RUN } from './oyun.js?v=6';
import { read } from './kare.js?v=6';
const { min, max, abs, hypot, exp, round } = Math, clamp = (x, a, b) => min(b, max(a, x)), BOY = 33 + 10 * 15;
export const no = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return h >>> 0; };

function koy(d, o, a) {
  const i16 = (k, x) => d.setInt16(o + k, clamp(round(x), -32767, 32767)), u16 = (k, x) => d.setUint16(o + k, clamp(round(x), 0, 65535)), u8 = (k, x) => d.setUint8(o + k, clamp(round(x), 0, 255));
  d.setUint32(o, a[0]); u8(4, a[1]); u16(5, a[2]); u16(7, a[3]); u8(9, a[4]); u8(10, a[5]); u8(11, a[6]); d.setInt8(o + 12, a[7]); u8(13, a[8]); u8(14, a[9] * 2); for (let i = 0; i < 9; i++) i16(15 + i * 2, a[10 + i]);
  for (let j = 0; j < 10; j++) { const s = HEAD + j * PER, q = 33 + j * 15; for (let i = 0; i < 5; i++) i16(q + i * 2, a[s + i]); u8(q + 10, a[s + 5]); u16(q + 11, a[s + 6]); d.setInt8(o + q + 13, a[s + 7]); u8(q + 14, clamp(a[s + 8], 0, 100) + (a[s + 9] ? 128 : 0)); }
}
function al(d, o) {
  const i16 = k => d.getInt16(o + k), u16 = k => d.getUint16(o + k), u8 = k => d.getUint8(o + k), a = [d.getUint32(o), u8(4), u16(5), u16(7), u8(9), u8(10), u8(11), d.getInt8(o + 12), u8(13), u8(14) / 2]; for (let i = 0; i < 9; i++) a.push(i16(15 + i * 2));
  for (let j = 0; j < 10; j++) { const q = 33 + j * 15; for (let i = 0; i < 5; i++) a.push(i16(q + i * 2)); const e = u8(q + 14); a.push(u8(q + 10), u16(q + 11), d.getInt8(o + q + 13), e & 127, e >> 7); } return a;
}
/** Kuranın paketi: kim hangi futbolcuda, son iki an (kaybolan paketin yeri bir sonrakiyle dolar). l: anlar, w: [[kimlik, futbolcu], …] */
export function yaz(l, w) { const u = new Uint8Array(3 + w.length * 5 + l.length * BOY), d = new DataView(u.buffer); u[0] = 7; u[1] = w.length; u[2] = l.length; let o = 3; for (const [id, i] of w) { d.setUint32(o, no(id)); d.setInt8(o + 4, i); o += 5; } for (const a of l) { koy(d, o, a); o += BOY; } return u; }
/** Bozuk pakette null */
export function oku(u, ids) { try { const d = new DataView(u.buffer, u.byteOffset, u.byteLength); if (u[0] !== 7 || u.length !== 3 + u[1] * 5 + u[2] * BOY || !u[2] || u[2] > 3) return null; const ad = new Map([...ids].map(i => [no(i), i])), w = [], l = []; let o = 3; for (let i = 0; i < u[1]; i++, o += 5) { const id = ad.get(d.getUint32(o)); if (id) w.push([id, d.getInt8(o + 4)]); } for (let i = 0; i < u[2]; i++, o += BOY) { const a = al(d, o); if (a[1] > 7 || a[7] > 9 || a[7] < -1) return null; l.push(a); } return { l, w }; } catch { return null; } }

/** Yayını biraz geriden, kesintisiz oynatır. Saat geri gitmez; gecikme değişince hafifçe hızlanır ya da yavaşlar */
export class Oynat {
  constructor() { this.temizle(); }
  temizle() { this.buf = []; this.off = this.saat = this.son = null; this.gap = .033; this.jit = 0; this.sap = null; this.cizim = null; this.ileri = 0; }
  /** a: an, t: şimdi (sn). Yeni bir an eklendiyse true */
  feed(a, t) {
    const b = this.buf[this.buf.length - 1], T = a[0] / 1000; if (b && a[0] <= b[0]) { if (b[0] - a[0] < 3000) return false; this.temizle(); } const o = t - T;
    if (this.off === null || abs(o - this.off) > 1.5) { this.off = this.enaz = this.enaz0 = o; this.pen = t; this.saat = null; } else { if (t - this.pen > 5) { this.pen = t; this.enaz0 = this.enaz; this.enaz = o; } else this.enaz = min(this.enaz, o); this.off = min(this.enaz, this.enaz0); const g = min(.25, o - this.off); this.jit = g > this.jit ? this.jit + (g - this.jit) * .15 : this.jit * .985; }
    if (this.buf.length) this.gap += (min(.5, T - this.buf[this.buf.length - 1][0] / 1000) - this.gap) * .1; this.buf.push(a); if (this.buf.length > 40) this.buf.shift(); return true;
  }
  /** Çizilecek kare; hiç yayın yoksa null. this.geri: ekranın yayından ne kadar geride olduğu */
  kare(t) {
    const l = this.buf; if (!l.length) return null; const dt = clamp(t - (this.son ?? t), 0, .1); this.son = t; const hedef = t - this.off - (this.gap + this.jit + .004);
    if (this.saat === null || abs(hedef - this.saat - dt) > .4) { this.saat = hedef; this.sap = null; this.cizim = null; } else { const e = hedef - this.saat - dt; this.saat += dt + clamp(e * 5 * dt, -.12 * dt, .15 * dt); }
    this.geri = t - this.off - this.saat; let i = l.length - 1; while (i > 0 && l[i][0] / 1000 > this.saat) i--; const p = l[i], q = l[i + 1]; let f, ileri = 0;
    if (q) f = read(p, q, clamp((this.saat * 1000 - p[0]) / (q[0] - p[0]), 0, 1)); else { f = read(p); ileri = clamp(this.saat - p[0] / 1000, 0, .5); if (f.ph === 'oyun' && !f.dead) { const e = .2 * (1 - exp(-ileri / .2)); for (const m of f.p) { m.x += m.vx * e; m.z += m.vz * e; m.at += ileri; } if (f.own < 0 || !f.p[f.own].hold) { f.b.x += f.b.vx * e; f.b.z += f.b.vz * e; if (f.b.y > .2) f.b.y = max(.11, f.b.y + f.b.vy * e - 4.9 * e * e); } } }
    // tahminle ilerlerken yeni an gelirse fark bir anda değil, saniyenin onda birinde kapanır
    const n = [f.b, ...f.p], c = this.cizim; if (this.ileri > .004 && ileri < this.ileri && c && c.ph === f.ph) this.sap = n.map((m, j) => { const x = c.l[j][0] + m.vx * dt - m.x, z = c.l[j][1] + m.vz * dt - m.z; return hypot(x, z) < 1.6 ? [x, z] : [0, 0]; }); this.ileri = ileri;
    if (this.sap) { const k = exp(-13 * dt); let en = 0; n.forEach((m, j) => { const s = this.sap[j]; s[0] *= k; s[1] *= k; m.x += s[0]; m.z += s[1]; en = max(en, abs(s[0]), abs(s[1])); }); if (en < .003) this.sap = null; } this.cizim = { ph: f.ph, l: n.map(m => [m.x, m.z]) }; return f;
  }
}

/** Kendi futbolcum: kumandam, kuranın onu işlemesinden önce ekranda görünür. Yayındaki yer + yolda olan komutların aldığı yol; fark kendiliğinden kapanır */
export class Tahmin {
  constructor() { this.sil(); }
  sil() { this.i = -1; this.kilit = -9; this.top = null; this.iz = []; this.v = null; this.k = 1; this.act = null; this.fx = this.fz = 0; }
  /** Düğmeye basıldı: vuruş hareketi hemen başlar, ayağın topa değişi yayınla gelen vuruşa denk düşer */
  bas(a, t) { this.act = { a, t }; if (a === 'pas' || a === 'orta') this.pasT = t; }
  /** d: { x, z, run }, L: komutun gidip ekrana dönmesi (sn) */
  uygula(f, i, d, L, t, dt) {
    if (i < 0 || f.ph !== 'oyun' || f.dead) { this.sil(); return; } const p = f.p[i], top = this.top; if (this.i !== i) { const pas = this.i >= 0 && f.own < 0 && (top && t - top[1] < .6 && (top[0] === this.i || top[0] === (i < 5 ? 0 : 5)) || t - (this.pasT ?? -9) < 1.2); this.sil(); /* elle değiştirince öngörü açık kalır */ this.kilit = pas ? t : -9; this.i = i; this.v = [p.vx, p.vz]; } if (f.own >= 0 || t - this.kilit > 3) this.kilit = -9; const bagli = this.kilit > 0, l = bagli ? 0 : hypot(d.x, d.z); /* pas bana geliyor: futbolcum topa gider, çubuk onu oynatmaz */ if (f.own >= 0) this.top = [f.own, t]; L = clamp(L, 0, .32);
    const own = f.own === i, kal = p.a && !HILE.has(p.a) && !['pas', 'mudahale', 'kars'].includes(p.a), v = !l || kal ? 0 : (d.run && l > .5 && p.en > .04 ? p.en < .15 ? 6.4 : RUN : WALK * (l > .9 ? 1 : l)) * (own ? d.run ? .93 : .9 : 1), yon = !l ? [0, 0] : own && !HILE.has(p.a) ? rota(p, f.b, d.x / l, d.z / l) : [d.x / l, d.z / l], g = { vx: this.v[0], vz: this.v[1] }; hizlan(g, yon[0] * v, yon[1] * v, dt, own); this.v = [g.vx, g.vz]; if (kal || bagli || HILE.has(p.a)) this.v = [p.vx, p.vz];
    this.iz.push([t, this.v[0], this.v[1], dt]); while (this.iz.length && this.iz[0][0] < t - L) this.iz.shift(); let x = 0, z = 0; for (const q of this.iz) { x += (q[1] - 0) * q[3]; z += q[2] * q[3]; } const bd = hypot(p.x - f.b.x, p.z - f.b.z), dayan = l && f.p.some((q, j) => j !== i && hypot(q.x - p.x, q.z - p.z) < .78 && (q.x - p.x) * d.x + (q.z - p.z) * d.z > .3 * l), hedef = kal || bagli ? 0 : dayan ? .15 : own ? 1 : clamp((bd - .6) / 2.2, .25, 1); this.k += (hedef - this.k) * min(1, dt * 8); const n = hypot(x, z), c = (n > 1.8 ? 1.8 / n : 1) * this.k; x *= c; z *= c;
    const e = 1 - exp(-26 * dt); this.fx += (x - this.fx) * e; this.fz += (z - this.fz) * e; p.x += this.fx; p.z += this.fz; if (own && !p.hold) { f.b.x += this.fx; f.b.z += this.fz; }
    const s = hypot(...this.v); if (!p.a && s > .8 && !dayan) { p.vx = this.v[0]; p.vz = this.v[1]; } if (!p.a && s > 2 && !dayan) { const w = Math.atan2(this.v[0], this.v[1]) - p.yaw; p.yaw += clamp(Math.atan2(Math.sin(w), Math.cos(w)), -1.1, 1.1) * (own ? 1 : .6); }
    if (this.act) { const y = t - this.act.t, h = { sut: .18, orta: .13, plase: .13 }[this.act.a] || .05; if (p.a === this.act.a || y > L + h + .12) this.act = null; else if (!p.a || HILE.has(p.a)) { p.a = this.act.a; p.at = min(h, y * h / (L + h)); } }
  }
}
