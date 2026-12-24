// Derbi: futbolcunun bedeni ve hareketi. Beden MakeHuman (CC0), koşu ve vuruş Carnegie Mellon hareket kayıtlarından.
// Kemiklerin dinlenme dönüşü sıfırdır: yüz +z, sol taraf +x, yukarı +y.
import * as T from '../saha/three.module.min.js';
const { min, max, abs, sin, cos, PI, floor, hypot } = Math, clamp = (x, a, b) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => k * k * (3 - 2 * k);
let D = null, IX = {}, geo = null;
export async function load(url) {
  const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true); D = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
  const cut = (A, c) => { const r = new A(b, p, c); p += r.byteLength + (-r.byteLength & 3); return r; }, N = D.nokta, g = geo = new T.BufferGeometry(), pos = Float32Array.from(cut(Int16Array, N * 3), x => x / 32767 * D.olcek);
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(cut(Int8Array, N * 3), x => x / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(cut(Uint16Array, N * 2), x => x / 65535), 2));
  g.setAttribute('skinIndex', new T.BufferAttribute(cut(Uint8Array, N * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(cut(Uint8Array, N * 4), 4, true)); g.setIndex(new T.BufferAttribute(cut(Uint16Array, D.ucgen * 3), 1));
  for (const k of Object.values(D.klip)) { k.q = Float32Array.from(cut(Int16Array, k.n * D.kemik.length * 4), x => x / 32767); k.h = Float32Array.from(cut(Int16Array, k.n), x => x / 10000); }
  D.kemik.forEach((k, i) => { IX[k] = i; }); return D;
}

// ---- Duruş ---- p.q: kemik başına dördey, p.h: kalça yüksekliği
const NB = 22, fresh = () => ({ q: new Float32Array(NB * 4), h: .95 }), A = fresh(), B = fresh();
function mixQ(o, i, a, ai, b, bi, k) { const d = a[ai] * b[bi] + a[ai + 1] * b[bi + 1] + a[ai + 2] * b[bi + 2] + a[ai + 3] * b[bi + 3], s = d < 0 ? -k : k; let l = 0; for (let j = 0; j < 4; j++) { o[i + j] = a[ai + j] * (1 - k) + b[bi + j] * s; l += o[i + j] ** 2; } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) o[i + j] *= l; }
function sample(o, name, u) { const c = D.klip[name]; let f = c.dongu ? (u - floor(u)) * c.n : clamp(u, 0, 1) * (c.n - 1); const a = floor(f) % c.n, b = c.dongu ? (a + 1) % c.n : min(a + 1, c.n - 1); f -= floor(f); for (let i = 0; i < NB; i++) mixQ(o.q, i * 4, c.q, (a * NB + i) * 4, c.q, (b * NB + i) * 4, f); o.h = lerp(c.h[a], c.h[b], f); }
function blend(a, b, k, only) { for (let i = 0; i < NB; i++) if (!only || only.has(i)) mixQ(a.q, i * 4, a.q, i * 4, b.q, i * 4, k); if (!only) a.h = lerp(a.h, b.h, k); }
const eu = new T.Euler(), qa = new T.Quaternion(), qb = new T.Quaternion();
/** Kemiğe ek dönüş (üst kemiğin ekseninde) */
function add(p, bone, x, y, z) { const i = IX[bone] * 4; qa.setFromEuler(eu.set(x, y, z)); qb.fromArray(p.q, i); qa.multiply(qb).toArray(p.q, i); }
/** Kemiğin dönüşünü büyütür ya da küçültür */
function scale(p, bone, k) { const i = IX[bone] * 4, w = clamp(abs(p.q[i + 3]), 0, 1), s = p.q[i + 3] < 0 ? -1 : 1, a = Math.acos(w), n = sin(a); if (n < 1e-4) return; const m = sin(a * k) / n * s; p.q[i] *= m; p.q[i + 1] *= m; p.q[i + 2] *= m; p.q[i + 3] = cos(a * k); }
// Elle kurulan duruşlar: kemik → [x, y, z]
const pose = (h, o) => { const p = fresh(); p.h = h; for (let i = 0; i < NB; i++) p.q[i * 4 + 3] = 1; for (const k in o) { qa.setFromEuler(eu.set(...o[k], 'YXZ')); qa.toArray(p.q, IX[k] * 4); } eu.order = 'XYZ'; return p; };
let P = null; const poses = () => P ||= {
  hazir: pose(.80, { bel: [.28, 0, 0], sirt: [.12, 0, 0], bas: [-.3, 0, 0], butL: [-.62, .1, .16], butR: [-.62, -.1, -.16], kavalL: [.95, 0, 0], kavalR: [.95, 0, 0], ayakL: [-.33, 0, 0], ayakR: [-.33, 0, 0], kolL: [-.35, 0, -.1], kolR: [-.35, 0, .1], onL: [-.7, 0, .1], onR: [-.7, 0, -.1] }),
  uzan: pose(.95, { bel: [-.1, 0, 0], sirt: [-.1, 0, 0], bas: [.05, 0, -.3], omuzL: [0, 0, .35], kolL: [-.2, 0, 1.95], onL: [-.1, 0, .25], omuzR: [0, 0, -.25], kolR: [-.35, 0, -2.0], onR: [-.15, 0, -.3], butL: [-.15, 0, -.1], kavalL: [.35, 0, 0], butR: [-.75, 0, -.25], kavalR: [1.25, 0, 0], ayakL: [.5, 0, 0], ayakR: [.4, 0, 0] }),
  yukari: pose(.97, { bel: [-.08, 0, 0], omuzL: [0, 0, .35], omuzR: [0, 0, -.35], kolL: [-.35, 0, 2.05], kolR: [-.35, 0, -2.05], onL: [-.1, 0, .2], onR: [-.1, 0, -.2], bas: [-.35, 0, 0], butL: [-.1, 0, 0], kavalL: [.3, 0, 0], butR: [-.9, 0, 0], kavalR: [1.3, 0, 0], ayakL: [.5, 0, 0], ayakR: [.4, 0, 0] }),
  tut: pose(.93, { bel: [.1, 0, 0], kolL: [-.7, .5, -.35], kolR: [-.7, -.5, .35], onL: [-1.15, -.5, -.2], onR: [-1.15, .5, .2], butL: [-.1, 0, .05], butR: [-.1, 0, -.05], kavalL: [.2, 0, 0], kavalR: [.2, 0, 0], ayakL: [-.1, 0, 0], ayakR: [-.1, 0, 0], bas: [-.1, 0, 0] }),
  kay: pose(.26, { kalca: [-.95, .25, 0], bel: [.25, 0, 0], sirt: [.25, 0, 0], bas: [.45, 0, 0], butR: [-.5, 0, 0], kavalR: [.12, 0, 0], ayakR: [.25, 0, 0], butL: [-.55, .5, .35], kavalL: [1.75, 0, 0], kolL: [.7, 0, .5], onL: [-.3, 0, 0], kolR: [-.2, 0, -.9], onR: [-.5, 0, 0] }),
  yer: pose(.17, { kalca: [1.42, 0, 0], bel: [-.1, 0, 0], bas: [-.5, .4, 0], kolL: [-1.5, 0, .9], onL: [-.9, 0, .2], kolR: [-1.3, 0, -.8], onR: [-1.1, 0, -.2], butL: [.05, 0, .18], kavalL: [.5, 0, 0], butR: [-.1, 0, -.1], kavalR: [.2, 0, 0], ayakL: [1, 0, 0], ayakR: [1, 0, 0] }),
  ucak: pose(.95, { kolL: [0, 0, .85], kolR: [0, 0, -.85], bel: [.12, 0, 0], bas: [-.25, 0, 0] }),
  zafer: pose(.95, { kolL: [-.2, 0, 1.75], kolR: [-.2, 0, -1.75], onL: [-.25, 0, .15], onR: [-.25, 0, -.15], bel: [-.1, 0, 0], bas: [-.35, 0, 0] }),
  diz: pose(.50, { kalca: [-.12, 0, 0], butL: [.05, 0, .16], butR: [.05, 0, -.16], kavalL: [1.75, 0, 0], kavalR: [1.75, 0, 0], ayakL: [1, 0, 0], ayakR: [1, 0, 0], kolL: [0, 0, 1.5], kolR: [0, 0, -1.5], bel: [-.2, 0, 0], sirt: [-.15, 0, 0], bas: [-.35, 0, 0] }),
  uzgun: pose(.95, { bas: [.45, 0, 0], gogus: [.12, 0, 0], kolL: [-.6, .3, .9], kolR: [-.6, -.3, -.9], onL: [-1.9, 0, -.5], onR: [-1.9, 0, .5] }),
  bacak: pose(.90, { bel: [.15, 0, 0], butR: [-.95, 0, -.1], kavalR: [.35, 0, 0], butL: [-.25, 0, .05], kavalL: [.6, 0, 0], ayakL: [-.35, 0, 0], kolL: [-.3, 0, .55], kolR: [.35, 0, -.45] })
};
const names = s => new Set(s.split(' ').map(k => IX[k])); let UP = null;

/** s: { v: hız, yon: gidiş yönünün bakışa göre açısı, faz, iz (hareket adı), t (hareketin süresi), kol: sol/sağ, yuk: yükseklik 0..1, hazir, top } */
export function posture(o, s, time) {
  UP ||= names('omuzL kolL onL elL omuzR kolR onR elR bel sirt gogus boyun bas'); const v = s.v, Q = poses(); let back = 0, turn = 0;
  if (v < .12) sample(o, 'dur', .5 - .5 * cos(time * .7 + s.tohum)); else {
    const c = v < 1.4 ? ['dur', 'yuru', v / 1.4] : v < 2.7 ? ['yuru', 'kos', (v - 1.4) / 1.3] : ['kos', 'hizli', clamp((v - 2.7) / .9, 0, 1)]; let a = s.yon || 0; if (abs(a) > 1.75) { back = 1; a -= Math.sign(a) * PI; } turn = clamp(a, -1.2, 1.2); const u = back ? 1 - s.faz : s.faz;
    sample(o, c[0], c[0] === 'dur' ? .3 : u); sample(B, c[1], u); blend(o, B, soft(c[2])); const k = clamp((v - 3.6) / 4, 0, 1); if (k > 0) { for (const b of ['butL', 'butR']) scale(o, b, 1 + .34 * k); for (const b of ['kavalL', 'kavalR']) scale(o, b, 1 + .16 * k); for (const b of ['onL', 'onR']) scale(o, b, 1 + .2 * k); add(o, 'bel', .16 * k, 0, 0); add(o, 'bas', -.14 * k, 0, 0); o.h -= .035 * k; }
  }
  if (s.hazir > 0) { blend(o, Q.hazir, s.hazir * (1 - clamp(v / 5, 0, 1) * .75)); }
  if (turn) { add(o, 'kalca', 0, turn, 0); add(o, 'bel', 0, -turn * .55, 0); add(o, 'gogus', 0, -turn * .45, 0); }
  const t = s.t; o.rx = o.rz = 0; o.dy = 0;
  switch (s.iz) {
    case 'sut': case 'pas': { const L = s.iz === 'sut' ? .5 : .42, k = clamp(t / .07, 0, 1) * clamp((L - t) / .16, 0, 1); sample(B, s.iz, s.iz === 'sut' ? .27 + t * 1.25 : .32 + t * 1.45); if (s.kol < 0) mirror(B); blend(o, B, k); break; }
    case 'mudahale': blend(o, Q.bacak, soft(clamp(t / .09, 0, 1) * clamp((.45 - t) / .2, 0, 1))); break;
    case 'kay': { const k = soft(clamp(t / .13, 0, 1) * clamp((1.15 - t) / .3, 0, 1)); blend(o, Q.kay, k); break; }
    case 'dus': { const k = soft(clamp(t / .3, 0, 1) * clamp((1.5 - t) / .45, 0, 1)); blend(o, Q.yer, k); break; }
    case 'dal': { const k = soft(clamp(t / .16, 0, 1) * clamp((1.25 - t) / .4, 0, 1)); mixTo(B, Q.uzan); if (s.kol < 0) mirror(B); blend(o, B, k); const up = clamp(t / .34, 0, 1), air = sin(PI * clamp(t / .62, 0, 1)); o.rz = -s.kol * 1.42 * soft(up) * clamp((1.2 - t) / .4, 0, 1) * (1 - .28 * s.yuk); o.h = lerp(o.h, .24 + air * (.12 + s.yuk * .75), k); o.dy = 1; break; }
    case 'yuksek': { const k = soft(clamp(t / .14, 0, 1) * clamp((.8 - t) / .25, 0, 1)); blend(o, Q.yukari, k); o.h += sin(PI * clamp(t / .6, 0, 1)) * .42 * s.yuk; break; }
    case 'kafa': { const k = sin(PI * clamp(t / .5, 0, 1)); o.h += k * .3 * s.yuk; add(o, 'bel', -.35 * sin(PI * 2 * clamp(t / .4, 0, 1)), 0, 0); break; }
    case 'at': { mixTo(B, Q.zafer); const k = clamp(t / .15, 0, 1) * clamp((.5 - t) / .25, 0, 1); blend(o, B, k, names('omuzR kolR onR')); add(o, 'kolR', (t - .2) * 5 * k, 0, 0); break; }
    case 'sevin': { const w = s.tarz % 4, k = clamp(t / .35, 0, 1); if (w === 0) { blend(o, Q.ucak, k, UP); add(o, 'bel', 0, 0, sin(time * 3) * .22 * k); } else if (w === 1 && t > 1 && t < 3.2) blend(o, Q.diz, soft(clamp((t - 1) / .25, 0, 1) * clamp((3.2 - t) / .3, 0, 1))); else if (w === 3) { blend(o, Q.zafer, k, UP); if (v < 1) o.h += abs(sin(time * 7)) * .22; } else { blend(o, Q.zafer, k, UP); add(o, 'kolR', sin(time * 9) * .35, 0, 0); } break; }
    case 'uzul': blend(o, Q.uzgun, soft(clamp(t / .6, 0, 1)), UP); break;
    case 'savus': blend(o, Q.ucak, clamp(t / .1, 0, 1) * clamp((.45 - t) / .2, 0, 1) * .7, UP); add(o, 'bel', 0, s.kol * .5 * sin(PI * clamp(t / .4, 0, 1)), 0); break;
  }
  if (s.top) blend(o, Q.tut, 1, v > .5 ? UP : null);
}
const mixTo = (a, b) => { a.q.set(b.q); a.h = b.h; };
const PAIR = ['omuz', 'kol', 'on', 'el', 'but', 'kaval', 'ayak', 'parmak']; const tmp = new Float32Array(NB * 4);
function mirror(p) { tmp.set(p.q); for (let i = 0; i < NB; i++) { const n = D.kemik[i], j = PAIR.includes(n.slice(0, -1)) ? IX[n.slice(0, -1) + (n.endsWith('L') ? 'R' : 'L')] : i; p.q[i * 4] = tmp[j * 4]; p.q[i * 4 + 1] = -tmp[j * 4 + 1]; p.q[i * 4 + 2] = -tmp[j * 4 + 2]; p.q[i * 4 + 3] = tmp[j * 4 + 3]; } }
/** Bir tam adım döngüsünde alınan yol (m) */
export const stride = v => v < 1.4 ? lerp(.8, 1.29, clamp(v / 1.4, 0, 1)) : v < 2.7 ? lerp(1.29, 2, (v - 1.4) / 1.3) : v < 3.6 ? lerp(2, 2.47, (v - 2.7) / .9) : 2.47 + (v - 3.6) * .33;

// ---- Forma ---- hepsi tek dokuda
export const TEN = ['#e9b891', '#d9a176', '#b97b50', '#8a5636', '#f0c7a4', '#c98f64'], SAC = ['#1d1612', '#2b1d14', '#5b3a20', '#120f0e', '#a57a43', '#3a2a1f'];
export function kit(k, no, name, i) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), skin = TEN[i % 6], R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, shade = (x, y, w, h, a, b) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); R(x, y, w, h, q); };
  for (const [x, f] of [[8, skin], [72, k.sort], [136, k.corap], [200, k.bot || '#f2f2f0'], [264, SAC[(i * 5 + 1) % 6]]]) { R(x - 8, 0, 64, 64, f); shade(x - 8, 0, 64, 64, '#ffffff14', '#00000026'); } R(64, 0, 64, 12, k.kol); R(128, 0, 64, 22, k.serit); R(192, 44, 64, 20, '#1b1b1d');
  // yüz: gölgeli göz çukuru, kaş, ağız
  R(384, 64, 128, 128, skin); const X = 448; g.fillStyle = '#00000022'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X + s * 17, 122, 11, 7, 0, 0, 7); g.fill(); } for (const s of [-1, 1]) { g.fillStyle = '#f7f2ea'; g.beginPath(); g.ellipse(X + s * 17, 123, 6.5, 3.4, 0, 0, 7); g.fill(); g.fillStyle = '#2a1c14'; g.beginPath(); g.arc(X + s * 17, 123, 3, 0, 7); g.fill(); g.fillStyle = SAC[(i * 5 + 1) % 6]; g.fillRect(X + s * 17 - 9, 112, 18, 3.5); } g.fillStyle = '#7a3b30aa'; g.fillRect(X - 10, 157, 20, 3.5); g.fillStyle = '#0000001c'; g.fillRect(X - 5, 145, 10, 3); if (i % 3 === 1) { g.fillStyle = SAC[(i * 5 + 1) % 6] + '66'; g.fillRect(384, 152, 128, 40); }
  for (const x of [0, 256]) { R(x, 256, 256, 256, k.forma); g.fillStyle = k.serit; if (k.desen === 'cubuk') for (let j = 0; j < 7; j++) g.fillRect(x + 66 + j * 20 - 4, 256, 9, 256); else if (k.desen === 'kusak') { g.save(); g.beginPath(); g.rect(x, 256, 256, 256); g.clip(); g.translate(x + 128, 384); g.rotate(-.7); g.fillRect(-200, -20, 400, 40); g.restore(); } else if (k.desen === 'omuz') g.fillRect(x, 256, 256, 62); g.fillStyle = k.kol; g.fillRect(x, 256, 50, 146); g.fillRect(x + 206, 256, 50, 146); shade(x, 256, 256, 256, '#ffffff18', '#0000002e'); g.fillStyle = k.serit; g.fillRect(x + 100, 262, 56, 9); }
  g.textAlign = 'center'; g.fillStyle = k.yazi; g.strokeStyle = k.cizgi || k.forma; g.lineWidth = 7; g.lineJoin = 'round'; const T1 = (s, x, y, f, w) => { g.font = f; g.strokeText(s, x, y, w); g.fillText(s, x, y, w); }; T1(name.toLocaleUpperCase('tr').slice(0, 11), 384, 316, '800 19px Nova,sans-serif', 104); T1(no, 384, 408, '800 88px Nova,sans-serif', 96); T1(no, 156, 344, '800 26px Nova,sans-serif', 40);
  const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class Adam {
  constructor(tex, plain) {
    this.bones = D.kemik.map(k => { const b = new T.Bone(); b.name = k; return b; }); D.kemik.forEach((k, i) => { const p = D.ust[i], a = D.yer[i], o = p < 0 ? [0, 0, 0] : D.yer[p]; this.bones[i].position.set(a[0] - o[0], a[1] - o[1], a[2] - o[2]); if (p >= 0) this.bones[p].add(this.bones[i]); });
    this.g = new T.Group(); this.eğ = this.tilt = new T.Group(); this.g.add(this.tilt); this.mesh = new T.SkinnedMesh(geo, new (plain ? T.MeshLambertMaterial : T.MeshStandardMaterial)({ map: tex, ...(plain ? {} : { roughness: .78 }) })); this.mesh.add(this.bones[0]); this.tilt.add(this.mesh); this.g.updateMatrixWorld(true); this.mesh.bind(new T.Skeleton(this.bones)); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.p = fresh(); this.old = fresh(); this.first = true; this.faz = Math.random(); this.tohum = Math.random() * 9;
  }
  /** Bir kare: s konum ve hareket, dt süre */
  draw(s, dt, time) {
    s.tohum = this.tohum; if (!this.first) this.faz = (this.faz + s.v * dt / stride(s.v)) % 1; s.faz = this.faz; posture(this.p, s, time); const p = this.p, o = this.old; if (this.first) { o.q.set(p.q); o.h = p.h; o.rz = 0; this.first = false; } blend(o, p, 1 - Math.exp(-24 * dt)); o.rz = lerp(o.rz, p.rz, 1 - Math.exp(-30 * dt));
    for (let i = 0; i < NB; i++) this.bones[i].quaternion.fromArray(o.q, i * 4); this.bones[0].position.set(0, 0, 0); this.mesh.position.y = 0; this.tilt.position.y = o.h; this.tilt.rotation.set(s.lean || 0, 0, o.rz + (s.roll || 0)); this.g.position.set(s.x, 0, s.z); this.g.rotation.y = s.yaw;
  }
  at(bone, v) { return this.bones[IX[bone]].getWorldPosition(v); }
  skin(tex) { const m = this.mesh.material; if (m.map && m.map !== tex) m.map.dispose(); m.map = tex; m.needsUpdate = true; }
}
