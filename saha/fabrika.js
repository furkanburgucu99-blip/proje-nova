// Saha: Fabrika haritasının görüntüsü. Modeller ve ışık yapim/fabrika.py ile (Blender, Cycles) hazırlanır, fabrika.bin'den okunur.
// Eşyaların ışığı köşelerde, zemin ve duvarlarınki isik3/gunes3 dokusunda durur. Marka, kişi ve gerçek üretim yerleşimi yoktur.
const DOKU = ['yol', 'salon', 'cim', 'siva', 'sac', 'panel', 'cakil', 'cam', 'tel', 'cit', 'yaprak', 'etiket'], V = '?v=1', X = {}; let bekle = null;
/** Modeli ve dokuları indirir (bir kez) */
export const indir = T => bekle ||= (async () => {
  const L = new T.TextureLoader(), z = typeof DecompressionStream === 'function', al = async () => { const r = await fetch(`saha/doku/fabrika.bin${z ? '.gz' : ''}${V}`); if (!r.ok) throw new Error('fabrika.bin inmedi'); return z ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : r.arrayBuffer(); };
  const [bin] = await Promise.all([al(), ...DOKU.map(k => L.loadAsync(`saha/doku/f_${k}.webp${V}`).then(t => { t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = k === 'yaprak' ? 2 : 8; X[k] = t; }))]); X.bin = bin;
})().catch(e => { bekle = null; throw e; });
/** Sahneyi kurar. lit: ışık dokulu malzeme, isi: seken ışığın çarpanı, gun: güneşin rengi, yon: güneşin yönü */
export function kur({ T, scene, lit, isi, gun, yon }) {
  const b = X.bin, n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n; const al = (A, c) => { const r = new A(b, p, c); p += r.byteLength + (-r.byteLength & 3); return r; };
  const f = x => x.toFixed(4), GUN = `vec3( ${gun.map(f).join()} )`, YON = `vec3( ${yon.toArray().map(f).join()} )`;
  const kafa = 'attribute vec4 renk; attribute vec4 isi; varying vec4 vRenk; varying vec4 vIsi; varying float vPar;', bas = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + kafa).replace('#include <begin_vertex>', `#include <begin_vertex>\nvRenk = vec4( renk.rgb * renk.rgb, renk.a ); vIsi = vec4( isi.rgb * isi.rgb * ${f(isi)}, isi.a * max( 0., dot( normal, ${YON} ) ) ); vec3 yr = ( modelMatrix * vec4( position, 1. ) ).xyz; vec3 bk = normalize( yr - cameraPosition ); float ys = renk.a < .2 ? 1. : 0.; vPar = ys * smoothstep( -.15, .5, reflect( bk, normal ).y ) * ( .07 + .55 * pow( 1. - abs( dot( bk, normal ) ), 3. ) );`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vRenk; varying vec4 vIsi; varying float vPar;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vRenk.rgb;'); };
  // düz: hafif kademe ve yapraklar; ince: güneş ve gölge canlı, seken ışık hazır
  const duz = o => { const m = new T.MeshBasicMaterial(o); m.customProgramCacheKey = () => 'fabduz'; m.onBeforeCompile = s => { bas(s); s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse = vIsi.rgb + ${GUN} * vIsi.a;`).replace( '#include <opaque_fragment>', 'outgoingLight += vPar * vec3( .52, .63, .74 );\n#include <opaque_fragment>' ); }; m.userData.plain = m; return m; };
  const kati = new T.MeshStandardMaterial({ map: X.etiket, metalness: 0, envMapIntensity: .8 }); kati.customProgramCacheKey = () => 'fabince';
  kati.onBeforeCompile = s => { bas(s); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRenk.a;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse = diffuseColor.rgb * vIsi.rgb; reflectedLight.indirectSpecular *= clamp( dot( vIsi.rgb, vec3( .8 ) ), 0., 1. );'); };
  kati.userData.plain = duz({ map: X.etiket }); const yaprak = duz({ map: X.yaprak, alphaTest: .4, side: T.DoubleSide });
  // uzaktaki bölüm sade listeyle çizilir: atılan ayrıntı ekranda bir buçuk noktadan küçüktür
  const uzak = (c, a, b) => Math.hypot(...[0, 1, 2].map(i => Math.max(a[i] - c[12 + i], 0, c[12 + i] - b[i])));
  const seyrek = (m, g, q) => { const [a, b] = q.kutu, n = q.t[0] / 6; m.onBeforeRender = (r, s, cam) => { const u = uzak(cam.matrixWorld.elements, a, b) * cam.projectionMatrix.elements[5] ** -1 * 1.73, ince = r.shadowMap.autoUpdate; g.setDrawRange(0, Math.ceil(n * (u > 22 ? (ince ? .6 : .42) : u > 9 ? (ince ? .8 : .6) : ince ? 1 : .8)) * 6); }; m.onBeforeShadow = () => g.setDrawRange(0, Math.ceil(n * .6) * 6); };
  const kademe = (m, g, q) => { const bas = q.t.map((_, i) => q.t.slice(0, i).reduce((a, b) => a + b, 0)), sec = i => { i = Math.min(i, q.t.length - 1); g.setDrawRange(bas[i], q.t[i]); }, [a, b] = q.kutu;
    m.onBeforeRender = (r, s, cam) => { const c = cam.matrixWorld.elements, u = uzak(c, a, b), nok = r.domElement.height * cam.projectionMatrix.elements[5] / 2 / Math.max(u, .01), pay = m.material === kati ? 2 : 3.6; let i = 0; while (i < H.sade.length && H.sade[i] * nok < pay) i++; sec(i); };
    m.onBeforeShadow = () => sec(3); };
  for (const q of H.par) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(al(Int16Array, q.n * 4), 4)); g.setAttribute('normal', new T.BufferAttribute(al(Int8Array, q.n * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(al(Uint16Array, q.n * 2), 2, true)); g.setAttribute('renk', new T.BufferAttribute(al(Uint8Array, q.n * 4), 4, true)); g.setAttribute('isi', new T.BufferAttribute(al(Uint8Array, q.n * 4), 4, true)); g.setIndex(new T.BufferAttribute(al(q.n < 65536 ? Uint16Array : Uint32Array, q.t.reduce((a, b) => a + b)), 1));
    const m = new T.Mesh(g, q.y ? yaprak : kati); m.position.set(...q.o); m.scale.setScalar(q.k); m.castShadow = !q.u; m.receiveShadow = !q.y; m.renderOrder = q.y ? 2 : q.u ? 1 : 0; if (q.y) seyrek(m, g, q); else kademe(m, g, q); scene.add(m);
  }
  for (const [ad, k] of H.duz) {
    const a = al(Float32Array, k * 4 * 13), g = new T.BufferGeometry(), w = new T.InterleavedBuffer(a, 13), ix = [], yuz = new Float32Array(k * 4); if (!k) continue; for (const [s, c, o] of [['position', 3, 0], ['normal', 3, 3], ['uv', 2, 6], ['uv1', 2, 8], ['color', 3, 10]]) g.setAttribute(s, new T.InterleavedBufferAttribute(w, c, o));
    for (let i = 0; i < k * 4; i++) yuz[i] = Math.max(0, a[i * 13 + 3] * yon.x + a[i * 13 + 4] * yon.y + a[i * 13 + 5] * yon.z); for (let i = 0; i < k; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); g.setAttribute('yuz', new T.BufferAttribute(yuz, 1)); g.setIndex(ix);
    let m; if (ad === 'isik') m = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.5, 1.5, 1.5) }), m.userData.plain = m;
    else { m = lit({ map: X[ad] || null, roughness: ad === 'cam' ? .12 : ad === 'salon' ? .42 : .9, envMapIntensity: ad === 'cam' ? 1 : .5 }); const o = ad === 'cizgi' ? { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } : ad === 'tel' ? { transparent: true, depthWrite: false, side: T.DoubleSide } : {}; Object.assign(m, o); Object.assign(m.userData.plain, o); }
    const e = new T.Mesh(g, m); e.receiveShadow = ad !== 'isik'; e.castShadow = ad === 'siva' || ad === 'sac' || ad === 'panel' || ad === 'cit'; e.renderOrder = ad === 'cizgi' ? 4 : ad === 'yol' || ad === 'salon' || ad === 'cim' || ad === 'cakil' ? 3 : 1; scene.add(e);
  }
  return () => {};
}
