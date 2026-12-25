// Saha: ışık haritasını hesaplar. Harita (oyun.js BOXES) değişince yeniden çalıştırılır:
//   node saha/yapim/isik.mjs <çıktı klasörü> [ışın] [harita no]   → isik.ppm (seken ışık), gunes.pgm (güneş gölgesi)
// Sonra ikisi webp yapılıp saha/ içine konur. Işınlar oyunun kendi kutularına atılır.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir, cpus } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), tmp = isMainThread ? mkdtempSync(join(tmpdir(), 'isik-')) : workerData.tmp; if (isMainThread) for (const f of ['oyun.js', 'atlas.js']) writeFileSync(join(tmp, f.replace('.js', '.mjs')), readFileSync(join(here, '..', f), 'utf8').replace(/\.js\?v=\d+/g, '.mjs'));
const G = await import(pathToFileURL(join(tmp, 'oyun.mjs'))), MAP = isMainThread ? +(process.argv[4] || 0) : workerData.map; G.pickMap(MAP); const BOXES = G.BOXES.filter(q => q.g !== 'cit' && q.g !== 'yok'), { lay, SIZE } = await import(pathToFileURL(join(tmp, 'atlas.mjs'))), FACES = lay();
export const SUN = (v => { const l = Math.hypot(...v); return v.map(x => x / l); })([-22, 28, 18]);
// yansıtma renkleri, doğrusal
const RHO = { zemin: [.27, .265, .25], beton: [.42, .4, .36], duvar: [.36, .32, .26], sandik: [.3, .19, .1], palet: [.32, .22, .13], tahta: [.22, .15, .09], metal: [.3, .3, .28], direk: [.3, .3, .3], varil: [.12, .2, .14], lastik: [.04, .04, .04], jenerator: [.35, .3, .2], cuval: [.38, .33, .24] }, lin = c => [16, 8, 0].map(k => Math.pow((c >> k & 255) / 255, 2.2));
const N = BOXES.length, A = new Float64Array(N * 6), rho = BOXES.map(q => /^kar/.test(q.s || '') ? [.72, .76, .8] : q.s === 'bitki' ? [.09, .14, .05] : q.s === 'gizli' ? [.26, .26, .26] : q.m === 'sac' ? lin(q.c).map(x => x * .9) : q.c ? lin(q.c).map(x => x * .62) : MAP === 1 && q.m === 'zemin' ? [.4, .4, .38] : MAP === 2 && q.m === 'zemin' ? [.34, .32, .27] : RHO[q.m]); BOXES.forEach((q, i) => { A.set(q.a, i * 6); A.set(q.b, i * 6 + 3); });
const KIS = MAP === 3, SKY = d => { const h = Math.max(0, d[1]), t = Math.pow(h, .5), s = Math.max(0, d[0] * SUN[0] + d[1] * SUN[1] + d[2] * SUN[2]); if (KIS) return [.86 + (.5 - .86) * t + .25 * s ** 8, .9 + (.64 - .9) * t + .2 * s ** 8, .96 + (.84 - .96) * t + .12 * s ** 8]; return [.95 + (.36 - .95) * t + .9 * s ** 8, .82 + (.56 - .82) * t + .62 * s ** 8, .66 + (.86 - .66) * t + .3 * s ** 8]; }, SUNC = KIS ? [2.1, 2, 1.95] : [3.1, 2.6, 1.95];
// içinden geçilen konteynerlerdeki lambalar
const LAMP = G.MAPS[MAP].lamba, LC = MAP === 1 ? [11.5, 11.2, 10.4] : KIS ? [6.4, 5.4, 4] : [4.6, 3.6, 2.3];
let hb = -1, hn = 0; function cast(ox, oy, oz, dx, dy, dz, far) {
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let best = far; hb = -1; for (let i = 0, k = 0; i < N; i++, k += 6) {
    let a = (A[k] - ox) * ix, b = (A[k + 3] - ox) * ix; let lo = a < b ? a : b, hi = a < b ? b : a, ax = 0; a = (A[k + 1] - oy) * iy; b = (A[k + 4] - oy) * iy; let l = a < b ? a : b, h = a < b ? b : a; if (l > lo) { lo = l; ax = 1; } if (h < hi) hi = h; if (lo > hi) continue; a = (A[k + 2] - oz) * iz; b = (A[k + 5] - oz) * iz; l = a < b ? a : b; h = a < b ? b : a; if (l > lo) { lo = l; ax = 2; } if (h < hi) hi = h;
    if (lo <= hi && hi > 0 && lo < best) { if (lo < 0) { if (hi > 1e-3) { best = 0; hb = i; hn = 0; return 0; } continue; } best = lo; hb = i; hn = ax * 2 + ((ax === 0 ? dx : ax === 1 ? dy : dz) > 0 ? 0 : 1); }
  } return best;
}
const FI = new Map(); FACES.forEach((f, i) => { const ax = f.n.findIndex(x => x), k = BOXES.indexOf(f.q) * 6 + ax * 2 + (f.n[ax] > 0 ? 1 : 0); FI.set(k, i); });
if (!isMainThread) {
  let at0 = 0; for (const f of FACES) { f.at = at0; at0 += f.pw * f.ph; } const { ind, sun, from, step } = workerData, I = new Float32Array(ind), S = new Float32Array(sun);
  parentPort.on('message', ({ pass, rays }) => {
    const out = []; let r1 = (from * 7919 + pass * 104729) >>> 0 || 1; const rnd = () => { r1 ^= r1 << 13; r1 >>>= 0; r1 ^= r1 >>> 17; r1 ^= r1 << 5; r1 >>>= 0; return r1 / 4294967296; };
    for (let fi = from; fi < FACES.length; fi += step) {
      const f = FACES[fi], u = f.u.map(x => x / f.w), v = f.v.map(x => x / f.h), res = new Float32Array(f.pw * f.ph * 3);
      for (let j = 0; j < f.ph; j++) for (let i = 0; i < f.pw; i++) {
        const s = Math.min(.999, Math.max(.001, (i + .5) / f.pw)), t = Math.min(.999, Math.max(.001, (j + .5) / f.ph)), p = [0, 1, 2].map(k => f.o[k] + f.u[k] * s + f.v[k] * t + f.n[k] * .004), at = 3 * (j * f.pw + i);
        if (pass === 0) { const c = f.n[0] * SUN[0] + f.n[1] * SUN[1] + f.n[2] * SUN[2]; if (c <= 0) continue; let n = 0; for (let q = 0; q < 16; q++) { const e = .012, d = SUN.map(x => x + (rnd() - .5) * 2 * e), du = (rnd() - .5) / 22, dv = (rnd() - .5) / 22; cast(p[0] + u[0] * du + v[0] * dv, p[1] + u[1] * du + v[1] * dv, p[2] + u[2] * du + v[2] * dv, d[0], d[1], d[2], 200); if (hb < 0) n++; } res[at] = n / 16; continue; }
        let R = 0, G = 0, B = 0; const m = Math.round(Math.sqrt(rays)), rot = rnd();
        for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) {
          const x1 = (a + rnd()) / m, ph = 2 * Math.PI * ((b + rnd()) / m + rot), rr = Math.sqrt(x1), cu = rr * Math.cos(ph), cv = rr * Math.sin(ph), cn = Math.sqrt(1 - x1), dx = u[0] * cu + v[0] * cv + f.n[0] * cn || 1e-9, dy = u[1] * cu + v[1] * cv + f.n[1] * cn || 1e-9, dz = u[2] * cu + v[2] * cv + f.n[2] * cn || 1e-9, T = cast(p[0], p[1], p[2], dx, dy, dz, 200);
          if (hb < 0) { const c = SKY([dx, dy, dz]); R += c[0]; G += c[1]; B += c[2]; continue; } if (T === 0) continue; const g = FI.get(hb * 6 + hn), al = rho[hb]; if (g === undefined) { if (BOXES[hb].m === 'varil' || BOXES[hb].m === 'lastik') { R += al[0] * .5; G += al[1] * .5; B += al[2] * .5; } continue; }
          const F = FACES[g], h = [p[0] + dx * T - F.o[0], p[1] + dy * T - F.o[1], p[2] + dz * T - F.o[2]], hs = (h[0] * F.u[0] + h[1] * F.u[1] + h[2] * F.u[2]) / (F.w * F.w), ht = (h[0] * F.v[0] + h[1] * F.v[1] + h[2] * F.v[2]) / (F.h * F.h), hi = Math.min(F.pw - 1, Math.max(0, Math.floor(hs * F.pw))), hj = Math.min(F.ph - 1, Math.max(0, Math.floor(ht * F.ph))), o = F.at + hj * F.pw + hi, sc = Math.max(0, F.n[0] * SUN[0] + F.n[1] * SUN[1] + F.n[2] * SUN[2]) * S[o]; if (hs < -.01 || hs > 1.01 || ht < -.01 || ht > 1.01) continue;
          R += al[0] * (I[o * 3] + SUNC[0] * sc); G += al[1] * (I[o * 3 + 1] + SUNC[1] * sc); B += al[2] * (I[o * 3 + 2] + SUNC[2] * sc);
        }
        const q = m * m; R /= q; G /= q; B /= q;
        for (const L of LAMP) { const d = [L[0] - p[0], L[1] - p[1], L[2] - p[2]], l = Math.hypot(...d); if (l > (MAP === 1 ? 11 : 7)) continue; const c = (d[0] * f.n[0] + d[1] * f.n[1] + d[2] * f.n[2]) / l; if (c <= 0) continue; const T = cast(p[0], p[1], p[2], d[0] / l || 1e-9, d[1] / l || 1e-9, d[2] / l || 1e-9, l); if (hb >= 0 && T < l - .15) continue; const k = c / (l * l + .4) * 1.1 * (L[3] ?? 1); R += LC[0] * k; G += LC[1] * k; B += LC[2] * k; }
        res[at] = R; res[at + 1] = G; res[at + 2] = B;
      }
      out.push([fi, res]);
    } parentPort.postMessage(out);
  });
} else {
  let n = 0; for (const f of FACES) { f.at = n; n += f.pw * f.ph; } console.log('yüz', FACES.length, 'nokta', n); const ind = new SharedArrayBuffer(n * 12), sun = new SharedArrayBuffer(n * 4), I = new Float32Array(ind), S = new Float32Array(sun), W = Math.min(8, cpus().length), ws = Array.from({ length: W }, (_, i) => new Worker(fileURLToPath(import.meta.url), { workerData: { map: MAP, ind, sun, from: i, step: W, tmp } }));
  const run = (pass, rays) => Promise.all(ws.map(w => new Promise((ok, no) => { w.once('message', ok); w.once('error', no); w.postMessage({ pass, rays }); }))).then(l => l.flat());
  // yüz içinde yumuşatma: örnekleme gürültüsünü siler, kenardan taşmaz
  const soft = (r, w, h, R) => { for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = r.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let s = 0, k = 0; for (let i = -R; i <= R; i++) { const X = x + dx * i, Y = y + dy * i; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const g = Math.exp(-i * i / (R * R * .5)); s += g * o[3 * (Y * w + X) + c]; k += g; } r[3 * (y * w + x) + c] = s / k; } } return r; };
  let t = Date.now(); for (const [i, r] of await run(0, 0)) { const f = FACES[i]; for (let k = 0; k < f.pw * f.ph; k++) S[f.at + k] = r[k * 3]; } console.log('güneş', Date.now() - t);
  const last = +(process.argv[3] || 144); for (const [p, rays] of [[1, 36], [2, 36], [3, last]]) { t = Date.now(); const l = await run(p, rays); for (const [i, r] of l) { const f = FACES[i]; I.set(soft(r, f.pw, f.ph, p < 3 ? 3 : 2), f.at * 3); } console.log('sekme', p, Date.now() - t); }
  // komşu kutunun örttüğü karanlık noktalar en yakın aydınlık noktadan doldurulur: birleşme yerinden karanlık sızmasın
  for (const f of FACES) { const w = f.pw, h = f.ph, dol = k => { const o = (f.at + k) * 3; return I[o] + I[o + 1] + I[o + 2] > .004; }; let bos = []; for (let k = 0; k < w * h; k++) if (!dol(k)) bos.push(k); if (bos.length === w * h) continue; while (bos.length) { const yeni = [], kal = []; for (const k of bos) { const x = k % w, y = k / w | 0, n = [x && k - 1, x < w - 1 && k + 1, y && k - w, y < h - 1 && k + w].filter(q => q !== false && q >= 0 && q !== k && (q || k === 1 || k === w) && dol(q)); if (n.length) yeni.push([k, [0, 1, 2].map(c => n.reduce((s, q) => s + I[(f.at + q) * 3 + c], 0) / n.length)]); else kal.push(k); } if (!yeni.length) break; for (const [k, v] of yeni) I.set(v, (f.at + k) * 3); bos = kal; } }
  const px = Buffer.alloc(SIZE * SIZE * 3), g = Buffer.alloc(SIZE * SIZE), enc = x => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, x / 2)))); let sum = 0;
  for (const f of FACES) { const w = f.turn ? f.ph : f.pw, h = f.turn ? f.pw : f.ph; for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) { const X = Math.min(w - 1, Math.max(0, x)), Y = Math.min(h - 1, Math.max(0, y)), [i, j] = f.turn ? [Y, X] : [X, Y], o = f.at + j * f.pw + i, q = (f.y + y) * SIZE + f.x + x; for (let c = 0; c < 3; c++) px[q * 3 + c] = enc(I[o * 3 + c]); g[q] = Math.round(255 * S[o]); } }
  writeFileSync(join(process.argv[2], 'isik.ppm'), Buffer.concat([Buffer.from(`P6 ${SIZE} ${SIZE} 255\n`), px])); writeFileSync(join(process.argv[2], 'gunes.pgm'), Buffer.concat([Buffer.from(`P5 ${SIZE} ${SIZE} 255\n`), g])); process.exit(0);
}
