// Dama motorunun işçisi: hesaplar oyunu dondurmasın diye ayrı iş parçacığında çalışır. Kaynağı motor-dama/.
const ready = (async () => {
  const bytes = await (await fetch('dama.wasm?v=1')).arrayBuffer(), x = (await WebAssembly.instantiate(bytes, { env: { simdi: () => performance.now() } })).instance.exports;
  try { // üç taşlı oyun sonlarının kesin sonuçları; yüklenemezse arama yine çalışır
    const t = new Uint8Array(await new Response((await fetch('dama-tablo.bin.gz?v=1')).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), p = x.yer(t.length);
    new Uint8Array(x.memory.buffer, p, t.length).set(t); x.tablo(p, t.length);
  } catch (e) { console.warn('dama tablosu yok', e); }
  return x;
})();
onmessage = async ({ data: m }) => {
  try {
    const x = await ready, put = (i, t) => { const u = new Uint8Array(x.memory.buffer, x.girdi() + 65 * i, 65); for (let k = 0; k < 65; k++) u[k] = t.charCodeAt(k); };
    put(0, m.b); m.past.slice(-127).forEach((t, i) => put(i + 1, t));
    const only = m.only ? x.sira(...m.only) : -1; if (m.only && only < 0) throw Error('kural dışı hamle');
    const n = x.ara(m.n, Math.min(127, m.past.length), m.depth, m.ms, m.nodes || 0, m.count, only), o = new Int32Array(x.memory.buffer, x.cikti(), 8192), out = []; let i = 0;
    for (let k = 0; k < n; k++) { const v = o[i++], d = o[i++], l = o[i++], pv = []; for (let j = 0; j < l; j++, i += 4) pv.push([o[i], o[i + 1], o[i + 2], o[i + 3]]); out.push({ v, d, pv }); }
    postMessage({ id: m.id, out });
  } catch (e) { postMessage({ id: m.id, error: String(e) }); }
};
