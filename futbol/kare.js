// Derbi: yayındaki sayı dizisini çizilecek kareye çevirir, iki kareyi karıştırır.
import { ACT, PHASE, HEAD, PER, wrap, abs } from './oyun.js?v=6';
export function read(a, b, k = 0) {
  const v = i => b ? a[i] + (b[i] - a[i]) * k : a[i], n = b && k > .5 ? b : a, far = b && Math.hypot(b[10] - a[10], b[12] - a[12]) > 250, B = i => (far ? n[i] : v(i)) / 100, f = { t: v(0) / 1000, ph: PHASE[n[1]], pt: v(2) / 100, clock: n[3] / 100, part: n[4], score: [n[5], n[6]], own: n[7], dead: n[8], threat: v(9) / 100, b: { x: B(10), y: B(11), z: B(12), vx: B(13), vy: B(14), vz: B(15), wx: B(16), wy: B(17), wz: B(18) }, p: [] };
  for (let i = 0; i < 10; i++) { const o = HEAD + i * PER, jump = b && Math.hypot(b[o] - a[o], b[o + 1] - a[o + 1]) > 200, q = j => (jump ? n[o + j] : v(o + j)) / 100, same = !b || a[o + 5] === b[o + 5] && b[o + 6] >= a[o + 6], kol = n[o + 7]; f.p.push({ x: q(0), z: q(1), vx: q(2), vz: q(3), yaw: b && !jump ? a[o + 4] / 100 + wrap((b[o + 4] - a[o + 4]) / 100) * k : n[o + 4] / 100, a: ACT[n[o + 5]], at: same ? v(o + 6) / 100 : n[o + 6] / 100, kol: kol < 0 ? -1 : 1, yuk: (abs(kol) - 1) / 9, en: n[o + 8] / 100, hold: !!n[o + 9] }); }
  return f;
}
