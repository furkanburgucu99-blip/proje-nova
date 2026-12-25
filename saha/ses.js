// Saha: sesler. Silah, mekanizma, adım ve çarpma sesleri gerçek kayıtlardır (ses.bin, CC0); kayıt inene dek yerlerini kısa bir yapay ses tutar.
// Her atış katmanlıdır: yakın patlama, uzak gürleme, avlunun yankısı. Ses saniyede 340 metre gider, mermi çatlağı önce gelir.
let A = null, out, room, noise, pos = [0, 0, 0], yaw = 0; export let level = .8;
const raw = new Map(), ready = new Map(), kinds = {}, SPEED = 340, rand = Math.random;
// 4 bit IMA ADPCM: telefonun çözücüsüne bağlı değil, küçük ve örnek örnek kesin
const ST = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IX = [-1, -1, -1, -1, 2, 4, 6, 8];
function decode(b, at, n) { const o = new Float32Array(n); let p = 0, i = 0; for (let k = 0; k < n; k++) { const x = b[at + (k >> 1)], c = k & 1 ? x >> 4 : x & 15, s = ST[i]; let v = s >> 3; if (c & 4) v += s; if (c & 2) v += s >> 1; if (c & 1) v += s >> 2; p += c & 8 ? -v : v; p = p > 32767 ? 32767 : p < -32768 ? -32768 : p; i += IX[c & 7]; i = i < 0 ? 0 : i > 88 ? 88 : i; o[k] = p / 32768; } return o; }
export async function load(url) {
  const b = new Uint8Array(await (await fetch(url)).arrayBuffer()), n = new DataView(b.buffer).getUint32(0, true), l = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
  for (const [name, sr, len, at] of l) { raw.set(name, [sr, decode(b, 4 + n + at, len)]); (kinds[name.replace(/\d+$/, '')] ||= []).push(name); await new Promise(r => setTimeout(r)); }
}
function buffer(name) { let b = ready.get(name); if (!b) { const r = raw.get(name); if (!r) return null; b = A.createBuffer(1, r[1].length, r[0]); b.getChannelData(0).set(r[1]); ready.set(name, b); } return b; }
const past = {}; function pick(kind) { const l = kinds[kind]; if (!l) return null; let i = rand() * l.length | 0; if (l.length > 1 && i === past[kind]) i = (i + 1) % l.length; past[kind] = i; return l[i]; }
/** Bir kayıt çalar. to: bağlanacağı yer, t: başlangıç, gain, rate */
function play(kind, to, t, gain = 1, rate = 1) { const n = pick(kind), b = n && buffer(n); if (!b) return null; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(to); s.start(t); return { s, g }; }

export function wake() {
  if (!A) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    const c = A.createDynamicsCompressor(); c.threshold.value = -12; c.knee.value = 8; c.ratio.value = 5; c.attack.value = .002; c.release.value = .12; const end = A.createGain(); end.gain.value = .82; out = A.createGain(); out.gain.value = level; out.connect(c); c.connect(end); end.connect(A.destination);
    noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
    // Avlu: beton duvarlardan birkaç ayrı dönüş, ardından kısa ve boğuk bir dağılma
    const n = A.sampleRate * .8 | 0, ir = A.createBuffer(2, n, A.sampleRate); for (let k = 0; k < 2; k++) { const e = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / A.sampleRate; y += ((rand() * 2 - 1) - y) * Math.max(.08, .5 - t * .9); e[i] = t < .03 ? 0 : y * .5 * Math.exp(-t / .16); } for (const [t, a] of k ? [[.061, .5], [.104, .42], [.148, .3], [.233, .16]] : [[.053, .5], [.118, .4], [.139, .32], [.251, .15]]) { const i0 = t * A.sampleRate | 0; for (let i = 0; i < 90; i++) e[i0 + i] += a * (rand() * 2 - 1) * (1 - i / 90); } }
    room = A.createConvolver(); room.buffer = ir; const g = A.createGain(); g.gain.value = .5; room.connect(g); g.connect(out);
  } if (A.state !== 'running') A.resume().catch(() => {});
}
export function volume(v) { level = v; if (out) out.gain.value = v; }
export function ear(p, y) { pos = p; yaw = y; }
// yere göre: uzaklıkla kısılır, havada tizini yitirir, duvar arkası boğulur; ses hızı kadar gecikir
function place(p, reach = 14, wall = false) { const g = A.createGain(); if (!p) { g.connect(out); return { g, d: 0, t: A.currentTime }; } const dx = p[0] - pos[0], dz = p[2] - pos[2], d = Math.hypot(dx, p[1] - pos[1], dz), side = d < .5 ? 0 : (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d, l = A.createBiquadFilter(); l.type = 'lowpass'; const back = d > .5 && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d > .25 ? .6 : 1; l.frequency.value = Math.max(500, 16000 / (1 + d * .06) * back * (wall ? .16 : 1)); g.gain.value = (wall ? .62 : 1) / (1 + Math.pow(d / reach, 1.7)); g.connect(l); if (A.createStereoPanner) { const s = A.createStereoPanner(); s.pan.value = side * .85; l.connect(s); s.connect(out); } else l.connect(out); return { g, d, t: A.currentTime + d / SPEED }; }
function hiss(to, t, len, type, f, f2, vol, q = .8) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b); b.connect(g); g.connect(to); s.start(t, rand() * .5); s.stop(t + len + .02); }
function tone(to, t, len, type, f, f2, vol) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + .02); }
const ok = () => A && A.state === 'running', KIND = ['tufek', 'pompa', 'keskin'];

let mine = null;
export function shot(w, p, wall) {
  if (!ok()) return; const { g, d, t } = place(p, 26, wall), far = p ? Math.min(1, Math.max(0, (d - 6) / 24)) : 0, r = .97 + rand() * .06, k = p ? 1 : .8; g.connect(room);
  const n = play(KIND[w], g, t, k * (1 - far * .75), r); if (p) play(KIND[w] + 'U', g, t, k * (.35 + far * 1.1), r);
  if (!n) { hiss(g, t, .015, 'highpass', 6500, 4200, .6 * k); hiss(g, t, .16, 'lowpass', 4000, 300, k); tone(g, t, .14, 'triangle', 220, 60, .8 * k); }
  if (p) return;
  // seri atışta önceki merminin kuyruğu çekilir, yenisi öne çıkar
  if (mine && t - mine.t < .3) mine.n.g.gain.setTargetAtTime(.22, t, .025); mine = n && { n, t };
  if (w === 0) hiss(g, t + .035, .02, 'bandpass', 3300 * r, 2700, .12, 5);
  if (w === 1) play('pompaCek', g, t + .3, .6); if (w === 2) play('mekanizma', g, t + .32, .55);
}
/** Yakından geçen mermi: ses hızını aşan merminin çatlağı ve arkasından ıslığı */
export function whiz(p) { if (!ok()) return; const { g, t } = place(p, 7); play('catlak', g, t, 1, .95 + rand() * .2); hiss(g, t + .008, .13, 'bandpass', 4200, 900, .3, 2.5); }
export function heart() { if (!ok()) return; const { g, t } = place(); tone(g, t, .1, 'sine', 70, 42, .5); tone(g, t + .17, .1, 'sine', 62, 38, .38); }
const FOOT = m => /sandik|palet|tahta/.test(m) ? 'adimTahta' : /sac|metal|varil|jenerator/.test(m) ? 'adimMetal' : 'adimBeton';
/** Adım. m: basılan malzeme, soft: çömelik, run: koşu */
export function step(p, m, soft, wall, run) { if (!ok()) return; const { g, d, t } = place(p, 9, wall); if (d > 26) return; const k = (p ? 1.25 : .3) * (soft ? .3 : run ? 1.25 : 1), r = .92 + rand() * .16; if (!play(FOOT(m || ''), g, t, k, r)) hiss(g, t, .07, 'lowpass', 1100, 180, k); hiss(g, t + .004, .05, 'bandpass', 2300 * r, 1300, k * .13, .7); if (run) hiss(g, t + .06, .09, 'bandpass', 900, 500, k * .05, .6); }
export function land(p, v) { if (!ok()) return; const { g, t } = place(p, 8), k = Math.min(.8, v / 12); play('dus', g, t, k * .7); play('adimBeton', g, t, k, .8); play('adimBeton', g, t + .035, k * .7, .9); }
export function slide(p) { if (ok()) { const { g, t } = place(p, 7); hiss(g, t, .5, 'bandpass', 1500, 500, p ? .45 : .28); hiss(g, t, .3, 'lowpass', 500, 160, .3); } }
/** Merminin çarptığı yer */
export function impact(p, m) { if (!ok()) return; const { g, d, t } = place(p, 6); if (d > 30) return; play(/sandik|palet|tahta/.test(m) ? 'tahta' : /sac|metal|varil|direk|jenerator/.test(m) ? 'metal' : 'tas', g, t, .7, .9 + rand() * .25); hiss(g, t, .03, 'highpass', 4000, 2600, .25); if (/sac|metal|varil|beton|duvar/.test(m) && rand() < .22) tone(g, t + .01, .25, 'sine', 3400 + rand() * 1500, 1300, .06); }
/** Kendi isabetinin duyurusu: gövdede ıslak tok ses, kafada miğferin çınlaması, öldürmede ağır vuruş */
export function hit(part, kill) { if (!ok()) return; const { g, t } = place(); if (part === 'kafa') { play('migfer', g, t, .75, 1.05); tone(g, t, .22, 'sine', 2750, 2600, .12); play('et', g, t, .5); } else { play('et', g, t, .8, .95 + rand() * .15); hiss(g, t, .018, 'highpass', 3800, 3000, .22); } if (kill) { play('etAgir', g, t + .03, 1, .85); tone(g, t + .03, .16, 'sine', 150, 55, .55); } }
/** Başkasına gelen mermi, uzaktan */
export function flesh(p, head) { if (!ok()) return; const { g, d, t } = place(p, 7); if (d < 24) { play('et', g, t, .7); if (head) play('migfer', g, t, .6); } }
/** Bana gelen mermi */
export function hurt(head) { if (!ok()) return; const { g, t } = place(); play('etAgir', g, t, .9); tone(g, t, .16, 'sine', 140, 52, .5); if (head) { play('migfer', g, t, .7, .8); tone(g, t + .02, .9, 'sine', 3100, 3000, .035); } }
export function shell(p, w) { if (!ok()) return; const { g, t } = place(p, 5); play('kovan', g, t, w === 1 ? .22 : .3, w === 1 ? .7 : 1.35 + rand() * .3); }
// Doldurma: gerçek mekanizma kayıtları animasyonun anlarına dizilir. Silah değişirse yarıda susar
let work = []; export function hush() { for (const n of work) try { n.s.stop(); } catch {} work = []; }
export function reload(w, all) { if (!ok()) return; hush(); const { g, t } = place(), q = (k, at, v = .7, r) => { const n = play(k, g, t + all * at, v, r); if (n) work.push(n); }; if (w === 2) { q('sarjorCikK', .14, .7); q('sarjorTakK', .5, .8); q('mekanizma', .68, .6, 1.1); } else { q('sarjorCik', .13, .75); q('sarjorTak', .5, .8); q('kurmaGeri', .72, .6, 1.1); q('kurmaIleri', .83, .65); } }
export function click(n) { if (!ok()) return; const { g, t } = place(); if (n === 'isaret') { tone(g, t, .09, 'sine', 940, 940, .16); tone(g, t + .08, .14, 'sine', 1250, 1250, .14); return; } const l = { fisek: ['fisek', .75], kapat: ['pompaCek', .7], sec: ['hazir', .6], bos: ['tetikBos', .7], nisan: ['ayar', .16] }[n]; if (l && !play(l[0], g, t, l[1])) hiss(g, t, .045, 'bandpass', 1800, 1400, .35, 4); }
export function horn(win) { if (!ok()) return; const { g, t } = place(); (win ? [392, 494, 587, 784] : [392, 370, 330, 262]).forEach((f, i) => tone(g, t + i * .15, .4, 'triangle', f, f, .22)); }
