// Dama ve satranç ekranı. Kurallar kurallar.js'te; bağlantı, lobi, laf ve el uzatma index.html'deki ortak yapıdadır.
// Oyun durumu: o oyun adı, w beyazı oynayan koltuk, g Kurallar oyunu, last son hamle.
const OYUN = { tavla: 'Tavla', dama: 'Dama', satranc: 'Satranç' };
const Kare = (() => {
  const M = 36, Q = 91, SHEET = 'kqrbnpKQRBNP';
  let box, svg, men = [], sel = null, trail = [], draft = null, ask = null, seen = '', hold = null;
  const colorOf = (s, seat) => seat === s.w ? 0 : 1, seatOf_ = (s, c) => c ? 1 - s.w : s.w;
  const down = () => state && colorOf(state, me) === 1;            // siyah oynayan tahtayı kendi yönünden görür
  const xy = q => { const f = q & 7, r = q >> 3; return down() ? [7 - f, r] : [f, 7 - r]; };
  const sqAt = (x, y) => x < 0 || y < 0 || x > 7 || y > 7 ? -1 : down() ? 7 - x + 8 * y : x + 8 * (7 - y);
  const place = ([x, y]) => `translate(${x * 100}%,${y * 100}%)`;

  // ---- Oyunun gidişi (oda sahibi doğrular, misafir önce kendi ekranında oynar) ----
  function fresh(o, keep, w) {
    const g = Kurallar.begin(o);
    return { o, w, g, score: [0, 0], ...keep, gid: random(), turn: w, phase: 'move', dice: [], rolled: [], rolls: 0, history: [], trail: [], last: null, winner: null, note: '' };
  }
  function finish(s, seat, why) {
    s.phase = 'over'; s.offer = null; s.ended = Date.now(); s.winner = seat; if (seat >= 0) s.score[seat] = 1;
    s.note = seat < 0 ? `Berabere: ${why}.` : `${who(s, seat)} kazandı: ${why}.`;
  }
  function perform(s, p, a) {
    if (s.phase !== 'move') return false;
    if (a.type === 'pes') { finish(s, 1 - p, `${who(s, p)} pes etti`); s.mate = false; return true; }
    if (a.type !== 'move' || p !== s.turn) return false;
    const r = Kurallar.play(s.o, s.g, a.path, a.pr); if (!r) return false;
    const c = s.g.p.b[r.m.path[0]], to = r.m.path[r.m.path.length - 1];
    s.last = { p, path: r.m.path, hit: r.m.hit, took: r.m.hit.map(q => s.g.p.b[q]).join(''), up: r.g.p.b[to] !== c, ...(r.m.rook && { rook: r.m.rook }) };
    s.g = r.g; s.rolls++; s.turn = 1 - p; s.note = '';
    if (r.end) { finish(s, r.end.w < 0 ? -1 : seatOf_(s, r.end.w), r.end.why); s.mate = !!r.end.mate; }
    return true;
  }
  const record = s => { const m = { id: s.mid, t: s.ended, p: s.players, w: s.winner, o: s.o, b: s.w }; return cleanMatch(m) || m; };

  // ---- Tahta ----
  function build() {
    box = make('div', undefined, $('wrap')); box.id = 'kare';
    const img = make('img', undefined, box); img.alt = ''; img.draggable = false; svg = el('svg', { viewBox: '0 0 800 800' }, box); make('div', undefined, box).id = 'tas';
    box.addEventListener('pointerdown', press); box.addEventListener('contextmenu', e => e.preventDefault());
  }
  const spriteOf = c => /[md]/i.test(c) ? '' : SHEET.indexOf(c.toLowerCase()) + (c < 'a' ? 0 : 6);
  function dress(q, c) {
    q.c = c; const b = q.g.lastChild; q.g.className = 'tas' + (/[md]/i.test(c) ? ' pul' : '') + (/[md]/.test(c) ? ' koyu' : '');
    b.style.cssText = c === 'M' || c === 'm' ? `background:url(gorsel/pullar.webp) ${((c === 'm' ? 4 : 0) + q.n % 4) / 9 * 100}% 0/1000% 100%` : `background:url(gorsel/taslar.webp) ${(c === 'D' ? 12 : c === 'd' ? 13 : spriteOf(c)) / 13 * 100}% 0/1400% 100%`;
  }
  function add(q, c) {
    const g = make('div', undefined, $('tas'), 'tas'), t = { g, sq: q, n: q }; make('div', undefined, g, 'sh'); make('div', undefined, g, 'govde'); dress(t, c); g.style.transform = place(xy(q)); men.push(t); return t;
  }
  function wipe() { for (const t of men) t.g.remove(); men = []; }
  // Taşları istenen konuma getirir; hamle belliyse yol üstünden yürütür
  function settle_(b, last, quick) {
    const want = new Map(); [...b].forEach((c, q) => { if (c !== '.') want.set(q, c); });
    const side = Kurallar.side, moved = [], stay = new Set(), gone = [];
    const plan = last ? [[last.path[0], last.path[last.path.length - 1], last.path], ...(last.rook ? [[...last.rook, last.rook]] : [])] : [];
    for (const [from, to, path] of plan) { const t = men.find(x => x.sq === from && want.has(to) && side(x.c) === side(want.get(to))); if (t && !stay.has(t)) { stay.add(t); moved.push([t, path]); t.next = to; } }
    const free = [];
    for (const t of men) if (!stay.has(t)) { if (want.get(t.sq) === t.c && !men.some(x => stay.has(x) && x.next === t.sq)) stay.add(t); else free.push(t); }
    const taken = new Set(men.filter(t => stay.has(t)).map(t => t.next === undefined ? t.sq : t.next)), left = [...want.keys()].filter(q => !taken.has(q));
    for (const q of left) {                                        // geri alma ya da kaçırılan hamleler: en yakın eş taş
      const like = free.filter(t => t.c === want.get(q)).sort((a, z) => dist(a.sq, q) - dist(z.sq, q))[0];
      if (like) { free.splice(free.indexOf(like), 1); moved.push([like, [like.sq, q]]); like.next = q; } else add(q, want.get(q));
    }
    for (const t of free) gone.push(t);
    let lead = null;
    for (const [t, path] of moved) { const run = walk(t, path, quick); lead = lead || run; t.sq = t.next; }
    for (const t of men) delete t.next;
    for (const t of gone) {
      men.splice(men.indexOf(t), 1); const k = last ? last.hit.indexOf(t.sq) : -1, delay = lead && k >= 0 ? lead.at(k) : 0;
      if (still.matches || quick) { t.g.remove(); continue; }
      t.g.style.zIndex = 1; t.g.lastChild.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.72)' }], { duration: 190, delay, fill: 'both', easing: 'ease-in' }); t.g.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay, fill: 'both' });
      setTimeout(() => t.g.remove(), delay + 210); if (k >= 0) knock('pul', delay / 1000, .9);
    }
    for (const t of men) if (t.c !== want.get(t.sq)) { const c = want.get(t.sq), up = lead ? lead.ms : 0; if (up && !quick) setTimeout(() => { if (men.includes(t)) { dress(t, c); t.g.classList.toggle('sec', t.sq === sel); if (!still.matches) t.g.lastChild.animate([{ transform: 'scale(1.35)', filter: 'brightness(1.7)' }, { transform: 'none', filter: 'none' }], { duration: 420, easing: 'ease-out' }); } }, up); t.c = c; if (!up || quick) dress(t, c); }
    for (const t of men) if (!moved.some(m => m[0] === t)) { t.g.style.zIndex = 10 + xy(t.sq)[1]; if (!t.g.getAnimations().length) t.g.style.transform = place(xy(t.sq)); }
  }
  const dist = (a, b) => Math.hypot((a & 7) - (b & 7), (a >> 3) - (b >> 3));
  function walk(t, path, quick) {
    const pts = path.map(xy), end = pts[pts.length - 1], [sh, body] = t.g.children, hand = hold && hold.t === t && hold.at; t.g.getAnimations({ subtree: true }).forEach(a => a.cancel());
    t.g.style.transform = place(end); t.g.style.zIndex = 60; setTimeout(() => { if (men.includes(t)) t.g.style.zIndex = 10 + xy(t.sq)[1]; }, 700 + 300 * path.length);
    if (still.matches || quick) return { ms: 0, at: () => 0 };
    if (hand) { pts.length = 0; pts.push(hand, end); }
    const legs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), each = legs.map(d => hand ? 130 : Math.min(520, 215 + d * 48)), ms = each.reduce((a, b) => a + b, 0) + (each.length - 1) * 60, hop = /n/i.test(t.c) || path.length > 2 || !!(state.last && state.last.hit.length && /[md]/i.test(t.c));
    const f = [], up = [], low = []; let at = 0;
    legs.forEach((d, i) => {
      const [a, b] = [pts[i], pts[i + 1]], high = hand ? .25 : hop ? 1 : Math.min(.7, .35 + d * .06), n = 10;
      for (let k = i ? 1 : 0; k <= n; k++) {
        const u = k / n, e = ease(u ** .9), h = Math.sin(Math.PI * u) * high, o = (at + u * each[i]) / ms;
        f.push({ offset: Math.min(1, o), transform: place([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]) }); up.push({ offset: Math.min(1, o), transform: `translate(0,${-13 * h}%) scale(${1 + .13 * h})` }); low.push({ offset: Math.min(1, o), transform: `translate(${14 * h}%,${12 * h}%) scale(${1 + .1 * h})`, opacity: 1 - .45 * h });
      }
      at += each[i]; if (i < legs.length - 1) { at += 60; knock('tahta', at / 1000 - .07, .7); f.push({ ...f[f.length - 1], offset: at / ms }); up.push({ ...up[up.length - 1], offset: at / ms }); low.push({ ...low[low.length - 1], offset: at / ms }); }
    });
    t.g.animate(f, { duration: ms }); body.animate(up, { duration: ms }); sh.animate(low, { duration: ms }); knock('tahta', ms * .95 / 1000, 1.1);
    let sum = 0; const ends = each.map((d, i) => (sum += d) + i * 60 - d * .45); return { ms, at: k => ends[Math.min(k, ends.length - 1)] };
  }

  // ---- Dokunma ve sürükleme ----
  const moves = () => Kurallar[state.o].moves(state.g.p);
  const mine = () => !watch && online && state && state.o && state.phase === 'move' && state.turn === me && !state.offer && !draft && !ask;
  const options = () => { const pre = [sel, ...trail]; return moves().filter(m => pre.every((q, i) => m.path[i] === q)); };
  const pointOf = e => { const b = box.getBoundingClientRect(), rot = document.body.classList.contains('rot'), x = rot ? (e.clientY - b.top) / b.height : (e.clientX - b.left) / b.width, y = rot ? (b.right - e.clientX) / b.width : (e.clientY - b.top) / b.height; return [(x * 800 - M) / Q, (y * 800 - M) / Q]; };
  function press(e) {
    if (hold || (e.button && e.pointerType === 'mouse')) return; if (showSum) { showSum = false; return render(); } if (!state || !state.o || !mine()) return;
    const p = pointOf(e), q = sqAt(Math.floor(p[0]), Math.floor(p[1])); if (q < 0) return;
    const own = Kurallar.side(state.g.p.b[q]) === state.g.p.t && !(trail.length && q === sel), t = own && men.find(x => x.sq === q), was = sel === q;
    if (own && !options_(q)) { sel = null; trail = []; draw(); if (state.o === 'dama' && moves()[0].hit.length) flash('Taş almak zorunlu: halkalı taşla oyna.'); else if (state.o === 'satranc' && Kurallar.satranc.check(state.g.p)) flash('Şah altındasın, bu taş kurtarmıyor.'); return; }
    flashText = ''; if (own) { sel = q; trail = []; hold = { id: e.pointerId, t, q, was, x: e.clientX, y: e.clientY, at: null }; draw(); } else if (sel !== null) aim(q);
  }
  const options_ = q => moves().some(m => m.path[0] === q);
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return; if (!hold.at && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) < 9) return;
    const p = pointOf(e); hold.at = [p[0] - .5, p[1] - .5]; hold.t.g.getAnimations().forEach(a => a.cancel()); hold.t.g.style.zIndex = 90; hold.t.g.style.transform = place(hold.at);
  });
  function release(e, cancelled) {
    if (!hold || e.pointerId !== hold.id) return; const h = hold;
    if (!h.at) { hold = null; if (h.was) { sel = null; draw(); } return; }
    const p = pointOf(e), q = sqAt(Math.floor(p[0]), Math.floor(p[1])), done = !cancelled && q >= 0 && q !== h.q && mine() && aim(q); hold = null;
    if (!done || h.t.sq === h.q) { const from = h.at, to = xy(h.t.sq); h.t.g.style.transform = place(to); if (!still.matches) h.t.g.animate([{ transform: place(from) }, { transform: place(to) }], { duration: 170, easing: 'ease-out' }); if (men.includes(h.t)) h.t.g.style.zIndex = 10 + to[1]; draw(); }
  }
  addEventListener('pointerup', e => release(e, false)); addEventListener('pointercancel', e => release(e, true));
  // Seçili taş için dokunulan kare: hamle bitiyorsa oyna, çoklu alışta ara duraksa ilerle
  function aim(q) {
    const l = options(), n = trail.length + 1, ends = l.filter(m => m.path[m.path.length - 1] === q), same = new Set(ends.map(m => [...m.hit].sort((a, b) => a - b).join()));
    if (ends.length && (same.size === 1 || ends.every(m => m.path.length === n + 1 && m.path[n] === q))) {
      if (ends[0].pr) { ask = ends[0]; draw(); return true; } choose(ends[0]); return true;
    }
    if (l.some(m => m.path[n] === q)) { trail.push(q); const o = options(); if (o.length === 1 && o[0].path.length === n + 1) choose(o[0]); else { knock('tahta', 0, .6); draw(); } return true; }
    if (!trail.length) sel = null; draw(); return false;
  }
  function choose(m) {
    sel = null; trail = []; ask = null; if (fast) return act({ type: 'move', path: m.path, ...(m.pr && { pr: m.pr }) });
    const was = state.g.p.b[m.path[0]], p = Kurallar[state.o].apply(state.g.p, m); draft = { m, b: p.b, v: state.v, last: { path: m.path, hit: m.hit, rook: m.rook }, up: p.b[m.path[m.path.length - 1]] !== was };
    render();
  }
  function confirmMove() { if (!draft) return; const { m } = draft; draft = null; act({ type: 'move', path: m.path, ...(m.pr && { pr: m.pr }) }); }
  function undo() { if (ask) ask = null; else draft = null; sel = null; trail = []; render(); }
  let flashText = '', flashTimer; const flash = t => { flashText = t; clearTimeout(flashTimer); flashTimer = setTimeout(() => { flashText = ''; if (state && state.o) words(state); }, 3200); words(state); };

  // İşaretler: son hamle, seçilen taş, gidilecek kareler, şah tehdidi
  function draw() {
    const s = state; svg.textContent = ''; const cell = (q, a) => { const [x, y] = xy(q); el('rect', { x: M + x * Q, y: M + y * Q, width: Q, height: Q, ...a }, svg); }, mid = q => xy(q).map(v => M + (v + .5) * Q);
    const view = down() ? 1 : 0; for (let i = 0; i < 8; i++) { label(svg, M + (i + .5) * Q, 792, 'abcdefgh'[view ? 7 - i : i], '#e3c691', 25); label(svg, 18, M + (i + .5) * Q + 8, view ? i + 1 : 8 - i, '#e3c691', 25); }
    const last = draft ? draft.last : s.last; if (last) { for (const q of [last.path[0], last.path[last.path.length - 1]]) cell(q, { fill: '#e9c34e', opacity: .42 }); if (last.path.length > 2) el('polyline', { points: last.path.map(q => mid(q).join()).join(' '), fill: 'none', stroke: '#2f1408', 'stroke-width': 5, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round', opacity: .7 }, svg); }
    if (s.o === 'satranc') { const p = draft ? Kurallar.satranc.apply(s.g.p, draft.m) : s.g.p; if (Kurallar.satranc.check(p)) cell(p.b.indexOf(p.t ? 'k' : 'K'), { fill: '#d5351f', opacity: .62 }); }
    if (solo && s.hint !== undefined && !draft) { const [x, y] = mid(s.hint); el('circle', { class: 'ring', cx: x, cy: y, r: 43, fill: 'none', stroke: '#4dc3ff', 'stroke-width': 7 }, svg); }
    if (mine() || (ask && !draft)) {
      if (sel === null && s.o === 'dama') { const l = moves(); if (l[0] && l[0].hit.length) for (const q of new Set(l.map(m => m.path[0]))) { const [x, y] = mid(q); el('circle', { class: 'ring go', cx: x, cy: y, r: 43, fill: '#ffd98a55', stroke: '#fff0c4', 'stroke-width': 4 }, svg); } }
      if (sel !== null) {
        cell(sel, { fill: '#8ff0cd', opacity: .5 }); for (const q of trail) cell(q, { fill: '#8ff0cd', opacity: .35 });
        const l = options(), n = trail.length + 1, next = new Set(l.map(m => m.path[n])), ends = new Set(l.map(m => m.path[m.path.length - 1]));
        for (const q of new Set([...next, ...ends])) if (q !== undefined) { const [x, y] = mid(q), full = s.g.p.b[q] !== '.' && q !== sel; if (full) el('rect', { x: x - 42, y: y - 42, width: 84, height: 84, rx: 10, fill: '#8ff0cd55', stroke: '#b9ffe2', 'stroke-width': 6 }, svg); else { el('circle', { cx: x, cy: y, r: ends.has(q) ? 19 : 12, fill: '#0c3a2e', opacity: .55 }, svg); el('circle', { cx: x, cy: y, r: ends.has(q) ? 16 : 9, fill: '#a8f7da' }, svg); } }
        for (const m of l) for (const q of m.hit) { const [x, y] = mid(q); if (s.o === 'dama') el('circle', { cx: x, cy: y, r: 42, fill: 'none', stroke: '#ff8d74', 'stroke-width': 5 }, svg); }
      }
    }
    for (const t of men) t.g.classList.toggle('sec', t.sq === sel);
    let c = $('terfi'); if (!c) { c = make('span', undefined, $('acts'), 'row'); c.id = 'terfi'; } c.hidden = !ask;
    if (ask && !c.childNodes.length) for (const [k, name] of [['q', 'Vezir'], ['r', 'Kale'], ['b', 'Fil'], ['n', 'At']]) { const b = button('', () => { const m = moves().find(x => x.path.join() === ask.path.join() && x.pr === k); choose(m); }, c); b.dataset.pr = k; b.setAttribute('aria-label', name); const i = make('i', undefined, b); i.style.backgroundPosition = spriteOf(s.g.p.t ? k : k.toUpperCase()) / 13 * 100 + '% 0'; }
    if (!ask) c.textContent = ''; words(s); buttons(s);
  }
  function words(s) {
    let t; const l = mine() || draft || ask ? moves() : [], must = s.o === 'dama' && l[0] && l[0].hit.length, him = s.turn === null ? '' : who(s, s.turn);
    if (s.phase === 'over') t = s.note;
    else if (!online) t = 'Rakibin bekleniyor…';
    else if (watch) t = `${him} oynuyor.`;
    else if (ask) t = 'Piyonun ne olsun?';
    else if (draft) t = 'Onayla ya da geri al.';
    else if (s.turn !== me) t = `Sıra rakipte.`;
    else if (flashText) t = flashText;
    else if (trail.length) t = 'Almaya devam et: sıradaki kareye dokun.';
    else if (sel !== null) t = 'Gideceği kareye dokun ya da taşı sürükle.';
    else if (s.soru) t = s.soru;
    else t = must ? `Taş almak zorunlu${l[0].hit.length > 1 ? `, ${l[0].hit.length} taş birden alabilirsin` : ''}. Halkalı taşa dokun.` : s.o === 'satranc' && Kurallar.satranc.check(s.g.p) ? 'Şah altındasın.' : 'Sıra sende: taşını seç.';
    $('status').textContent = t;
  }
  function buttons(s) {
    const over = s.phase === 'over'; for (const n of ['roll', 'sit']) $(n).hidden = true; if ($('cubeRow')) $('cubeRow').hidden = true;
    $('done').hidden = !draft; $('done').disabled = false; $('done').classList.remove('count'); $('undo').hidden = !(draft || ask); $('undo').disabled = false; $('next').hidden = watch || !over; $('next').textContent = solo ? 'Yeni maç' : 'Lobiye geç'; $('report').hidden = watch || !s.ended || !!solo;
    $('extra').hidden = !online; $('copy').hidden = online;
    $('dock').classList.toggle('hamle', !!(draft || ask));             // düğmeler yazının yerine geçer, ekran kaymaz
  }
  // ---- Oyuncu şeritleri ve ayrıntı ----
  const WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  function taken(s, c) {                                           // c renginin kaybettiği taşlar
    const now = {}, all = {}; for (const x of Kurallar[s.o].start().b) if (Kurallar.side(x) === c) all[x.toLowerCase()] = (all[x.toLowerCase()] || 0) + 1; for (const x of s.g.p.b) if (Kurallar.side(x) === c) now[x.toLowerCase()] = (now[x.toLowerCase()] || 0) + 1;
    return { all, now };
  }
  const force = (s, c) => [...s.g.p.b].reduce((n, x) => n + (Kurallar.side(x) === c ? WORTH[x.toLowerCase()] : 0), 0);
  function plates(s) {
    for (const p of [0, 1]) {
      const e = $(p === me ? 'self' : 'rival'), c = colorOf(s, p), pl = s.players && s.players[p], k = JSON.stringify(['k', s.o, p, me, watch, pl, s.g.p.b, crowd.length]); e.classList.toggle('turn', online && s.turn === p && s.phase !== 'over');
      if (e.dataset.k === k) continue; e.dataset.k = k; for (const x of [...e.children]) if (!x.matches('q,.emo')) x.remove();
      const w = pl ? face(pl) : make('span', NAMES[c], null, 'who'); w.append(make('span', undefined, null, 'disc' + (c ? ' b' : ''))); const d = make('small'); let big = '';
      if (s.o === 'dama') { const l = [...s.g.p.b].filter(x => Kurallar.side(x) === c), kings = l.filter(x => /d/i.test(x)).length; d.textContent = kings ? `${kings} dama` : ''; big = String(l.length); }
      else {
        const { all, now } = taken(s, 1 - c); d.className = 'alinan';
        for (const x of 'pnbrq') for (let i = Math.max(0, all[x] - (now[x] || 0)); i--;) make('i', undefined, d).style.backgroundPosition = spriteOf(c ? x.toUpperCase() : x) / 13 * 100 + '% 0';
        const diff = force(s, c) - force(s, 1 - c); if (diff > 0) big = '+' + diff;
      }
      if (p !== me && crowd.length) make('span', ` ${crowd.length} izleyen`, d);
      e.prepend(w, d, make('b', big));
    }
  }
  function summary_(s) {
    const box_ = $('sum'), over = s.phase === 'over'; box_.classList.toggle('wait', over); box_.classList.toggle('deal', over && !!s.byDeal); if (!over && !showSum) { box_.hidden = true; return; }
    box_.textContent = ''; const pl = s.players || [], met = pl[0] && pl[1] && standings(matches().filter(m => m.o === s.o)).pairs.find(r => r.p.some(p => same(p, pl[0])) && r.p.some(p => same(p, pl[1])));
    if (met) { const n = same(met.p[0], pl[me]) ? met.n : [met.n[1], met.n[0]]; make('p', `Aranızda ${OYUN[s.o].toLowerCase()}: ${who(s, me)} ${n[0]}, ${who(s, 1 - me)} ${n[1]}${met.d ? `, berabere ${met.d}` : ''}`, box_); }
    const l = s.g.text, d = make('p', undefined, box_, 'hamleler'); d.textContent = l.length ? '' : 'Henüz hamle yok.'; for (let i = 0; i < l.length; i += 2) make('span', `${i / 2 + 1}. ${l[i]}${l[i + 1] ? ' ' + l[i + 1] : ''}`, d); box_.hidden = false;
  }
  let prev = null;
  function announce_(s) {
    const b = prev; prev = { v: s.v, rolls: s.rolls, phase: s.phase, gid: s.gid }; if (!b || b.gid !== s.gid || s.rolls < b.rolls || (b.rolls === s.rolls && b.phase === s.phase)) return;
    const L = s.last, wait = L && b.rolls !== s.rolls ? 450 : 0;
    if (s.phase === 'over') {
      const late = s.byDeal ? 1900 : wait + 250; if (s.byDeal) handshake();
      banner((s.mate ? 'Şah mat! ' : '') + (s.winner < 0 ? 'Berabere' : watch ? who(s, s.winner) + ' kazandı' : s.winner === me ? 'Kazandın!' : 'Rakibin kazandı'), late); if (s.winner >= 0 && (watch || s.winner === me)) setTimeout(confetti, late); return;
    }
    if (s.o === 'satranc' && Kurallar.satranc.check(s.g.p)) banner('Şah!', wait);
    else if (s.o === 'dama' && L.up) banner(L.p === me && !watch ? 'Dama oldun!' : `${who(s, L.p)} dama oldu!`, wait);
    else if (L.hit.length > 1) banner(`${L.hit.length} taş birden!`, wait);
    else if (!watch && s.turn === me) banner('Sıra sende', wait);
    if (!watch && L.p !== me && (L.hit.length > 1 || /[dqrbn]/i.test(L.took))) tip(JOKES[1]);
  }

  function render_(s) {
    if (!box) build(); const w = $('wrap'); if (!w.classList.contains('kare')) w.classList.add('kare'); w.style.setProperty('--ar', 1);
    const img = box.firstChild; if (img.dataset.o !== s.o) { img.dataset.o = s.o; img.src = `gorsel/${s.o}.webp`; }
    const view = s.gid + me + down(), jump = view !== seen; if (jump) { seen = view; wipe(); sel = ask = draft = null; trail = []; hold = null; $('self').dataset.k = $('rival').dataset.k = ''; }
    if (draft && (draft.v !== s.v || s.phase !== 'move')) draft = null;
    if (ask && !(online && s.turn === me && s.phase === 'move')) ask = null;
    if (s.turn !== me || s.phase !== 'move') { sel = null; trail = []; flashText = ''; }
    const b = draft ? draft.b : s.g.p.b, k = b; if (k !== shownB) { settle_(b, jump ? null : draft ? draft.last : s.rolls !== shownN ? s.last : null, jump); shownB = k; } else if (jump) settle_(b, null, true);
    shownN = s.rolls;
    if (!solo && online && s.ended && s.players[1] && addMatches([record(s)]) && isHost) setTimeout(() => have(true), 1500);
    if (online) analyse(s);
    plates(s); summary_(s); draw(); showDeal(s); announce_(s);
    document.title = !$('news').hidden ? 'Günlük Bülten' : online && !watch && s.turn === me && s.phase === 'move' && document.hidden ? '• Proje Nova' : 'Proje Nova';
    if ((!online || s.phase === 'over') && !$('talk').hidden) { $('talk').hidden = true; sheet(); }
    if (lobbyOn && s.ended) matchOver();
  }
  let shownB = '', shownN = 0;
  function reset() { $('dock').classList.remove('hamle'); sel = draft = ask = hold = prev = null; trail = []; seen = shownB = flashText = ''; wipe(); if (box) { svg.textContent = ''; if ($('terfi')) { $('terfi').textContent = ''; $('terfi').hidden = true; } } $('self').dataset.k = $('rival').dataset.k = ''; }
  // Tavlaya dönerken ortak alanı bırakır
  function leaveBoard() { const w = $('wrap'); if (!w.classList.contains('kare')) return; w.classList.remove('kare'); reset(); if (layers) stretch(true); }
  function dealFor(s, p) { finish(s, -1, 'el sıkışıldı'); s.byDeal = true; }
  return { fresh, perform, record, render: render_, reset, leaveBoard, confirm: confirmMove, undo, draw: dealFor, men: () => men.map(t => [t.sq, t.c]), aim: q => aim(q), pick: q => { sel = q; trail = []; draw(); }, get busy() { return !!(draft || ask || hold || sel !== null); } };
})();
