// Dama ve satranç motorları. Satranç: Stockfish 19 (stockfish/), dama: kendi motorumuz (motor-dama/). İkisi de ayrı iş parçacığında çalışır.
// Satır: { path, pr, v (sıradakinin puanı, 100 = 1 er), w (sıradakinin kazanma beklentisi 0..1), mat (kaç hamlede, eksi: mat olur), d, pv: [{path, pr}] }
const Zeka = (() => {
  const WIN = 30000, SURE = 29000, K = { satranc: .00368208, dama: 1 / 400 };          // satrançta Lichess eğrisi; damada ağın kendi ölçeği
  const chance = (o, v) => v > SURE ? 1 : v < -SURE ? 0 : 1 / (1 + Math.exp(-K[o] * v));
  const key = m => m.path[0] + '-' + m.path[m.path.length - 1] + '-' + (m.hit ? [...m.hit].sort((a, b) => a - b) : '') + (m.pr || '');
  let chain = Promise.resolve(), fish = null, dama = null;
  // İşler sıraya girer. still: sırası geldiğinde hâlâ gerekli mi
  const line = f => { const r = chain.then(f); chain = r.catch(() => {}); return r; };
  const soon = (p, ms, why) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(Error(why)), ms); })]).finally(() => clearTimeout(t)); };

  // ---- Stockfish (UCI) ----
  const nm = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1), sq = t => 'abcdefgh'.indexOf(t[0]) + 8 * (t[1] - 1), uci = m => nm(m.path[0]) + nm(m.path[m.path.length - 1]) + (m.pr || ''), back = t => ({ path: [sq(t), sq(t.slice(2))], ...(t[4] && { pr: t[4] }) });
  function fen(p) {
    const rows = []; for (let r = 7; r >= 0; r--) rows.push(p.b.slice(8 * r, 8 * r + 8).replace(/\.+/g, x => x.length));
    return `${rows.join('/')} ${p.t ? 'b' : 'w'} ${p.c || '-'} ${p.e >= 0 ? nm(p.e) : '-'} ${p.n} 1`;
  }
  function open() {
    if (fish) return fish; const w = new Worker('stockfish/stockfish-19-lite-single.js'); let on = null;
    const say = t => w.postMessage(t), run = (cmds, end, ms) => soon(new Promise((ok, no) => { const l = []; on = t => { l.push(t); if (t.startsWith(end)) ok(l); }; w.onerror = e => no(Error(e.message || 'motor')); cmds.forEach(say); }), ms, 'motor yanıt vermedi');
    w.onmessage = e => { for (const t of String(e.data).split('\n')) if (on) on(t); };
    fish = run(['uci'], 'uciok', 60000).then(() => run(['setoption name Hash value 32', 'isready'], 'readyok', 60000)).then(() => ({ run, w })); fish.catch(() => { w.terminate(); fish = null; }); return fish;
  }
  async function chess(g, { ms = 800, depth = 0, count = 1, only = null, elo = 0 }) {
    const f = await open(), past = g.past || [], from = past.length ? past[0].p : g.p, moves = past.map(x => uci(x.m));
    const l = await f.run([`setoption name MultiPV value ${elo ? 1 : count}`, `setoption name UCI_LimitStrength value ${elo ? 'true' : 'false'}`, ...(elo ? [`setoption name UCI_Elo value ${elo}`] : []), `position fen ${fen(from)}${moves.length ? ' moves ' + moves.join(' ') : ''}`, `go ${depth ? 'depth ' + depth : 'movetime ' + ms}${only ? ' searchmoves ' + uci(only) : ''}`], 'bestmove', 30000 + ms).catch(e => { f.w.terminate(); fish = null; throw e; });
    // Kesinleşmemiş (bound) satırlar yalnız başka satır yoksa kullanılır; kısa kesilmiş devam yolu öncekini silmez
    const rows = new Map(); for (const t of l) { const x = t.match(/ depth (\d+) .*?(?:multipv (\d+) )?score (cp|mate) (-?\d+)( lowerbound| upperbound)?.* pv (.+)$/); if (!x) continue; const n = +(x[2] || 1), old = rows.get(n); if (x[5] && old && !old.loose) continue; let pv = x[6].trim(); if (old && old.t.startsWith(pv)) pv = old.t; rows.set(n, { t: pv, loose: !!x[5], d: +x[1], v: x[3] === 'cp' ? +x[4] : +x[4] > 0 ? WIN - 2 * x[4] + 1 : -WIN - 2 * x[4], pv: pv.split(' ').map(back) }); }
    const best = l[l.length - 1].split(' ')[1]; if (elo) return best === '(none)' ? [] : [{ ...back(best), v: 0, d: 0, pv: [back(best)] }];
    const seen = new Set(), out = []; for (const x of [...rows.entries()].sort((a, b) => a[0] - b[0]).map(x => x[1])) { const k = key(x.pv[0]); if (!seen.has(k)) { seen.add(k); out.push({ path: x.pv[0].path, ...(x.pv[0].pr && { pr: x.pv[0].pr }), v: x.v, d: x.d, pv: x.pv }); } } return out.sort((a, b) => b.v - a.v);
  }

  // ---- Dama ----
  let serial = 0; const asked = new Map();
  function board() {
    if (dama) return dama; const w = new Worker('dama-motor.js?v=1'); w.onmessage = ({ data: m }) => { const j = asked.get(m.id); if (!j) return; asked.delete(m.id); m.error ? j[1](Error(m.error)) : j[0](m.out); }; w.onerror = e => { for (const j of asked.values()) j[1](Error(e.message || 'motor')); asked.clear(); w.terminate(); dama = null; };
    return dama = w;
  }
  async function turkish(g, { ms = 800, depth = 60, count = 1, only = null, nodes = 0 }) {
    const w = board(), id = ++serial, past = (g.past || []).map(x => x.p.b + x.p.t), hit = m => { let lo = 0, hi = 0; for (const q of m.hit) q < 32 ? lo |= 1 << q : hi |= 1 << (q - 32); return [m.path[0], m.path[m.path.length - 1], lo >>> 0, hi >>> 0]; };
    if (only && !only.hit) only = Kurallar.dama.moves(g.p).find(m => m.path.join() === only.path.join());
    const out = await soon(new Promise((ok, no) => { asked.set(id, [ok, no]); w.postMessage({ id, b: g.p.b + g.p.t, n: g.p.n, past, ms, depth, count, nodes, only: only ? hit(only) : null }); }), 60000 + ms, 'motor yanıt vermedi').catch(e => { w.terminate(); dama = null; throw e; });
    return out.map(x => { let p = g.p; const pv = []; for (const [a, b, lo, hi] of x.pv) { const m = Kurallar.dama.moves(p).find(m => m.path[0] === a && m.path[m.path.length - 1] === b && hit(m)[2] === lo >>> 0 && hit(m)[3] === hi >>> 0); if (!m) break; pv.push({ path: m.path, hit: m.hit }); p = Kurallar.dama.apply(p, m); } return { path: pv[0].path, hit: pv[0].hit, v: x.v, d: x.d, pv }; });
  }

  // o oyun, g: { p konum, past: son geri dönülmez hamleden beri [{p, m}] }
  const ask = (o, g, q = {}) => line(async () => {
    if (q.still && !q.still()) return null; const l = await (o === 'dama' ? turkish : chess)(g, q);
    // Motor alınan taşı söylemez; aynı hamleyi tanıyabilmek için kurallardan eklenir
    if (o === 'satranc') { const all = Kurallar.satranc.moves(g.p); for (const x of l) { const m = all.find(m => uci(m) === uci(x)); if (m) x.hit = x.pv[0].hit = m.hit; } }
    return l.map(x => ({ ...x, w: chance(o, x.v), mat: Math.abs(x.v) > SURE ? Math.sign(x.v) * Math.ceil((WIN - Math.abs(x.v)) / 2) : 0 }));
  });

  // ---- Rakip güçleri ----
  // soft: sığ aramanın en iyi birkaç hamlesinden, farka göre ağırlıklı rastgele seçim. elo: Stockfish'in kendi güç ayarı.
  const POWER = {
    satranc: [{ ad: 'Yeni başlayan', soft: [1, 250] }, { ad: 'Kolay', soft: [1, 150] }, { ad: 'Orta', elo: 1400 }, { ad: 'İyi', elo: 1700 }, { ad: 'Güçlü', elo: 2000 }, { ad: 'Usta', elo: 2400 }, { ad: 'Tam güç' }],
    dama: [{ ad: 'Yeni başlayan', soft: [1, 180] }, { ad: 'Kolay', soft: [2, 130] }, { ad: 'Orta', soft: [3, 50] }, { ad: 'İyi', soft: [5, 22] }, { ad: 'Güçlü', nodes: 20000 }, { ad: 'Usta', nodes: 150000 }, { ad: 'Tam güç' }]
  };
  async function reply(o, g, power, ms = 1500) {
    const k = POWER[o][power] || POWER[o][POWER[o].length - 1]; if (k.elo) return (await ask(o, g, { ms: 500, elo: k.elo }))[0]; if (k.nodes) return (await ask(o, g, { ms: 0, nodes: k.nodes }))[0];
    if (!k.soft) return (await ask(o, g, { ms }))[0];
    const l = await ask(o, g, { depth: k.soft[0], ms: 0, count: 40 }), w = l.map(x => Math.exp(-Math.min(3000, l[0].v - x.v) / k.soft[1])); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (const [i, x] of l.entries()) if ((r -= w[i]) <= 0) return x; return l[0];
  }
  return { ask, reply, chance, key, POWER, fen, uci, WIN, SURE };
})();
