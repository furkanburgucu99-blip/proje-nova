// Saha: sesler. Silah, mekanizma, adım ve çarpma sesleri gerçek kayıtlardır (ses.bin, CC0); kayıt inene dek yerlerini kısa bir yapay ses tutar.
// Her atış katmanlıdır: yakın patlama, uzak gürleme, avlunun yankısı. Ses saniyede 340 metre gider, mermi çatlağı önce gelir.
let A = null, acik, gAcik, gKucuk, gSalon, fizik = null, odaT = -9, ici = 0, out, pat, kis, fil, room, noise, pos = [0, 0, 0], yaw = 0; export let level = .8;
const raw = new Map(), ready = new Map(), peak = new Map(), kinds = {}, SPEED = 340, rand = Math.random;
// 4 bit IMA ADPCM: telefonun çözücüsüne bağlı değil, küçük ve örnek örnek kesin
const ST = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IX = [-1, -1, -1, -1, 2, 4, 6, 8];
function decode(b, at, n) { const o = new Float32Array(n); let p = 0, i = 0; for (let k = 0; k < n; k++) { const x = b[at + (k >> 1)], c = k & 1 ? x >> 4 : x & 15, s = ST[i]; let v = s >> 3; if (c & 4) v += s; if (c & 2) v += s >> 1; if (c & 1) v += s >> 2; p += c & 8 ? -v : v; p = p > 32767 ? 32767 : p < -32768 ? -32768 : p; i += IX[c & 7]; i = i < 0 ? 0 : i > 88 ? 88 : i; o[k] = p / 32768; } return o; }
export async function load(url, on = '') {
  const b = new Uint8Array(await (await fetch(url)).arrayBuffer()), n = new DataView(b.buffer).getUint32(0, true), l = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
  for (const [ad, sr, len, at] of l) { const name = on + ad; const x = decode(b, 4 + n + at, len); let m = 0, k = 0; for (let i = 0; i < len; i++) { const v = Math.abs(x[i]); if (v > m) { m = v; k = i; } } raw.set(name, [sr, x]); peak.set(name, k / sr); (kinds[name.replace(/\d+$/, '')] ||= []).push(name); await new Promise(r => setTimeout(r)); }
}
function buffer(name) { let b = ready.get(name); if (!b) { const r = raw.get(name); if (!r) return null; b = A.createBuffer(1, r[1].length, r[0]); b.getChannelData(0).set(r[1]); ready.set(name, b); } return b; }
const past = {}; function pick(kind) { const l = kinds[kind]; if (!l) return null; let i = rand() * l.length | 0; if (l.length > 1 && i === past[kind]) i = (i + 1) % l.length; past[kind] = i; return l[i]; }
/** Biten ses zincirden ayrılır; bir yerin bütün sesleri bitince o yerin süzgeci ve yönü de. Yoksa çatışmada binlerce ölü düğüm birikir, ses motorunun yükü süreyle büyür ve görüntüyü takar */
function birak(s, g, to) { to.kalan = (to.kalan || 0) + 1; s.onended = () => { g.disconnect(); if (!--to.kalan && to.son) { to.disconnect(); to.son.disconnect(); if (to.yan) to.yan.disconnect(); } }; }
/** Bir kayıt çalar. to: bağlanacağı yer, t: başlangıç, gain, rate */
function play(kind, to, t, gain = 1, rate = 1) { const n = pick(kind), b = n && buffer(n); if (!b) return null; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(to); s.start(t); birak(s, g, to); return { s, g }; }
/** Kaydın en güçlü anı 'an' zamanına denk gelir: şarjörün oturduğu tık, elin oturduğu kareyle aynı anda duyulur */
function tam(kind, to, an, gain, rate = 1) { const n = pick(kind), b = n && buffer(n); if (!b) return null; const s = A.createBufferSource(), g = A.createGain(), t = an - peak.get(n) / rate, now = A.currentTime; s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(to); s.start(Math.max(t, now), Math.max(0, now - t) * rate); birak(s, g, to); return { s, g }; }

/** Ses düzeneğini kurar (çeyrek saniye sürer). Yükleme ekranında çağrılır; ses yine ilk dokunuşta açılır */
export function kur() {
  if (!A) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    const c = A.createDynamicsCompressor(); c.threshold.value = -12; c.knee.value = 8; c.ratio.value = 5; c.attack.value = .002; c.release.value = .12; const end = A.createGain(); end.gain.value = .82; out = A.createGain(); out.gain.value = level; fil = A.createBiquadFilter(); fil.type = 'lowpass'; fil.frequency.value = 20000; fil.Q.value = .3; kis = A.createGain(); out.connect(kis); kis.connect(fil); fil.connect(c);
    // kurulan bombanın patlaması kendi yolundan çıkar: genel sıkıştırıcı onu tüfekle aynı boya indirmesin; yumuşak doyum tepeyi 0,95'te tutar
    { const y = new Float32Array(1025), w = A.createWaveShaper(); for (let i = 0; i < 1025; i++) y[i] = .95 * Math.tanh(1.7 * (i / 512 - 1)); w.curve = y; pat = A.createGain(); pat.gain.value = level; pat.connect(w); w.connect(A.destination); }
    c.connect(end); end.connect(A.destination);
    noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
    // Avlu: beton duvarlardan birkaç ayrı dönüş, ardından kısa ve boğuk bir dağılma
    const n = A.sampleRate * .8 | 0, ir = A.createBuffer(2, n, A.sampleRate); for (let k = 0; k < 2; k++) { const e = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / A.sampleRate; y += ((rand() * 2 - 1) - y) * Math.max(.08, .5 - t * .9); e[i] = t < .03 ? 0 : y * .5 * Math.exp(-t / .16); } for (const [t, a] of k ? [[.061, .5], [.104, .42], [.148, .3], [.233, .16]] : [[.053, .5], [.118, .4], [.139, .32], [.251, .15]]) { const i0 = t * A.sampleRate | 0; for (let i = 0; i < 90; i++) e[i0 + i] += a * (rand() * 2 - 1) * (1 - i / 90); } }
    room = A.createGain(); acik = A.createConvolver(); acik.buffer = ir; gAcik = A.createGain(); gAcik.gain.value = .5; room.connect(acik); acik.connect(gAcik); gAcik.connect(out);
    // Kapalı yerin iki yankısı: küçük oda kısa ve parlak, salon uzun ve koyu. Bulunulan yere göre aralarında geçilir
    const yanki = (sn, son, koyu, donus) => { const n = A.sampleRate * sn | 0, b = A.createBuffer(2, n, A.sampleRate); for (let k = 0; k < 2; k++) { const e = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / A.sampleRate; y += ((rand() * 2 - 1) - y) * Math.max(.06, koyu - t * koyu * .8); e[i] = t < .004 ? 0 : y * Math.exp(-t / son) * .55; } for (const [t, a] of donus) { const i0 = (t + k * .0017) * A.sampleRate | 0; for (let i = 0; i < 60 && i0 + i < n; i++) e[i0 + i] += a * (rand() * 2 - 1) * (1 - i / 60); } } const c = A.createConvolver(), g = A.createGain(); c.buffer = b; g.gain.value = 0; room.connect(c); c.connect(g); g.connect(out); return g; };
    gKucuk = yanki(.45, .085, .62, [[.009, .5], [.016, .42], [.027, .3]]); gSalon = yanki(1.3, .27, .42, [[.021, .4], [.038, .34], [.061, .26], [.09, .18]]);
  }
}
export function wake() { kur(); if (A && A.state !== 'running') A.resume().catch(() => {}); }
export function volume(v) { level = v; if (out) out.gain.value = pat.gain.value = v; }
export function ear(p, y) { pos = p; yaw = y; if (!fizik || !A || A.currentTime - odaT < .25) return; odaT = A.currentTime; const o = fizik.oda(p), b = Math.min(1, Math.max(0, (o.boy - 2.5) / 5)); ici = o.ic; const q = (g, v) => g.gain.setTargetAtTime(v, odaT, .12); q(gAcik, o.ic ? .1 : .5); q(gKucuk, o.ic * (1 - b) * .6); q(gSalon, o.ic * b * .62); }
/** Sesin yolunu hesaplayan işlevler oyundan gelir (oyun.js: engel, dolas, oda) */
export const baglan = f => { fizik = f; };
/** Görünmeyen ses: bir kısmı duvarı aşar, bir kısmı açıklıktan dolaşır. Duyulan yön, kulağa daha çok ses getiren yolundur */
function yol3(p) { const e = fizik.engel(pos, p), d = Math.hypot(p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]); if (e < .25) return { p, e: 0, d }; const y = d < 32 && fizik.dolas(pos, p, A.currentTime); if (!y || y.d > d * 2.2 + 5) return { p, e, d }; return { p: y.p, e: Math.min(e, .45), d: Math.min(y.d, d * 1.45 + 1) }; }
// yere göre: uzaklıkla kısılır, havada tizini yitirir, duvar arkası boğulur; ses hızı kadar gecikir
let kulak = false; export const ear3 = v => { kulak = v; };
function place(p, reach = 14, wall = false, cik = out, taban = 500) { const g = A.createGain(); if (!p) { g.connect(cik); g.son = g; return { g, d: 0, t: A.currentTime }; } const Y = wall && fizik ? yol3(p) : null, e = Y ? Y.e : wall ? 1 : 0; if (Y) p = Y.p; const dx = p[0] - pos[0], dz = p[2] - pos[2], u0 = Math.hypot(dx, p[1] - pos[1], dz) || .01, d = Y ? Y.d : u0, side = d < .5 ? 0 : (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / u0, l = A.createBiquadFilter(); l.type = 'lowpass'; const back = d > .5 && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / u0 > .25 ? .6 : 1; l.frequency.value = Math.max(taban, 16000 / (1 + d * .06) * back * (1 - .84 * e)); g.gain.value = (1 - .38 * e) / (1 + Math.pow(d / reach, 1.7)); g.connect(l); if (kulak && A.createPanner && d > .5) { const s = A.createPanner(), f = (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / u0, u = (p[1] - pos[1]) / u0; s.panningModel = 'HRTF'; s.distanceModel = 'linear'; s.rolloffFactor = 0; if (s.positionX) { s.positionX.value = side; s.positionY.value = u; s.positionZ.value = f; } else s.setPosition(side, u, f); l.connect(s); s.connect(cik); g.son = s; } else if (A.createStereoPanner) { const s = A.createStereoPanner(); s.pan.value = side * .85; l.connect(s); s.connect(cik); g.son = s; } else { l.connect(cik); g.son = l; } return { g, d, t: A.currentTime + d / SPEED }; }
function hiss(to, t, len, type, f, f2, vol, q = .8) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b); b.connect(g); g.connect(to); s.start(t, rand() * .5); s.stop(t + len + .02); birak(s, g, to); }
function tone(to, t, len, type, f, f2, vol) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + .02); birak(o, g, to); }
const ok = () => A && A.state === 'running', KIND = ['tufek', 'pompa', 'keskin', 'makineli', 'tabanca', , , 'keskin', 'tufek', 'tabanca'], PERDE = [1, 1, 1, 1, 1, 1, 1, 1.22, .84, .74];

let mine = null;
export function shot(w, p, wall) {
  if (!ok()) return; if (w === 5) return swing(p); const { g, d, t } = place(p, 26, wall), far = p ? Math.min(1, Math.max(0, (d - 6) / 24)) : 0, r = (.97 + rand() * .06) * PERDE[w], k = p ? 1 : .8; g.connect(room);
  const n = play(KIND[w], g, t, k * (1 - far * .75), r); if (p) play(KIND[w] + 'U', g, t, k * (.35 + far * 1.1), r);
  if (!n) { hiss(g, t, .015, 'highpass', 6500, 4200, .6 * k); hiss(g, t, .16, 'lowpass', 4000, 300, k); tone(g, t, .14, 'triangle', 220, 60, .8 * k); }
  // kısa namlu kaydı ince kalıyordu (tüfekten 10 dB kısık): gövdesi ayrı katmanla dolar
  if (w === 3 || w === 4) { play('tufek', g, t + .002, k * (w === 3 ? .55 : .6) * (1 - far * .5), (w === 3 ? 1.3 : 1.42) * r); tone(g, t, .11, 'triangle', 205 * r, 64, .55 * k); }
  if (w === 9) { play('tufek', g, t, k * .45 * (1 - far * .6), .8 * r); tone(g, t, .16, 'triangle', 170, 48, .6 * k); } if (w === 8) tone(g, t, .09, 'triangle', 130, 52, .4 * k);
  if (p) return;
  // seri atışta önceki merminin kuyruğu çekilir, yenisi öne çıkar
  if (mine && t - mine.t < .3) mine.n.g.gain.setTargetAtTime(.22, t, .025); mine = n && { n, t };
  if (w === 0 || w === 3 || w === 8) hiss(g, t + .035, .02, 'bandpass', 3300 * r, 2700, .12, 5);
  if (w === 1) play('pompaCek', g, t + .3, .6); if (w === 2) play('surgu', g, t + .32, .6);
}
/** Yakından geçen mermi: ses hızını aşan merminin çatlağı ve arkasından ıslığı */
export function whiz(p) { if (!ok()) return; const { g, t } = place(p, 7); play('catlak', g, t, 1, .95 + rand() * .2); hiss(g, t + .008, .13, 'bandpass', 4200, 900, .3, 2.5); }
export function heart() { if (!ok()) return; const { g, t } = place(); tone(g, t, .1, 'sine', 70, 42, .5); tone(g, t + .17, .1, 'sine', 62, 38, .38); }
// Zemin → kayıt. y: yürüyüş, k: koşu; kaydı olmayan yürüyüş, koşu kaydının yumuşağıdır
const YER = { zemin: ['yBeton', 'kBeton'], tahta: ['yTahta', 'kTahta'], metal: ['yMetal', 'yMetal'], fayans: ['kFayans', 'kFayans'], toprak: ['kToprak', 'kToprak'], kar: ['yKar', 'kKar'] };
const yer = (m, x, z) => /sandik|palet|tahta/.test(m) ? 'tahta' : /sac|metal|varil|jenerator/.test(m) ? 'metal' : fabrika && m === 'zemin' ? x < -9.8 ? 'toprak' : x > 4 ? 'fayans' : 'zemin' : harita === 3 ? m === 'zemin' ? 'kar' : Math.abs(x) < 5 && Math.abs(z) < 5.5 ? 'fayans' : 'zemin' : 'zemin';
/** Adım. m: basılan malzeme, soft: çömelik, run: koşu */
// Rakip adımı yakındaysa ortam sesi bir an geri çekilir; adım hiçbir odada örtülmez
let yol = null, kisik = 0, fabrika = false, harita = 0; const arka = () => { if (!yol) { yol = A.createGain(); yol.connect(out); } return yol; };
function cekil(t) { kisik = t; const q = arka().gain; q.cancelScheduledValues(t); q.setTargetAtTime(.3, t, .03); q.setTargetAtTime(1, t + .5, .5); }
export function step(p, m, soft, wall, run) {
  if (!ok()) return; const { g, d, t } = place(p, 9, wall); if (d > 26) return; if (p && !soft && d < 18) cekil(t); const q = p || pos, y = yer(m || '', q[0], q[2]), k = (p ? 1.25 : .28) * (soft ? .26 : run ? 1.25 : .9), r = (soft ? .9 : 1) * (.95 + rand() * .1);
  // oda yankısı: içeride basış duvarlardan döner
  if (fizik && ici) { const e = A.createGain(); e.gain.value = p ? .34 : .16; g.connect(e); e.connect(room); g.yan = e; } else if (y === 'fayans' && !wall) { const e = A.createGain(); e.gain.value = p ? .3 : .12; g.connect(e); e.connect(room); g.yan = e; }
  const n = play(YER[y][run ? 1 : 0], g, t, k, r); if (!n) { hiss(g, t, .07, 'lowpass', 1100, 180, k); return; }
  // çömelince topuk değil taban basar: tiz ses kaybolur. Koşarken kumaş ve teçhizat da duyulur
  if (soft) { const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; n.g.disconnect(); n.g.connect(f); f.connect(g); }
  else if (d < 14) { play('kumas', g, t + .02 + rand() * .03, k * (run ? .55 : .28), .9 + rand() * .2); if (run || rand() < .4) play('techizat', g, t + .03 + rand() * .04, k * (run ? .5 : .16), .88 + rand() * .24); }
}
export function land(p, v) { if (!ok()) return; const { g, t } = place(p, 8), k = Math.min(1, v / 9), q = p || pos, y = yer('zemin', q[0], q[2]); play('inis', g, t, k * .8, .95 + rand() * .1); if (y !== 'zemin') play(YER[y][1], g, t, k * .7, .85); play('techizat', g, t + .03, k * .7); }
/** Vurulan yere yığılır: ses, bedenin yere değdiği anda (kare hesabı: yaklaşık 0,45 sn) */
export function fall(p, own) { if (!ok()) return; const { g, d, t } = place(p, 9); if (d > 30) return; if (!own) play('olum', g, t + .02, .5, .92 + rand() * .16); play('dus', g, t + .42, own ? .5 : .9, .94 + rand() * .12); }
export function slide(p) { if (ok()) { const { g, t } = place(p, 7); hiss(g, t, .5, 'bandpass', 1500, 500, p ? .45 : .28); hiss(g, t, .3, 'lowpass', 500, 160, .3); } }
/** Merminin çarptığı yer */
export function impact(p, m) { if (!ok()) return; const { g, d, t } = place(p, 6); if (d > 30) return; { const w = /sandik|palet|tahta/.test(m), i = /sac|metal|varil|direk|jenerator/.test(m); play(w ? 'tahta' : i ? 'metal' : 'tas', g, t, .7, .9 + rand() * .25); if (!w && !i && d < 14) play('moloz', g, t + .05, .4, 1 + rand() * .4); if (!w && rand() < .3) play('sek', g, t + .015, .55, .85 + rand() * .4); } hiss(g, t, .03, 'highpass', 4000, 2600, .25); }
/** Kendi isabetinin duyurusu: gövdede ıslak tok ses, kafada miğferin çınlaması, öldürmede ağır vuruş */
export function hit(part, kill) { if (!ok()) return; const { g, t } = place(); if (part === 'kafa') { play('migfer', g, t, .75, 1.05); tone(g, t, .22, 'sine', 2750, 2600, .12); play('et', g, t, .5); } else { play('et', g, t, .8, .95 + rand() * .15); hiss(g, t, .018, 'highpass', 3800, 3000, .22); } if (kill) { play('etAgir', g, t + .03, 1, .85); tone(g, t + .03, .16, 'sine', 150, 55, .55); } }
/** Başkasına gelen mermi, uzaktan */
let inle = 0; const aci = (g, t, v, r) => { if (t - inle < .7) return; inle = t; play('aci', g, t + .03, v, r + rand() * .12); };
export function flesh(p, head) { if (!ok()) return; const { g, d, t } = place(p, 7); if (d < 24) { play('et', g, t, .7); if (head) play('migfer', g, t, .6); else aci(g, t, .4, .95); } }
/** Bana gelen mermi */
export function hurt(head) { if (!ok()) return; const { g, t } = place(); play('etAgir', g, t, .9); tone(g, t, .16, 'sine', 140, 52, .5); aci(g, t, .38, .9); if (head) { play('migfer', g, t, .7, .8); tone(g, t + .02, .9, 'sine', 3100, 3000, .035); } }
export function shell(p, w) { if (!ok()) return; const { g, t } = place(p, 5); const kar = harita === 3; if (kar) return; const q = p || pos, z = yer('zemin', q[0], q[2]); if (z !== 'zemin') play(YER[z][1], g, t + .012, .13, 1.6); play('kovan', g, t, w === 1 ? .3 : .42, w === 1 ? .62 : w === 4 ? 1.1 + rand() * .15 : .92 + rand() * .16); }
// Doldurma: her silahın kendi kaydı vardır; tıkın en güçlü anı elin hareketine oturur (gorunum.js'teki oranlar). Silah değişirse yarıda susar
/** Kendi soluğun: koşudan sonra duyulur, adım seslerinin altında kalır. al: soluk alma mı, k: 0-1, hiz: soluk/dakika */
export function nefes(al, k, hiz) { if (!ok()) return; const t = A.currentTime, u = 60 / hiz * (al ? .38 : .46), g = A.createGain(); g.connect(out); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime((al ? .040 : .055) * k, t + u * (al ? .55 : .22)); g.gain.linearRampToValueAtTime(.0001, t + u); for (const [f, q, v] of al ? [[1500, 1.1, 1], [3100, 1.6, .5]] : [[720, 1.2, 1], [1650, 1.5, .55]]) { const s = A.createBufferSource(), b = A.createBiquadFilter(), h = A.createGain(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f * (al ? .85 : 1.12), t); b.frequency.linearRampToValueAtTime(f * (al ? 1.15 : .8), t + u); h.gain.value = v; s.connect(b); b.connect(h); h.connect(g); s.loop = true; s.start(t, rand() * .5); s.stop(t + u + .02); } }
/** Kendi kalbin: çok yüksek nabızda ya da ağır yaralıyken. Bomba geriliminin kalbi çalıyorsa susar */
export function nabiz(k) { if (!ok() || ger) return; const t = A.currentTime; tone(out, t, .12, 'sine', 78, 44, .16 * k); tone(out, t + .15, .09, 'sine', 66, 40, .10 * k); }
let work = []; export function hush() { for (const n of work) try { n.s.stop(); } catch {} work = []; }
const TAKIM = { 0: ['A', 1], 3: ['S', 1.04], 7: ['S', .92], 8: ['M', .94], 4: ['T', 1], 9: ['G', 1], 2: ['M', 1.05] };
export function reload(w, all) {
  if (!ok()) return; hush(); const { g, t } = place(); g.gain.value = .5; const [k, r] = TAKIM[w] || TAKIM[0], q = (n, at, v, e = r) => { const x = tam(n, g, t + all * at, v, e * (.98 + rand() * .04)); if (x) work.push(x); };
  q('kaldir', .04, .6, 1); q('cik' + k, .15, 1); q('kumas', .3, .9, 1); q('tak' + k, .5, 1.1); if (w === 8) q('vurM', .57, .8);
  if (w === 2) { const n = play('surgu', g, t + all * .69, .8, 1); if (n) work.push(n); } else if (w === 4 || w === 9) q('ileri' + k, .84, 1.1); else { q('geri' + k, .74, .9); q('ileri' + k, .85, 1); }
}
export function click(n) { if (!ok()) return; const { g, t } = place(); if (n === 'isaret') { tone(g, t, .09, 'sine', 940, 940, .16); tone(g, t + .08, .14, 'sine', 1250, 1250, .14); return; } const l = { fisek: ['fisek', .9], kapat: ['pompaCek', .7], sec: ['ele', .55], bos: ['tetikBos', .7], nisan: ['kaldir', .4], mod: ['hazir', .6] }[n]; if (l && !play(l[0], g, t, l[1])) hiss(g, t, .045, 'bandpass', 1800, 1400, .35, 4); }
/** Bıçağın savruluşu ve değmesi */
export function swing(p) { const { g, t } = place(p, 6); if (!play('savur', g, t, .4, .95 + rand() * .2)) hiss(g, t, .16, 'bandpass', 1400, 3200, .3, 1.2); }
export function slice(p) { if (!ok()) return; const { g, t } = place(p, 6); play('kes', g, t + .03, .8); play('et', g, t + .04, .6); }
export const draw = () => { if (ok()) { const { g, t } = place(); play('bicakCek', g, t, .45); } };
/** Patlama: yakında göğse vurur, uzakta boğuk gürler; dibinde kulak bir an çınlar */
export function boom(p, wall) { if (!ok()) return; const { g, d, t } = place(p, 30, wall), far = Math.min(1, d / 34); g.connect(room); play('patla', g, t, 1 - far * .55, .95 + rand() * .1); play('patlaU', g, t, .4 + far * .8, .9 + rand() * .1); if (d < 18) for (let i = 0; i < 3; i++) play('moloz', g, t + .5 + i * .22 + rand() * .15, .5, .8 + rand() * .4); if (d < 6) ring(.05, 1.1); }
const ring = (v, len) => { const { g, t } = place(); tone(g, t + .04, len, 'sine', 3900, 3850, v); };
/** Flaş: kuru bir çatlak; k kamaşmanın gücü, çınlama ona göre uzar */
export function flash(p, wall, k) { if (!ok()) return; const { g, t } = place(p, 26, wall); g.connect(room); play('flas', g, t, .95); hiss(g, t, .12, 'highpass', 3000, 1500, .5); if (k > .15) ring(.07 * k, 1 + 1.4 * k); }
export function smoke(p, wall) { if (!ok()) return; const { g, t } = place(p, 9, wall); play('ayar', g, t, .6, .8); play('sis', g, t, .9); hiss(g, t + .1, 5, 'bandpass', 4200, 2100, .16, .6); }
export function bounce(p, m) { if (!ok()) return; const { g, d, t } = place(p, 5); if (d < 22) { if (/sac|metal|varil/.test(m)) play('metal', g, t, .35, .7 + rand() * .15); if (/sandik|palet|tahta/.test(m)) play('tahta', g, t, .35, .7); const kar = harita === 3 && m === 'zemin'; play('sekme', g, t, kar ? .25 : .75, (kar ? .7 : .95) + rand() * .12); } }
// ---- Bomba: kurma, imha, geri sayım, patlama ---- kayıtlar yalnız bomba modunda iner (bomba.bin)
let bombaY = null; export const bombaYukle = () => { bombaY ||= load('saha/bomba.bin?v=1').catch(() => { setTimeout(() => { bombaY = null; }, 15e3); }); };
// Adımlar [saniye, kayıt, düzey, tuş]: her biri kendi anında, işi yapanın o andaki yerinden çalar. İş yarıda kalırsa kalan adımlar hiç duyulmaz, rakip bunu da anlar
export const ADIM = {
  kur: [[0, 'bCirt', .6], [.42, 'bKapak', .8], [.85, 'bTus', .8, 0], [1.08, 'bTus', .8, 4], [1.27, 'bTus', .8, 2], [1.5, 'bTus', .8, 7], [1.67, 'bTus', .8, 5], [1.84, 'bTus', .8, 9], [2.02, 'bTus', .8, 11], [2.34, 'bSalter', .95], [2.62, 'bServo', .7], [2.86, 'bTus', .8, 12]],
  imha: [[0, 'bKapak', .85], [.45, 'bCirt', .5], [.95, 'bVida', .8], [1.75, 'bVida', .8], [2.5, 'bCek', .7], [3.05, 'bPense', .7], [3.5, 'bKes', 1], [3.56, 'bArk', .5], [4.1, 'bCek', .6], [4.55, 'bPense', .7], [4.95, 'bKes', 1], [5.02, 'bArk', .6], [5.45, 'bTus', .8, 3], [5.62, 'bTus', .8, 6], [5.79, 'bTus', .8, 8], [6.0, 'bPense', .8], [6.4, 'bSalter', .8]]
};
/** İşin a ile b saniyesi arasına düşen adımları çalar. p: yapanın yeri, kendimsem null */
export function is(k, a, b, p) {
  if (!ok()) return; for (const [s, ad, v, n] of ADIM[k]) if (s >= a && s < b) { const { g, d, t } = place(p, 9, !!p); if (d > 34) return; g.connect(room); if (!play(ad, g, t, v, .97 + rand() * .06)) hiss(g, t, .04, 'bandpass', 2200, 1500, .3 * v, 3); if (n !== undefined) { const f = 1180 * Math.pow(2, n / 24); tone(g, t + .012, .075, 'square', f, f, .035); tone(g, t + .012, .085, 'sine', f, f, .1); } }
}
/** Yarıda kalan iş: kapağın bırakılışı */
export function isBirak(p) { if (!ok()) return; const { g, d, t } = place(p, 8, !!p); if (d < 26) play('bBirak', g, t, .7); }
/** Bir bip; 'sonra' saniye sonra tam zamanında. u: aşama içinde 0'dan 1'e, perde çok az tırmanır. Altındaki pes gövde duvarı ve uzaklığı aşar. asama 0–3: 20, 10 ve 7 saniye kala perde ve renk değişir (7 saniyeden az kalınca imha yetişmez) */
export function bip(p, wall, sonra, asama, u = 0) { if (!ok()) return; const { g, d, t } = place(p, 32, wall, out, 1800); if (d > 90) return; if (asama < 3) g.connect(room); const r = (1 + .035 * u) * (.99 + rand() * .02), v = .8 * (.94 + rand() * .12), an = t + sonra; if (!play('bBip' + 'ABCD'[asama], g, an, v, r)) tone(g, an, .08, 'square', 1960, 1960, .1); const f = [560, 600, 640, 690][asama] * r; tone(g, an, .11, 'triangle', f, f, .05 + .1 * Math.min(1, d / 30)); }
/** Son 0,9 saniye: kesintisiz ton. Patlamadan hemen önce kesilir, bir an sessizlik kalır */
export function bipSon(p, wall) { if (!ok()) return; const { g, t } = place(p, 26, wall); play('bSon', g, t, .85); }
/** Bomba kuruldu: kilit oturur, aygıt uyanır. Harita boyunca duyulur */
export function kuruldu(p, wall) { if (!ok()) return; const { g, t } = place(p, 34, wall); g.connect(room); play('bKilit', g, t, 1); }
/** İmha: son tel, devrenin sönüşü ve sessizlik */
export function imhaOldu(p, wall) { if (!ok()) return; const { g, t } = place(p, 34, wall); g.connect(room); play('bKes', g, t, 1); play('bSonus', g, t + .05, 1); }
/** Aygıtın kendi sesi: yakınında uğultu, son 10 saniyede yükselen vınlama. Dinleyici yürüdükçe yeri de değişir. p yoksa susar */
let cih = null;
export function cihaz(p, kalan) {
  if (!ok()) return; const now = A.currentTime; if (!p) { if (cih) { const c = cih; cih = null; c.g.gain.cancelScheduledValues(now); c.g.gain.setTargetAtTime(0, now, .02); for (const x of c.s) x.stop(now + .2); } return; }
  if (!cih) { const g = A.createGain(), l = A.createBiquadFilter(), s = A.createStereoPanner ? A.createStereoPanner() : null, u = A.createGain(), v = A.createGain(), o = A.createOscillator(), o2 = A.createOscillator(), b = buffer('bUgultu0'); g.gain.value = 0; v.gain.value = 0; l.type = 'lowpass'; u.connect(g); v.connect(g); g.connect(l); if (s) { l.connect(s); s.connect(out); } else l.connect(out); o.type = 'sine'; o2.type = 'triangle'; o.connect(v); o2.connect(v); o.start(); o2.start(); const L = [o, o2]; if (b) { const q = A.createBufferSource(); q.buffer = b; q.loop = true; q.connect(u); q.start(now, rand() * b.duration); L.push(q); } cih = { g, l, pan: s, u, v, o, o2, s: L, t: -9 }; }
  if (now - cih.t < .1) return; const c = cih, ilk = c.t < 0, q = (x, v) => ilk ? x.setValueAtTime(v, now) : x.setTargetAtTime(v, now, .05); c.t = now;
  const Y = fizik ? yol3(p) : { p, e: 0, d: Math.hypot(p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]) }, dx = Y.p[0] - pos[0], dz = Y.p[2] - pos[2], h = Math.hypot(dx, dz) || .01, y = Math.max(0, 1 - kalan / 10);
  q(c.g.gain, kalan < .28 ? 0 : 1 - .5 * Y.e); q(c.l.frequency, Math.max(500, 14000 / (1 + Y.d * .06) * (1 - .8 * Y.e))); if (c.pan) q(c.pan.pan, Math.min(1, h) * .85 * (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / h);
  const ge = now - kisik < 1 ? .5 : 1; q(c.u.gain, ge * .5 / (1 + Math.pow(Y.d / 3.2, 2))); q(c.v.gain, ge * y * y * .085 / (1 + Math.pow(Y.d / 12, 2))); const f = 420 * Math.pow(2, y * 2.4); q(c.o.frequency, f); q(c.o2.frequency, f * 1.506);
}
/** Bombanın patlaması: göğse vuran dip, uzun gürleme, dökülen moloz. Yakındaysan kulağın bir süre boğuk duyar */
export function c4Patla(p) {
  if (!ok()) return; const { g, d, t } = place(p, 60, false, pat, 1500), z = A.createGain(); z.gain.value = .5; g.connect(z); z.connect(room); if (!play('bPatla', g, t, .8)) boom(p, false); play('patla', g, t, 1.1 * (1 - Math.min(.7, d / 60)));
  // telefon hoparlörü pesleri veremez: patlamanın gücü 150–900 Hz gövdeden ve 1–4 kHz çatlaktan duyulur
  hiss(g, t, .05, 'highpass', 1800, 1200, 1.5, .5); hiss(g, t, .22, 'bandpass', 2600, 1100, 2.6, .5); hiss(g, t + .004, .75, 'bandpass', 620, 170, 3.6, .5); tone(g, t, .5, 'triangle', 240, 48, 1.1);
  { const q = kis.gain; q.cancelScheduledValues(t); q.setTargetAtTime(.33, t, .012); q.setTargetAtTime(1, t + .6, .3); } if (d < 34) for (let i = 0; i < 6; i++) play('moloz', g, t + .7 + i * .25 + rand() * .2, .5, .7 + rand() * .5);
  if (d < 26) { const k = 1 - d / 26, f = fil.frequency, u = t + .12; f.cancelScheduledValues(u); f.setValueAtTime(20000, u); f.exponentialRampToValueAtTime(20000 - 19300 * k, u + .15); f.setValueAtTime(20000 - 19300 * k, u + .7 + k); f.exponentialRampToValueAtTime(20000, u + 2 + 2 * k); if (d < 14) ring(.05, 2); }
}
export function pin() { if (ok()) { const { g, t } = place(); play('masa', g, t, .55); play('savur', g, t + .02, .2, .8); play('kumas', g, t, .8); } }
/** Bomba eline alınınca pim çekilir */
export function pull() { if (ok()) { const { g, t } = place(); play('kaldir', g, t, .5); play('pim', g, t + .09, .6, .97 + rand() * .06); } }
/** Öldürme serisi: her basamakta bir perde yükselir, beşten sonra sabit kalır */
export function medal(n) { if (!ok()) return; const { g, t } = place(), f = 440 * Math.pow(2, [0, 3, 5, 7, 10][Math.min(4, n - 1)] / 12); tone(g, t + .09, .22, 'sine', f, f, .13); tone(g, t + .16, .3, 'sine', f * 1.5, f * 1.5, .1); }
// ---- Telsiz ---- yapay konuşma, kendi takımının sesiyle; yalnız bomba modunda iner. Aynı anda tek cümle; yakında rakip adımı varsa kısılır ki adım örtülmesin
let telY = null, telN = null, telAcik = true; export const telsizYukle = dil => { if (telAcik) telY ||= load(`saha/telsiz-${dil}.bin?v=1`).catch(() => { setTimeout(() => { telY = null; }, 15e3); }); }, telsizAc = v => { telAcik = v; if (!v) telSus(); };
const telSus = () => { if (telN) { try { telN.s.stop(); } catch {} telN = null; } };
export function telsiz(k, hucum, sonra = 0) { if (!ok() || !telAcik) return false; telSus(); const g = A.createGain(), t = A.currentTime + sonra; g.gain.value = A.currentTime - kisik < 1 ? .3 : .55; g.connect(out); telN = play('t' + (hucum ? 'H' : 'S') + k, g, t); return !!telN; }
/** Öne geçme, geriye düşme, son saniyeler */
export function cue(k, sonra = 0) { if (!ok()) return; let { g, t } = place(); t += sonra; ({ on: [523, 698], geri: [440, 349], son: [587, 587, 880], alan: [494, 659], bas: [392, 587], kuruldu: [784, 784, 1047], tur: [523, 659, 784] }[k] || []).forEach((f, i) => tone(g, t + i * .13, .26, 'triangle', f, f, .13)); }
// ---- Ortam ---- her haritanın gerçek kayıtlardan döngüsü vardır; yalnız o harita açılınca iner, ayak sesini örtmeyecek kadar kısıktır
let air = null, gull = 0; const HAVA = {};
const hava = no => { HAVA[no] ||= load(`saha/ortam${no}.bin?v=1`, 'o' + no).then(() => { HAVA[no].var = true; }, () => { setTimeout(() => { delete HAVA[no]; }, 15e3); }); return HAVA[no].var; };
/** Bulunulan yere göre döngülerin yüksekliği. Fabrikada oda: 0 dışarısı, 1 yemekhane, 2 üretim, 3 lobi */
const YATAK = [() => ({ dis: .17 }), o => ({ dis: [.11, .015, .01, .02][o], yemek: [0, .15, .006, .035][o], uretim: [.012, .006, .15, .03][o] }), () => ({ dis: .1 }), o => ({ dis: o ? .07 : .22 })];
export function ambience(on, no) {
  if (no === 4) no = 2;   // Kervan, Kasaba'nın dış ortam kaydını kullanır: ek indirme yok
  harita = no; fabrika = no === 1; if (!ok()) return;
  if (!on) { if (air) { for (const k in air.l) { const { s, g } = air.l[k]; g.gain.setTargetAtTime(0, A.currentTime, .3); s.stop(A.currentTime + 2); } air = null; } return; }
  const now = A.currentTime, var_ = hava(no), [x, , z] = pos, oda = no === 1 ? x <= 4 ? 0 : z > 6.45 ? 1 : z < -6.45 ? 2 : 3 : no === 3 && Math.abs(x) < 5 && Math.abs(z) < 5.5 ? 1 : 0;
  if (air && air.no !== no) { ambience(false, no); return; } air ||= { no, l: {} }; if (!var_) return; if (!gull) gull = now + 4;
  for (const [k, v] of Object.entries(YATAK[no](oda))) { let l = air.l[k]; if (!l) { const b = buffer(`o${no}${k}0`); if (!b) continue; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(arka()); s.start(now, rand() * b.duration); l = air.l[k] = { s, g, v: -1 }; } if (l.v !== v) { l.v = v; l.g.gain.setTargetAtTime(v, now, .6); } }
  // ara sıra uzaktan bir ses: martı, çan, karga, tren düdüğü, sac tıkırtısı. Yakında rakip adımı varken susar
  if (now < gull || now - kisik < 1.5) return; const w = (r, y) => place([x + (rand() - .5) * r, y, z + (rand() - .5) * r], 14), r = .94 + rand() * .12; gull = now + 9 + rand() * 15;
  if (no === 0) { const { g, t } = w(60, 22); play('o0marti', g, t, .4, r); }
  else if (no === 1) { if (oda) { const { g, t } = place([8 + rand() * 9, 3, -10 - rand() * 12], 6, oda !== 2); if (rand() < .5) play('metal', g, t, .22, .5 + rand() * .3); else for (let i = 0; i < 3; i++) hiss(g, t + i * .34, .2, 'bandpass', 2300, 1700, .1, 5); } }
  else if (no === 2) { gull = now + 24 + rand() * 30; const { g, t } = w(70, 18); play('o2can', g, t, .2); }
  else { const { g, t } = w(60, 14); if (rand() < .75) play('o3karga', g, t, .3, r); else { gull = now + 30; play('o3duduk', g, t, .3); } }
}
let tune = null, beat = 0, stepN = 0, muz = .6; export const music = v => { muz = v; if (tune) tune.gain.value = v; };
/** Her karede çağrılır. k 0: sus, 1: en gergin. Vuruşlar yarım saniye önceden dizilir */
export function tense(k) {
  if (!ok()) return; if (!k || !muz) { beat = 0; return; } if (!tune) { tune = A.createGain(); tune.gain.value = muz; tune.connect(out); } if (beat < A.currentTime) { beat = A.currentTime + .05; stepN = 0; }
  while (beat < A.currentTime + .3) { const n = stepN++ % 32, t = beat, f = [73.4, 73.4, 87.3, 65.4][n >> 3], a = .12 + .1 * k; if (n % 2 === 0 || k > .7) { const o = A.createOscillator(), l = A.createBiquadFilter(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.value = n % 8 === 6 ? f * 1.5 : f; l.type = 'lowpass'; l.frequency.setValueAtTime(260 + 520 * k, t); l.frequency.exponentialRampToValueAtTime(120, t + .16); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + .19); o.connect(l); l.connect(g); g.connect(tune); o.start(t); o.stop(t + .2); } if (n % 8 === 0 || k > .5 && n % 8 === 4) tone(tune, t, .16, 'sine', 105, 44, .26 + .1 * k); if (k > .4 && n % 4 === 2) hiss(tune, t, .035, 'highpass', 7000, 5000, .05 * k); beat += 60 / 118 / 4; }
}
/** Bomba kuruluyken gerilim: kalp atışı 74'ten 164'e hızlanır, altında açılan pes bir ses vardır, son 10 saniyede sıkışan yaylılar girer. Yakında rakip adımı duyulunca yaylılar geri çekilir, adım örtülmez; patlamadan önce susar. is: ben kuruyor ya da çözüyorsam kalp öne çıkar */
let ger = null, kalpT = 0, kalpN = 0;
export function gerilim(kalan, toplam, is = false) {
  if (!ok()) return; const now = A.currentTime; if (!(kalan > .5) || !muz) { if (ger) { const c = ger; ger = null; c.g.gain.cancelScheduledValues(now); c.g.gain.setTargetAtTime(0, now, .04); for (const x of c.s) x.stop(now + .4); } return; }
  if (!tune) { tune = A.createGain(); tune.gain.value = muz; tune.connect(out); } const k = 1 - kalan / toplam, y = Math.max(0, 1 - kalan / 10);
  if (!ger) { const g = A.createGain(), l = A.createBiquadFilter(), v = A.createGain(), vl = A.createBiquadFilter(), s = []; g.gain.value = 0; g.connect(tune); l.type = 'lowpass'; l.Q.value = 1.5; const pes = A.createGain(); pes.gain.value = 0; l.connect(pes); pes.connect(g); v.gain.value = 0; vl.type = 'highpass'; vl.frequency.value = 1250; v.connect(vl); vl.connect(g); const o = (t, f, a, to) => { const x = A.createOscillator(), q = A.createGain(); x.type = t; x.frequency.value = f; q.gain.value = a; x.connect(q); q.connect(to); x.start(); s.push(x); return x; }; for (const [f, a] of [[36.7, .5], [36.95, .5], [55.1, .28], [77.8, .2]]) o('sawtooth', f, a, l); const yay = [587, 622, 932, 988].map(f => o('sawtooth', f, .25, v)); ger = { g, l, v, s, yay, pes, t: -9 }; kalpT = now + .15; kalpN = 0; }
  if (now - ger.t > .1) { ger.t = now; const q = (x, v) => x.setTargetAtTime(v, now, .12); q(ger.g.gain, 1); q(ger.pes.gain, .035 + .1 * k * k + .05 * y); q(ger.l.frequency, 80 + 150 * k + 60 * y); q(ger.v.gain, y ? (.045 + .16 * y) * (now - kisik < 1 ? .15 : 1) : 0); ger.yay.forEach((o, i) => q(o.frequency, [587, 622, 932, 988][i] * Math.pow(2, y * y * .42))); ger.s.slice(0, 4).forEach((o, i) => q(o.frequency, [36.7, 36.95, 55.1, 77.8][i] * Math.pow(2, Math.max(0, k - .4) * .28))); }
  while (kalpT < now + .3) { const ge = now - kisik < 1 ? .3 : 1, a = (.2 + .42 * k) * (is ? 1.5 : 1), r = 1 + .16 * k; if (!play('bKalp', tune, kalpT, a, r)) tone(tune, kalpT, .16, 'sine', 95, 42, a); for (const [s, v] of [[0, 1], [.16, .7]]) { const u = kalpT + s, f = (205 + 60 * k) * (s ? .88 : 1); tone(tune, u, .085, 'triangle', f * 1.25, f * .8, a * .5 * v * ge); hiss(tune, u, .03, 'bandpass', 620, 380, a * .4 * v * ge, 1.2); } if (k > .3 && kalpN % 4 === 0) tone(tune, kalpT, .5, 'triangle', 73.4 * (kalpN % 8 ? 1.06 : 1), 55, .16 * k); if (y) hiss(tune, kalpT, .03, 'highpass', 8000, 6500, .05 * y); kalpN++; kalpT += 60 / (74 + 90 * Math.pow(k, 1.35)); }
}
/** Son 10 saniye uyarısı: iki pes vuruş ve yükselen nefes */
export function son10() { if (!ok()) return; const { g, t } = place(); play('bUyari', g, t, .8); }
export function horn(win) { if (!ok()) return; const { g, t } = place(); (win ? [392, 494, 587, 784] : [392, 370, 330, 262]).forEach((f, i) => tone(g, t + i * .15, .4, 'triangle', f, f, .22)); }

/** Şarjörün son mermileri: mekanizmanın boşa yaklaştığı duyulur; kalan azaldıkça belirginleşir. k: 1 = son mermi */
export function azaldi(k) { if (!ok()) return; const { g, t } = place(); play('tetikBos', g, t + .018, .16 + .3 * k, 1.25 + .2 * k); tone(g, t + .012, .05, 'triangle', 1500 + 500 * k, 1300, .035 + .05 * k); }
