// Katlama zarı: 5 puanlık maçta katlama, kabul ve pas kararları.
// Değerler maçı kazanma olasılığıdır. Tablo Kazaross XG2; küpün canlılığı Janowski yaklaşımıyla hesaba katılır.
const Kup = (() => {
  const PRE = [[.5, .67736, .75076, .81436, .84179], [.32264, .5, .59947, .6687, .74359], [.24924, .40053, .5, .5715, .64795], [.18564, .3313, .4285, .5, .57732], [.15821, .25641, .35205, .42268, .5]];
  const POST = [.5, .48803, .32264, .31002, .19012], LIVE = .68;
  // c: { a, b } iki tarafın 5'e kalan puanı (a: zar atacak olan), post: Crawford elinden itibaren doğru, no: bu elde küp yok
  const met = (a, b, post) => a <= 0 ? 1 : b <= 0 ? 0 : !post ? PRE[a - 1][b - 1] : a === 1 ? 1 - POST[b - 1] : b === 1 ? POST[a - 1] : PRE[a - 1][b - 1];
  const win = (c, n) => met(c.a - n, c.b, c.post), lose = (c, n) => met(c.a, c.b - n, c.post), flip = c => ({ ...c, a: c.b, b: c.a });
  const turn = r => [r[3], r[4], r[5], r[0], r[1], r[2]], wins = r => r[0] + r[1] + r[2];
  const ends = (c, r, v) => { const p = wins(r), g = p > 0 ? (r[1] + r[2]) / p : 0, h = p < 1 ? (r[4] + r[5]) / Math.max(1e-6, 1 - p) : 0; return [(1 - h) * lose(c, v) + h * lose(c, 2 * v), (1 - g) * win(c, v) + g * win(c, 2 * v)]; };
  // Rakip v'den 2v'ye katlarsa oynayanın kabul için gereken en az kazanma olasılığı (küp canlı sayılır)
  function takePoint(c, r, v) {
    const [lo, hi] = ends(c, r, 2 * v), pass = lose(c, v); if (pass <= lo) return 0;
    if (c.a <= 2 * v) return Math.min(1, (pass - lo) / Math.max(1e-9, hi - lo));        // yeniden katlamanın anlamı yok
    const cash = 1 - takePoint(flip(c), turn(r), 2 * v); return Math.min(1, cash * (pass - lo) / Math.max(1e-9, win(c, 2 * v) - lo));
  }
  // o: küp kimde (0 zar atacak, 1 rakibi, -1 ortada)
  function still(c, r, v, o) {
    const p = wins(r), [lo, hi] = ends(c, r, v), dead = lo + p * (hi - lo); if (c.no) return dead;
    const mine = o !== 1 && c.a > v, his = o !== 0 && c.b > v; if (!mine && !his) return dead;
    const x0 = his ? takePoint(c, r, v) : 0, y0 = his ? lose(c, v) : lo, x1 = mine ? 1 - takePoint(flip(c), turn(r), v) : 1, y1 = mine ? win(c, v) : hi;
    let live; if (p < x0) live = lo + (y0 - lo) * p / x0; else if (p > x1) live = y1 + (hi - y1) * (p - x1) / Math.max(1e-9, 1 - x1); else live = y0 + (y1 - y0) * (p - x0) / Math.max(1e-9, x1 - x0);
    return (1 - LIVE) * dead + LIVE * live;
  }
  // n: { r, kids: [{ k, n }] } zar ağacı; değer hep zar atacak oyuncunundur
  const over = o => o < 0 ? o : 1 - o;
  const rolls = (c, n, v, o) => n.kids ? n.kids.reduce((s, x) => s + x.k * (1 - best(flip(c), x.n, v, over(o))), 0) : still(c, n.r, v, o);
  const may = (c, v, o) => !c.no && o !== 1 && c.a > v;
  const best = (c, n, v, o) => { const nd = rolls(c, n, v, o); return may(c, v, o) ? Math.max(nd, Math.min(win(c, v), rolls(c, n, 2 * v, 1))) : nd; };
  async function tree(pos, depth, w) {
    const all = [], root = { pos }; all.push(root); let layer = [root];
    for (let d = 0; d < depth; d++) { const next = []; const got = await Promise.all(layer.map(n => n.end ? null : Motor.rolls(n.pos, w))); layer.forEach((n, i) => { if (got[i]) n.kids = got[i].map(x => { const m = { pos: x.q.map((_, r) => -x.q[25 - r]), r: turn(x.r), end: !x.q.some(y => y > 0) }; next.push(m); return { k: x.k, n: m }; }); }); layer = next; }
    const up = n => { if (n.kids) { const t = Array(6).fill(0); for (const x of n.kids) { up(x.n); turn(x.n.r).forEach((v, i) => { t[i] += x.k * v; }); } n.r = t; } }; up(root); return root;
  }
  // Karar: nd katlamadan, dt katla ve kabul, dp katla ve pas; hepsi zar atacak olanın, bir oyunluk puan ölçeğinde
  async function decide(pos, c, v, o, depth = 2) {
    const n = await tree(pos, depth, worth(c, v)), hi = win(c, v), lo = lose(c, v), half = (hi - lo) / 2, eq = x => (x - (hi + lo) / 2) / half;
    const nd = eq(rolls(c, n, v, o)), dt = eq(rolls(c, n, 2 * v, 1));
    return pack(c, v, o, n.r, nd, dt);
  }
  function pack(c, v, o, r, nd, dt) {
    const n = { r }, hi = win(c, v), half = (hi - lose(c, v)) / 2, dp = 1, take = dt < dp, dbl = may(c, v, o) && Math.min(dt, dp) > nd;
    const f = flip(c), t = turn(n.r), [l2, h2] = ends(f, t, 2 * v);
    return { c, v, o, nd, dt, dp, take, dbl, half, r: n.r, win: wins(n.r), need: Math.max(0, Math.min(1, (lose(f, v) - l2) / Math.max(1e-9, h2 - l2))), good: !dbl && !take && nd >= 1 };
  }
  // Karmaşık konumda ağın kazanma ve mars tahmini şaşabilir: konum oyun sonuna dek oynatılır, karar buna göre düzeltilir
  let team = null;
  async function verify(pos, q, count = 72) {
    team ||= [engineWorker(), engineWorker()]; const back = pos.map((_, r) => -pos[25 - r]), t = Array(6).fill(0), w = worth(flip(q.c), q.v), jobs = [];
    for (let k = 0; k < count; k += 36) jobs.push(team[k / 36 % 2].trial(back, k, 36, 0, w)); for (const x of await Promise.all(jobs)) for (let i = 0; i < 6; i++) t[i] += x[i] / count;
    return adjust(q, turn(t).map(x => Math.max(0, x)), count);
  }
  function adjust(q, r, count) {
    const hi = win(q.c, q.v), lo = lose(q.c, q.v), half = (hi - lo) / 2, d = (v, o) => (still(q.c, r, v, o) - still(q.c, q.r, v, o)) / half;
    return { ...pack(q.c, q.v, q.o, r, q.nd + d(q.v, q.o), q.dt + d(2 * q.v, 1)), checked: count };
  }
  const rest = () => { if (team) for (const w of team) w.end(); team = null; };
  // choice: roll, double, take, drop
  const loss = (q, choice) => { const d = Math.min(q.dt, 1); return Math.max(0, choice === 'roll' ? d - q.nd : choice === 'double' ? q.nd - d : choice === 'take' ? q.dt - 1 : 1 - q.dt); };
  const idea = (q, choice) => choice === 'take' || choice === 'drop' ? (q.dt < 1 ? 'kabul' : 'pas') : q.dbl ? 'katla' : q.dt >= 1 ? 'marsa' : 'erken';
  const right = (q, choice) => choice === 'take' || choice === 'drop' ? (q.take ? 'kabul et.' : 'pas geç.') : q.dbl ? `katla, rakip ${q.take ? 'kabul etmeli' : 'pas geçmeli'}.` : q.dt >= 1 ? 'katlama, mars için oyna.' : 'katlama, zar at.';
  function worth(c, v) { const hi = win(c, v), lo = lose(c, v), half = Math.max(1e-6, (hi - lo) / 2), mid = (hi + lo) / 2; return { 0: (win(c, 2 * v) - mid) / half, 1: (mid - lose(c, 2 * v)) / half, half }; }
  const context = (s, p) => ({ a: 5 - s.score[p], b: 5 - s.score[1 - p], post: !!(s.craw || s.post), no: !!s.craw });
  return { rest, loss, idea, right, decide, verify, adjust, pack, worth, context, met, takePoint };
})();
