// Saha: ışık haritasının yerleşimi. Çizim de hesaplayıcı da (yapim/isik.mjs) aynı yerleşimi kullanır.
// yüz: { q: kutu, o: köşe, u, v: kenar yönleri (metre), n, w, h: boy, x, y: haritadaki yeri }
import { BOXES, HALF } from './oyun.js?v=10';
export const PX = 22, SIZE = 2048;
export let FACES = [];
/** Seçili haritanın yüzlerini yerleştirir; harita değişince yeniden çağrılır */
export function lay() {
  const l = []; for (const q of BOXES) { if (q.g === 'cit' || q.g === 'yok') continue;
    let [x0, y0, z0] = q.a, [x1, y1, z1] = q.b; if (q.m === 'zemin') { x0 = -HALF[0]; x1 = HALF[0]; z0 = -HALF[1]; z1 = HALF[1]; }
    const add = (o, u, v, n) => l.push({ q, o, u, v, n, w: Math.hypot(...u), h: Math.hypot(...v) }), X = x1 - x0, Y = y1 - y0, Z = z1 - z0, wall = q.m === 'duvar', floor = q.m === 'zemin';
    if (!floor) {
      if (!wall || z0 < -HALF[1]) if (z1 < HALF[1]) add([x0, y0, z1], [X, 0, 0], [0, Y, 0], [0, 0, 1]);
      if (!wall || z1 > HALF[1]) if (z0 > -HALF[1]) add([x1, y0, z0], [-X, 0, 0], [0, Y, 0], [0, 0, -1]);
      if (!wall || x0 < -HALF[0]) if (x1 < HALF[0]) add([x1, y0, z1], [0, 0, -Z], [0, Y, 0], [1, 0, 0]);
      if (!wall || x1 > HALF[0]) if (x0 > -HALF[0]) add([x0, y0, z0], [0, 0, Z], [0, Y, 0], [-1, 0, 0]);
      if (y0 > .1 && !wall) add([x0, y0, z0], [X, 0, 0], [0, 0, Z], [0, -1, 0]);
    }
    if (!wall) add([x0, y1, z1], [X, 0, 0], [0, 0, -Z], [0, 1, 0]);
  }
  // raf raf yerleştirme: uzun yüzler önce
  for (const f of l) { f.pw = Math.max(2, Math.ceil(f.w * PX)); f.ph = Math.max(2, Math.ceil(f.h * PX)); f.turn = f.ph > f.pw && f.ph < SIZE / 2; f.bw = (f.turn ? f.ph : f.pw) + 4; f.bh = (f.turn ? f.pw : f.ph) + 4; }
  let x = 0, y = 0, row = 0; for (const f of l.slice().sort((a, b) => b.bh - a.bh || b.bw - a.bw)) { if (x + f.bw > SIZE) { x = 0; y += row; row = 0; } f.x = x + 2; f.y = y + 2; x += f.bw; row = Math.max(row, f.bh); } l.tall = y + row; return FACES = l;
}
lay();
/** Yüzün üstündeki (s, t) oranının harita noktası (piksel) */
export const spot = (f, s, t) => f.turn ? [f.x + t * f.ph, f.y + s * f.pw] : [f.x + s * f.pw, f.y + t * f.ph];
