// asker.py'nin ara dosyalarından saha/asker.bin.gz: iki ayrıntı düzeyi (meshoptimizer, MIT).
// Kullanım: MESHOPT=<meshoptimizer/index.js> node yapim/asker.mjs <ara_klasör>
import fs from 'node:fs';
import zlib from 'node:zlib';
const { MeshoptSimplifier: M } = await import(process.env.MESHOPT || 'meshoptimizer');
await M.ready; M.useExperimentalFeatures = true;
const ara = process.argv[2], kok = new URL('..', import.meta.url).pathname;
const oku = (ad, T) => { const b = fs.readFileSync(`${ara}/${ad}`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const P = oku('P.f32', Float32Array), N = oku('N.f32', Float32Array), U = oku('U.f32', Float32Array), B = oku('B.u8', Uint8Array), W = oku('W.u8', Uint8Array), I = oku('I.u32', Uint32Array);

const HEDEF = [[34000, .004, .4], [15000, .008, .4]];   // daha da sadeleşince miğfer ve bacak bozuluyor: uzakta ikinci düzey kullanılır   // üçgen, izin verilen hata (boyun oranı), normal ve doku sınırlarına verilen ağırlık
const nitelik = new Float32Array(P.length / 3 * 5);
for (let i = 0; i < P.length / 3; i++) nitelik.set([N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U[i * 2], U[i * 2 + 1]], i * 5);
const parcalar = [], baslik = { lod: [] };
const koy = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); parcalar.push(b); const k = -b.length & 3; if (k) parcalar.push(Buffer.alloc(k)); };
for (const [ucgen, hata, k] of HEDEF) {
  const [yeni] = M.simplifyWithAttributes(I, P, 3, nitelik, 5, [k, k, k, k * 1.5, k * 1.5], null, ucgen * 3, hata, []);
  const [es, n] = M.compactMesh(yeni);                      // es: eski köşe -> yeni köşe; yeni dizin yerinde yazılır
  const p = new Int16Array(n * 3), nn = new Int8Array(n * 4), u = new Uint16Array(n * 2), b = new Uint8Array(n * 4), w = new Uint8Array(n * 4);
  for (let i = 0; i < es.length; i++) {
    const y = es[i]; if (y === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) { p[y * 3 + k] = Math.round(P[i * 3 + k] * 10000); nn[y * 4 + k] = Math.round(N[i * 3 + k] * 127); }
    u[y * 2] = Math.round(U[i * 2] * 65535); u[y * 2 + 1] = Math.round(U[i * 2 + 1] * 65535);
    for (let k = 0; k < 4; k++) { b[y * 4 + k] = B[i * 4 + k]; w[y * 4 + k] = W[i * 4 + k]; }
  }
  if (n > 65535) throw new Error('köşe sayısı 16 bite sığmıyor: ' + n);
  baslik.lod.push([n, yeni.length / 3]);
  for (const a of [p, nn, u, b, w, Uint16Array.from(yeni)]) koy(a);
}
const h = Buffer.from(JSON.stringify(baslik) + ' '.repeat(3)), uz = Buffer.alloc(4), bos = -h.length & 3;
uz.writeUInt32LE(h.length + bos);
fs.writeFileSync(kok + 'asker.bin.gz', zlib.gzipSync(Buffer.concat([uz, h, Buffer.alloc(bos, ' '), ...parcalar]), { level: 9 }));
for (const [a, b] of [['renk', 'asker'], ['n', 'asker-n'], ['orm', 'asker-orm']]) fs.copyFileSync(`${ara}/${a}.webp`, `${kok}doku/${b}.webp`);
console.log(baslik.lod, fs.statSync(kok + 'asker.bin.gz').size);
// Ardından uzak düzey: node saha/yapim/asker-uzak.mjs
