// Gerçek silah modelleri (Poly Haven, CC0; yapan Mateusz Sadek) → saha/model/<ad>.bin.gz. Parçalar ayrı: gövde, şarjör, sürgü, tetik, horoz, fişek.
// Kullanım (meshoptimizer'ın kurulu olduğu klasörden): node silah_model.mjs <gltf klasörü> <çıktı klasörü>
// Eksen oyuna çevrilir: namlu -z, kabza başlangıç noktasında, metre.
import { readFileSync, writeFileSync } from 'fs'; import { gzipSync } from 'zlib'; import { createRequire } from 'module';
const { MeshoptSimplifier: M, MeshoptEncoder: E } = createRequire(process.cwd() + '/')('meshoptimizer'); await M.ready; await E.ready;
const [KOK, HEDEF] = process.argv.slice(2);
const oku = ad => { const d = JSON.parse(readFileSync(`${KOK}/${ad}/${ad}.gltf`)), b = readFileSync(`${KOK}/${ad}/${d.buffers[0].uri}`);
  const dizi = i => { const a = d.accessors[i], v = d.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType], bas = (v.byteOffset || 0) + (a.byteOffset || 0), adim = v.byteStride || n * T.BYTES_PER_ELEMENT, out = new T(a.count * n); for (let k = 0; k < a.count; k++) out.set(new T(b.buffer.slice(b.byteOffset + bas + k * adim, b.byteOffset + bas + k * adim + n * T.BYTES_PER_ELEMENT)), k * n); return out; };
  const dugum = Object.fromEntries(d.nodes.map(x => [x.name, x]));
  /** Düğümün ağı, kendi dönüşü ve ötelemesiyle modelin ekseninde */
  return (isim, mal) => { const x = dugum[isim], q = x.rotation || [0, 0, 0, 1], t = x.translation || [0, 0, 0], don = (v) => { const [qx, qy, qz, qw] = q, ix = qw * v[0] + qy * v[2] - qz * v[1], iy = qw * v[1] + qz * v[0] - qx * v[2], iz = qw * v[2] + qx * v[1] - qy * v[0], iw = -qx * v[0] - qy * v[1] - qz * v[2]; return [ix * qw - iw * qx - iy * qz + iz * qy, iy * qw - iw * qy - iz * qx + ix * qz, iz * qw - iw * qz - ix * qy + iy * qx]; };
    const P = [], N = [], U = [], I = []; for (const p of d.meshes[x.mesh].primitives) { if (mal !== undefined && p.material !== mal) continue; const po = dizi(p.attributes.POSITION), no = dizi(p.attributes.NORMAL), uv = dizi(p.attributes.TEXCOORD_0), ix = dizi(p.indices), bas = P.length / 3; for (let i = 0; i < po.length / 3; i++) { const a = don(po.subarray(i * 3, i * 3 + 3)); P.push(a[0] + t[0], a[1] + t[1], a[2] + t[2]); N.push(...don(no.subarray(i * 3, i * 3 + 3))); U.push(uv[i * 2], uv[i * 2 + 1]); } for (const i of ix) I.push(bas + i); }
    return { P, N, U, I, t }; };
};
const tasi = (m, f, g) => { for (let i = 0; i < m.P.length; i += 3) { const p = f(m.P[i], m.P[i + 1], m.P[i + 2]), n = g(m.N[i], m.N[i + 1], m.N[i + 2]); m.P.splice(i, 3, ...p); m.N.splice(i, 3, ...n); } return m; };
const birlestir = l => { const m = { P: [], N: [], U: [], I: [] }; for (const q of l) { const b = m.P.length / 3; m.P.push(...q.P); m.N.push(...q.N); m.U.push(...q.U); for (const i of q.I) m.I.push(b + i); } return m; };
const azalt = (m, hedef) => { if (m.I.length / 3 <= hedef) return m; const A = new Float32Array(m.P.length / 3 * 5); for (let i = 0; i < m.P.length / 3; i++) A.set([m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2], m.U[i * 2], m.U[i * 2 + 1]], i * 5); const [s] = M.simplifyWithAttributes(Uint32Array.from(m.I), Float32Array.from(m.P), 3, A, 5, [.5, .5, .5, 1, 1], null, hedef * 3, .05, []); return { ...m, I: [...s] }; };
const yaz = (ad, parca, ek) => { const veri = [], H = { ...ek, parca: parca.map(m => { if (!m) return null; const ix = Uint32Array.from(m.I), [yer, n] = E.reorderMesh(ix, true, false), P = new Int16Array(n * 3), N = new Int8Array(n * 3), U = new Float32Array(n * 2); for (let i = 0; i < m.P.length / 3; i++) { const j = yer[i]; if (j === 0xffffffff) continue; for (let k = 0; k < 3; k++) { P[j * 3 + k] = Math.round(m.P[i * 3 + k] * 20000); N[j * 3 + k] = Math.round(m.N[i * 3 + k] * 127); } U.set([m.U[i * 2], m.U[i * 2 + 1]], j * 2); } if (n > 65535) throw new Error(ad + ': köşe çok ' + n); for (const a of [P, N, U, Uint16Array.from(ix)]) { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); veri.push(b, Buffer.alloc(-b.length & 3)); } return [n, ix.length / 3]; }) };
  let h = JSON.stringify(H); h += ' '.repeat(-Buffer.byteLength(h) & 3); const bas = Buffer.alloc(4); bas.writeUInt32LE(Buffer.byteLength(h)); const cik = gzipSync(Buffer.concat([bas, Buffer.from(h), ...veri]), { level: 9 }); writeFileSync(`${HEDEF}/${ad}.bin.gz`, cik); console.log(ad, H.parca.map(x => x ? x[1] : 0).join(' '), 'üçgen,', cik.length, 'bayt'); };

// ---- tabanca ---- namlu modelde +x
{ const al = oku('service_pistol'), oyun = m => tasi(m, (x, y, z) => [z, y + .02, -x + .002], (x, y, z) => [z, y, -x]);
  const govde = oyun(al('service_pistol_pistol_a')), surgu = oyun(al('service_pistol_slide_a')), tetik = oyun(al('service_pistol_trigger_a')), horoz = oyun(al('service_pistol_hammer_a')), fisek = al('service_pistol_bullet'), sar = al('service_pistol_magazine_loaded');
  // şarjör dosyada yana konmuş: kabzanın içine taşınır (kabzayla aynı yükseklik şeridinde ortalanır)
  const orta = (m, f) => { let a = 1e9, b = -1e9; for (let i = 0; i < m.P.length; i += 3) if (m.P[i + 1] > -.028 && m.P[i + 1] < -.008) { const z = m.P[i + 2]; a = Math.min(a, z); b = Math.max(b, z); } return [(a + b) / 2, b - a]; };
  tasi(sar, (x, y, z) => [z, y + .02, -(x + .1) + .002], (x, y, z) => [z, y, -x]); const [gz, ge] = orta(govde), [sz, se] = orta(sar); console.log('kabza z', gz.toFixed(4), 'en', ge.toFixed(4), 'şarjör z', sz.toFixed(4), 'en', se.toFixed(4)); tasi(sar, (x, y, z) => [x, y, z + gz - sz], (x, y, z) => [x, y, z]);
  const kutu = m => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; m.P.forEach((v, i) => { const k = i % 3; a[k] = Math.min(a[k], v); b[k] = Math.max(b[k], v); }); return [a.map(v => +v.toFixed(4)), b.map(v => +v.toFixed(4))]; };
  for (const [ad, m] of Object.entries({ govde, surgu, tetik, horoz, sar })) console.log(ad, JSON.stringify(kutu(m)), m.I.length / 3);
  const tk = kutu(tetik), hk = kutu(horoz), yer = { 3: [0, tk[1][1] - .004, (tk[0][2] + tk[1][2]) / 2], 4: [0, hk[0][1] + .004, hk[0][2] + .004] };
  yaz('tabanca', [govde, sar, surgu, tetik, horoz], { yer, fisek: 0 });
  yaz('tabanca-uzak', [azalt(birlestir([govde, horoz]), 1100), azalt(sar, 120), azalt(surgu, 350), azalt(tetik, 60)], { yer: { 3: yer[3] } }); }

// ---- keskin nişancı tüfeği ---- namlu modelde +x; iki malzeme tek dokuda yan yana (solda ana, sağda aksesuar)
{ const al = oku('bolt_action_rifle_7_62'), DY = .008, C = -.331, oyun = m => tasi(m, (x, y, z) => [z, y + DY, -x + C], (x, y, z) => [z, y, -x]), atlas = (m, sag) => { for (let i = 0; i < m.U.length; i += 2) m.U[i] = m.U[i] * .5 + (sag ? .5 : 0); return m; };
  const N = 'bolt_action_rifle_7_62', tum = oyun(atlas(al(N), false)), durbun = oyun(atlas(al(N + '_scope'), true)), sargi = oyun(atlas(al(N + '_wrap'), true)), surgu = oyun(atlas(birlestir([al(N + '_bolt_a'), al(N + '_bolt_b')]), false)), tetik = oyun(atlas(al(N + '_trigger'), false));
  // kutu şarjör gövdenin ağında ama kopuk parçalardan oluşur: tetik korkuluğunun önünde, kundağın altına sarkanlar
  const kok = [], bul = i => { while (kok[i] !== i) i = kok[i] = kok[kok[i]]; return i; }, yerel = new Map(), no = []; for (let i = 0; i < tum.P.length / 3; i++) { const a = tum.P.slice(i * 3, i * 3 + 3).map(v => Math.round(v * 2e4)).join(); if (!yerel.has(a)) { yerel.set(a, kok.length); kok.push(kok.length); } no[i] = yerel.get(a); }
  for (let i = 0; i < tum.I.length; i += 3) for (const j of [1, 2]) kok[bul(no[tum.I[i + j]])] = bul(no[tum.I[i]]);
  const ada = new Map(); tum.I.forEach(i => { const r = bul(no[i]), k = ada.get(r) || ada.set(r, { a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9], n: 0 }).get(r); for (let q = 0; q < 3; q++) { k.a[q] = Math.min(k.a[q], tum.P[i * 3 + q]); k.b[q] = Math.max(k.b[q], tum.P[i * 3 + q]); } k.n++; });
  const sarAda = new Set(); for (const [r, k] of ada) { const sarkiyor = k.a[1] < -.02 && k.a[2] > -.175 && k.b[2] < -.06; if (k.a[2] > -.2 && k.b[2] < -.03 && k.a[1] < .0) console.log('ada', sarkiyor ? 'ŞARJÖR' : 'gövde ', k.a.map(v => v.toFixed(3)).join(' '), '/', k.b.map(v => v.toFixed(3)).join(' '), k.n / 3); if (sarkiyor) sarAda.add(r); }
  const sec = f => ({ ...tum, I: tum.I.filter((_, i) => f(sarAda.has(bul(no[tum.I[i - i % 3]])))) }), sik = m => { const y = new Map(), o = { P: [], N: [], U: [], I: [] }; for (const i of m.I) { if (!y.has(i)) { y.set(i, o.P.length / 3); o.P.push(...m.P.slice(i * 3, i * 3 + 3)); o.N.push(...m.N.slice(i * 3, i * 3 + 3)); o.U.push(m.U[i * 2], m.U[i * 2 + 1]); } o.I.push(y.get(i)); } return o; };
  const govde = birlestir([sik(sec(s => !s)), durbun, sargi]), sar = sik(sec(s => s));
  const kutu = m => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; m.P.forEach((v, i) => { const k = i % 3; a[k] = Math.min(a[k], v); b[k] = Math.max(b[k], v); }); return [a.map(v => +v.toFixed(4)), b.map(v => +v.toFixed(4))]; };
  for (const [ad, m] of Object.entries({ govde, sar, surgu, tetik })) console.log(ad, JSON.stringify(kutu(m)), m.I.length / 3);
  let u = -1e9, uy = 0; for (let i = 0; i < govde.P.length; i += 3) if (-govde.P[i + 2] > u) { u = -govde.P[i + 2]; uy = govde.P[i + 1]; } console.log('namlu ucu', -u, uy);
  const t = al(N + '_bolt_b').t, tk = kutu(tetik), yer = { 2: [0, t[1] + DY, -t[0] + C], 3: [0, tk[1][1] - .004, (tk[0][2] + tk[1][2]) / 2] };
  console.log('yer', JSON.stringify(yer));
  yaz('keskin', [govde, sar, surgu, tetik], { yer, fisek: 0 });
  yaz('keskin-uzak', [azalt(govde, 2200), azalt(sar, 80), azalt(surgu, 200), azalt(tetik, 40)], { yer: { 2: yer[2], 3: yer[3] } }); }

// ---- AKM ---- yapim/silah_akm.py'nin yazdığı parçalar (oyun ekseninde). Klasörü AKM=... ile verilir
if (process.env.AKM) { const d = JSON.parse(readFileSync(`${process.env.AKM}/akm.json`)), { govde, sar, surgu, tetik } = d;
  const k = (m, i, f) => f(...m.P.filter((_, j) => j % 3 === i)), yer = { 3: [0, k(tetik, 1, Math.max) - .004, (k(tetik, 2, Math.min) + k(tetik, 2, Math.max)) / 2] };
  let u = -1e9, uc = 0; for (let i = 0; i < surgu.P.length; i += 3) if (surgu.P[i] > u) { u = surgu.P[i]; uc = i; }
  console.log('kurma kolu ucu', surgu.P.slice(uc, uc + 3).map(v => +v.toFixed(4)));
  yaz('akm', [govde, sar, surgu, tetik], { yer, fisek: 0 });
  yaz('akm-uzak', [azalt(birlestir([govde, surgu]), 1400), azalt(sar, 120), null, azalt(tetik, 40)], { yer: { 3: yer[3] } }); }
