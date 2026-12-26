// Derbi: maçın kendisi. Çizim, ses ve ağ bilmez; yalnız odayı kuran telefonda yürür.
// x saha boyu (takım 0 +x'e hücum eder), z saha eni, y yukarı. Birimler metre ve saniye. Gerekçeler NOTLAR.md içinde.
export const { min, max, abs, hypot, sin, cos, atan2, sqrt, exp, sign, PI, floor, random } = Math;
export const clamp = (x, a, b) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
export const L = 22, W = 13, C = 3, GW = 2, GH = 2.2, GD = 1.3, R = .11, BOX = 7, SPOT = 6, HZ = 60;
export const LEVEL = [{ ad: 'Kolay', rt: .7, err: 2.3, kap: .08, hiz: .76, sut: .45, gk: .35, uc: 2.1, ikili: -14, yakin: 1.15 }, { ad: 'Orta', rt: .42, err: 1.6, kap: .2, hiz: .86, sut: .6, gk: .29, uc: 2.7, ikili: -10, yakin: 1.05 }, { ad: 'Zor', rt: .15, err: .8, kap: 1, hiz: 1, sut: 1, gk: .19, uc: 3.7, ikili: 2, yakin: .9 }];
/** İnsanın bot arkadaşları: seçilen seviyeden bağımsız, hep aynı */
const ARKADAS = { rt: .22, err: 1, kap: .6, hiz: .98, sut: .9, gk: .25, uc: 3, ikili: -10, yakin: 1.05 };
export const ACT = ['', 'sut', 'pas', 'mudahale', 'kay', 'dus', 'dal', 'yuksek', 'kafa', 'at', 'sevin', 'uzul', 'calim', 'savus'];
export const PHASE = ['santra', 'oyun', 'gol', 'tekrar', 'faul', 'devre', 'seri', 'bitti'];
const gauss = () => (random() + random() + random() - 1.5) * 1.15, D2 = (a, b) => hypot(a.x - b.x, a.z - b.z);

// ---- Top ----
export const fresh = () => ({ x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 });
/** Topu h saniye ilerletir. hit(ad, sertlik) çarpmaları bildirir */
export function roll(b, h, hit) {
  const v = hypot(b.vx, b.vy, b.vz);
  if (b.y > R + .02 || b.vy > .3) { // havada: ağırlık, hıza göre değişen direnç, dönüş kuvveti
    const u = clamp((v - 9) / 8, 0, 1), k = .0541 * lerp(.47, .22, u * u * (3 - 2 * u)) * v * h, m = .0062 * h, { vx, vy, vz } = b; b.vx += (b.wy * vz - b.wz * vy) * m - vx * k; b.vy += (b.wz * vx - b.wx * vz) * m - vy * k - 9.81 * h; b.vz += (b.wx * vy - b.wy * vx) * m - vz * k; const f = exp(-.35 * h); b.wx *= f; b.wy *= f; b.wz *= f;
  }
  b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
  if (b.y <= R) {
    b.y = R; if (b.vy < -.7) { // sekme: yere değen noktanın kayması dönüşle hızı birbirine çevirir
      const i = -b.vy; b.vy = i * .56; const sx = b.vx + b.wz * R, sz = b.vz - b.wx * R, s = hypot(sx, sz); if (s > .01) { const j = min(.38 * i * 1.56, s * .29) / s; b.vx -= sx * j; b.vz -= sz * j; b.wz -= sx * j / (R * .4); b.wx += sz * j / (R * .4); } hit && i > 1 && hit('sek', i);
    } else { b.vy = 0; const s = hypot(b.vx, b.vz); if (s > .001) { const n = max(0, s - (1 + .022 * s * s) * h) / s; b.vx *= n; b.vz *= n; } b.wx = b.vz / R; b.wz = -b.vx / R; b.wy *= exp(-1.2 * h); }
  }
  const X = sign(b.x) || 1, Z = sign(b.z) || 1, ax = b.x * X, az = b.z * Z, mouth = az < GW && b.y < GH;
  // direkler ve üst direk
  if (abs(ax - L) < .4) {
    if (b.y < GH + .1) { const dx = ax - L, dz = az - GW, d = hypot(dx, dz); if (d < R + .06 && d > 1e-6) { const nx = dx / d * X, nz = dz / d * Z, q = b.vx * nx + b.vz * nz; if (q < 0) { b.vx -= 1.72 * q * nx; b.vz -= 1.72 * q * nz; hit && hit('direk', -q); } b.x = (L + dx / d * (R + .062)) * X; b.z = (GW + dz / d * (R + .062)) * Z; return; } }
    if (az < GW + .05) { const dx = ax - L, dy = b.y - GH, d = hypot(dx, dy); if (d < R + .06 && d > 1e-6) { const nx = dx / d * X, ny = dy / d, q = b.vx * nx + b.vy * ny; if (q < 0) { b.vx -= 1.72 * q * nx; b.vy -= 1.72 * q * ny; hit && hit('direk', -q); } b.x = (L + dx / d * (R + .062)) * X; b.y = GH + ny * (R + .062); return; } }
  }
  if (ax > L && (b.in || mouth)) { // ağların içi: yumuşak
    b.in = true; const f = exp(-10 * h); let n = 0; if (ax > L + GD - R) { if (b.vx * X > 0) n = b.vx * X; b.vx = b.vx * f - X * (ax - L - GD + R) * 60 * h; b.vy *= f; b.vz *= f; b.x = X * min(ax, L + GD + .35); } if (az > GW - R) { if (b.vz * Z > 0) n = max(n, b.vz * Z); b.vz = b.vz * f - Z * (az - GW + R) * 60 * h; b.vx *= f; b.z = Z * min(az, GW + .3); } if (b.y > GH - R) { b.vy = min(b.vy, 0) - 20 * h; b.y = min(b.y, GH + .1); b.vx *= f; } if (n > 1.5) hit && hit('file', n); return;
  }
  b.in = false; const wall = (nx, nz, deep) => { b.x += nx * deep; b.z += nz * deep; const q = b.vx * nx + b.vz * nz; if (q >= 0) return; const e = b.y < 1.15 ? .62 : .22, t = b.y < 1.15 ? .93 : .7, tx = b.vx - q * nx, tz = b.vz - q * nz; b.vx = tx * t - q * e * nx; b.vz = tz * t - q * e * nz; b.wy *= .5; if (b.y > 1.15) b.vy *= .7; hit && -q > .8 && hit(b.y < 1.15 ? 'bant' : 'tel', -q); };
  if (az > W - R) wall(0, -Z, az - W + R); if (ax > L - R && !mouth) wall(-X, 0, ax - L + R); const k = (abs(b.x) + abs(b.z) - (L + W - C)) * .7071 + R; if (k > 0) wall(-X * .7071, -Z * .7071, k); if (b.y > 7) { b.y = 7; b.vy = min(0, -b.vy * .2); }
}
/** Yerden pasın ilk hızı: d metre sonra va ile varır */
export const paceFor = (d, va) => sqrt(((1 + .022 * va * va) * exp(.044 * d) - 1) / .022);
const inside = q => { q.x = clamp(q.x, -L + .5, L - .5); q.z = clamp(q.z, -W + .5, W - .5); const k = abs(q.x) + abs(q.z) - (L + W - C - .5); if (k > 0) { q.x -= sign(q.x) * k / 2; q.z -= sign(q.z) * k / 2; } return q; };

// ---- Maç ----
const ROLE = [null, [-12, 0], [-3, -7.5], [-3, 7.5], [6, 0]];
export class Match {
  /** men: 10 futbolcunun adları; half: yarı süresi (sn) */
  constructor({ level = 1, half = 120, names = [], tell = () => {}, calis = '' } = {}) {
    Object.assign(this, { level, half, tell, t: 0, clock: 0, part: 1, score: [0, 0], phase: 'santra', pt: 0, ball: fresh(), own: -1, last: -1, prev: -1, recv: -1, humans: new Map(), goals: [], stat: [0, 1].map(() => ({ sut: 0, isabet: 0, pas: 0, tamam: 0, top: 0, faul: 0 })), dead: null, path: [], pathT: -1, kickT: -9, kicker: -1, threat: 0, skip: new Set(), press: [0, 0], pens: null, ist: {}, asist: null, calis });
    this.p = Array.from({ length: 10 }, (_, i) => ({ i, t: i < 5 ? 0 : 1, gk: i % 5 === 0, r: i % 5, name: names[i] || '', x: 0, z: 0, vx: 0, vz: 0, yaw: 0, en: 1, a: '', at: 0, al: 0, kol: 1, yuk: 0, cd: 0, stun: 0, tt: 0, buf: null, h: null, think: random() * .2, ai: {}, tarz: i % 4, boost: 0, skill: 0, hold: 0 }));
    this.kickoff(0); if (calis) { this.C = { n: 0, gol: 0, l: [], son: calis === 'penalti' ? 5 : 10 }; }
  }
  dir(t) { return t ? -1 : 1; }
  /** Seçilen seviye rakip botlarındır. İnsanlar tek takımdaysa onların bot arkadaşları hep Orta oynar; iki takımda da insan varsa (ya da hiç yoksa) iki yan aynı seviyededir */
  lvl(t) { let a = 0, b = 0; for (const h of this.humans.values()) h.team === t ? a++ : b++; return a && !b && !this.calis ? ARKADAS : LEVEL[this.level]; }
  mates(p) { return this.p.filter(q => q.t === p.t && q !== p); }
  foes(t) { return this.p.filter(q => q.t !== t); }
  ev(e, o) { this.tell({ e, ...o }); }
  // -- insanlar --
  join(id, team, name, yer = -1) { const h = { id, team, name, x: 0, z: 0, run: false, q: [], charge: -1, who: -1 }; this.humans.set(id, h); const free = this.p.filter(p => p.t === team && !p.gk && !p.h); const c = free.find(p => p.i === yer) || free.find(p => p.r === 4) || free.find(p => p.r === 1) || free[0]; if (c) this.give(h, c.i); return h; }
  leave(id) { const h = this.humans.get(id); if (h && h.who >= 0) this.p[h.who].h = null; this.humans.delete(id); }
  give(h, i) { if (h.who === i || this.calis && h.who >= 0) return; const p = this.p[i]; if (p.h || p.gk) return; if (h.who >= 0) { this.p[h.who].h = null; this.p[h.who].think = 0; } h.who = i; p.h = h.id; p.ai = {}; h.charge = -1; }
  /** Kumanda: x,z saha yönü; q basılan düğmeler [ad, x, z, güç] */
  input(id, m) { const h = this.humans.get(id); if (!h) return; const l = hypot(m.x, m.z), k = l > 1 ? 1 / l : 1; h.x = m.x * k; h.z = m.z * k; h.run = !!m.run; h.charge = m.charge ?? -1; if (m.q) h.q.push(...m.q); }
  humansOf(t) { return [...this.humans.values()].filter(h => h.team === t); }
  switchFor(h) { const b = this.ball, s = this.dir(h.team), cur = this.p[h.who], q = { x: b.x + b.vx * .3 - s * 2.5, z: (b.z + b.vz * .3) * .85 }; let best = null, bs = 1e9; for (const p of this.p) { if (p.t !== h.team || p.gk || p.h || p.a === 'dus') continue; const late = max(0, (p.x - b.x) * s) * .6, d = D2(p, q) + late; if (d < bs) { bs = d; best = p; } } return best || cur; }
  // -- duran toplar --
  place(p, x, z, yaw) { Object.assign(p, { x, z, vx: 0, vz: 0, yaw, a: '', at: 0, stun: 0, cd: 0, buf: null, boost: 0, hold: 0, ai: {}, think: random() * .15 }); }
  put(x, z) { Object.assign(this.ball, fresh(), { x, z, in: false }); this.pathT = -1; this.recv = -1; }
  kickoff(team) { this.phase = 'santra'; this.pt = 0; this.side = team; this.skip.clear(); for (const p of this.p) { const s = this.dir(p.t); if (p.gk) this.place(p, -s * (L - .8), 0, s > 0 ? PI / 2 : -PI / 2); else { const [u, z] = ROLE[p.r]; this.place(p, s * min(u - 3, p.t === team && p.r === 4 ? -.6 : -4.2) * 1, z * s * .9, s * PI / 2); } } this.put(0, 0); this.taker = this.pick(team, 4); const k = this.p[this.taker], s = this.dir(team); this.place(k, -s * .55, 0, s * PI / 2); this.own = this.taker; this.dead = { t: this.p[this.taker].h ? 7 : 1.6, team, kind: 'santra' }; }
  pick(team, r) { const h = this.humansOf(team); if (h.length) { const g = h[this.goals.length % h.length], i = team * 5 + r, o = this.p[i].h && this.humans.get(this.p[i].h); if (!o) this.give(g, i); else if (o !== g) return i; return i; } return team * 5 + r; }
  whistleFoul(by, on) {
    const s = this.dir(on.t); this.stat[by.t].faul++; const box = abs(on.x - s * L) < BOX && abs(on.z) < BOX, cok = !box && this.stat[by.t].faul >= 5, pen = box || cok; by.stun = 1.4; this.phase = 'faul'; this.pt = 0; this.foul = { x: on.x, z: on.z, team: on.t, pen, who: on.i }; this.own = -1; this.ev('duduk', { n: 1 }); this.ev('faul', { by: by.i, on: on.i, pen, cok, say: this.stat[by.t].faul });
  }
  setFoul() {
    const f = this.foul, s = this.dir(f.team); if (f.pen) return this.penalty(f.team, null); const q = inside({ x: f.x, z: f.z }); this.put(q.x, q.z); let k = this.p[f.who]; if (k.gk) k = this.p[f.team * 5 + 1]; const h = this.humansOf(f.team); if (h.length && !k.h) this.give(h[0], k.i); const g = { x: s * L, z: 0 }, a = atan2(g.z - q.z, g.x - q.x);
    let n = 0; for (const p of this.p.filter(p => p.t !== f.team && !p.gk).sort((a, b) => D2(a, q) - D2(b, q))) { if (n < 2 && hypot(g.x - q.x, g.z) < 17) { const o = n++ ? .32 : -.32; this.place(p, q.x + cos(a) * 4.5 - sin(a) * o, q.z + sin(a) * 4.5 + cos(a) * o, atan2(-cos(a), -sin(a))); } else { const d = D2(p, q); if (d < 4.6) { const w = d > .1 ? atan2(p.z - q.z, p.x - q.x) : a; const e = inside({ x: q.x + cos(w) * 4.8, z: q.z + sin(w) * 4.8 }); this.place(p, e.x, e.z, atan2(q.x - e.x, q.z - e.z)); } else this.place(p, p.x, p.z, p.yaw); } }
    for (const p of this.p) if (p.t === f.team || p.gk) this.place(p, p.x, p.z, p.yaw); this.place(k, q.x - cos(a) * .6, q.z - sin(a) * .6, atan2(cos(a), sin(a))); this.own = k.i; this.taker = k.i; this.dead = { t: 4, team: f.team, kind: 'serbest' }; this.phase = 'oyun'; this.ev('duduk', { n: 0 });
  }
  penalty(team, who) {
    const s = this.dir(team), x = s * (L - SPOT); this.put(x, 0); let k = who ?? team * 5 + 4; if (who === null) { const h = this.humansOf(team); if (h.length) { if (h[0].who < 0 || this.p[h[0].who].t !== team) this.give(h[0], k); k = h[0].who; } } else { const h = this.humansOf(team); if (h.length && !this.p[k].h) this.give(h[(this.pens.n[team]) % h.length], k); }
    let a = 0; for (const p of this.p) { if (p.gk) { this.place(p, (p.t === team ? -s : s) * (L - .25), 0, p.t === team ? s * PI / 2 : -s * PI / 2); if (this.pens && p.t === team) this.place(p, 0, 5, s * PI / 2); } else if (p.i !== k) { const e = this.pens ? { x: -s * 1.5 - (a % 4) * .1, z: -4 + a++ * 1.2 } : { x: x - s * (3.4 + (a % 3)), z: -7 + a++ * 2.2 }; this.place(p, e.x, e.z, s * PI / 2); } }
    this.place(this.p[k], x - s * 1.5, 0, s * PI / 2); this.own = k; this.taker = k; this.dead = { t: 6, team, kind: 'penalti' }; this.phase = this.pens ? 'seri' : 'oyun'; this.pt = 0; this.shotDone = false; this.ev('duduk', { n: 0 });
  }
  goal(t) {
    if (this.pens) { this.penResult(true); return; } this.score[t]++; let i = this.last; const own = i >= 0 && this.p[i].t !== t; if (own && this.prev >= 0 && this.p[this.prev].t === t && this.t - this.kickT < 2.5) i = this.prev; const mine = i >= 0 && this.p[i].t === t; this.scorer = mine ? i : -1; const as = mine && this.asist && this.asist.to === i && this.p[this.asist.from].t === t ? this.asist.from : -1; if (mine) this.say(i, 'gol'); this.say(as, 'asist');
    this.goals.push({ t, name: i >= 0 ? this.who(i) : '', kk: !mine, dk: this.minute(), as: as >= 0 ? this.who(as) : '' }); this.phase = 'gol'; this.pt = 0; this.own = -1; this.side = 1 - t; this.dead = null; this.skip.clear(); this.ev('gol', { t, i, kk: !mine, as }); for (const p of this.p) { p.buf = null; if (p.a !== 'dal' && p.a !== 'dus') this.act(p, p.t === t ? p.i === i || random() < .7 ? 'sevin' : '' : random() < .6 ? 'uzul' : '', 9); }
  }
  /** Kişinin maç sayıları: insan hangi futbolcudaysa onun hanesine yazılır */
  say(i, k, n = 1) { if (i < 0) return; const p = this.p[i], id = p.h || 'b' + i, o = this.ist[id] ||= { ad: this.who(i), t: p.t, bot: !p.h, gol: 0, asist: 0, sut: 0, pas: 0, kap: 0, kurtar: 0 }; o.ad = this.who(i); o[k] += n; }
  /** Maçın oyuncusu: gol 3, asist 2, kurtarış 1, top kapma 0,4, yerini bulan pas 0,1 */
  eniyi() { let r = null; for (const [id, o] of Object.entries(this.ist)) { const puan = o.gol * 3 + o.asist * 2 + o.kurtar + o.kap * .4 + o.pas * .1; if (!r || puan > r.puan) r = { id, puan, ...o }; } return r; }
  who(i) { const p = this.p[i], h = p.h && this.humans.get(p.h); return h ? h.name : p.name; }
  minute() { return min(90, floor((this.part - 1) * 45 + this.clock / this.half * 45) + 1); }
  // -- eylemler --
  act(p, a, l, o) { p.a = a; p.at = 0; p.al = l; if (o) Object.assign(p, o); }
  free(p) { return p.stun <= 0 && !(p.a === 'kay' || p.a === 'dus' || p.a === 'dal' || p.a === 'yuksek' || p.a === 'sut' && p.at < .25 || p.a === 'pas' && p.at < .16 || p.a === 'mudahale' && p.at < .25 || p.a === 'at' && p.at < .3); }
  near(p, r = .95) { const b = this.ball; return hypot(b.x - p.x, b.z - p.z) < r && b.y < 2.35; }
  want(p, k, o) { if (this.own === p.i || this.near(p) && p.cd <= 0) this.wind(p, k, o); else p.buf = { k, o, t: .55 }; }
  /** Vuruş başlar, ayak topa az sonra değer */
  wind(p, k, o) { if (!this.free(p) || p.a === 'sut' && p.at < .4) return; if (p.hold) { this.act(p, 'at', .5, { job: { k, o, at: .18 } }); return; } const head = this.ball.y > 1.25, d = o.x || o.z ? atan2(o.x, o.z) : p.yaw, turn = abs(wrap(d - p.yaw)); p.buf = null; const b = this.ball, side = (b.x - p.x) * cos(p.yaw) - (b.z - p.z) * sin(p.yaw); this.act(p, head ? 'kafa' : k === 'sut' ? 'sut' : 'pas', k === 'sut' ? .5 : .42, { kol: side > .16 ? -1 : 1, yuk: clamp((b.y - 1.6) / .6, 0, 1), job: { k, o, turn, at: head ? .06 : k === 'sut' ? .12 : .06 } }); }
  strike(p, k, o, turn = 0) {
    const b = this.ball, held = p.hold; if (!held && !this.near(p, 1.35)) return; const s = this.dir(p.t), press = this.pressure(p), v = hypot(p.vx, p.vz), first = this.own !== p.i, in_ = hypot(b.vx - p.vx, b.vz - p.vz), hard = 1 + turn * .5 + press * .7 + (first ? min(1, in_ / 16) * .7 : 0) + v / 7.3 * .3 + (k === 'sut' ? clamp((v - 5.4) / 1.4, 0, 1) * 1.5 + press * .5 : 0), err = p.h ? 1 : this.lvl(p.t).err; p.hold = 0; this.own = -1; if (first && !held && this.last >= 0 && this.last !== p.i) this.asist = this.p[this.last].t === p.t ? { from: this.last, to: p.i } : null; this.prev = this.last; this.last = p.i; this.kicker = p.i; this.kickT = this.t; p.cd = .38; this.recv = -1; b.wx = b.wy = b.wz = 0; const high = b.y > 1.25 && !held; if (held) { b.x = p.x + sin(p.yaw) * .5; b.z = p.z + cos(p.yaw) * .5; b.y = 1.5; }
    const was = this.dead; this.dead = null; if (this.phase === 'santra') this.phase = 'oyun'; this.pathT = -1;
    if (k === 'sut') {
      const c = clamp(o.c ?? .4, 0, 1), away = o.x * s < -.35 && !was; if (away) { const a = atan2(o.z, o.x); this.loft(p, b.x + cos(a) * 20, b.z + sin(a) * 20, .5); this.ev('vur', { p: p.i, g: .7 }); return; }
      const dx = s * L - b.x, d = hypot(dx, b.z), g = this.p[(1 - p.t) * 5], neutral = abs(o.z) < (p.h ? .12 : .22); let tz = neutral ? (g.z > .15 ? -1 : g.z < -.15 ? 1 : random() < .5 ? -1 : 1) * (p.h ? was && was.kind === 'penalti' ? .45 : .75 : 1.15) : p.h ? sign(o.z) * min(1.5, .95 + abs(o.z) * .55) : clamp(o.z * 2.1, -1.68, 1.68), ty = .2 + 1.65 * c ** 1.35 + max(0, c - .88) * 2; if (high) ty = min(ty, 1.2);
      const sg = d * .032 * (1 + d / 11) * hard * err * (1 + max(0, c - .75) * 2.4) * (was && was.kind === 'penalti' ? .75 : 1); tz += gauss() * sg * 1.2; ty = max(.12, ty + gauss() * sg * .6); let sp = (16.5 + 12.5 * c ** .8) * (high ? .6 : 1) * (1 - min(.15, turn * .06)); const across = abs(b.z) > 1.5 && sign(tz) !== sign(b.z), bend = clamp((d - 6) / 10, 0, 1) * (across ? 1 : .55) * (28 + 20 * (1 - c));
      this.aimAt(b, s * L, ty, tz, sp, -sign(tz - b.z || 1) * s * bend * (random() < .92 ? 1 : 0)); this.stat[p.t].sut++; this.say(p.i, 'sut'); this.shot = { t: this.t, team: p.t, by: p.i, ok: false, why: c > .88 ? 'sert' : press > .55 ? 'baski' : turn > 1.1 ? 'ters' : first && in_ > 8 ? 'gelisine' : v > 6.6 ? 'kosarak' : d > 13 ? 'uzak' : '' }; this.ev('vur', { p: p.i, g: .6 + .4 * c, sut: 1 }); const gk = this.p[(1 - p.t) * 5]; gk.ai.react = this.lvl(gk.t).gk * (.85 + random() * .35) + (random() < .28 ? .12 + random() * .2 : 0); /* ara sıra geç görür */ gk.ai.done = false; this.shotDone = true; return;
    }
    const q = this.target(p, o, k), a0 = atan2(q.z - b.z, q.x - b.x), a = a0 + gauss() * .022 * hard * err, d = hypot(q.x - b.x, q.z - b.z); this.recv = q.i; this.passer = { i: p.i }; this.stat[p.t].pas++; this.passBy = p.t; const h = p.h && this.humans.get(p.h); if (h && q.i >= 0 && !this.p[q.i].h && !this.p[q.i].gk) this.give(h, q.i); // kumanda pası alana geçer
    if (q.high || held && d > 9) { this.loft(p, b.x + cos(a) * d, b.z + sin(a) * d, .5 + d * .028 - (held ? .15 : 0)); this.ev('vur', { p: p.i, g: .5 }); } else { const sp = clamp(paceFor(d, k === 'ara' ? 5.5 : 7.5), 5.5, 21) * (1 + gauss() * .04 * err) * (high ? .7 : 1); b.vx = cos(a) * sp; b.vz = sin(a) * sp; b.vy = high ? -1 : held ? -1.5 : .25 + sp * .02; b.wx = b.vz / R * .6; b.wz = -b.vx / R * .6; this.ev('vur', { p: p.i, g: clamp(sp / 26, .2, .6) }); }
  }
  /** Havadan: t sn sonra yere iner */
  loft(p, x, z, t) { const b = this.ball, dx = x - b.x, dz = z - b.z; b.vy = 9.81 * t / 2 - (b.y - R) / t + .3; b.vx = dx / t * 1.05; b.vz = dz / t * 1.05; b.wx = -b.vz * 2; b.wz = b.vx * 2; for (let n = 0; n < 2; n++) { const c = { ...b }; let k = 0; while (k < t * 1.4 && !(c.y <= R + .01 && c.vy < 0)) { const y = c.vy; roll(c, 1 / 120); k += 1 / 120; if (y < 0 && c.vy > 0) break; } b.vx *= clamp(dx && abs(dx) > 1 ? dx / (c.x - b.x || dx) : 1, .7, 1.4); b.vz *= clamp(abs(dz) > 1 ? dz / (c.z - b.z || dz) : 1, .7, 1.4); } }
  /** Dönüşü ve direnci hesaba katarak kale çizgisinde (y,z) noktasına vurur */
  aimAt(b, X, ty, tz, sp, wy) { let ay = ty, az = tz; for (let n = 0; n < 4; n++) { const dx = X - b.x, dy = ay - b.y, dz = az - b.z, l = hypot(dx, dy, dz), t = l / sp; b.vx = dx / l * sp; b.vz = dz / l * sp; b.vy = dy / t + 4.9 * t; b.wy = wy; b.wx = -b.vz * .7; b.wz = b.vx * .7; if (n === 3) return; const c = { ...b }; let k = 0; while (abs(X - c.x) > .3 && k < 2.5 && abs(c.x) < L) { roll(c, 1 / 120); k += 1 / 120; } if (k < 2.5) { ay += clamp(ty - c.y, -1.5, 1.5) * .8; az += clamp(tz - c.z, -2, 2); } } }
  pressure(p) { let m = 9; for (const q of this.p) if (q.t !== p.t) m = min(m, D2(p, q)); return clamp((2.2 - m) / 1.6, 0, 1); }
  lane(a, q, t, pad = 0) { let m = 9; const dx = q.x - a.x, dz = q.z - a.z, l2 = dx * dx + dz * dz || 1; for (const o of this.p) { if (o.t === t || o.a === 'dus') continue; const k = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / l2, 0, 1); if (k < .06) continue; m = min(m, hypot(a.x + dx * k - o.x, a.z + dz * k - o.z) - k * sqrt(l2) * .14 - pad); } return m; }
  /** Pasın gideceği yer: çubuğun yönüne en uygun arkadaş, yoksa düz ileri */
  target(p, o, k) {
    const b = this.ball, s = this.dir(p.t), any = hypot(o.x, o.z) > .25, a = any ? atan2(o.z, o.x) : atan2(cos(p.yaw), sin(p.yaw)); let best = null, bs = 1e9; const gkOk = any && abs(wrap(a - (s > 0 ? PI : 0))) < .5;
    for (const m of this.p) { if (m.t !== p.t || m === p || m.a === 'dus' || m.gk && !gkOk) continue; const d0 = D2(b, m), t = .25 + d0 * .055, q = inside({ x: m.x + m.vx * t * .8, z: m.z + m.vz * t * .8 }), d = hypot(q.x - b.x, q.z - b.z), da = abs(wrap(atan2(q.z - b.z, q.x - b.x) - a)), sc = da * (any ? 1 : .6) + (d / 40) ** .8 * .55 + (this.lane(b, q, p.t) < .5 ? .16 : 0) + (m.gk ? .35 : 0) + (d < 2 ? .5 : 0); if (da < (any ? .95 : 2) && sc < bs) { bs = sc; best = { i: m.i, ...q, m, d }; } }
    if (!best) return { i: -1, ...inside({ x: b.x + cos(a) * 9, z: b.z + sin(a) * 9 }) };
    if (k === 'ara') { const m = best.m, t = .35 + best.d * .055, run = 3.2 + best.d * .12, dx = any ? lerp(s, cos(a), .35) : s, dz = any ? sin(a) * .5 : 0; Object.assign(best, inside({ x: m.x + m.vx * t * .5 + dx * run, z: m.z + m.vz * t * .5 + dz * run })); best.x = s * min(s * best.x, L - 2.6); }
    const d = hypot(best.x - b.x, best.z - b.z); best.high = this.lane(b, best, p.t) < .42 && d > 7.5; delete best.m; return best;
  }
  press_(p, k, h) { // düğme, topun bizde olup olmamasına göre anlam değiştirir
    const mine = this.own === p.i, ours = this.own >= 0 && this.p[this.own].t === p.t; const o = { x: k[1], z: k[2], c: k[3] };
    if (mine || ours && this.recv === p.i || this.own < 0 && (this.recv === p.i || this.last >= 0 && this.p[this.last].t === p.t || D2(p, this.ball) < 2.2)) { if (k[0] === 'calim') { if (mine) { this.skill(p, o); } return; } this.want(p, k[0], o); return; }
    if (ours) { if (k[0] === 'pas') this.call = p.i; return; }
    if (k[0] === 'pas') this.give(h, this.switchFor(h).i); else if (k[0] === 'sut') this.poke(p); else if (k[0] === 'calim') { if (this.t - (h.lost || -9) > .35) this.slide(p, o); } else if (k[0] === 'ara') this.press[p.t] = 1.6;
  }
  skill(p, o) { if (p.skill > 0 || this.dead || p.hold || !this.free(p) || p.en < .12) return; const a = hypot(o.x, o.z) > .3 ? atan2(o.x, o.z) : p.yaw + (random() < .5 ? .9 : -.9), b = this.ball; p.skill = 1.5; p.en -= .12; p.boost = .5; p.tt = .24; this.act(p, 'calim', .35, { kol: sign(wrap(a - p.yaw)) || 1 }); p.vx = sin(a) * 6.2; p.vz = cos(a) * 6.2; const T = .24; b.vx = (p.x + p.vx * T + sin(a) * .7 - b.x) / T; b.vz = (p.z + p.vz * T + cos(a) * .7 - b.z) / T; this.last = p.i; this.ev('dokun', { p: p.i, g: .5 }); }
  poke(p) { if (!this.free(p) || p.a === 'mudahale' && p.at < .4) return; this.act(p, 'mudahale', .45, { ok: false }); }
  slide(p, o) { if (!this.free(p) || p.en < .1) return; const a = hypot(o.x, o.z) > .3 ? atan2(o.x, o.z) : p.yaw; p.yaw = a; p.en -= .1; this.act(p, 'kay', 1.15, { ok: false }); p.vx = sin(a) * 8.4; p.vz = cos(a) * 8.4; this.ev('kay', { p: p.i }); }
  // -- top ile oyuncu --
  take(p, soft) { const b = this.ball, was = this.own, rv = hypot(b.vx - p.vx, b.vz - p.vz); if (this.last >= 0 && this.last !== p.i) { if (this.recv >= 0 && this.passBy === p.t && this.p[this.last].t === p.t) { this.stat[p.t].tamam++; this.say(this.last, 'pas'); this.asist = { from: this.last, to: p.i }; } else if (this.p[this.last].t !== p.t) this.asist = null; if (was >= 0 && this.p[was].h) { const h = this.humans.get(this.p[was].h); if (h) h.lost = this.t; } } this.own = p.i; this.prev = this.last === p.i ? this.prev : this.last; this.last = p.i; this.recv = -1; p.tt = 0; if (!soft) { const e = rv * .045 * (p.h ? 1 : this.lvl(p.t).err); b.vx = p.vx + gauss() * e; b.vz = p.vz + gauss() * e; b.vy = min(b.vy, 0) * .2; if (b.y > .5) b.vy = -1; this.ev('dokun', { p: p.i, g: clamp(rv / 14, .15, .8) }); } this.shot = null;
    if (!p.h && !p.gk) { const l = this.humansOf(p.t).filter(h => h.who !== this.own).sort((a, b) => D2(this.p[a.who], p) - D2(this.p[b.who], p)); if (l.length) this.give(l[0], p.i); } if (p.buf && p.buf.t > 0) { const f = p.buf; this.wind(p, f.k, f.o); } }
  touchBall(p, dt) {
    const b = this.ball, dx = b.x - p.x, dz = b.z - p.z, d = hypot(dx, dz); if (p.cd > 0 || p.stun > 0 || p.a === 'dus' || this.phase !== 'oyun' && this.phase !== 'seri') return;
    if (this.own === p.i) { if (p.hold || this.dead) return; if (d > 2.1 || b.y > 1.6 && d > .9) { this.own = -1; return; } this.dribble(p, d, dt); return; }
    if (this.dead) return; const rv = hypot(b.vx - p.vx, b.vy, b.vz - p.vz), o = this.own >= 0 ? this.p[this.own] : null, slideOn = p.a === 'kay' && p.at < .7;
    if (slideOn) { if (d < .95 && b.y < .7 && (!o || o.t !== p.t) && !p.ok) { p.ok = true; const s = random() < .5 ? -1 : 1; b.vx = sin(p.yaw) * 7 + cos(p.yaw) * s * 1.5; b.vz = cos(p.yaw) * 7 - sin(p.yaw) * s * 1.5; b.vy = .8; this.own = -1; this.prev = this.last; this.last = p.i; this.recv = -1; p.cd = .3; if (o) { o.cd = .5; o.tt = 0; this.say(p.i, 'kap'); } this.pathT = -1; this.ev('mudahale', { p: p.i, ok: 1 }); } return; }
    if (p.a === 'mudahale' && !p.ok && p.at > .04 && p.at < .24 && (!o || o.t !== p.t)) {
      const front = d < .5 || abs(wrap(atan2(dx, dz) - p.yaw)) < 1.35, od = o ? D2(o, b) : 9, behind = o && ((b.x - o.x) * (p.x - o.x) + (b.z - o.z) * (p.z - o.z)) / (od * D2(o, p) || 1) < -.25;
      if (d < 1.12 && b.y < 1 && front && !(o && o.a === 'calim' && o.at < .24) && !(behind && d > .62)) { p.ok = true; if (o) { o.cd = .45; o.stun = max(o.stun, .22); } this.own = -1; b.vx = p.vx * .8 - dx * 1.5; b.vz = p.vz * .8 - dz * 1.5; b.vy = 0; this.take(p, true); if (o) this.say(p.i, 'kap'); this.ev('mudahale', { p: p.i, ok: 1 }); return; }
    }
    if (!this.free(p) && p.a !== 'mudahale') return; const reach = p.gk ? .75 : p.buf ? .85 : .62;
    if (o) { const od = D2(o, b); if (o.t !== p.t && d < .42 && d < od * .62 && !(o.a === 'calim')) { o.cd = .35; this.take(p); } return; }
    const high = b.y > 1.05; if (p.buf && d < .95 && b.y < 2.35 && (b.y < 1.2 || d < .7)) { const f = p.buf; this.wind(p, f.k, f.o); return; }
    if (d < reach && !high && rv < 15 || d < .45 && high && b.y < 1.75 && rv < 13) { if (high) { b.vx = p.vx + (b.vx - p.vx) * .15; b.vz = p.vz + (b.vz - p.vz) * .15; b.vy = -.5; b.x = p.x + sin(p.yaw) * .35; b.z = p.z + cos(p.yaw) * .35; this.take(p, true); this.ev('dokun', { p: p.i, g: .4 }); } else this.take(p); }
    else if (d < .36 && b.y < 1.85 && rv >= 13 && this.t - this.kickT > .03) { const n = d || 1, q = (b.vx * dx + b.vz * dz) / n; if (q < 0) { b.vx = (b.vx - 1.5 * q * dx / n) * .38 + gauss() * 2; b.vz = (b.vz - 1.5 * q * dz / n) * .38 + gauss() * 2; b.vy = abs(b.vy) * .4 + random() * 2; p.cd = .15; this.prev = this.last; this.last = p.i; this.pathT = -1; this.recv = -1; this.ev('blok', { p: p.i }); } }
  }
  dribble(p, d, dt) {
    const b = this.ball; if (this.dead) { b.vx = b.vz = 0; return; } p.tt -= dt; const v = hypot(p.vx, p.vz), wa = p.wx || p.wz ? atan2(p.wx, p.wz) : p.yaw, moving = hypot(p.wx, p.wz) > .4, turn = abs(wrap(wa - atan2(b.x - p.x, b.z - p.z))); if (d > 1.05 && p.tt <= 0) return; if (p.tt > 0 && !(moving && turn > .6 && p.tt < .2 && d < .85)) return;
    const run = v > 5.7, T = v < 3 ? .12 : run ? .34 : .2, lead = moving ? .4 + (run ? .125 : .05) * v : .42, a = moving ? wa : p.yaw, nx = moving ? lerp(p.vx, p.wx, .4) : p.vx * .4, nz = moving ? lerp(p.vz, p.wz, .4) : p.vz * .4, X = p.x + nx * T + sin(a) * lead - b.x, Z = p.z + nz * T + cos(a) * lead - b.z, l = hypot(X, Z), cap = v + 5.5, s = min(cap, l / T * (1 + .05 * T * 3)) / (l || 1);
    if (!moving && l < .1) { b.vx *= .6; b.vz *= .6; p.tt = .1; return; } b.vx = X * s; b.vz = Z * s; if (b.y < .4) b.vy = 0; p.tt = T; if (v > 2.2) this.ev('dokun', { p: p.i, g: run ? .3 : .14 });
  }
  // -- hareket --
  move(p, dt) {
    const b = this.ball, slow = p.a === 'sut' && p.at < .3 ? .35 : p.a === 'pas' && p.at < .2 ? .7 : 1; p.cd -= dt; p.stun -= dt; p.at += dt; p.boost -= dt; p.skill -= dt; if (p.buf && (p.buf.t -= dt) <= 0) p.buf = null; if (p.a && p.at > p.al) { if (p.a === 'mudahale' && !p.ok) { p.bos = this.t - (p.bosT ?? -9) < 2.5 ? min(3, p.bos + 1) : 0; p.bosT = this.t; p.stun = max(p.stun, .3 + p.bos * .25); } if (p.a === 'kay' && !p.ok) p.stun = max(p.stun, .5); p.a = ''; /* art arda boşa hamle giderek pahalı */ }
    if (p.job && p.at >= p.job.at) { const j = p.job; p.job = null; if (p.a === 'sut' || p.a === 'pas' || p.a === 'kafa' || p.a === 'at') this.strike(p, j.k, j.o, j.turn); } if (!p.a) p.job = null;
    if (p.a === 'kay') { const k = exp(-(p.at < .45 ? 1.2 : 6) * dt); p.vx *= k; p.vz *= k; } else if (p.a === 'dus') { const k = exp(-5 * dt); p.vx *= k; p.vz *= k; } else if (p.a === 'dal' || p.a === 'yuksek') { const k = exp(-(p.at < .42 ? .5 : 6) * dt); p.vx *= k; p.vz *= k; } else {
      let wx = p.wx || 0, wz = p.wz || 0; if (p.stun > 0) { wx *= .25; wz *= .25; } wx *= slow; wz *= slow; const v = hypot(p.vx, p.vz), own = this.own === p.i, a = (v > 5.7 ? own ? 11 : 14 : 21) * dt, dx = wx - p.vx, dz = wz - p.vz, l = hypot(dx, dz); if (l > a) { p.vx += dx / l * a; p.vz += dz / l * a; } else { p.vx = wx; p.vz = wz; }
      const n = hypot(p.vx, p.vz), look = p.face ?? (n > .7 ? atan2(p.vx, p.vz) : atan2(b.x - p.x, b.z - p.z)), rate = (n > 5 ? 9 : 13) * dt; if (p.a !== 'sevin' || n > .5) p.yaw = wrap(p.yaw + clamp(wrap(look - p.yaw), -rate, rate)); if (p.job && p.job.o && (p.job.o.x || p.job.o.z) && p.a !== 'kafa') { const w = p.job.k === 'sut' ? atan2(this.dir(p.t) * L - p.x, -p.z) : atan2(p.job.o.x, p.job.o.z); p.yaw = wrap(p.yaw + clamp(wrap(w - p.yaw), -14 * dt, 14 * dt)); }
      p.en = clamp(p.en + (n > 5.8 ? -.075 : n < 3 ? .09 : .05) * dt, 0, 1);
    }
    p.x += p.vx * dt; p.z += p.vz * dt; const e = inside({ x: p.x, z: p.z }); if (!(p.gk && abs(p.x) < L && abs(p.z) < GW)) { p.x = e.x; p.z = e.z; }
  }
  top(p, run) { return (run && p.en > .04 ? p.boost > 0 ? 8 : p.en < .15 ? 6.4 : 7.4 : 5.2) * (this.own === p.i ? run ? .93 : .9 : 1); }
  steer(p, x, z, v) { const l = hypot(x, z); if (l < .001 || !v) { p.wx = p.wz = 0; } else { p.wx = x / l * v; p.wz = z / l * v; } }
  goTo(p, q, run, stop = .25) { const dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz), cap = this.top(p, run) * (p.h ? 1 : this.lvl(p.t).hiz); this.steer(p, dx, dz, d < stop ? 0 : min(cap, d * 3)); return d; }
  bump() { for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) { const a = this.p[i], b = this.p[j], dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz), r = .62; if (d >= r || d < 1e-4) continue; const m = (r - d) / 2 / d, ka = a.a === 'kay' ? .3 : 1, kb = b.a === 'kay' ? .3 : 1; a.x -= dx * m * ka; a.z -= dz * m * ka; b.x += dx * m * kb; b.z += dz * m * kb; const q = ((b.vx - a.vx) * dx + (b.vz - a.vz) * dz) / d; if (q < 0) { a.vx += q * dx / d * .4; a.vz += q * dz / d * .4; b.vx -= q * dx / d * .4; b.vz -= q * dz / d * .4; } } }
  fouls() { if (this.phase !== 'oyun' || this.dead) return; for (const p of this.p) { if (p.a !== 'kay' || p.at > .6 || p.al < 0) continue; for (const o of this.p) { if (o.t === p.t || o.a === 'dus' || D2(o, p) > .72 || p.hitWho === o.i && p.hitT === p.at) continue; if (hypot(p.vx, p.vz) < 3) continue; this.act(o, 'dus', p.ok ? 1 : 1.5, { stun: 0 }); o.vx = p.vx * .5; o.vz = p.vz * .5; if (this.own === o.i) this.own = -1; o.hold = 0; this.ev('dusme', { p: o.i }); if (!p.ok) { this.whistleFoul(p, o); return; } } } }

  // -- topun geleceği --
  future() { if (this.pathT === this.t) return this.path; if (this.pathT < 0 || this.t - this.pathT > .1) { const b = { ...this.ball }; this.path = [{ ...b }]; for (let i = 0; i < 32; i++) { for (let k = 0; k < 6; k++) roll(b, 1 / 60); this.path.push({ x: b.x, y: b.y, z: b.z, vx: b.vx }); } this.pathT = this.t; } return this.path; }
  /** Oyuncunun topa ilk yetişebileceği yer ve süre */
  meet(p) { const f = this.future(), lag = this.t - this.pathT, v = 6.9 * (p.h ? 1 : this.lvl(p.t).hiz); for (let i = 0; i < f.length; i++) { const q = f[i], t = i * .1 - lag; if (q.y > 1.5) continue; if (hypot(q.x - p.x - p.vx * .15, q.z - p.z - p.vz * .15) - .4 <= max(0, t) * v) return { x: q.x, z: q.z, t: max(t, 0) }; } const q = f[f.length - 1]; return { x: q.x, z: q.z, t: 3.2 + D2(p, q) / v }; }

  // -- kaleci --
  keeper(p, dt) {
    const b = this.ball, s = this.dir(p.t), gx = -s * L, d = hypot(b.x - gx, b.z), o = this.own >= 0 ? this.p[this.own] : null, A = p.ai; p.face = atan2(b.x - p.x, b.z - p.z);
    if (this.own === p.i) { p.hold = p.hold || 0; if (p.hold) { p.hold += dt; const y = p.yaw; b.x = p.x + sin(y) * .36; b.z = p.z + cos(y) * .36; b.y = 1.12; b.vx = b.vy = b.vz = 0; p.face = s * PI / 2; const q = { x: gx + s * 3.2, z: p.z * .9 }; this.goTo(p, q, false); if (p.hold > 1 && p.a !== 'at') { const m = this.best(p, true); if (m && (m.s > .2 || p.hold > 2.4)) this.wind(p, 'pas', { x: m.m.x - p.x, z: m.m.z - p.z }); } } else if (abs(b.x - gx) < BOX && abs(b.z) < BOX && !(this.last !== p.i)) p.hold = .01; else { const m = this.best(p, true); p.face = null; if (m && this.free(p)) this.wind(p, 'pas', { x: m.m.x - p.x, z: m.m.z - p.z }); this.goTo(p, { x: gx + s * 4, z: p.z }, false); } return; }
    if (!this.free(p)) return; const toGoal = b.vx * -s > 5 && !o; let on = null;
    if (this.dead && this.dead.kind === 'penalti' && this.dead.team !== p.t) { const k = this.p[this.taker]; this.goTo(p, { x: gx + s * .25, z: sin(this.t * 3) * .25 }, false, .05); if (k.a === 'sut' && !A.guess) { A.guess = k.job && abs(k.job.o.z) < .12 && random() < .7 ? 2 : random() < .85 ? (random() < .12 && k.job && abs(k.job.o.z) > .2 ? sign(k.job.o.z) : random() < .5 ? -1 : 1) : 2; } return; }
    if (A.guess && !A.gone && this.t - this.kickT < .2) { A.gone = true; if (A.guess !== 2) { this.dive(p, A.guess * 1.1, .3 + random() * 1.1, .5); p.vz = A.guess * .25; return; } A.react = .17; }
    if (toGoal && (this.t - this.kickT < 3)) { const f = this.future(), lag = this.t - this.pathT; for (let i = 0; i + 1 < f.length; i++) { const a = f[i], c = f[i + 1]; if ((c.x - p.x) * -s >= 0 && (a.x - p.x) * -s < 0 || (a.x - p.x) * -s >= 0 && i === 0) { const k = clamp((p.x - a.x) / (c.x - a.x || 1), 0, 1), z = lerp(a.z, c.z, k), y = lerp(a.y, c.y, k), t = (i + k) * .1 - lag; on = { z, y, t }; break; } } }
    A.react = (A.react ?? 0) - dt; if (on && abs(on.z) < GW + .7 && on.y < GH + .45) { p.wx = p.wz = 0; if (A.react > 0) return; const dz = on.z - p.z; if (on.t > .75) { this.goTo(p, { x: p.x, z: on.z }, true, .05); return; } if (abs(dz) < .42 && on.y < 1.75) { this.steer(p, 0, dz, min(4.5, abs(dz) / max(.08, on.t))); return; } if (abs(dz) < .5) { this.act(p, 'yuksek', .8, { yuk: clamp((on.y - 1.5) / .8, 0, 1) }); p.vz = dz / max(.15, on.t); return; } if (on.t < .36) this.dive(p, dz, on.y, on.t); else this.steer(p, 0, dz, min(3.6, abs(dz) * 5)); return; } /* vakti varsa önce ayaklarıyla yetişir, erken yatmaz */
    // açıortay; savunma geride kaldıysa öne çık
    let out = clamp(d * .16, .5, 2.6); const inBox = abs(b.x - gx) < BOX && abs(b.z) < BOX; if (!o && inBox && !toGoal && hypot(b.vx, b.vz) < 9 && this.phase === 'oyun') { const m = this.meet(p); let e = 9; for (const q of this.p) if (q.t !== p.t) e = min(e, this.meet(q).t); if (m.t < e + .15 || d < 2.5) { this.goTo(p, m, true, .05); return; } }
    if (o && o.t !== p.t && d < 9) { const cover = this.p.some(q => q.t === p.t && !q.gk && abs(q.x - gx) < abs(o.x - gx) - .3 && abs(q.z - o.z * .7) < 1.6); if (!cover) { out = clamp(d - 2.1, .6, 4.6); if (D2(p, b) < 1.9 && D2(o, b) > .62 && random() < dt * 7) { const a = atan2(b.x - p.x, b.z - p.z); this.act(p, 'dal', 1, { kol: 1, yuk: 0, rush: 1, dz: 0 }); p.vx = sin(a) * 5; p.vz = cos(a) * 5; return; } } }
    const a1 = atan2(GW - b.z, gx - b.x), a2 = atan2(-GW - b.z, gx - b.x), m = a1 + wrap(a2 - a1) / 2, k = (d - out) / (abs(cos(m)) < .05 ? .05 : 1), q = { x: b.x + cos(m) * k, z: b.z + sin(m) * k }; q.x = clamp(q.x * -s, L - 5.5, L - .35) * -s; q.z = clamp(q.z, -GW - .3, GW + .3); const g = this.goTo(p, q, abs(q.z - p.z) > 1, .08); void g;
  }
  dive(p, dz, y, t) { const s = p.t ? -1 : 1, v = clamp((abs(dz) - .75) / max(.12, t), 0, this.lvl(p.t).uc), face = p.yaw = s * PI / 2; void face; this.act(p, 'dal', 1.25, { kol: -sign(dz) * s, yuk: clamp((y - .3) / 1.5, 0, 1), dz: sign(dz), rush: 0, wideY: y }); p.vz = sign(dz) * max(v, 1.5); p.vx = 0; }
  /** Kalecinin elleri ve bedeni; her top adımında bakılır */
  saves(p) {
    const b = this.ball; if (p.cd > 0 || p.hold || this.dead || this.own === p.i || this.phase !== 'oyun' && this.phase !== 'seri') return; const s = this.dir(p.t); if (abs(b.x + s * L) > BOX + .5 || abs(b.z) > BOX) return; if (this.own >= 0 && !(p.a === 'dal' && p.rush)) { return; } if (this.last >= 0 && this.p[this.last].t === p.t && this.shot === null && this.t - this.kickT < .5) return;
    let hit = false, wide = 0; if (p.a === 'dal' && !p.rush) { const g = clamp(p.at / .3, 0, 1), top = lerp(.95, lerp(.35, 1.75, p.yuk), g); for (let k = 0; k <= 1.001 && !hit; k += .25) { const z = p.z + p.dz * k * (.35 + .8 * g), y = lerp(.9, top, k ** .7), e = hypot((b.x - p.x) * .8, b.y - y, b.z - z); if (e < .3 + R && p.at > .06) { hit = true; wide = k; } } } else if (p.a === 'dal') hit = hypot(b.x - p.x, b.z - p.z) < .95 && b.y < 1; else if (p.a === 'yuksek') hit = hypot(b.x - p.x, b.z - p.z) < .55 && b.y < 1.95 + sin(PI * clamp(p.at / .6, 0, 1)) * .55; else hit = hypot(b.x - p.x, (b.z - p.z) * (p.stun > 0 ? 1.4 : 1)) < (b.y < .5 ? .5 : .58) && b.y < 2.05; if (!hit) return;
    const v = hypot(b.vx, b.vy, b.vz), shot = this.shot && this.shot.team !== p.t; if (shot && !this.shot.ok) { this.shot.ok = true; this.stat[1 - p.t].isabet++; this.say(p.i, 'kurtar'); } const o = this.own >= 0 ? this.p[this.own] : null; if (o) { o.cd = .5; o.stun = .3; }
    const gordu = this.t - this.kickT > .5; if (v < 16 + (wide ? 0 : 5) + (gordu ? 9 : 0) && wide < (gordu ? .95 : .7)) { /* uzaktan geleni görür ve tutar, sektirmez */ this.own = -1; this.take(p, true); p.hold = .01; p.stun = p.a === 'dal' ? .5 : 0; if (shot || v > 7) this.ev('tut', { p: p.i, g: v }); } else { const side = p.a === 'dal' && !p.rush ? p.dz : sign(b.z - p.z) || 1; b.vx = s * (2.5 + v * .16); b.vz = side * (3 + v * .22) + b.vz * .15; b.vy = 1.4 + random() * 2.2; this.prev = this.last; this.last = p.i; p.cd = .35; this.pathT = -1; this.recv = -1; this.ev('kurtar', { p: p.i, g: v }); this.shot = null; }
  }

  // -- bilgisayarın yönettikleri --
  best(p, calm) { let r = null; const s = this.dir(p.t), b = this.ball; for (const m of this.p) { if (m.t !== p.t || m === p || m.gk || m.a === 'dus') continue; const d = D2(b, m); if (d < 3) continue; const l = this.lane(b, m, p.t), sp = min(...this.foes(p.t).map(o => D2(o, m))), g = (m.x - b.x) * s, sc = clamp(l, -.5, 2) * .42 + clamp(sp, 0, 5) * .09 + clamp(g, -12, 14) * (calm ? .012 : .034) - max(0, d - 17) * .05 + (this.call === m.i ? .5 : 0) + (m.x * s > 12 && abs(m.z) < 6 ? .22 : 0); if (!r || sc > r.s) r = { m, s: sc, l }; } return r; }
  onBall(p, dt) {
    const b = this.ball, s = this.dir(p.t), A = p.ai, g = { x: s * L, z: 0 }, d = hypot(g.x - p.x, p.z); A.wait = (A.wait ?? (this.pressure(p) > .4 ? .1 : .7) + this.lvl(p.t).rt * (.7 + random())) - dt;
    if (this.dead) { p.wx = p.wz = 0; if (this.dead.kind === 'penalti') { if ((A.pen = (A.pen ?? .9 + random()) - dt) < 0 && !p.a) this.wind(p, 'sut', { x: s, z: (random() < .5 ? -1 : 1) * (.45 + random() * .4), c: .25 + random() * .5 }); } else if ((A.pen = (A.pen ?? .7 + random() * .6) - dt) < 0 && !p.a) { const o = this.best(p); if (this.dead.kind === 'serbest' && d < 13 && random() < .6) this.wind(p, 'sut', { x: s, z: (random() < .5 ? -1 : 1) * .7, c: .55 }); else if (o) this.wind(p, 'pas', { x: o.m.x - p.x, z: o.m.z - p.z }); A.pen = .5; } return; }
    const pr = this.pressure(p); let bl = 9; for (const o of this.p) if (o.t !== p.t && !o.gk) { const u = clamp(((o.x - b.x) * (g.x - b.x) + (o.z - b.z) * (g.z - b.z)) / (d * d || 1), 0, 1); if (u > .02) bl = min(bl, hypot(b.x + (g.x - b.x) * u - o.x, b.z + (g.z - b.z) * u - o.z)); }
    if (A.wait <= 0 && this.free(p) && p.a !== 'calim') {
      A.wait = .12 + random() * .1; const ang = abs(atan2(p.z, s * L - s * (p.x * s) * s || 1)), facing = abs(wrap(p.yaw - atan2(g.x - p.x, g.z - p.z))), xg = clamp(1.25 - d / 15, 0, 1) * clamp(1.15 - abs(p.z) / max(3, abs(g.x - p.x)) * .55, 0, 1) * (bl < .55 ? .35 : 1); void ang;
      if (xg > .3 && facing < 1.5 && random() < xg * 1.05 * this.lvl(p.t).sut + (pr > .5 ? .15 : 0)) { const k = this.p[(1 - p.t) * 5], far = random() < .65 ? -sign(k.z - (k.x === p.x ? 0 : p.z * .12)) || 1 : random() < .5 ? 1 : -1; this.wind(p, 'sut', { x: s, z: far * (.5 + random() * .35), c: clamp(.25 + d * .025 + gauss() * .12, .1, .85) }); return; }
      const o = this.best(p), carry = 1.25 + clamp(this.space(p, s), 0, 6) * .06 - pr * .62 - (A.long || 0) * .1; if (o && o.l > .7 && o.s > carry) { const run = (o.m.vx * s > 2.5) && o.m.x * s > p.x * s && this.space(o.m, s) > 4; this.wind(p, run && random() < .6 ? 'ara' : 'pas', { x: o.m.x + o.m.vx * .3 - p.x, z: o.m.z + o.m.vz * .3 - p.z }); return; }
      if (pr > .45 && p.skill <= 0 && random() < .16 + this.lvl(p.t).kap * .2) { const a = this.way(p, s); this.skill(p, { x: cos(a), z: sin(a) }); return; }
    } A.long = (A.long || 0) + dt; const a = this.way(p, s); this.steer(p, cos(a), sin(a), this.top(p, pr < .2 && this.space(p, s) > 3.5 && p.en > .25) * this.lvl(p.t).hiz);
  }
  space(p, s) { let m = 9; for (const o of this.p) if (o.t !== p.t && (o.x - p.x) * s > -.5) m = min(m, D2(o, p) + abs(o.z - p.z) * .4); return m; }
  way(p, s) { const w = p.ai; if (w.way !== undefined && this.t < w.wayT) return w.way; let best = 0, bs = -1e9; const ga = atan2(-p.z * .8, s * L - p.x); for (let i = 0; i < 12; i++) { const a = i * PI / 6 + ga, x = p.x + cos(a) * 2.6, z = p.z + sin(a) * 2.6; let q = cos(wrap(a - ga)) * 1.1; if (abs(x) > L - .9 || abs(z) > W - .9 || abs(x) + abs(z) > L + W - C - 1) q -= 2.5; for (const o of this.p) if (o.t !== p.t) q -= clamp(2.3 - hypot(o.x + o.vx * .25 - x, o.z + o.vz * .25 - z), 0, 2.3) * .9; q += .35 * cos(wrap(a - atan2(p.vz, p.vx))); if (q > bs) { bs = q; best = a; } } w.way = best; w.wayT = this.t + .14 + random() * .08; return best; }
  plan(t, dt) {
    const lv = this.lvl(t);
    const b = this.ball, s = this.dir(t), us = this.p.filter(p => p.t === t && !p.gk), them = this.p.filter(p => p.t !== t && !p.gk), o = this.own >= 0 ? this.p[this.own] : null, att = o ? o.t === t : this.recv >= 0 ? this.p[this.recv].t === t : this.last >= 0 && this.p[this.last].t === t && this.t - this.kickT < 1.5, ub = b.x * s; this.press[t] -= dt; let chase = [];
    if (!o && !this.dead) { const l = us.filter(p => p.a !== 'dus').map(p => ({ p, m: this.meet(p) })).sort((a, b) => a.m.t - b.m.t); const r = this.recv >= 0 && this.p[this.recv].t === t ? l.find(x => x.p.i === this.recv) : null, f = r || l[0]; if (f) { chase.push(f.p.i); f.p.ai.meet = f.m; } }
    else if (o && !att && !(o.hold) && !this.dead) { const l = us.filter(p => p.a !== 'dus').map(p => ({ p, d: D2(p, o) + max(0, (p.x - o.x) * s) * 1.2 })).sort((a, b) => a.d - b.d); chase.push(l[0]?.p.i); const human = l[0]?.p.h; this.dur = hypot(o.vx, o.vz) < 1.6 ? (this.dur || 0) + dt : 0; if (this.press[t] > 0 || human || this.dur > 1 || ub < lv.ikili) { const n = l.find(x => !x.p.h && x.p.i !== chase[0]); if (n) chase.push(n.p.i); } }
    // adam paylaşımı: kaleye en yakın rakipten başlayarak
    const mark = new Map(); if (!att) { const pool = us.filter(p => !p.h && !chase.includes(p.i)); for (const e of them.filter(e => e !== o).sort((a, b) => a.x * s - b.x * s)) { let c = null, cs = 1e9; for (const p of pool) { const d = D2(p, { x: e.x - s * 1.5, z: e.z }); if (!mark.has(p.i) && d < cs) { cs = d; c = p; } } if (c) mark.set(c.i, e); } }
    for (const p of us) {
      p.face = null; if (p.h) continue; const A = p.ai; if (this.own === p.i) { this.onBall(p, dt); continue; } A.long = 0; if (!this.free(p)) { p.wx = p.wz = 0; continue; }
      if (chase.includes(p.i)) {
        if (!o) { const m = A.meet || this.meet(p); this.goTo(p, m, true, .05); if (D2(p, b) < 3) p.face = atan2(b.x - p.x, b.z - p.z); if (!att && b.y < 1 && D2(p, b) < 1 && random() < dt * 3) this.poke(p); const gd = hypot(s * L - p.x, p.z); if (att && gd < 9 && D2(p, b) < 2.5 && hypot(b.vx, b.vz) > 3 && !p.buf && random() < dt * 5 * lv.kap) p.buf = { k: 'sut', o: { x: s, z: (random() < .5 ? -1 : 1) * .7, c: .35 }, t: .5 }; continue; }
        const gx = -s * L, a = atan2(0 - o.z * .75, gx - o.x), db = D2(p, b), goal = hypot(b.x - gx, b.z), still = hypot(o.vx, o.vz) < 1.6, gap = second(p, chase) ? still ? .8 : 1.2 : goal < 9 || still ? .75 : lv.yakin, q = { x: b.x + cos(a) * gap + o.vx * .22, z: b.z + sin(a) * gap + o.vz * .22 }; if (still) { const u = atan2(b.z - o.z, b.x - o.x) + (second(p, chase) ? 1.2 : 0); q.x = b.x + cos(u) * .72; q.z = b.z + sin(u) * .72; } else if (lv.ikili > -9 && !second(p, chase) && goal < 15) { const u = atan2(-b.z, gx - b.x); q.x = b.x + cos(u) * .85 + o.vx * .2; q.z = b.z + sin(u) * .85 + o.vz * .2; } else if (lv.ikili > -9 && second(p, chase) && goal < 17) { const u = atan2(-b.z, gx - b.x), k = min(2.6, goal * .3); q.x = b.x + cos(u) * k; q.z = b.z + sin(u) * k; } /* Zor: biri basar, öteki şut yolunu kapatır */ /* duran adamın topuna, bedeninin öbür yanından girilir */ const far = D2(p, q); this.goTo(p, q, far > 1.8 || hypot(o.vx, o.vz) > 4.6, .12); if (db < 3.5) p.face = atan2(b.x - p.x, b.z - p.z);
        A.poke = (A.poke ?? lv.rt) - dt; if (db < 1.08 && A.poke <= 0) { A.poke = lv.rt + .1 + random() * .3; const loose = D2(o, b) > .6; if (random() < lv.kap * (loose ? 1 : .6)) this.poke(p); } else if (db < 2.4 && db > 1.2 && goal < 12 && D2(o, b) > .95 && random() < dt * .35 * lv.kap && abs(wrap(atan2(b.x - p.x, b.z - p.z) - p.yaw)) < .4) this.slide(p, { x: b.x + b.vx * .2 - p.x, z: b.z + b.vz * .2 - p.z }); continue;
      }
      A.t = (A.t ?? 0) - dt; let q = A.q; if (!q || A.t <= 0) {
        A.t = .22 + random() * .2; if (att) {
          const wing = p.r === 2 ? -1 : 1; let u, z; if (p.r === 1) { u = clamp(ub - 7.5, -16, 5); z = b.z * .35; } else if (p.r === 4) { u = clamp(ub + 8, -4, 17.5); z = clamp(-b.z * .4, -4, 4); } else { u = clamp(ub + (sign(b.z) === wing * s ? 3 : 5), -11, 16.5); z = wing * s * (ub > 9 && sign(b.z) !== wing * s ? 3.4 : 8.6); } q = { x: u * s, z }; let bs = -9; const c = q; for (let i = 0; i < 9; i++) { const a = i * PI / 4, k = i ? 2.8 : 0, e = inside({ x: c.x + cos(a) * k, z: c.z + sin(a) * k }), f = min(...them.map(m => D2(m, e))), l = o ? this.lane(b, e, t) : 1, near = min(...us.filter(m => m !== p).map(m => D2(m, e))), v = clamp(l, -.3, 1.6) * .8 + clamp(f, 0, 4) * .3 - (i ? .25 : 0) - clamp(4 - near, 0, 4) * .25; if (v > bs) { bs = v; q = e; } }
          if (p.r !== 1 && o && ub > -6 && random() < .1) { A.run = this.t + 1.5; } if (A.run > this.t) q = inside({ x: s * min(L - 3.5, max(p.x * s, ub) + 7), z: p.z * .75 });
        } else { const e = mark.get(p.i); if (e) { const gx = -s * L, dg = hypot(e.x - gx, e.z), a = atan2(-e.z, gx - e.x), k = clamp(dg * .16, .9, 3), db = D2(e, b); q = { x: e.x + cos(a) * k, z: e.z + sin(a) * k }; const w = clamp(1.5 / (db || 1), .08, .3); q.x = lerp(q.x, b.x, w); q.z = lerp(q.z, b.z, w); q.x = s * min(q.x * s, ub + 3); } else q = { x: s * clamp(ub - 5, -17, 4), z: b.z * .4 }; } A.q = q = inside({ ...q });
      } const d = this.goTo(p, q, d2run(p, q, A.run > this.t, att), .4); if (d < 2.5 || !att && D2(p, b) < 9) p.face = atan2(b.x - p.x, b.z - p.z);
      if (this.dead && this.dead.team !== t) { const e = D2(p, b); if (e < 4.4) this.steer(p, p.x - b.x, p.z - b.z, 4); } if (o && o.gk && o.t !== t && D2(p, o) < 4) this.steer(p, p.x - o.x, p.z - o.z, 4);
    }
  }
  human(p, h, dt) {
    const b = this.ball; for (const k of h.q.splice(0)) { this.press_(this.p[h.who], k, h); } p = this.p[h.who]; if (this.own === p.i && this.dead && this.dead.kind !== 'penalti' && !this.calis) { h.bas = hypot(h.x, h.z) > .4 ? (h.bas || 0) + dt : 0; if (h.bas > .12 && !p.a) { this.dead = null; this.phase = 'oyun'; this.last = p.i; h.bas = 0; } } /* yön verince top sürülerek de başlanır */
    if (this.own === p.i && this.dead) { p.wx = p.wz = 0; const s = this.dir(p.t); if (hypot(h.x, h.z) > .3 && this.dead.kind !== 'penalti') p.face = atan2(h.x, h.z); else p.face = s * PI / 2; return; }
    const m = hypot(h.x, h.z), run = h.run && m > .5; let v = this.top(p, run) * (m > .9 ? 1 : m); p.face = null; const foe = this.own >= 0 && this.p[this.own].t !== p.t, db = D2(p, b);
    if (m < .15) { if (this.recv === p.i || this.own < 0 && db < 2.5 && this.recv < 0 && this.p.every(q => q === p || q.t !== p.t || D2(q, b) > db)) { this.goTo(p, this.meet(p), true, .05); return; } p.wx = p.wz = 0; return; }
    if (foe && !run && db < 6) { const a = atan2(b.x - p.x, b.z - p.z); p.face = a; if (abs(wrap(atan2(h.x, h.z) - a)) > 1) v *= .88; } if (h.charge >= 0 && this.own === p.i) v *= .82; this.steer(p, h.x, h.z, v);
    // gelen pasta küçük yardım: yön topa zaten yakınsa yolu düzeltir
    if (this.own < 0 && (this.recv === p.i || db < 4)) { const q = this.meet(p), a = atan2(q.x - p.x, q.z - p.z), e = abs(wrap(a - atan2(h.x, h.z))); if (e < .7 && D2(p, q) > .3) this.steer(p, lerp(h.x, sin(a), .75), lerp(h.z, cos(a), .75), v); }
  }

  // -- zaman --
  step(dt = 1 / HZ) {
    this.t += dt; this.pt += dt; const ph = this.phase; if (ph === 'bitti') return; if (this.calis) return this.idman(dt);
    if (ph === 'tekrar') { const n = this.humans.size; if (this.pt > 6 || n && this.skip.size >= n) this.afterGoal(); return; }
    if (ph === 'santra' && this.pt < .35) { for (const h of this.humans.values()) h.q.length = 0; return; } if (ph === 'santra') { this.phase = 'oyun'; this.ev('duduk', { n: 0 }); }
    if (ph === 'devre') { if (this.pt > 3.4) { this.part++; this.clock = 0; this.kickoff(1); } return; }
    if (ph === 'faul') { for (const p of this.p) { p.wx = p.wz = 0; this.move(p, dt); } roll(this.ball, dt); if (this.pt > 1.5) this.setFoul(); return; }
    if (ph === 'gol') { this.party(dt); if (this.pt > 3.4) { this.phase = 'tekrar'; this.pt = 0; } return; }
    if (this.phase === 'oyun' && !this.dead) { this.clock += dt; if (this.own >= 0) this.stat[this.p[this.own].t].top += dt; const lim = this.part === 3 ? 90 : this.half, air = this.shot && this.t - this.shot.t < 1.3; if (this.clock >= lim && !air) return this.whistleEnd(); }
    if (this.dead) { this.dead.t -= dt; const k = this.p[this.taker]; this.own = k.i; k.vx = k.vz = 0; if (D2(k, this.ball) > 1.2) { const s = this.dir(k.t); k.x = this.ball.x - s * .6; k.z = this.ball.z; } if (this.dead.t < -4) { this.dead = null; this.own = -1; } }
    if (this.dead) { const k = this.p[this.taker]; if (this.dead.t < 0 && k.h && !k.a) { const s = this.dir(k.t); if (this.dead.kind === 'penalti') this.wind(k, 'sut', { x: s, z: 0, c: .3 }); else { const m = this.best(k); this.wind(k, 'pas', { x: m ? m.m.x - k.x : s, z: m ? m.m.z - k.z : 0 }); } } }
    if (this.pens) { for (const p of this.p) if (p.i !== this.taker) { p.wx = p.wz = 0; p.face = null; } const k = this.p[this.taker]; if (k.h) this.human(k, this.humans.get(k.h), dt); else if (this.own === k.i) this.onBall(k, dt); else k.wx = k.wz = 0; if (!this.dead) k.wx = k.wz = 0; for (const h of this.humans.values()) h.q.length = 0; this.keeper(this.p[(1 - this.side) * 5], dt); }
    else { this.plan(0, dt); this.plan(1, dt); for (const h of this.humans.values()) if (h.who >= 0) this.human(this.p[h.who], h, dt); this.keeper(this.p[0], dt); this.keeper(this.p[5], dt); }
    for (const p of this.p) this.move(p, dt); this.bump(); this.fouls(); if (this.phase === 'faul') return;
    const b = this.ball, hit = (e, g) => { if (e === 'direk') { this.shot && (this.shot.post = 1); this.pathT = -1; } if (e === 'bant') this.pathT = -1; if (e === 'sek' && g < 1.6) return; this.ev(e, { g }); }; const held = this.own >= 0 && this.p[this.own].hold; if (!held) for (let i = 0; i < 2; i++) { roll(b, dt / 2, hit); this.saves(this.p[0]); this.saves(this.p[5]); if (abs(b.x) > L + R && b.in) { if (this.shot && !this.shot.ok) this.stat[this.shot.team].isabet++; this.goal(b.x > 0 ? 0 : 1); return; } }
    if (!held) for (const p of this.p.map(p => [D2(p, b), p]).sort((a, c) => a[0] - c[0])) if (p[0] < 2.3 || p[1].i === this.own) this.touchBall(p[1], dt);
    if (this.shot && this.t - this.shot.t > 1.4) { const s = this.dir(this.shot.team); if (abs(b.x - s * L) < 5 || this.shot.post) this.ev('ooo', { by: this.shot.by, n: this.shot.post ? 'direk' : this.shot.why }); this.shot = null; }
    // tehlike: seyircinin beklentisi bununla yükselir
    const o = this.own >= 0 ? this.p[this.own].t : this.last >= 0 ? this.p[this.last].t : 0, g = hypot(this.dir(o) * L - b.x, b.z); this.threat += (clamp(1.15 - g / 20, 0, 1) - this.threat) * min(1, dt * 2.5);
    if (this.pens && !this.dead && (this.t - this.kickT > 2.4 || this.own === (1 - this.side) * 5)) this.penResult(false);
  }
  // -- çalışma -- tek başına şut ve penaltı: aynı top, aynı kaleci, sayılan deneme
  kur() {
    const C = this.C, h = [...this.humans.values()][0]; C.at = 0; C.bitti = 0; this.shot = null; this.shotDone = false; this.asist = null; for (const p of this.p) { this.place(p, -7 - p.r * 1.3, (p.t ? 1 : -1) * 11.6, p.t ? PI : 0); p.wx = p.wz = 0; } if (h && h.who !== 4) { if (h.who >= 0) this.p[h.who].h = null; h.who = 4; this.p[4].h = h.id; } if (h) h.q.length = 0;
    if (this.calis === 'penalti') { this.penalty(0, 4); return; } const a = (random() - .5) * 1.9, d = 9 + random() * 5, x = L - cos(a) * d, z = sin(a) * d; this.dead = null; this.phase = 'oyun'; this.pt = 0; this.put(x, z); this.place(this.p[4], x - cos(a) * .6, z + sin(a) * .6, atan2(L - x, -z)); this.place(this.p[5], L - .8, 0, -PI / 2); C.adam = C.n >= 7; /* son üç denemede savunmacı da var */ if (C.adam) { const k = min(4, d * .4); this.place(this.p[6], x + cos(a) * k, z - sin(a) * k, atan2(-1, 0)); } this.own = this.last = 4; this.ev('duduk', { n: 0 });
  }
  idman(dt) {
    const C = this.C, b = this.ball, k = this.p[4], h = k.h && this.humans.get(k.h); if (C.at === undefined) { this.kur(); return; } C.at += dt;
    if (this.dead) { this.dead.t = max(this.dead.t - dt, .5); this.own = 4; k.vx = k.vz = 0; if (D2(k, b) > 1.2) { k.x = b.x - .6; k.z = b.z; } } for (const p of this.p) { p.wx = p.wz = 0; p.face = p.i === 4 ? null : atan2(b.x - p.x, b.z - p.z); } if (h) { if (this.shotDone) h.q.length = 0; else { h.q = h.q.filter(q => q[0] === 'sut' || q[0] === 'calim'); this.human(k, h, dt); } } this.keeper(this.p[5], dt);
    if (C.adam && !C.bitti) { const p = this.p[6]; if (this.free(p)) { const a = atan2(-b.z * .75, L - b.x); this.goTo(p, { x: b.x + cos(a) * .9, z: b.z + sin(a) * .9 }, this.level && D2(p, b) > 2.5, .1); p.ai.poke = (p.ai.poke ?? .8) - dt; if (D2(p, b) < 1.05 && p.ai.poke < 0) { p.ai.poke = [1.1, .8, .55][this.level] + random() * .5; if (random() < [.45, .7, 1][this.level]) this.poke(p); } } }
    for (const p of this.p) this.move(p, dt); this.bump(); let gol = false; const hit = (e, g) => { if (e === 'direk') { this.shot && (this.shot.post = 1); this.pathT = -1; } if (e === 'bant') this.pathT = -1; if (e === 'sek' && g < 1.6) return; this.ev(e, { g }); }, held = this.own >= 0 && this.p[this.own].hold; if (!held) for (let i = 0; i < 2; i++) { roll(b, dt / 2, hit); if (!C.bitti) this.saves(this.p[5]); if (b.x > L + R && b.in) gol = true; }
    if (!held && !C.bitti) for (const i of [4, 5, 6]) if (i !== 6 || C.adam) this.touchBall(this.p[i], dt); const g = hypot(L - b.x, b.z); this.threat += (clamp(1.15 - g / 20, 0, 1) - this.threat) * min(1, dt * 2.5);
    if (!C.bitti) { const kim = this.own, son = gol || C.at > 14 || kim === 5 || kim === 6 || this.shotDone && this.t - this.kickT > 1.7 || !this.shotDone && b.x < 0; if (son) { C.n++; C.l.push(gol ? 1 : 0); if (gol) C.gol++; C.bitti = .001; const s = this.shot; this.ev('calis', { ok: gol ? 1 : 0, n: gol ? '' : kim === 5 ? 'kaleci' : kim === 6 ? 'kapti' : C.at > 14 ? 'sure' : s ? s.post ? 'direk' : s.ok ? 'kaleci' : s.why || 'dis' : 'kaleci' }); if (gol) for (const p of [this.p[4]]) this.act(p, 'sevin', 1.2); } } else if ((C.bitti += dt) > 1.5) { if (C.n >= C.son) { this.phase = 'bitti'; this.pt = 0; this.win = -1; this.ev('duduk', { n: 3 }); } else this.kur(); }
  }
  /** Kuran ayrılınca maç, yayındaki son andan sürer. a: son an, e: { goals, stat, ist, pens, foul } */
  surdur(a, e = {}) {
    const b = this.ball; this.t = a[0] / 1000; this.pt = a[2] / 100; this.clock = a[3] / 100; this.part = a[4]; this.score = [a[5], a[6]]; Object.assign(this, { goals: e.goals || [], ist: e.ist || {} }); if (e.stat) this.stat = e.stat; Object.assign(b, { x: a[10] / 100, y: a[11] / 100, z: a[12] / 100, vx: a[13] / 100, vy: a[14] / 100, vz: a[15] / 100, wx: a[16] / 100, wy: a[17] / 100, wz: a[18] / 100 }); this.p.forEach((p, i) => { const o = HEAD + i * PER; this.place(p, a[o] / 100, a[o + 1] / 100, a[o + 4] / 100); p.vx = a[o + 2] / 100; p.vz = a[o + 3] / 100; p.en = a[o + 8] / 100; p.hold = a[o + 9] ? .01 : 0; });
    const ph = PHASE[a[1]], own = a[7], son = this.goals[this.goals.length - 1], at = own >= 0 ? this.p[own].t : 0; this.dead = null; this.own = own; this.last = own; this.phase = ph; if (e.pens) { const l = e.pens.l, g = l.map(q => q.reduce((x, y) => x + y, 0)); this.pens = { l, n: l.map(q => q.length), g }; }
    if (ph === 'gol' || ph === 'tekrar') { this.side = son ? 1 - son.t : 0; this.phase = 'tekrar'; this.pt = 9; } else if (ph === 'santra') this.kickoff(own >= 0 ? at : son ? 1 - son.t : 0); else if (ph === 'faul') { this.phase = 'oyun'; this.own = -1; if (e.foul) { const p = this.p[e.foul.on]; this.phase = 'faul'; this.foul = { x: p.x, z: p.z, team: p.t, pen: e.foul.pen, who: p.i }; } } else if (ph === 'seri' && this.pens) { this.side = this.pens.n[0] > this.pens.n[1] ? 1 : 0; this.penalty(this.side, this.side * 5 + 4 - this.pens.n[this.side] % 4); } else if (ph === 'oyun' && a[8]) { if (a[8] === 1) this.kickoff(at); else if (a[8] === 3) this.penalty(at, null); else { this.foul = { x: b.x, z: b.z, team: at, pen: false, who: max(0, own) }; this.setFoul(); } }
  }
  party(dt) { const t = 1 - this.side, k = this.scorer >= 0 ? this.p[this.scorer] : null, s = this.dir(t); for (const p of this.p) { p.wx = p.wz = 0; p.face = null; if (p.a === 'dal' || p.a === 'dus') { this.move(p, dt); continue; } if (p.t === t && !p.gk && k) { const q = p === k ? { x: s * (L - 5), z: (k.z < 0 ? -1 : 1) * (W - 2.5) } : { x: k.x - s * 1.2, z: k.z + (p.r - 2.5) * .9 }; if (!(p === k && p.tarz === 1 && this.pt > 1 && this.pt < 3.2)) this.goTo(p, q, p !== k, .7); if (p === k) { p.wx *= .85; p.wz *= .85; } } this.move(p, dt); } this.bump(); const b = this.ball; for (let i = 0; i < 2; i++) roll(b, dt / 2, (e, g) => e === 'file' && g > 4 && this.ev(e, { g })); }
  afterGoal() { this.ev('devam', {}); if (this.part === 3) return this.finish(); if (this.clock >= this.half) return this.whistleEnd(); this.kickoff(this.side); }
  whistleEnd() {
    this.ev('duduk', { n: 2 }); if (this.part === 1) { this.phase = 'devre'; this.pt = 0; this.own = -1; return; } if (this.part === 2 && this.score[0] === this.score[1]) { this.phase = 'devre'; this.pt = 0; this.own = -1; return; }
    if (this.part === 3 && this.score[0] === this.score[1]) { this.part = 4; this.pens = { n: [0, 0], g: [0, 0], l: [[], []] }; this.side = 0; this.penalty(0, 4); return; } this.finish();
  }
  penResult(ok) { const t = this.side, q = this.pens; if (q.done) return; q.n[t]++; q.l[t].push(ok ? 1 : 0); if (ok) q.g[t]++; this.ev(ok ? 'penol' : 'penkac', { t }); const [a, b] = q.g, [m, n] = q.n, left = k => max(0, 3 - q.n[k]); if (m >= 3 && n >= 3 ? m === n && a !== b : a > b + left(1) || b > a + left(0)) { q.done = true; this.finish(); return; } this.side = 1 - t; this.shot = null; this.penalty(this.side, this.side * 5 + 4 - q.n[this.side] % 4); }
  finish() { this.phase = 'bitti'; this.pt = 0; this.own = -1; const a = this.score[0] + (this.pens ? this.pens.g[0] / 100 : 0), b = this.score[1] + (this.pens ? this.pens.g[1] / 100 : 0); this.win = a > b ? 0 : b > a ? 1 : -1; for (const p of this.p) this.act(p, p.t === this.win ? 'sevin' : 'uzul', 99); this.ev('duduk', { n: 3 }); this.ev('bitti', { win: this.win }); }
}
const second = (p, l) => l[1] === p.i, d2run = (p, q, run, att) => run || D2(p, q) > (att ? 5 : 3.2);

// ---- Yayın ---- bir anın sayı dizisi: ağdan bu gider, ekran bunu çizer
const r2 = x => Math.round(x * 100);
export function snap(m) {
  const b = m.ball, o = [r2(m.t) * 10, PHASE.indexOf(m.phase), r2(m.pt), r2(m.clock), m.part, m.score[0], m.score[1], m.own, m.dead ? 1 + ['santra', 'serbest', 'penalti'].indexOf(m.dead.kind) : 0, r2(m.threat), r2(b.x), r2(b.y), r2(b.z), r2(b.vx), r2(b.vy), r2(b.vz), r2(b.wx), r2(b.wy), r2(b.wz)];
  for (const p of m.p) o.push(r2(p.x), r2(p.z), r2(p.vx), r2(p.vz), r2(p.yaw), ACT.indexOf(p.a), r2(p.at), p.kol * (1 + Math.round(p.yuk * 9)), r2(p.en), p.hold ? 1 : 0); return o;
}
export const HEAD = 19, PER = 10;
