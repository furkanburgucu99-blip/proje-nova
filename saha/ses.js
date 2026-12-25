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
let kulak = false; export const ear3 = v => { kulak = v; };
function place(p, reach = 14, wall = false) { const g = A.createGain(); if (!p) { g.connect(out); return { g, d: 0, t: A.currentTime }; } const dx = p[0] - pos[0], dz = p[2] - pos[2], d = Math.hypot(dx, p[1] - pos[1], dz), side = d < .5 ? 0 : (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d, l = A.createBiquadFilter(); l.type = 'lowpass'; const back = d > .5 && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d > .25 ? .6 : 1; l.frequency.value = Math.max(500, 16000 / (1 + d * .06) * back * (wall ? .16 : 1)); g.gain.value = (wall ? .62 : 1) / (1 + Math.pow(d / reach, 1.7)); g.connect(l); if (kulak && A.createPanner && d > .5) { const s = A.createPanner(), f = (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d, u = (p[1] - pos[1]) / d; s.panningModel = 'HRTF'; s.distanceModel = 'linear'; s.rolloffFactor = 0; if (s.positionX) { s.positionX.value = side; s.positionY.value = u; s.positionZ.value = f; } else s.setPosition(side, u, f); l.connect(s); s.connect(out); } else if (A.createStereoPanner) { const s = A.createStereoPanner(); s.pan.value = side * .85; l.connect(s); s.connect(out); } else l.connect(out); return { g, d, t: A.currentTime + d / SPEED }; }
function hiss(to, t, len, type, f, f2, vol, q = .8) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b); b.connect(g); g.connect(to); s.start(t, rand() * .5); s.stop(t + len + .02); }
function tone(to, t, len, type, f, f2, vol) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + .02); }
const ok = () => A && A.state === 'running', KIND = ['tufek', 'pompa', 'keskin', 'makineli', 'tabanca', , , 'keskin', 'tufek', 'tabanca'], PERDE = [1, 1, 1, 1, 1, 1, 1, 1.22, .84, .74];

let mine = null;
export function shot(w, p, wall) {
  if (!ok()) return; if (w === 5) return swing(p); const { g, d, t } = place(p, 26, wall), far = p ? Math.min(1, Math.max(0, (d - 6) / 24)) : 0, r = (.97 + rand() * .06) * PERDE[w], k = p ? 1 : .8; g.connect(room);
  const n = play(KIND[w], g, t, k * (1 - far * .75), r); if (p) play(KIND[w] + 'U', g, t, k * (.35 + far * 1.1), r);
  if (!n) { hiss(g, t, .015, 'highpass', 6500, 4200, .6 * k); hiss(g, t, .16, 'lowpass', 4000, 300, k); tone(g, t, .14, 'triangle', 220, 60, .8 * k); }
  if (w === 9) { play('tufek', g, t, k * .45 * (1 - far * .6), .8 * r); tone(g, t, .16, 'triangle', 170, 48, .6 * k); } if (w === 8) tone(g, t, .09, 'triangle', 130, 52, .4 * k);
  if (p) return;
  // seri atışta önceki merminin kuyruğu çekilir, yenisi öne çıkar
  if (mine && t - mine.t < .3) mine.n.g.gain.setTargetAtTime(.22, t, .025); mine = n && { n, t };
  if (w === 0 || w === 3 || w === 8) hiss(g, t + .035, .02, 'bandpass', 3300 * r, 2700, .12, 5);
  if (w === 1) play('pompaCek', g, t + .3, .6); if (w === 2) play('mekanizma', g, t + .32, .55);
}
/** Yakından geçen mermi: ses hızını aşan merminin çatlağı ve arkasından ıslığı */
export function whiz(p) { if (!ok()) return; const { g, t } = place(p, 7); play('catlak', g, t, 1, .95 + rand() * .2); hiss(g, t + .008, .13, 'bandpass', 4200, 900, .3, 2.5); }
export function heart() { if (!ok()) return; const { g, t } = place(); tone(g, t, .1, 'sine', 70, 42, .5); tone(g, t + .17, .1, 'sine', 62, 38, .38); }
const FOOT = m => /sandik|palet|tahta/.test(m) ? 'adimTahta' : /sac|metal|varil|jenerator/.test(m) ? 'adimMetal' : 'adimBeton';
/** Adım. m: basılan malzeme, soft: çömelik, run: koşu */
// Rakip adımı yakındaysa ortam sesi bir an geri çekilir; adım hiçbir odada örtülmez
let yol = null, kisik = 0, fabrika = false, harita = 0; const arka = () => { if (!yol) { yol = A.createGain(); yol.connect(out); } return yol; };
function cekil(t) { kisik = t; const q = arka().gain; q.cancelScheduledValues(t); q.setTargetAtTime(.3, t, .03); q.setTargetAtTime(1, t + .5, .5); }
export function step(p, m, soft, wall, run) { if (!ok()) return; const { g, d, t } = place(p, 9, wall); if (d > 26) return; if (p && !soft && d < 18) cekil(t); const x = (p || pos)[0];
  // fabrikada zemin yeri söyler: bahçede çim hışırtısı, içeride oda yankısı
  if (fabrika && m === 'zemin' && x < -9.8) { const k = (p ? 1.25 : .3) * (soft ? .3 : run ? 1.25 : 1); play('adimBeton', g, t, k * .95, .72 + rand() * .1); hiss(g, t, .13, 'bandpass', 3000, 1700, k * .5, .6); return; }
  // karda basış gıcırdar: iki kısa, tok hışırtı
  if (harita === 3 && m === 'zemin') { const k = (p ? 1.25 : .3) * (soft ? .3 : run ? 1.25 : 1), r = .9 + rand() * .2; play('adimBeton', g, t, k * .6, .62 * r); hiss(g, t, .07, 'bandpass', 1500 * r, 900, k * .75, 1.6); hiss(g, t + .06, .09, 'bandpass', 2500 * r, 1300, k * .55, 1.4); return; }
  if (fabrika && x > 4 && !wall) { const e = A.createGain(); e.gain.value = p ? .35 : .12; g.connect(e); e.connect(room); } const k = (p ? 1.25 : .3) * (soft ? .3 : run ? 1.25 : 1), r = .92 + rand() * .16; if (!play(FOOT(m || ''), g, t, k, r)) hiss(g, t, .07, 'lowpass', 1100, 180, k); hiss(g, t + .004, .05, 'bandpass', 2300 * r, 1300, k * .13, .7); if (run) hiss(g, t + .06, .09, 'bandpass', 900, 500, k * .05, .6); }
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
export function reload(w, all) { if (!ok()) return; hush(); const { g, t } = place(), q = (k, at, v = .7, r) => { const n = play(k, g, t + all * at, v, r); if (n) work.push(n); }; if (w === 2) { q('sarjorCikK', .14, .7); q('sarjorTakK', .5, .8); q('mekanizma', .68, .6, 1.1); } else if (w === 4 || w === 9) { q('sarjorCikT', .1, .8); q('sarjorTakT', .5, .85); q('surguT', .8, .8); } else { q('sarjorCik', .13, .75); q('sarjorTak', .5, .8); q('kurmaGeri', .72, .6, 1.1); q('kurmaIleri', .83, .65); } }
export function click(n) { if (!ok()) return; const { g, t } = place(); if (n === 'isaret') { tone(g, t, .09, 'sine', 940, 940, .16); tone(g, t + .08, .14, 'sine', 1250, 1250, .14); return; } const l = { fisek: ['fisek', .75], kapat: ['pompaCek', .7], sec: ['hazir', .6], bos: ['tetikBos', .7], nisan: ['ayar', .16] }[n]; if (l && !play(l[0], g, t, l[1])) hiss(g, t, .045, 'bandpass', 1800, 1400, .35, 4); }
/** Bıçağın savruluşu ve değmesi */
export function swing(p) { const { g, t } = place(p, 6); if (!play('savur', g, t, .4, .95 + rand() * .2)) hiss(g, t, .16, 'bandpass', 1400, 3200, .3, 1.2); }
export function slice(p) { if (!ok()) return; const { g, t } = place(p, 6); play('kes', g, t + .03, .8); play('et', g, t + .04, .6); }
export const draw = () => { if (ok()) { const { g, t } = place(); play('bicakCek', g, t, .45); } };
/** Patlama: yakında göğse vurur, uzakta boğuk gürler; dibinde kulak bir an çınlar */
export function boom(p, wall) { if (!ok()) return; const { g, d, t } = place(p, 30, wall), far = Math.min(1, d / 34); g.connect(room); play('patla', g, t, 1 - far * .55, .95 + rand() * .1); play('patlaU', g, t, .4 + far * .8, .9 + rand() * .1); for (let i = 0; i < 5; i++) hiss(g, t + .25 + rand() * .7, .04, 'bandpass', 2500 + rand() * 2500, 1500, .1, 3); if (d < 6) ring(.05, 1.1); }
const ring = (v, len) => { const { g, t } = place(); tone(g, t + .04, len, 'sine', 3900, 3850, v); };
/** Flaş: kuru bir çatlak; k kamaşmanın gücü, çınlama ona göre uzar */
export function flash(p, wall, k) { if (!ok()) return; const { g, t } = place(p, 26, wall); g.connect(room); play('flas', g, t, .95); hiss(g, t, .12, 'highpass', 3000, 1500, .5); if (k > .15) ring(.07 * k, 1 + 1.4 * k); }
export function smoke(p, wall) { if (!ok()) return; const { g, t } = place(p, 9, wall); play('sis', g, t, .8); hiss(g, t + .3, 2.6, 'bandpass', 3400, 1700, .22, .7); }
export function bounce(p, m) { if (!ok()) return; const { g, d, t } = place(p, 5); if (d < 22) play(/sac|metal|varil/.test(m) ? 'metal' : /sandik|palet|tahta/.test(m) ? 'tahta' : 'kovan', g, t, .45, .75 + rand() * .15); }
export function pin() { if (ok()) { const { g, t } = place(); play('ayar', g, t, .5, 1.3); play('savur', g, t + .03, .22, .8); } }
/** Öldürme serisi: her basamakta bir perde yükselir, beşten sonra sabit kalır */
export function medal(n) { if (!ok()) return; const { g, t } = place(), f = 440 * Math.pow(2, [0, 3, 5, 7, 10][Math.min(4, n - 1)] / 12); tone(g, t + .09, .22, 'sine', f, f, .13); tone(g, t + .16, .3, 'sine', f * 1.5, f * 1.5, .1); }
/** Öne geçme, geriye düşme, son saniyeler */
export function cue(k) { if (!ok()) return; const { g, t } = place(); ({ on: [523, 698], geri: [440, 349], son: [587, 587, 880], alan: [494, 659], bas: [392, 587] }[k] || []).forEach((f, i) => tone(g, t + i * .13, .26, 'triangle', f, f, .13)); }
// ---- Hava ve gerilim müziği ---- limanın uğultusu hep kısıktır; müzik yalnız maç kızışınca girer
let air = null, gull = 0; export function ambience(on, no) {
  harita = no; const fab = fabrika = no === 1;
  if (!ok()) return; if (!on) { if (air) { air.g.gain.setTargetAtTime(0, A.currentTime, .3); air.s.stop(A.currentTime + 2); air = null; } return; }
  if (!air) { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), l = A.createOscillator(), a = A.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = .7; f.type = 'lowpass'; f.frequency.value = 330; g.gain.value = 0; g.gain.setTargetAtTime(.055, A.currentTime, 1); l.frequency.value = .13; a.gain.value = .022; l.connect(a); a.connect(g.gain); s.connect(f); f.connect(g); g.connect(arka()); s.start(); l.start(); s.onended = () => l.stop(); air = { s, g }; gull = A.currentTime + 4; }
  // fabrika: her odanın kendi sesi vardır. Oyuncu gözü kapalı da nerede olduğunu bilir; hepsi ayak sesini örtmeyecek kadar kısıktır
  if (fab) {
    const now = A.currentTime, ic = pos[0] > 4, oda = !ic ? 0 : pos[2] > 6.45 ? 1 : pos[2] < -6.45 ? 2 : 3;   // dışarısı, yemekhane, üretim, lobi
    if (!air.f) {
      const o = A.createOscillator(), o2 = A.createOscillator(), f = A.createBiquadFilter(), h = air.f = A.createGain(); o.type = o2.type = 'triangle'; o.frequency.value = 50; o2.frequency.value = 100.6; f.type = 'lowpass'; f.frequency.value = 170; h.gain.value = 0; o.connect(f); o2.connect(f); f.connect(h); h.connect(arka()); o.start(); o2.start();
      const n = A.createBufferSource(), b = A.createBiquadFilter(), m = air.m = A.createGain(), t = A.createGain(), l = A.createOscillator(), la = A.createGain(); n.buffer = noise; n.loop = true; n.playbackRate.value = .55; b.type = 'bandpass'; b.frequency.value = 420; b.Q.value = 1.1; m.gain.value = 0; l.frequency.value = .37; la.gain.value = .35; l.connect(la); la.connect(t.gain); n.connect(b); b.connect(t); t.connect(m); m.connect(arka()); n.start(); l.start();
      air.s.addEventListener('ended', () => { for (const x of [o, o2, n, l]) x.stop(); });
    }
    air.f.gain.setTargetAtTime([.01, .012, .05, .02][oda], now, .5); air.m.gain.setTargetAtTime([0, .022, .004, .010][oda], now, .5); air.g.gain.setTargetAtTime(oda ? .03 : .038, now, .5);
    if (now > gull && now - kisik > 1.5) {
      const k = rand(), n = 2 + rand() * 3 | 0; gull = now + (oda ? 4 + rand() * 7 : 3 + rand() * 6);
      if (!oda) { const { g, t } = place([-14 - rand() * 6, 5, pos[2] + (rand() - .5) * 26], 9); for (let i = 0; i < n + 2; i++) { const f = 3300 + rand() * 1100; tone(g, t + i * .13 + rand() * .04, .07, 'sine', f, f * (rand() < .5 ? .78 : 1.2), .05); } }   // serçe
      else if (oda === 1) { const { g, t } = place([6 + rand() * 10, 1, 9 + rand() * 12], 6); if (k < .7) for (let i = 0; i < n; i++) tone(g, t + i * (.09 + rand() * .2), .09, 'sine', 2700 + rand() * 1500, 2600, .035); else hiss(g, t, .9, 'bandpass', 3600, 2500, .05, .8); }   // çatal bıçak, kahve makinesi
      else { const { g, t } = place([8 + rand() * 9, 3, -10 - rand() * 12], 7); if (k < .35) for (let i = 0; i < n; i++) hiss(g, t + i * .34, .2, 'bandpass', 2300, 1700, .13, 5); else if (k < .65) play('metal', g, t, .24, .5 + rand() * .3); else if (k < .85) { tone(g, t, 1.5, 'triangle', 150, 176, .05); hiss(g, t, 1.5, 'bandpass', 620, 760, .05, 4); } else for (let i = 0; i < 3; i++) tone(g, t + i * .5, .2, 'square', 1040, 1040, .012); }   // havalı tabanca, sac, vinç, forklift
    }
    return;
  }
  // kasaba: serçe, güvercin, uzakta çan. gar: rüzgâr, karga, uzakta tren düdüğü; salonun içi sessizdir
  if (no > 1) {
    const now = A.currentTime, ic = no === 3 && Math.abs(pos[0]) < 5 && Math.abs(pos[2]) < 5.5; air.g.gain.setTargetAtTime(no === 3 ? ic ? .022 : .07 : .03, now, .5); if (now < gull || now - kisik < 1.5) return; const k = rand(), n = 2 + rand() * 3 | 0; gull = now + 5 + rand() * 9;
    const { g, t } = place([pos[0] + (rand() - .5) * 46, 9, pos[2] + (rand() - .5) * 46], 12);
    if (no === 2) { if (k < .6) for (let i = 0; i < n + 2; i++) { const f = 3200 + rand() * 1200; tone(g, t + i * .14 + rand() * .05, .07, 'sine', f, f * (rand() < .5 ? .78 : 1.2), .06); } else if (k < .88) for (let i = 0; i < 3; i++) tone(g, t + i * .42, .3, 'sine', 430, i === 1 ? 520 : 400, .07); else for (const [f, a] of [[392, .09], [787, .05], [1180, .025]]) tone(g, t, 2.6, 'sine', f, f, a); }
    else if (k < .45) hiss(g, t, 2.6, 'bandpass', 480, 900, .16, 3); else if (k < .8) for (let i = 0; i < n; i++) { tone(g, t + i * .36, .2, 'sawtooth', 620, 470, .035); hiss(g, t + i * .36, .2, 'bandpass', 1300, 950, .09, 3); } else for (const f of [311, 370, 466]) { tone(g, t, .5, 'triangle', f, f, .05); tone(g, t + .7, 1.5, 'triangle', f, f * .985, .05); }
    return;
  }
  if (A.currentTime > gull) { gull = A.currentTime + 11 + rand() * 16; const { g, t } = place([pos[0] + (rand() - .5) * 60, 22, pos[2] + (rand() - .5) * 60], 16); play('marti', g, t, .32, .92 + rand() * .16); }
}
let tune = null, beat = 0, stepN = 0, muz = .6; export const music = v => { muz = v; if (tune) tune.gain.value = v; };
/** Her karede çağrılır. k 0: sus, 1: en gergin. Vuruşlar yarım saniye önceden dizilir */
export function tense(k) {
  if (!ok()) return; if (!k || !muz) { beat = 0; return; } if (!tune) { tune = A.createGain(); tune.gain.value = muz; tune.connect(out); } if (beat < A.currentTime) { beat = A.currentTime + .05; stepN = 0; }
  while (beat < A.currentTime + .3) { const n = stepN++ % 32, t = beat, f = [73.4, 73.4, 87.3, 65.4][n >> 3], a = .12 + .1 * k; if (n % 2 === 0 || k > .7) { const o = A.createOscillator(), l = A.createBiquadFilter(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.value = n % 8 === 6 ? f * 1.5 : f; l.type = 'lowpass'; l.frequency.setValueAtTime(260 + 520 * k, t); l.frequency.exponentialRampToValueAtTime(120, t + .16); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + .19); o.connect(l); l.connect(g); g.connect(tune); o.start(t); o.stop(t + .2); } if (n % 8 === 0 || k > .5 && n % 8 === 4) tone(tune, t, .16, 'sine', 105, 44, .26 + .1 * k); if (k > .4 && n % 4 === 2) hiss(tune, t, .035, 'highpass', 7000, 5000, .05 * k); beat += 60 / 118 / 4; }
}
export function horn(win) { if (!ok()) return; const { g, t } = place(); (win ? [392, 494, 587, 784] : [392, 370, 330, 262]).forEach((f, i) => tone(g, t + i * .15, .4, 'triangle', f, f, .22)); }
