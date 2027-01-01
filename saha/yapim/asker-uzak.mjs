// saha/asker.bin.gz'ye üçüncü, uzak ayrıntı düzeyi ekler (telefonda ve uzakta kare hızı). İkinci düzeyden üretilir (meshoptimizer, MIT).
// Kullanım: MESHOPT=<meshoptimizer/index.js> node saha/yapim/asker-uzak.mjs   (iki kez çalıştırmak üçüncüyü yeniler)
import fs from 'node:fs';
import zlib from 'node:zlib';
const { MeshoptSimplifier: M } = await import(process.env.MESHOPT || 'meshoptimizer'); await M.ready; M.useExperimentalFeatures = true;
const yol = new URL('../asker.bin.gz', import.meta.url).pathname, buf = zlib.gunzipSync(fs.readFileSync(yol)), uz = buf.readUInt32LE(0), H = JSON.parse(buf.subarray(4, 4 + uz).toString());
let o = 4 + uz; const al = (Tip, n) => { const a = new Tip(buf.buffer.slice(buf.byteOffset + o, buf.byteOffset + o + n * Tip.BYTES_PER_ELEMENT)); o += a.byteLength + (-a.byteLength & 3); return a; };
const lod = H.lod.map(([n, t]) => [al(Int16Array, n * 3), al(Int8Array, n * 4), al(Uint16Array, n * 2), al(Uint8Array, n * 4), al(Uint8Array, n * 4), al(Uint16Array, t * 3)]).slice(0, 2);
const [p, nn, u, b, w, I] = lod[1], n = p.length / 3, P = Float32Array.from(p, x => x / 10000), nitelik = new Float32Array(n * 5);
for (let i = 0; i < n; i++) nitelik.set([nn[i * 4] / 127, nn[i * 4 + 1] / 127, nn[i * 4 + 2] / 127, u[i * 2] / 65535, u[i * 2 + 1] / 65535], i * 5);
const [yeni] = M.simplifyWithAttributes(Uint32Array.from(I), P, 3, nitelik, 5, [.15, .15, .15, .3, .3], null, 5000 * 3, .06, ['Prune']);
const [es, m] = M.compactMesh(yeni), c = [new Int16Array(m * 3), new Int8Array(m * 4), new Uint16Array(m * 2), new Uint8Array(m * 4), new Uint8Array(m * 4)], boy = [3, 4, 2, 4, 4];
for (let i = 0; i < es.length; i++) if (es[i] !== 0xffffffff) [p, nn, u, b, w].forEach((a, k) => { for (let j = 0; j < boy[k]; j++) c[k][es[i] * boy[k] + j] = a[i * boy[k] + j]; });
const parcalar = [], koy = a => { const x = Buffer.from(a.buffer, a.byteOffset, a.byteLength); parcalar.push(x); const k = -x.length & 3; if (k) parcalar.push(Buffer.alloc(k)); };
const hepsi = [...lod, [...c, Uint16Array.from(yeni)]]; for (const l of hepsi) l.forEach(koy);
H.lod = hepsi.map(l => [l[0].length / 3, l[5].length / 3]);
const h = Buffer.from(JSON.stringify(H) + '   '), on = Buffer.alloc(4), bos = -h.length & 3; on.writeUInt32LE(h.length + bos);
fs.writeFileSync(yol, zlib.gzipSync(Buffer.concat([on, h, Buffer.alloc(bos, ' '), ...parcalar]), { level: 9 })); console.log(H.lod, fs.statSync(yol).size);
