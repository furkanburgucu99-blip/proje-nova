// Konum paketi ve oynatma denemesi: node saha/yapim/hal.mjs. Ölçüt: hiçbir ağda geri giden kare yok, donan kare %0,2'nin altında
import assert from 'assert'; import * as H from '../hal.js'; import * as G from '../oyun.js';
const s = G.fresh(3.21, -17.4, 2.9); Object.assign(s, { p: [3.21, 1.2, -17.4], v: [5.5, -11.2, .03], pitch: -.7, low: .5, ads: 1, ground: true, slide: .4, step: 5.9 });
const a = H.pack(s, 9, 1, 81234.567), h = H.oku(H.yazH([a, a]), []); assert.equal(h.k, 'h'); assert.equal(h.l.length, 2); a.forEach((x, i) => assert(Math.abs(x - h.l[1][i]) < .006, `alan ${i}: ${x} ${h.l[1][i]}`));
const k = H.oku(H.yazK(123.4, [['a1b2', [a]], ['bot1', [a, a]], ['yok', [a]]]), ['a1b2', 'bot1']); assert.equal(k.t, 123.4); assert.deepEqual(k.l.map(x => [x[0], x[1].length]), [['a1b2', 1], ['bot1', 2]]);
for (const u of [[], [1], [1, 2, 3], [2, 0, 1, 9], [2, 0, 1, 0, 0, 0, 1, 200, 4], [7, 7]]) assert.equal(H.oku(new Uint8Array(u), []), null); 
let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
for (const [ad, [d, j, kayip, takil, hz]] of Object.entries({ ev: [15, 3, 0, 0, 60], wifi: [25, 8, .01, .002, 60], mobil: [45, 15, .03, .004, 60], kötü: [70, 25, .06, .008, 60], yedek: [90, 20, 0, 0, 10] })) {
  const m = { buf: [], off: null, gap: 1 / 60, s: {}, w: 0 }; let q = [], dur = 0, geri = 0, don = 0, n = 0, prev = null; const gec = [];
  for (let i = 0; i < 3600; i++) { const T = 50 + i / 60, x = t => (5 * t) % 100 - 50, mk = t => [t, x(t), 0, 0, 5, 0, 0, 0, 0, 0, 0, 1, 0, 0]; if (R() < takil) dur = T + .08 + R() * .17; if (i % (60 / hz) === 0 && R() >= kayip) q.push([Math.max(T + (d + j * Math.abs(R() + R() + R() - 1.5) * 1.3) / 1000, dur), [mk(T - 1 / 60), mk(T)]]);
    q.sort((a, b) => a[0] - b[0]); while (q.length && q[0][0] <= T) for (const y of q.shift()[1]) H.feed(m, y, T); H.drawn(m, T); if (i < 240) continue; const y = m.s.p[0]; if (prev !== null && Math.abs(y - prev) < 50) { const v = (y - prev) * 60 / 5; n++; if (v < -.02) geri++; else if (v < .3) don++; } prev = y; let l = x(T) - y; if (l < -50) l += 100; gec.push(l * 200); }
  gec.sort((a, b) => a - b); console.log(`${ad}: geri ${geri}, donan %${(don / n * 100).toFixed(2)}, gecikme ${gec[n >> 1].toFixed(0)} ms`); assert.equal(geri, 0, ad); assert(don / n < .002, ad);
}
console.log('hal: hepsi geçti');
