// Motor işçisi: hesaplar oyunu dondurmasın diye ayrı iş parçacığında çalışır.
const ready = (async () => {
  const bytes = await (await fetch('motor.wasm?v=3')).arrayBuffer();
  return (await WebAssembly.instantiate(bytes, {})).instance.exports;
})();
onmessage = async ({ data: m }) => {
  try {
    const x = await ready, put = (k, v) => new Int8Array(x.memory.buffer, x.girdi(), 52).set(v, k * 26);
    put(0, m.pos);
    if (m.op === 'eval') return postMessage({ id: m.id, out: x.degerlendir(m.depth, m.w[0], m.w[1]) });
    if (m.op === 'dene') { x.dene(m.from, m.count, m.seed, m.plies, m.w[0], m.w[1]); return postMessage({ id: m.id, out: Array.from(new Float32Array(x.memory.buffer, x.cikti(), 8)) }); }
    if (m.op === 'zarlar') {                // 21 zarın her biri için en iyi hamle
      const out = [];
      for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) { x.sirala(a, b, 0, 1, m.w[0], m.w[1], 0); const r = new Float32Array(x.memory.buffer, x.cikti(), 34); out.push({ k: (a === b ? 1 : 2) / 36, q: Array.from(r.subarray(0, 26)), r: Array.from(r.subarray(26, 32)) }); }
      return postMessage({ id: m.id, out });
    }
    if (m.played) put(1, m.played);
    const n = x.sirala(m.d[0], m.d[1], m.depth, m.keep, m.w[0], m.w[1], m.played ? 1 : 0), o = new Float32Array(x.memory.buffer, x.cikti(), n * 34), out = [];
    for (let i = 0; i < n; i++) { const r = o.subarray(i * 34, i * 34 + 34); out.push({ q: Array.from(r.subarray(0, 26)), r: Array.from(r.subarray(26, 32)), v: r[32], depth: r[33] }); }
    postMessage({ id: m.id, out });
  } catch (e) { postMessage({ id: m.id, error: String(e) }); }
};
