// Saha: oyunun çekirdeği. Harita, hareket fiziği, isabet bölgeleri, silahlar, botlar ve maç kuralları.
// Çizim ve ağ bilmez; node içinde de çalışır. Metre, saniye, radyan. Bakış 0 iken yön −z.
export const { PI, sin, cos, abs, min, max, hypot, sqrt, atan2, floor, random } = Math;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrap = a => a - 2 * PI * Math.round(a / (2 * PI));
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vec = { add, sub, dot, len, unit, cross };
export const look = (yaw, pitch) => [-sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)];

// ---- Harita ---- iki yarısı birbirinin 180° dönmüş hâli: iki takım da aynı sahayı görür
export const HALF = [18, 24];
// kutu: { a, b, m: malzeme, c: boya rengi, g: çizim türü }. Sac kutular boyalı konteyner parçalarıdır.
export const BOXES = (() => {
  const l = [], one = (x, z, w, d, h, m, y = 0, c, g) => l.push({ a: [x - w / 2, y, z - d / 2], b: [x + w / 2, y + h, z + d / 2], m, c, g }), two = (x, z, ...r) => { one(x, z, ...r); one(-x, -z, ...r); };
  const KIZIL = 0x98594c, YESIL = 0x678372, KUM = 0xb3a88e, GRI = 0x8f979b, W = 2.44, T = .08;
  // içinden geçilen konteyner: iki yan sac, çatı, tahta taban
  const tunnel = (x, z, y, c, gap) => { one(x, z, 6.2, W, .1, 'sac', y + 2.5, c, 'cati'); one(x, z, 6.2, W - 2 * T, .05, 'tahta', y); for (const s of [-1, 1]) { const q = z + s * (W - T) / 2; if (!gap) one(x, q, 6.2, T, 2.5, 'sac', y, c); else { one(x - s * 1.4, q, 3.4, T, 2.5, 'sac', y, c); one(x + s * 2.6, q, 1, T, 2.5, 'sac', y, c); } } };
  l.push({ a: [-40, -1, -40], b: [40, 0, 40], m: 'zemin' });
  two(18.5, 0, 1, 50, 5, 'duvar'); two(0, 24.5, 36, 1, 5, 'duvar');
  // orta: yükleme rampası ve üstünde yan kapıları açık konteyner
  one(0, 0, 8, 5, 1.2, 'beton'); for (let i = 0; i < 3; i++) two(4.2 + .4 * i, 0, .4, 3, .9 - .3 * i, 'beton');
  tunnel(0, 0, 1.2, KUM, true);
  // yan yükselti: çatılı ambar sundurması
  two(16, 0, 4, 12, 1.8, 'beton'); for (let i = 0; i < 5; i++) two(16, 6.2 + .4 * i, 2.6, .4, 1.5 - .3 * i, 'beton');
  two(14.1, 1.5, .2, 5, .95, 'metal', 1.8); two(15.9, 0, 4.2, 12.4, .14, 'sac', 4.7, GRI, 'cati'); for (const z of [-5.8, 5.8]) two(14.15, z, .2, .2, 2.9, 'direk', 1.8);
  // konteyner koridoru: üst üste iki dolu, karşısında içinden geçilen
  two(-9.5, 9, W, 6.2, 2.6, 'sac', 0, KIZIL, 'dolu'); two(-9.5, 9, W, 6.2, 2.6, 'sac', 2.6, GRI, 'dolu');
  for (const s of [-1, 1]) tunnel(8.6 * s, 11.5 * s, 0, YESIL);
  // siperler
  two(0, 9.2, 5, .6, 1.3, 'beton', 0, 0, 'bariyer'); two(7.4, 5.2, .6, 4, 1.3, 'beton', 0, 0, 'bariyer'); two(12.9, 14.9, .6, 3, 1.3, 'beton', 0, 0, 'bariyer'); two(-13.4, 15.6, 3, .6, 1.3, 'beton', 0, 0, 'bariyer');
  two(-3.6, 15.5, 1.3, 1.3, 1.15, 'sandik'); two(-2.3, 15.5, 1.3, 1.3, 1.15, 'sandik'); two(-2.95, 15.5, 1.3, 1.3, 1.15, 'sandik', 1.15);
  two(-9.5, 13.4, 1.3, 1.3, 1.15, 'sandik'); two(-7.6, 4.4, 1.3, 1.3, 1.15, 'sandik');
  two(-14.6, 12.5, .8, .8, 1.1, 'varil'); two(-15.5, 12.1, .8, .8, 1.1, 'varil'); two(6.4, 17.1, .8, .8, 1.1, 'varil');
  two(-13.6, 5.6, 1.3, 1.1, .75, 'palet'); two(3.6, 13.2, 1.3, 1.1, .75, 'palet'); two(-4.6, 5.9, 1.05, 1.05, 1.05, 'lastik'); two(16.6, 12.4, 1.05, 1.05, 1.05, 'lastik');
  two(-6.2, 7.6, 2.6, 1.1, 1.5, 'jenerator'); two(3.4, 9.9, .7, 2.6, 1, 'cuval');
  // doğma yerlerini rakip yarıdan saklayan sıra
  two(-10.6, 18.6, 6.2, W, 2.6, 'sac', 0, YESIL, 'dolu'); two(2.2, 18.6, 6.2, W, 2.6, 'sac', 0, KIZIL, 'dolu'); two(2.2, 18.6, 6.2, W, 2.6, 'sac', 2.6, YESIL, 'dolu'); two(12.6, 18.6, 6.2, W, 2.6, 'sac', 0, GRI, 'dolu');
  return l;
})();
const SOLID = BOXES;
export const SPAWNS = (l => [l, l.map(([x, z]) => [-x, -z])])([[-12.5, 21.5], [-10, 21.6], [.5, 21.5], [3.5, 22], [14.5, 22], [12.3, 21.2]]);

/** Işının kutulara ilk çarptığı yer: { t, n, box } ya da null */
export function ray(o, d, far = 200, skip = null) {
  let best = null, t = far;
  for (const q of SOLID) {
    if (q === skip) continue; let lo = 0, hi = t, ax = -1; for (let i = 0; i < 3; i++) { if (abs(d[i]) < 1e-9) { if (o[i] < q.a[i] || o[i] > q.b[i]) { lo = 1; hi = 0; break; } continue; } let x = (q.a[i] - o[i]) / d[i], y = (q.b[i] - o[i]) / d[i]; if (x > y) [x, y] = [y, x]; if (x > lo) { lo = x; ax = i; } if (y < hi) hi = y; if (lo > hi) break; }
    if (lo <= hi && ax >= 0 && lo < t) { t = lo; const n = [0, 0, 0]; n[ax] = d[ax] > 0 ? -1 : 1; best = { t, n, box: q }; }
  }
  return best;
}
export const sees = (a, b) => { const d = sub(b, a), l = len(d); return !ray(a, unit(d), l - .01); };

// Işının bir kutudan çıktığı yer
function leave(o, d, q) { let hi = 1e9, ax = 0; for (let i = 0; i < 3; i++) { if (abs(d[i]) < 1e-9) continue; const y = max((q.a[i] - o[i]) / d[i], (q.b[i] - o[i]) / d[i]); if (y < hi) { hi = y; ax = i; } } const n = [0, 0, 0]; n[ax] = d[ax] > 0 ? 1 : -1; return { t: hi, n }; }
/** Bir noktadaki yüzeyin malzemesi: ayak sesi ve mermi izi buna göre seçilir */
export function stuff(p, n = [0, 1, 0]) { const x = p[0] - n[0] * .03, y = p[1] - n[1] * .03, z = p[2] - n[2] * .03; for (let i = SOLID.length - 1; i >= 0; i--) { const q = SOLID[i]; if (x > q.a[0] && x < q.b[0] && y > q.a[1] && y < q.b[1] && z > q.a[2] && z < q.b[2]) return q.m; } return 'zemin'; }

// ---- Hareket ----
export const BODY = { r: .3, h: 1.8, low: 1.2, step: .42, vault: .36 }, RUN = { walk: 5, sprint: 7, crouch: 2.5, ads: 3.2, slide: 9.4, jump: 6.95, g: 19 };
const tall = s => lerp(BODY.h, BODY.low, s.low);
// çakışan kutuların en yükseği: ince tabanla duvar birlikteyken duvar kazanır
function hits(x, y, z, h) { let k = null; for (const q of SOLID) if (x + BODY.r > q.a[0] && x - BODY.r < q.b[0] && z + BODY.r > q.a[2] && z - BODY.r < q.b[2] && y + h > q.a[1] + 1e-5 && y < q.b[1] - 1e-5 && (!k || q.b[1] > k.b[1])) k = q; return k; }
export const fresh = (x, z, yaw) => ({ p: [x, 0, z], v: [0, 0, 0], yaw, pitch: 0, low: 0, ground: true, air: 0, want: 0, slide: 0, rest: 0, step: 0, ads: 0, dip: 0, tag: 0, vur: null });
/** Vurulan yavaşlar: ani fren ve kısa süren ağırlık */
export function stagger(s, k = 1) { s.tag = max(s.tag, k); s.v[0] *= 1 - .45 * k; s.v[2] *= 1 - .45 * k; }
/** Bir oyuncuyu dt kadar ilerletir. q: { x, z (−1..1, yerel), sprint, jump, low, ads, hiz (silahın ağırlığı) } */
export function move(s, q, dt) {
  const f = [-sin(s.yaw), -cos(s.yaw)], r = [cos(s.yaw), -sin(s.yaw)], m = min(1, hypot(q.x, q.z)), n = hypot(q.x, q.z) || 1, wx = (r[0] * q.x + f[0] * q.z) / n, wz = (r[1] * q.x + f[1] * q.z) / n, sp = hypot(s.v[0], s.v[2]);
  s.rest = max(0, s.rest - dt); s.want = q.jump ? .12 : max(0, s.want - dt); s.air = s.ground ? 0 : s.air + dt; s.tag = max(0, s.tag - dt * 1.8);
  // koşarken çömelince kayma
  if (q.low && !s.held && s.ground && sp > 5.6 && !s.slide && !s.rest) { s.slide = .65; s.v[0] *= RUN.slide / sp; s.v[2] *= RUN.slide / sp; }
  s.held = q.low; if (s.slide) { s.slide = max(0, s.slide - dt); if (!q.low || sp < 2.6) s.slide = 0; if (!s.slide) s.rest = .7; }
  const bent = q.low || s.slide > 0 || (s.low > .02 && hits(s.p[0], s.p[1], s.p[2], BODY.h)); s.low = clamp(s.low + (bent ? 1 : -1) * dt / .14, 0, 1); s.ads = clamp(s.ads + (q.ads ? 1 : -1) * dt / (q.aim || .18), 0, 1);
  const run = q.sprint && q.z > .5 && s.low <= .5 && !q.ads, top = (s.low > .5 ? RUN.crouch : q.ads ? RUN.ads : run ? RUN.sprint : RUN.walk) * (q.hiz || 1) * (1 - .5 * s.tag);
  if (s.ground) { const drop = s.slide ? 1.2 * sp * dt : max(sp, 2) * 9 * dt, k = sp > 0 ? max(0, sp - drop) / sp : 0; s.v[0] *= k; s.v[2] *= k; }
  if (!s.slide) { const goal = top * m, now = s.v[0] * wx + s.v[2] * wz, gain = clamp(goal - now, 0, (s.ground ? run && sp > RUN.walk ? 11 : 13 : 2.4) * top * dt); s.v[0] += wx * gain; s.v[2] += wz * gain; }
  if (s.want && s.air < .1 && !s.leapt) { s.v[1] = RUN.jump; s.ground = false; s.want = 0; s.leapt = true; s.air = 1; s.slide = 0; }
  s.v[1] = max(-30, s.v[1] - RUN.g * dt);
  const h = tall(s), was = s.ground; let q1;
  for (const i of [0, 2]) {
    const old = s.p[i], to = old + s.v[i] * dt, at = i ? [s.p[0], to] : [to, s.p[2]]; q1 = hits(at[0], s.p[1], at[1], h);
    if (!q1) { s.p[i] = to; continue; }
    const up = q1.b[1] - s.p[1]; if (up > 0 && up <= (was ? BODY.step : BODY.vault) && s.v[1] < 4 && !hits(at[0], q1.b[1] + .001, at[1], h)) { s.dip += up; s.p[1] = q1.b[1] + .001; s.p[i] = to; continue; }
    s.p[i] = s.v[i] > 0 ? q1.a[i] - BODY.r - 1e-4 : q1.b[i] + BODY.r + 1e-4; s.v[i] = 0; if (hits(s.p[0], s.p[1], s.p[2], h)) s.p[i] = old;
  }
  const y = s.p[1] + s.v[1] * dt; q1 = hits(s.p[0], y, s.p[2], h); s.ground = false; s.land = 0;
  if (q1) { if (s.v[1] <= 0) { if (!was) { s.land = -s.v[1]; if (s.land > 5) { const k = clamp(1.25 - s.land * .06, .45, 1); s.v[0] *= k; s.v[2] *= k; } } s.p[1] = q1.b[1]; s.ground = true; s.leapt = false; } else s.p[1] = q1.a[1] - h - 1e-4; s.v[1] = 0; }
  else { s.p[1] = y; if (was && s.v[1] <= 0) { const d = hits(s.p[0], y - BODY.step, s.p[2], h); if (d) { s.dip -= max(0, s.p[1] - d.b[1]); s.p[1] = d.b[1]; s.v[1] = 0; s.ground = true; } } }
  s.dip = s.dip * Math.exp(-14 * dt); if (s.ground && !s.slide) s.step += hypot(s.v[0], s.v[2]) * dt * 2.1;
  return s;
}
export const eye = s => [s.p[0], s.p[1] + lerp(1.63, 1.1, s.low), s.p[2]];

// ---- Beden ---- çizilen iskelet ile isabet bölgeleri aynı eklemlerden çıkar; gördüğün yere ateş edersin
const two = (a, c, l1, l2, pole) => { const d = sub(c, a), D = clamp(len(d), .05, l1 + l2 - .002), u = unit(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = sqrt(max(0, l1 * l1 - x * x)), k = unit(add(pole, u, -dot(pole, u))); return add(add(a, u, x), k, h); };
export function bones(s) {
  const f = [-sin(s.yaw), 0, -cos(s.yaw)], r = [cos(s.yaw), 0, -sin(s.yaw)], U = [0, 1, 0], c = s.low, J = s.vur && s.vur.k > .02 ? s.vur : null, at = (x, y, z) => [s.p[0] + r[0] * x + f[0] * z, s.p[1] + y, s.p[2] + r[2] * x + f[2] * z];
  const sp = s.ground ? min(1, hypot(s.v[0], s.v[2]) / 6) : 0, fw = (s.v[0] * f[0] + s.v[2] * f[2]) / (hypot(s.v[0], s.v[2]) || 1), sd = (s.v[0] * r[0] + s.v[2] * r[2]) / (hypot(s.v[0], s.v[2]) || 1), slide = s.slide > 0 ? 1 : 0;
  const bob = abs(sin(s.step)) * .035 * sp, hy = lerp(.93, .38, c) - bob, lean = .05 + .1 * c + .07 * sp - .25 * slide, hip = at(0, hy, -.06 * c), jolt = (p, k) => J ? add(p, J.d, J.k * k) : p, chest = jolt(at(0, hy + .44, lean), .08), neck = jolt(at(0, hy + .57, lean + .02), .09), head = jolt(add(at(0, hy + .72, lean + .05), look(s.yaw, s.pitch), .02), J && J.kafa ? .19 : .07);
  const leg = k => { const w = sin(s.step + (k > 0 ? PI : 0)), up = max(0, cos(s.step + (k > 0 ? PI : 0))) * .2 * sp, air = s.ground ? 0 : 1, o = k * .11, a = at(o, hy - .02, -.06 * c), foot = slide ? at(o, .12, k > 0 ? .85 : .5) : at(o + sd * w * .32 * sp + k * .04, .07 + up + air * (k > 0 ? .22 : .1), fw * w * .4 * sp + c * (k > 0 ? -.3 : .22) + air * (k > 0 ? -.15 : .1)); return [a, two(a, foot, .45, .46, add(f, r, k * .25)), foot]; };
  const aim = look(s.yaw, s.pitch), up = cross(r, aim), grip = add(add(add(chest, aim, .32), r, .1), up, .1 + .07 * s.ads), fore = add(add(grip, aim, .34), r, -.05), arm = (k, to) => { const a = add(add(chest, r, k * .2), U, .06); return [a, two(a, to, .29, .29, add([0, -1, 0], r, k * .6)), to]; };
  return { hip, chest, neck, head, legs: [leg(-1), leg(1)], arms: [arm(-1, fore), arm(1, grip)], grip, aim, up, r };
}
const lerp3 = (a, b, k) => add(a, sub(b, a), k);
// bölge: [ad, a, b, yarıçap]
export function shape(s) { const b = bones(s), l = [['kafa', b.neck, b.head, .13], ['govde', lerp3(b.hip, b.chest, .48), b.chest, .2], ['karin', b.hip, lerp3(b.hip, b.chest, .4), .185]]; for (const [a, k, c] of b.arms) l.push(['kol', a, k, .065], ['kol', k, c, .055]); for (const [a, k, c] of b.legs) l.push(['bacak', a, k, .09], ['bacak', k, c, .075]); return l; }
export const PART = { kafa: 4, karin: 1.25, govde: 1, kol: .85, bacak: .75 };
function capsule(o, d, a, b, r) {
  const ba = sub(b, a), oa = sub(o, a), bb = dot(ba, ba), bd = dot(ba, d), bo = dot(ba, oa), od = dot(d, oa), oo = dot(oa, oa), A = bb - bd * bd, B = bb * od - bo * bd, C = bb * oo - bo * bo - r * r * bb, H = B * B - A * C;
  if (H >= 0 && A > 1e-9) { const t = (-B - sqrt(H)) / A, y = bo + t * bd; if (y > 0 && y < bb) return t; const oc = y <= 0 ? oa : sub(o, b), e = dot(d, oc), h = e * e - dot(oc, oc) + r * r; return h > 0 ? -e - sqrt(h) : -1; }
  if (A <= 1e-9) { let best = -1; for (const q of [a, b]) { const oc = sub(o, q), e = dot(d, oc), h = e * e - dot(oc, oc) + r * r; if (h > 0) { const t = -e - sqrt(h); if (t > 0 && (best < 0 || t < best)) best = t; } } return best; } return -1;
}
/** Işının bir bedende ilk değdiği bölge */
export function strike(o, d, s, far) { const c = [s.p[0], s.p[1] + .9, s.p[2]], oc = sub(c, o), t = dot(oc, d); if (t < -1.3 || len(sub(oc, [d[0] * t, d[1] * t, d[2] * t])) > 1.3) return null; let best = null; for (const [part, a, b, r] of shape(s)) { const t = capsule(o, d, a, b, r); if (t > 0 && t < far && (!best || t < best.t)) best = { t, part }; } return best; }

// ---- Silahlar ----
// dmg yelekli gövdeye verilen hasar, head kafa çarpanı, mod her 12,7 metrede kalan pay (Counter-Strike 2'nin 500 birimi), run yürürken açılan saçılma,
// hiz taşıyanın yürüyüşü, pen tahta ya da ince sacın arkasında kalan pay, raise koşudan sonra silahı doğrultma süresi
export const GUNS = [
  { ad: 'Tüfek', dmg: 28, head: 4, mod: .98, near: 0, rate: 600, mag: 30, reload: 2.3, auto: true, aim: .19, hip: .95, ads: .08, bloom: .16, cool: 3.2, max: 1.8, run: 2.3, kick: [.58, .3], zoom: 1.35, hiz: 1, pen: .5, raise: .15, n: 1, draw: .5 },
  { ad: 'Pompalı', dmg: 13, head: 2, mod: .6, near: 6, rate: 68, mag: 6, reload: 0, shell: .5, auto: false, aim: .17, hip: 2.3, ads: 1.9, bloom: 0, cool: 3, max: 0, run: .8, kick: [2.8, .35], zoom: 1.15, hiz: 1, pen: 0, raise: .17, n: 9, draw: .6 },
  { ad: 'Keskin', dmg: 112, head: 2.5, mod: .99, near: 0, rate: 44, mag: 5, reload: 3.2, auto: false, aim: .28, hip: 4.6, ads: .02, bloom: 0, cool: 3, max: 0, run: 6, kick: [3.2, .35], zoom: 4, hiz: .92, pen: .75, raise: .2, n: 1, draw: .75 }
];
export const HP = 100, times = (w, part) => part === 'kafa' ? GUNS[w].head : PART[part], damage = (w, part, dist) => { const g = GUNS[w]; return g.dmg * times(w, part) * Math.pow(g.mod, max(0, dist - g.near) / 12.7); };
export const arm = () => ({ w: 0, ammo: GUNS.map(g => g.mag), wait: 0, load: 0, bloom: 0, back: [0, 0], push: [0, 0], ease: 1, shots: 0, down: false, raise: 0, all: 1 });
export function swap(a, w) { if (a.w === w || !GUNS[w]) return false; a.w = w; a.load = 0; a.wait = GUNS[w].draw; a.bloom = 0; a.shots = 0; return true; }
// Geri tepme deseni: her seride aynıdır, öğrenilip karşılanabilir. Önce yukarı, sonra sağa sola. Derece döndürür.
// Tüfek: ilk dokuz mermi hızlanarak yükselir, sonra geniş bir sağ-sol salınıma geçer.
export const pattern = (w, n) => { const [v, h] = GUNS[w].kick; return w ? [v, h * (n % 2 ? 1 : -1)] : [v * (n < 1 ? .55 : n < 2 ? .8 : n < 9 ? 1.08 : .2), h * (n < 3 ? .15 : sin((n - 3) * .42))]; };
/** Oyuncu tepmeyi eliyle karşıladıysa o pay sonradan bir daha geri alınmaz */
export function hold(a, dyaw, dpitch) { const b = a.back; if (dpitch < 0) b[0] = max(0, b[0] + dpitch); if (dyaw * b[1] < 0) b[1] = abs(dyaw) >= abs(b[1]) ? 0 : b[1] + dyaw; }
// Saçılma: durunca ilk mermi nişangâha gider. Yürüme hızının üçte birine kadar ceza yoktur, üstünde hızla açılır; havada tutturulmaz
const wander = (a, s) => { const g = GUNS[a.w], v = hypot(s.v[0], s.v[2]), mv = clamp((v - .34 * RUN.walk) / (.66 * RUN.walk), 0, 1.5), z = lerp(1, .35, s.ads); return (lerp(g.hip, g.ads, s.ads) + a.bloom * z + (s.ground ? g.run * mv : 2 + g.run) * z) * (s.low > .5 && s.ground ? .75 : 1); };
const refill = a => { const g = GUNS[a.w]; a.load = a.all = g.shell ? g.shell + .2 : g.reload; a.ev = 'doldur'; };
/** Tetik, şarjör, saçılma ve geri tepme. Ateş edilirse mermi yönlerini döndürür. */
export function trigger(a, s, q, dt) {
  const g = GUNS[a.w]; a.wait = max(0, a.wait - dt); a.raise = q.sprint ? g.raise : max(0, a.raise - dt); a.bloom = max(0, a.bloom - g.cool * dt); a.ev = '';
  // geri tepmenin bir kısmı kendiliğinden geri gelir
  const b = a.back, u0 = a.push, j = 1 - Math.exp(-48 * dt), dp = u0[0] * j, dy = u0[1] * j; s.pitch = clamp(s.pitch + dp, -1.5, 1.5); s.yaw += dy; b[0] += dp; b[1] += dy; u0[0] -= dp; u0[1] -= dy;
  if (!q.fire || !g.auto) { const k = 1 - Math.exp(-7 * dt), h = 1 - Math.exp(-10 * dt); s.pitch -= b[0] * k; s.yaw -= b[1] * h; b[0] *= 1 - k; b[1] *= 1 - h; if (!q.fire && a.wait <= 0) a.shots = max(0, a.shots - 30 * dt); }
  if (a.load) {
    if (g.shell && q.fire && !a.down && a.ammo[a.w]) { a.load = 0; a.wait = .18; a.ev = 'kes'; }  // fişek fişek dolan silah yarıda kesilip ateşlenebilir
    else { a.load = max(0, a.load - dt); if (!a.load) { if (!g.shell) { a.ammo[a.w] = g.mag; a.ev = 'doldu'; } else if (++a.ammo[a.w] < g.mag) { a.load = a.all = g.shell; a.ev = 'fisek'; } else { a.wait = .4; a.ev = 'kapat'; } } }
  } else if (!a.ammo[a.w] && !a.wait) refill(a);
  if (q.reload && !a.load && a.ammo[a.w] < g.mag) refill(a);
  const pull = q.fire && (g.auto || !a.down); if (!pull || a.wait || a.load || a.raise) { if (!q.fire) a.down = false; return null; }
  a.down = true; if (!a.ammo[a.w]) { refill(a); return null; }
  a.ammo[a.w]--; a.wait = 60 / g.rate; const wide = wander(a, s) * PI / 180, o = eye(s), dirs = [], f = look(s.yaw, s.pitch), r = [cos(s.yaw), 0, -sin(s.yaw)], u = cross(r, f);
  for (let i = 0; i < g.n; i++) { const t = 2 * PI * random(), m = wide * sqrt(random()); dirs.push(unit(add(add(f, r, cos(t) * m), u, sin(t) * m))); }
  a.bloom = min(g.max, a.bloom + g.bloom); const [kp, ky] = pattern(a.w, floor(a.shots)), kk = a.ease * lerp(1, .85, s.ads) * (s.low > .5 ? .85 : 1) * PI / 180; a.shots++; u0[0] += kp * kk; u0[1] += ky * kk; return { w: a.w, o, dirs };
}
export const spread = wander;
const SOFT = { sandik: 1, palet: 1, tahta: 1, metal: .8, sac: .8, varil: .7, lastik: .7 };
/** Mermileri dünyada izler; tahta, ince sac ve varil delinir, konteyner gibi kalın engel delinmez. foes: [{ id, s }]. Sonuç: uçlar ve hedef başına toplanmış isabetler */
export function shoot(shot, foes) {
  const ends = [], sum = new Map(), g = GUNS[shot.w]; for (const d of shot.dirs) {
    let o = shot.o, gone = 0, k = 1, skip = null; for (let j = 0; j < 2; j++) {
      const wall = ray(o, d, 120 - gone, skip); let t = wall ? wall.t : 120 - gone, who = null, part = ''; for (const e of foes) { const h = strike(o, d, e.s, t); if (h) { t = h.t; who = e; part = h.part; } }
      const end = { p: add(o, d, t), n: who ? null : wall && wall.n, m: who ? 'et' : wall ? wall.box.m : '' }; ends.push(end);
      if (who) { end.kafa = part === 'kafa'; const x = sum.get(who.id) || { id: who.id, dmg: 0, part: 'bacak', dist: gone + t, wall: j }; x.dmg += damage(shot.w, part, gone + t) * k; if (PART[part] > PART[x.part]) x.part = part; sum.set(who.id, x); break; }
      if (j || !wall || !g.pen || !SOFT[wall.box.m]) break; const out = leave(o, d, wall.box); if (out.t - t > 2) break; end.x = 1; ends.push({ p: add(o, d, out.t), n: out.n, m: wall.box.m, x: 1 }); o = add(o, d, out.t); gone += out.t; k = g.pen * SOFT[wall.box.m]; skip = wall.box;
    }
  }
  return { ends, hits: [...sum.values()] };
}

// ---- Yol bulma ---- bir metrelik kareler, her karede basılabilen en yüksek yüzey
const NX = 36, NZ = 48, cell = (x, z) => clamp(floor(x + 18), 0, NX - 1) + NX * clamp(floor(z + 24), 0, NZ - 1), spot = i => [i % NX - 17.5, floor(i / NX) - 23.5];
let grid = null;
function nav() {
  if (grid) return grid; const y = new Float32Array(NX * NZ).fill(99);
  for (let i = 0; i < y.length; i++) { const [x, z] = spot(i); const l = SOLID.filter(q => x + .34 > q.a[0] && x - .34 < q.b[0] && z + .34 > q.a[2] && z - .34 < q.b[2]); y[i] = [0, ...l.map(q => q.b[1])].sort((a, b) => a - b).find(t => !l.some(q => t + BODY.h > q.a[1] && t < q.b[1] - 1e-5 && q.b[1] > 0)) ?? 99; }
  // yalnız yürüyerek çıkılabilen yerler: komşu arası yükseklik basamaklar boyunca denenir
  const link = Array.from(y, () => []); for (let i = 0; i < y.length; i++) { if (y[i] > 2.3) continue; const [x, z] = spot(i); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const cx = i % NX + a, cz = floor(i / NX) + b; if (cx < 0 || cz < 0 || cx >= NX || cz >= NZ) continue; const j = cx + NX * cz; if (y[j] > 2.3) continue; if (walkable(x, z, y[i], x + a, z + b)) link[i].push([j, a && b ? 1.42 : 1]); } }
  // sahadan erişilemeyen adacıklar dışarıda kalır
  const ok = new Set([cell(0, 21.5)]), q = [...ok]; while (q.length) for (const [j] of link[q.pop()]) if (!ok.has(j)) { ok.add(j); q.push(j); } return grid = { y, link, ok: [...ok] };
}
function walkable(x, z, y, x2, z2) { const s = fresh(x, z, atan2(-(x2 - x), -(z2 - z))); s.p[1] = y; if (hits(x, y, z, BODY.h)) return false; for (let i = 0; i < 26; i++) { move(s, { x: 0, z: 1 }, 1 / 60); if (hypot(s.p[0] - x2, s.p[2] - z2) < .3) return true; } return false; }
export function route(from, to) {
  const g = nav(), near = p => { let b = 0, d = 1e9; for (const i of g.ok) { const [x, z] = spot(i), e = hypot(x - p[0], z - p[2]) + 2 * abs(g.y[i] - p[1]); if (e < d) { d = e; b = i; } } return b; }, a = near(from), b = near(to), [bx, bz] = spot(b), cost = new Map([[a, 0]]), prev = new Map(), open = [[0, a]];
  while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, i] = open.splice(k, 1)[0]; if (i === b) break; for (const [j, c] of g.link[i]) { const e = cost.get(i) + c; if (e < (cost.get(j) ?? 1e9)) { cost.set(j, e); prev.set(j, i); const [x, z] = spot(j); open.push([e + hypot(x - bx, z - bz), j]); } } }
  if (a !== b && !prev.has(b)) return []; const l = []; for (let i = b; i !== a; i = prev.get(i)) l.push(spot(i)); return l.reverse();
}
export const roam = () => { const g = nav(), i = g.ok[floor(random() * g.ok.length)], [x, z] = spot(i); return [x, g.y[i], z]; };

// ---- Botlar ----
export const SKILL = [{ ad: 'Kolay', see: .75, turn: 3.2, err: 5.5, calm: .9, burst: 4, move: .55 }, { ad: 'Orta', see: .42, turn: 5.5, err: 3, calm: .6, burst: 6, move: .85 }, { ad: 'Zor', see: .22, turn: 9, err: 1.5, calm: .35, burst: 9, move: 1 }];
export class Bot {
  constructor(level = 1) { this.k = SKILL[level]; this.reset(); }
  reset() { this.path = []; this.mark = null; this.saw = 0; this.lost = 0; this.side = 1; this.flip = 0; this.off = [0, 0]; this.hold = 0; this.rest = 0; this.stuck = 0; this.think = 0; this.last = null; }
  /** s bedeni, a silahı, foes görünen dünyadaki rakipler; komutları döndürür */
  drive(s, a, foes, dt) {
    const K = this.k, me = eye(s), q = { x: 0, z: 0, sprint: false, jump: false, low: false, ads: false, fire: false, reload: false }; this.think -= dt;
    if (this.think <= 0) { this.think = .1; let best = null, d = 1e9; for (const e of foes) { const h = eye(e.s), v = sub(h, me), l = len(v), front = dot(unit(v), look(s.yaw, s.pitch)) > .25 || l < 5 || this.mark === e.id; if (front && l < d && sees(me, h)) { d = l; best = e; } } if (best) { if (this.mark !== best.id) { this.mark = best.id; this.saw = 0; this.off = [(random() - .5) * 2, (random() - .5) * 2]; } this.lost = 0; this.last = best.s.p.slice(); this.vis = true; } else this.vis = false; }
    const foe = foes.find(e => e.id === this.mark);
    if (foe && this.vis) {
      this.saw += dt; const body = bones(foe.s), t = lerp3(body.hip, body.chest, .55), v = sub(t, me), l = len(v), grow = K.err * (.35 + Math.exp(-this.saw / K.calm)) * PI / 180, wy = atan2(-v[0], -v[2]) + this.off[0] * grow, wp = atan2(v[1], hypot(v[0], v[2])) + this.off[1] * grow * .6;
      if (random() < dt * 2.2) this.off = [(random() - .5) * 2, (random() - .5) * 2]; const dy = wrap(wy - s.yaw), dp = wp - s.pitch, m = K.turn * dt; s.yaw += clamp(dy * min(1, 14 * dt), -m, m); s.pitch += clamp(dp * min(1, 14 * dt), -m, m);
      const want = l < 5.5 ? 1 : 0; if (a.w !== want && a.w !== 2 && !a.load) swap(a, want); q.ads = l > 9 && a.w !== 1; this.flip -= dt; if (this.flip <= 0) { this.flip = .5 + random() * .9; this.side = random() < .5 ? -1 : 1; if (random() < .12 * K.move) this.hop = true; }
      q.x = this.side * K.move; q.z = l > 13 ? .7 : l < 4 ? -.5 : 0; q.jump = !!this.hop; this.hop = false;
      if (this.saw > K.see && abs(dy) < .07 + .25 / l) { if (this.rest > 0) this.rest -= dt; else { q.fire = GUNS[a.w].auto || !a.down; this.hold += dt; if (l > 7) q.x *= .15; if (this.hold > K.burst / 10) { this.hold = 0; this.rest = .18 + random() * .3; } } }
      this.path = [];
    } else {
      this.lost += dt; this.saw = 0; if (this.lost > 5) { this.mark = null; this.last = null; } if (a.ammo[a.w] < GUNS[a.w].mag * .5) q.reload = true;
      if (!this.path.length) { this.path = route(s.p, this.last || roam()); this.last = null; }
      const n = this.path[0]; if (n) { const x = n[0] - s.p[0], z = n[1] - s.p[2]; if (hypot(x, z) < .45) { this.path.shift(); this.stuck = 0; } const yaw = atan2(-x, -z), far = this.path[min(3, this.path.length - 1)] || n, g = atan2(-(far[0] - s.p[0]), -(far[1] - s.p[2])), m = K.turn * dt; s.yaw += clamp(wrap(g - s.yaw) * min(1, 9 * dt), -m, m); s.pitch *= 1 - min(1, 5 * dt); const e = yaw - s.yaw; q.x = -sin(e); q.z = cos(e); q.sprint = K.move > .6 && this.path.length > 4; this.stuck += dt; if (this.stuck > .9) { q.jump = true; if (this.stuck > 1.6) { this.path = []; this.stuck = 0; } } }
    }
    q.hiz = GUNS[a.w].hiz; return q;
  }
}

// Doğunca bakış önündeki konteynere değil, en yakın açıklığa döner
function facing(x, z, yaw) { let best = yaw, far = -1; for (let i = -7; i <= 7; i++) { const a = yaw + i * .2, open = min(...[-.09, 0, .09].map(k => { const w = ray([x, 1.6, z], look(a + k, 0), 26); return w ? w.t : 26; })) - abs(i) * .5; if (open > far) { far = open; best = a; } } return wrap(best); }

// ---- Maç ---- yalnız maçı kuran telefonda çalışır; sonuçları olay olarak duyurur
export const MODES = { 1: { ad: '1v1', goal: 10 }, 2: { ad: '2v2', goal: 20 }, 3: { ad: '3v3', goal: 30 } }, TIME = 300, BACK = 2.6, SAFE = 1.5;
export class Match {
  constructor(size, emit) { this.size = size; this.goal = MODES[size].goal; this.emit = emit; this.men = new Map(); this.score = [0, 0]; this.left = TIME; this.over = false; }
  join(id, name, team, bot = false) { const m = { id, name, team, bot, hp: 0, k: 0, d: 0, dead: true, wait: 0, safe: 0, hurt: 9, credit: 0, p: null }; this.men.set(id, m); return m; }
  spot(m) { let best = null, score = -1e9; for (const team of [0, 1]) for (const [x, z] of SPAWNS[team]) { let d = 30, pal = 30; for (const e of this.men.values()) if (e !== m && !e.dead && e.p) { const l = hypot(e.p[0] - x, e.p[2] - z); if (e.team === m.team) pal = min(pal, l); else { d = min(d, l); if (sees([e.p[0], e.p[1] + 1.6, e.p[2]], [x, 1.6, z])) d = min(d, l * .55); } } const v = d + (team === m.team ? 4 : 0) - (pal < 2 ? 15 : 0) + random() * 2; if (v > score) { score = v; best = [x, z, facing(x, z, team ? PI : 0)]; } } return best; }
  spawn(m) { const at = this.spot(m); m.hp = HP; m.dead = false; m.safe = SAFE; m.hurt = 9; m.p = [at[0], 0, at[1]]; this.emit({ e: 'dogus', id: m.id, at }); }
  tick(dt) { if (this.over) return; this.left -= dt; for (const m of this.men.values()) { m.safe = max(0, m.safe - dt); m.credit = min(GUNS[0].dmg * 4, m.credit + dt); if (m.dead) { m.wait -= dt; if (m.wait <= 0) this.spawn(m); } else { m.hurt += dt; if (m.hurt > 5 && m.hp < HP) { const was = floor(m.hp / 10); m.hp = min(HP, m.hp + 22 * dt); if (floor(m.hp / 10) !== was || m.hp === HP) this.emit({ e: 'can', id: m.id, hp: Math.ceil(m.hp) }); } } } if (this.left <= 0) this.end(); }
  /** Atıştan önce: atan canlı mı, silahın hızını aşıyor mu */
  fired(id, w, now) { const m = this.men.get(id), g = GUNS[w]; if (!m || m.dead || !g || this.over) return false; m.safe = 0; const gap = 60 / g.rate, next = (m.next || 0); if (now < next - .25) return false; m.next = max(now, next) + gap * .9; return true; }
  hit(from, to, w, part, dmg) {
    const a = this.men.get(from), b = this.men.get(to), g = GUNS[w]; if (!a || !b || !g || this.over || b.dead || b.safe > 0 || a.team === b.team || !(part in PART) || !(dmg > 0)) return false; dmg = min(dmg, g.dmg * g.n * g.head); b.hp -= dmg; b.hurt = 0;
    if (b.hp > 0) { this.emit({ e: 'yara', id: to, by: from, hp: Math.ceil(b.hp), part, dmg: Math.round(dmg) }); return true; }
    b.hp = 0; b.dead = true; b.wait = BACK; b.d++; a.k++; this.score[a.team]++; this.emit({ e: 'olum', id: to, by: from, w, part, dmg: Math.round(dmg), score: this.score.slice() }); if (this.score[a.team] >= this.goal) this.end(); return true;
  }
  end() { this.over = true; const [a, b] = this.score; this.emit({ e: 'bitti', win: a === b ? -1 : a > b ? 0 : 1, score: this.score.slice(), men: this.table() }); }
  table() { return [...this.men.values()].map(m => ({ id: m.id, name: m.name, team: m.team, bot: m.bot, k: m.k, d: m.d })); }
}
