// Derbi: sesler gerçek kayıtlardır (ses.bin ve tribun.bin, CC0; liste KAYNAK-SES.md). Kayıt inene dek yerlerini kısa bir yapay ses tutar.
// Yakın ses tok ve kuru, uzak ses kısık ve boğuktur. Seyirci: uğultu, heyecan ve davul döngüsü; gol, kaçan pozisyon ve alkış tek seferlik tepki.
let A = null, out, sah, trib, oda, noise, x0 = 0, level = .8, seyir = .8, seen = 0, dalga = {}; const raw = new Map(), ready = new Map(), kinds = {}, past = {}, { min, max, random, exp, abs } = Math;
// 4 bit IMA ADPCM: telefonun çözücüsüne bağlı değil
const ST = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IX = [-1, -1, -1, -1, 2, 4, 6, 8];
function decode(b, at, n) { const o = new Float32Array(n); let p = 0, i = 0; for (let k = 0; k < n; k++) { const x = b[at + (k >> 1)], c = k & 1 ? x >> 4 : x & 15, s = ST[i]; let v = s >> 3; if (c & 4) v += s; if (c & 2) v += s >> 1; if (c & 1) v += s >> 2; p += c & 8 ? -v : v; p = p > 32767 ? 32767 : p < -32768 ? -32768 : p; i += IX[c & 7]; i = i < 0 ? 0 : i > 88 ? 88 : i; o[k] = p / 32768; } return o; }
async function load(url) {
  const c = await fetch(url); if (!c.ok) return; const b = new Uint8Array(await c.arrayBuffer()), n = new DataView(b.buffer).getUint32(0, true), l = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
  for (const [ad, sr, len, at] of l) { raw.set(ad, [sr, decode(b, 4 + n + at, len)]); (kinds[ad.replace(/\d+$/, '')] ||= []).push(ad); await new Promise(r => setTimeout(r, len > 5e4 ? 25 : 0)); }
}
function buffer(n) { let b = ready.get(n); if (!b) { const r = raw.get(n); if (!r) return null; b = A.createBuffer(1, r[1].length, r[0]); b.getChannelData(0).set(r[1]); ready.set(n, b); raw.set(n, 0); } return b; }
/** Bir türden, bir öncekiyle aynı olmayan kayıt çalar */
function cal(kind, to, gain = 1, rate = 1, at = 0) { const l = kinds[kind]; if (!l) return null; let i = random() * l.length | 0; if (l.length > 1 && i === past[kind]) i = (i + 1) % l.length; past[kind] = i; const b = buffer(l[i]); if (!b) return null; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(to); s.start(A.currentTime + at); return { s, g }; }
export function wake(l = level) {
  if (!A) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); level = l; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} const c = A.createDynamicsCompressor(); c.threshold.value = -13; c.knee.value = 8; c.ratio.value = 5; c.attack.value = .003; c.release.value = .14; out = A.createGain(); out.gain.value = level; out.connect(c); c.connect(A.destination); sah = A.createGain(); sah.connect(out); trib = A.createGain(); trib.gain.value = seyir; trib.connect(out);
    noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    const n = A.sampleRate * .5 | 0, ir = A.createBuffer(2, n, A.sampleRate); for (let k = 0; k < 2; k++) { const e = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / A.sampleRate; y += (random() * 2 - 1 - y) * .32; e[i] = t < .035 ? 0 : y * .5 * exp(-t / .1); } for (const [t, a] of k ? [[.052, .4], [.121, .22]] : [[.046, .4], [.133, .22]]) for (let i = 0, q = t * A.sampleRate | 0; i < 80; i++) e[q + i] += a * (random() * 2 - 1) * (1 - i / 80); } oda = A.createConvolver(); oda.buffer = ir; const g = A.createGain(); g.gain.value = .22; oda.connect(g); g.connect(sah);
    load('futbol/ses.bin?v=1').then(() => load('futbol/tribun.bin?v=1')).then(() => { const loop = (ad, f) => { const b = buffer(ad); if (!b) return; const s = A.createBufferSource(), g = A.createGain(), q = A.createBiquadFilter(); s.buffer = b; s.loop = true; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = 0; s.connect(q); q.connect(g); g.connect(trib); s.start(0, random() * b.duration); dalga[ad] = { g, q }; }; loop('ugultu0', 2600); loop('heyecan0', 6000); loop('davul0', 5200); }).catch(() => {});
  } if (A.state !== 'running') A.resume().catch(() => {});
}
export function volume(v) { level = v; if (out) out.gain.setTargetAtTime(v, A.currentTime, .02); }
export function fans(v) { seyir = v; if (trib) trib.gain.setTargetAtTime(v, A.currentTime, .05); }
export function ear(x) { x0 = x; }
export const hazir = () => [raw.size, Object.keys(dalga).length];
const ok = () => A && A.state === 'running';
/** Sahadaki yer: yan uzaklık sağa sola, uzaklık sesi kısar ve boğar */
function to(x, v = 1, yankili = 1) { const g = A.createGain(), u = x === undefined ? 0 : abs(x - x0), q = A.createBiquadFilter(); g.gain.value = v / (1 + (u / 16) ** 2); q.type = 'lowpass'; q.frequency.value = max(1800, 15000 * exp(-u / 14)); g.connect(q); let e = q; if (x !== undefined && A.createStereoPanner) { e = A.createStereoPanner(); e.pan.value = max(-.75, min(.75, (x - x0) / 18)); q.connect(e); } e.connect(sah); if (yankili) e.connect(oda); return g; }
function yapay(o, f, len, v) { const t = A.currentTime, s = A.createBufferSource(), q = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; q.type = 'lowpass'; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(q); q.connect(g); g.connect(o); s.start(t, random() * .5); s.stop(t + len); }
const r = (a = .06) => 1 + (random() - .5) * 2 * a; let cosku = 0, sus = 0, davul = 0, alkisT = 0;
/** Olay sesi. e: ad, x: saha boyunca yer, g: sertlik, o: olayın kendisi */
export function play(e, x, g = .5, o = {}) {
  if (!ok()) return; const t = A.currentTime, cc = (k, v, h = r(), at = 0, y = x) => cal(k, to(y, v), 1, h, at) || at || yapay(to(y, v), 900, .08, .6);
  if (e === 'vur') { if (o.sut) { cc('sut', .55 + .55 * g, r(.05) * (.94 + .1 * g)); if (g > .85) cc('kumas', .5); } else cc('vur', .25 + .75 * g, r(.07) * (.94 + .14 * g)); }
  else if (e === 'dokun') cc('dokun', .14 + g * .7, r(.09)); else if (e === 'sek') cc('sek', min(.9, .06 + g / 11), r(.08)); else if (e === 'bant') cc('bant', min(1.1, .12 + g / 14), r(.08)); else if (e === 'tel') cc('tel', min(1, .15 + g / 18), r(.07)); else if (e === 'direk') { cc('direk', min(1.2, .4 + g / 16), r(.03)); tepki('ooo', .7, .12); }
  else if (e === 'file') cc('file', min(1.1, .3 + g / 18), r(.07)); else if (e === 'mudahale') { cc('dokun', .7); cc('govde', .4, 1.2); } else if (e === 'blok') { cc('govde', .7, 1.1); cc('vur', .4, 1.15); } else if (e === 'kay') cc('kay', .8, r(.08)); else if (e === 'dusme') { cc('dusme', .75, r(.08)); cc('kumas', .6); }
  else if (e === 'omuz') { cc('govde', .55 + min(.4, g * .15), r(.08)); cc('kumas', .6); if (g > 2) tepki('ooo', .3, .15); } else if (e === 'besli') { cc('kumas', .4); tepki('ooo', .65, .12); cal('alkis', trib, .35, r(.04), .9); } else if (e === 'calim') cc('kumas', .3, r(.1));
  else if (e === 'tut') { cc('tut', .85, r(.05)); if (g > 9) tepki('alkis', .3, .25); } else if (e === 'kurtar') { cc('tut', 1, 1.08); cc('kumas', .8); tepki('ooo', .75, .1); } else if (e === 'duduk') { const l = [[['dudukA', 0]], [['dudukB', 0]], [['dudukA', 0], ['dudukB', .55]], [['dudukA', 0], ['dudukA', .5], ['dudukC', 1.0]]][g] || []; for (const [k, a] of l) cal(k, to(undefined, .55), 1, 1, a); }
  else if (e === 'gol') { if (o.kisik) { tepki('alkis', .4, .1); return; } cal('gol', trib, 1.05, r(.03), .04); cosku = 1; davul = t + 3; } else if (e === 'ooo') tepki('ooo', .6, .05); else if (e === 'penol') { cal('gol', trib, .7, 1, .04); cosku = .7; } else if (e === 'penkac') tepki('ah', .9, .1); else if (e === 'faul') tepki('ah', .55, .08); else if (e === 'dugme') yapay(to(undefined, .12, 0), 3000, .03, .5);
}
/** Kalabalığın tek seferlik tepkisi; üst üste binmesin diye aralıklı */
function tepki(k, v, at) { const t = A.currentTime; if (t < sus) return; sus = t + (k === 'alkis' ? 4 : 1.6); cal(k, trib, v, r(.04), at); }
/** Her karede: threat 0..1 topun kaleye yakınlığı, live maç sürüyor mu, kal: kalabalığın büyüklüğü (çalışmada az) */
export function crowd(threat, live, dt, kal = 1) {
  if (!ok() || !dalga.ugultu0) return; const t = A.currentTime, set = (k, v, s) => dalga[k] && dalga[k].g.gain.setTargetAtTime(v * kal, t, s); cosku *= exp(-dt * .16); if (t - seen < .06) return; seen = t; const k = live ? 1 : .4;
  set('ugultu0', k * (.32 + .22 * threat), .35); set('heyecan0', k * min(1.3, .05 + .85 * threat ** 1.7 + cosku * .7), .28); if (!davul) davul = t + 8 + random() * 10; const d = live && t > davul && t < davul + 15; set('davul0', d ? .2 + .16 * threat + cosku * .15 : 0, d ? .9 : 1.4); if (t > davul + 15) davul = t + 14 + random() * 22;
}
/** Adımlar: her oyuncunun ayağı aldığı yola göre basar; kendi oyuncun belirgin, ötekiler kısık */
const yol = new Float32Array(10); export function steps(f, dt, me) { if (!ok() || f.ph !== 'oyun') return; for (let i = 0; i < 10; i++) { const p = f.p[i], v = Math.hypot(p.vx, p.vz); if (v < .8 || p.a === 'kay' || p.a === 'dus' || p.a === 'dal') { yol[i] = .5; continue; } yol[i] += v * dt / (.78 + v * .115); if (yol[i] < 1) continue; yol[i] -= 1; const u = abs(p.x - x0); if (i !== me && (u > 13 || random() < .35)) continue; cal(v > 4.6 ? 'kos' : 'yuru', to(p.x, (i === me ? .42 : .15) * min(1, .5 + v / 10), 0), 1, r(.09)); } }
