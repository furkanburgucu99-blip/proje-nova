// Dama (Türk daması) ve satranç kuralları. Konum: b 64 kare (a1=0, h8=63; büyük harf beyaz), t sıra (0 beyaz),
// c rok hakları, e geçerken alma karesi, n taş alınmadan ve er/piyon ilerlemeden geçen yarım hamle.
// Hamle: path uğranan kareler, hit alınan kareler, pr terfi taşı.
const Kurallar = (() => {
  const F = q => q & 7, R = q => q >> 3, IN = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8, side = c => c === '.' ? -1 : c < 'a' ? 0 : 1;
  const name = q => 'abcdefgh'[F(q)] + (R(q) + 1), put = (b, l) => { const a = [...b]; for (const [q, c] of l) a[q] = c; return a.join(''); };
  const row = (c, n = 8) => c.repeat(n);

  // ---- Türk daması ----
  const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];          // karşılıklı yönler 2 arayla
  const Dama = {
    start: () => ({ b: row('.') + row('M', 16) + row('.', 16) + row('m', 16) + row('.'), t: 0, n: 0 }),
    moves(p) {
      const { b, t } = p, a = [...b], out = []; let best = 0;
      const jump = (q, king, dir, path, hit) => {
        let more = false;
        for (let d = 0; d < 4; d++) {
          if (dir >= 0 && d === (dir + 2) % 4) continue;             // iki alış arasında geri dönülmez
          if (!king && d === (t ? 0 : 2)) continue;
          const [x, y] = DIRS[d]; let f = F(q) + x, r = R(q) + y;
          if (king) while (IN(f, r) && a[f + 8 * r] === '.') { f += x; r += y; }
          if (!IN(f, r) || side(a[f + 8 * r]) !== 1 - t) continue;
          const v = f + 8 * r, was = a[v]; f += x; r += y; if (!IN(f, r) || a[f + 8 * r] !== '.') continue;
          more = true; a[v] = '.';                                   // alınan taş hemen kalkar
          do { const to = f + 8 * r; jump(to, king, d, [...path, to], [...hit, v]); f += x; r += y; } while (king && IN(f, r) && a[f + 8 * r] === '.');
          a[v] = was;
        }
        if (!more && hit.length) { if (hit.length > best) { best = hit.length; out.length = 0; } if (hit.length === best) out.push({ path, hit }); }
      };
      for (let q = 0; q < 64; q++) if (side(b[q]) === t) { a[q] = '.'; jump(q, /d/i.test(b[q]), -1, [q], []); a[q] = b[q]; }
      if (best) return out;                                          // almak ve en çoğunu almak zorunlu
      for (let q = 0; q < 64; q++) if (side(b[q]) === t) for (let d = 0; d < 4; d++) {
        const king = /d/i.test(b[q]), [x, y] = DIRS[d]; if (!king && d === (t ? 0 : 2)) continue;
        let f = F(q) + x, r = R(q) + y;
        while (IN(f, r) && b[f + 8 * r] === '.') { out.push({ path: [q, f + 8 * r], hit: [] }); if (!king) break; f += x; r += y; }
      }
      return out;
    },
    apply(p, m) {
      const from = m.path[0], to = m.path[m.path.length - 1]; let c = p.b[from]; const man = /m/i.test(c);
      if (man && R(to) === (p.t ? 0 : 7)) c = p.t ? 'd' : 'D';
      return { b: put(p.b, [[from, '.'], ...m.hit.map(q => [q, '.']), [to, c]]), t: 1 - p.t, n: m.hit.length || (man && R(from) !== R(to)) ? 0 : p.n + 1 };
    },
    key: p => p.b + p.t,
    result(p, moves) {
      const n = [0, 0]; for (const c of p.b) if (c !== '.') n[side(c)]++;
      if (!n[p.t]) return { w: 1 - p.t, why: 'bütün taşları aldı' };
      if (!moves.length) return { w: 1 - p.t, why: 'rakibin oynayacak hamlesini bırakmadı' };
      if (n[0] === 1 && n[1] === 1 && !moves[0].hit.length) return { w: -1, why: 'iki tarafta da tek taş kaldı' };
      return null;
    },
    text: (p, m) => m.path.map(name).join(m.hit.length ? 'x' : '-')
  };

  // ---- Satranç ----
  const HOP = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], DIA = [[1, 1], [1, -1], [-1, -1], [-1, 1]], ALL = [...DIRS, ...DIA];
  const RAYS = { r: DIRS, b: DIA, q: ALL };
  const attacked = (b, q, by) => {                           // q karesini by rengi tehdit ediyor mu
    const f = F(q), r = R(q), at = (x, y) => IN(x, y) ? b[x + 8 * y] : '', is = (c, k) => c && c === (by ? k : k.toUpperCase());
    for (const x of [-1, 1]) if (is(at(f + x, r + (by ? 1 : -1)), 'p')) return true;
    for (const [x, y] of HOP) if (is(at(f + x, r + y), 'n')) return true;
    for (const [x, y] of ALL) {
      if (is(at(f + x, r + y), 'k')) return true;
      let u = f + x, v = r + y; while (IN(u, v) && b[u + 8 * v] === '.') { u += x; v += y; }
      const c = at(u, v); if (is(c, 'q') || is(c, x && y ? 'b' : 'r')) return true;
    }
    return false;
  };
  const Satranc = {
    start: () => ({ b: 'RNBQKBNR' + row('P') + row('.', 32) + row('p') + 'rnbqkbnr', t: 0, c: 'KQkq', e: -1, n: 0 }),
    check: p => attacked(p.b, p.b.indexOf(p.t ? 'k' : 'K'), 1 - p.t),
    moves(p) {
      const { b, t } = p, out = [], add = (from, to, hit = side(b[to]) === 1 - t ? [to] : [], x = {}) => out.push({ path: [from, to], hit, ...x });
      for (let q = 0; q < 64; q++) {
        if (side(b[q]) !== t) continue;
        const k = b[q].toLowerCase(), f = F(q), r = R(q);
        if (k === 'p') {
          const d = t ? -1 : 1, go = (to, hit) => { if (R(to) === (t ? 0 : 7)) for (const pr of 'qrbn') add(q, to, hit, { pr }); else add(q, to, hit); };
          if (b[q + 8 * d] === '.') { go(q + 8 * d, []); if (r === (t ? 6 : 1) && b[q + 16 * d] === '.') add(q, q + 16 * d, []); }
          for (const x of [-1, 1]) if (IN(f + x, r + d)) { const to = q + 8 * d + x; if (side(b[to]) === 1 - t) go(to, [to]); else if (to === p.e) add(q, to, [to - 8 * d]); }
        } else if (k === 'n' || k === 'k') { for (const [x, y] of k === 'n' ? HOP : ALL) if (IN(f + x, r + y) && side(b[f + x + 8 * (r + y)]) !== t) add(q, f + x + 8 * (r + y)); }
        else for (const [x, y] of RAYS[k]) for (let u = f + x, v = r + y; IN(u, v); u += x, v += y) { const c = side(b[u + 8 * v]); if (c === t) break; add(q, u + 8 * v); if (c >= 0) break; }
      }
      const h = t ? 56 : 0, K = t ? 'k' : 'K', Q = t ? 'q' : 'Q', safe = q => !attacked(b, q, 1 - t);
      if ((p.c.includes(K) || p.c.includes(Q)) && safe(h + 4)) {
        if (p.c.includes(K) && b[h + 5] + b[h + 6] === '..' && safe(h + 5) && safe(h + 6)) add(h + 4, h + 6, [], { rook: [h + 7, h + 5] });
        if (p.c.includes(Q) && b[h + 1] + b[h + 2] + b[h + 3] === '...' && safe(h + 3) && safe(h + 2)) add(h + 4, h + 2, [], { rook: [h, h + 3] });
      }
      return out.filter(m => { const n = Satranc.apply(p, m); return !attacked(n.b, n.b.indexOf(K), 1 - t); });
    },
    apply(p, m) {
      const [from, to] = m.path, was = p.b[from], pawn = /p/i.test(was), c = m.pr ? (p.t ? m.pr : m.pr.toUpperCase()) : was, l = [[from, '.'], ...m.hit.map(q => [q, '.']), [to, c]];
      if (m.rook) l.push([m.rook[0], '.'], [m.rook[1], p.t ? 'r' : 'R']);
      const lost = { 0: 'Q', 7: 'K', 4: 'KQ', 56: 'q', 63: 'k', 60: 'kq' };
      return { b: put(p.b, l), t: 1 - p.t, c: [...p.c].filter(x => !((lost[from] || '') + (lost[to] || '')).includes(x)).join(''), e: pawn && Math.abs(to - from) === 16 ? (from + to) / 2 : -1, n: pawn || m.hit.length ? 0 : p.n + 1 };
    },
    // geçerken alma hakkı yalnız gerçekten kullanılabiliyorsa konumu farklı kılar
    key: (p, moves) => p.b + p.t + p.c + (p.e >= 0 && moves.some(m => m.path[1] === p.e && /p/i.test(p.b[m.path[0]])) ? p.e : ''),
    result(p, moves) {
      if (!moves.length) return Satranc.check(p) ? { w: 1 - p.t, why: 'mat etti', mate: true } : { w: -1, why: 'pat: sıradakinin oynayacak hamlesi yok' };
      const l = [...p.b].map((c, q) => [c.toLowerCase(), (F(q) + R(q)) % 2]).filter(x => x[0] !== '.' && x[0] !== 'k');
      if (!l.length || (l.length === 1 && 'bn'.includes(l[0][0])) || (l.every(x => x[0] === 'b') && new Set(l.map(x => x[1])).size === 1)) return { w: -1, why: 'kalan taşlarla mat edilemez' };
      return null;
    },
    text(p, m, moves) {
      const [from, to] = m.path, k = p.b[from].toLowerCase(), n = Satranc.apply(p, m), next = Satranc.moves(n), end = Satranc.check(n) ? (next.length ? '+' : '#') : '', T = { k: 'Ş', q: 'V', r: 'K', b: 'F', n: 'A' };
      if (m.rook) return (F(to) === 6 ? '0-0' : '0-0-0') + end;
      if (k === 'p') return (m.hit.length ? 'abcdefgh'[F(from)] + 'x' : '') + name(to) + (m.pr ? '=' + T[m.pr] : '') + end;
      const same = moves.filter(x => x.path[1] === to && x.path[0] !== from && p.b[x.path[0]] === p.b[from]).map(x => x.path[0]);
      const which = !same.length ? '' : same.every(q => F(q) !== F(from)) ? name(from)[0] : same.every(q => R(q) !== R(from)) ? name(from)[1] : name(from);
      return T[k] + which + (m.hit.length ? 'x' : '') + name(to) + end;
    }
  };

  const G = { dama: Dama, satranc: Satranc }, hash = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  // Oyun: konum + görülen konumlar (üç tekrar) + hamle yazıları
  const begin = o => { const p = G[o].start(); return { p, seen: [hash(G[o].key(p, G[o].moves(p)))], text: [] }; };
  // path ve terfi taşı eşleşen kurallı hamleyi oynar; yoksa null
  function play(o, g, path, pr) {
    const E = G[o], moves = E.moves(g.p), m = Array.isArray(path) && moves.find(x => x.path.join() === path.join() && (x.pr || '') === (pr || '')); if (!m) return null;
    const p = E.apply(g.p, m), next = E.moves(p), k = hash(E.key(p, next)), seen = [...(p.n ? g.seen : []), k];
    let end = E.result(p, next);
    if (!end && seen.filter(x => x === k).length >= 3) end = { w: -1, why: 'aynı konum üç kez tekrarlandı' };
    if (!end && p.n >= 100) end = { w: -1, why: o === 'dama' ? '50 hamledir taş alınmadı, ilerleme olmadı' : '50 hamledir taş alınmadı, piyon oynanmadı' };
    return { g: { p, seen, text: [...g.text, E.text(g.p, m, moves)] }, m, end };
  }
  return { ...G, begin, play, name, side };
})();
if (typeof module !== 'undefined') module.exports = Kurallar;
