// Saha: konum paketleri ve rakibin akıcı oynatılması. Ağdan ve çizimden bağımsızdır, yapim/hal.mjs ile denenir.
import * as G from './oyun.js?v=21';
const { clamp, lerp, wrap, min, max, abs, hypot, PI } = G, BOY = 26, DOR = 32767;

/** Bir anlık durum: [zaman, x, y, z, hx, hy, hz, yön, bakış, çömelme, nişan, işaret, silah, adım]. t, gönderimin değil hesabın saatidir */
export const pack = (s, w, load, t) => [t, ...s.p, ...s.v, s.yaw, s.pitch, s.low, s.ads, (s.ground ? 1 : 0) + (s.slide ? 2 : 0) + (load ? 4 : 0), w, s.step % (2 * PI)];
const no = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return h >>> 0; };
const koy = (d, o, a) => { const i16 = (k, x) => d.setInt16(o + k, clamp(Math.round(x), -DOR, DOR)); d.setUint32(o, Math.round(a[0] * 1000)); for (let i = 0; i < 3; i++) { i16(4 + i * 2, a[1 + i] * 400); i16(10 + i * 2, a[4 + i] * 100); } i16(16, wrap(a[7]) / PI * DOR); i16(18, a[8] / PI * DOR); d.setUint8(o + 20, clamp(a[9], 0, 1) * 255); d.setUint8(o + 21, clamp(a[10], 0, 1) * 255); d.setUint8(o + 22, a[11]); d.setUint8(o + 23, a[12]); d.setUint16(o + 24, wrap(a[13] - PI) / PI * DOR + DOR); };
const al = (d, o) => { const i16 = k => d.getInt16(o + k); return [d.getUint32(o) / 1000, i16(4) / 400, i16(6) / 400, i16(8) / 400, i16(10) / 100, i16(12) / 100, i16(14) / 100, i16(16) / DOR * PI, i16(18) / DOR * PI, d.getUint8(o + 20) / 255, d.getUint8(o + 21) / 255, d.getUint8(o + 22), d.getUint8(o + 23), (d.getUint16(o + 24) / DOR) * PI]; };
/** Misafirin paketi: son anlar, eskiden yeniye. Önceki an da gider: kaybolan paketin yeri bir sonrakiyle dolar */
export const yazH = l => { const u = new Uint8Array(1 + l.length * BOY), d = new DataView(u.buffer); u[0] = 1; l.forEach((a, i) => koy(d, 1 + i * BOY, a)); return u; };
/** Kuranın paketi: kalan süre ve herkesin son anları. l: [[id, [an, …]], …] */
export const yazK = (left, l) => { const u = new Uint8Array(3 + l.reduce((n, [, a]) => n + 5 + a.length * BOY, 0)), d = new DataView(u.buffer); u[0] = 2; d.setUint16(1, clamp(Math.round(left * 10), 0, 65535)); let o = 3; for (const [id, a] of l) { d.setUint32(o, no(id)); u[o + 4] = a.length; o += 5; for (const x of a) { koy(d, o, x); o += BOY; } } return u; };
/** Bozuk pakette null. ids: odadaki kimlikler */
export function oku(u, ids) {
  try {
    const d = new DataView(u.buffer, u.byteOffset, u.byteLength); if (u[0] === 1) { const n = (u.length - 1) / BOY; if (!Number.isInteger(n) || n < 1 || n > 4) return null; return { k: 'h', l: Array.from({ length: n }, (_, i) => al(d, 1 + i * BOY)) }; }
    if (u[0] !== 2) return null; const ad = new Map([...ids].map(i => [no(i), i])), l = []; let o = 3; while (o < u.length) { const id = ad.get(d.getUint32(o)), n = u[o + 4], a = []; o += 5; for (let i = 0; i < n; i++, o += BOY) a.push(al(d, o)); if (id) l.push([id, a]); } return { k: 'hal', t: d.getUint16(1) / 10, l };
  } catch { return null; }
}

/** Gelen an. m.off: iki saatin farkı (son 5–10 saniyenin en hızlı paketinden), m.jit: paketlerin olağan gecikme payı */
export function feed(m, a, t) {
  const b = m.buf[m.buf.length - 1]; if (b && a[0] <= b[0]) return; const o = t - a[0];
  if (m.off === null || m.off === undefined || abs(o - m.off) > 1.5) { m.off = m.enaz = m.enaz0 = o; m.pen = t; m.saat = null; }
  else { if (t - m.pen > 5) { m.pen = t; m.enaz0 = m.enaz; m.enaz = o; } else m.enaz = min(m.enaz, o); m.off = min(m.enaz, m.enaz0); const g = min(.25, o - m.off); m.jit = g > (m.jit || 0) ? (m.jit || 0) + (g - (m.jit || 0)) * .15 : m.jit * .985; }
  if (b) m.gap += (min(.5, a[0] - b[0]) - m.gap) * .1; m.buf.push(a); if (m.buf.length > 40) m.buf.shift(); m.w = a[12] === G.BICAK || G.SILAH.includes(a[12]) ? a[12] : 0;
}
/** Rakibi biraz geriden, kesintisiz oynatır. Saat hiç geri gitmez: gecikme değişince yalnız hafifçe yavaşlar ya da hızlanır */
export function drawn(m, t) {
  const b = m.buf, s = m.s; if (!b.length) return; const dt = clamp(t - (m.sonT ?? t), 0, .1), hedef = t - m.off - (m.gap + (m.jit || 0) + .003); m.sonT = t;
  if (m.saat === null || m.saat === undefined || abs(hedef - m.saat - dt) > .4) { m.saat = hedef; m.sap = null; } else { const e = hedef - m.saat - dt; m.saat += dt + clamp(e * 5 * dt, -.12 * dt, .15 * dt); }
  let i = b.length - 1; while (i > 0 && b[i][0] > m.saat) i--; const p = b[i], q = b[i + 1]; let v, ileri = 0;
  if (q) { const k = clamp((m.saat - p[0]) / (q[0] - p[0]), 0, 1); v = p.map((x, j) => lerp(x, q[j], k)); v[7] = p[7] + wrap(q[7] - p[7]) * k; v[13] = p[13] + wrap(q[13] - p[13]) * k; if (hypot(q[1] - p[1], q[3] - p[3]) > 4) v = (k < .5 ? p : q).slice(); }
  else { ileri = clamp(m.saat - p[0], 0, .5); const e = .16 * (1 - Math.exp(-ileri / .16)); v = p.slice(); v[1] += p[4] * e; v[3] += p[6] * e; }
  // Tahminle ilerlerken yeni paket gelirse fark bir anda değil, saniyenin onda birinde kapanır
  if (m.ileri > .004 && ileri < m.ileri && m.cizim) { const f = [m.cizim[0] + v[4] * dt - v[1], 0, m.cizim[1] + v[6] * dt - v[3]]; m.sap = hypot(f[0], f[2]) < 1.5 ? f : null; } m.ileri = ileri;
  if (m.sap) { const k = Math.exp(-14 * dt); m.sap[0] *= k; m.sap[2] *= k; v[1] += m.sap[0]; v[3] += m.sap[2]; if (hypot(m.sap[0], m.sap[2]) < .002) m.sap = null; } m.cizim = [v[1], v[3]];
  s.p = [v[1], v[2], v[3]]; s.v = [v[4], v[5], v[6]]; s.yaw = v[7]; s.pitch = v[8]; s.low = v[9]; s.ads = v[10]; s.ground = !!(p[11] & 1); s.slide = p[11] & 2 ? 1 : 0; s.dol = !!(p[11] & 4); s.w = m.w; s.step = v[13];
}
