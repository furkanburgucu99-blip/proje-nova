// Dama ve satranç için kişisel antrenman: motorla maç, anında değerlendirme, kendi hatalarından sorular, yol haritası.
const KGym = (() => {
  const DAY = 864e5, GAPS = [0, 1, 3, 7, 16, 35], A = KAnaliz, { GOOD, SMALL, BAD, BIG } = A;
  const COACH = { name: 'Usta', av: 7, col: 3 }, DESC = { satranc: 'Stockfish 19', dama: 'kendi kendine oynayarak eğitilen dama motoru' };
  let o = 'satranc', db = null, mode = '', busy = false, tries = 0, drill = null, snap = null, ahead = null, asked = '', judged = '', hints = 0, wish, mark = null;
  const KEY = () => PREFIX + 'antrenman-' + o, ROOM = () => 'USTA-' + o.toUpperCase();
  function load() { const v = store.get(KEY()) || {}, arr = k => Array.isArray(v[k]) ? v[k] : []; return { sessions: arr('sessions'), cards: arr('cards'), log: arr('log'), plans: arr('plans'), seen: arr('seen'), plan: v.plan || null, exam: !!v.exam, solved: v.solved || 0, power: Number.isInteger(v.power) ? v.power : Zeka.POWER[o].length - 1, side: ['sira', 'beyaz', 'siyah'].includes(v.side) ? v.side : 'sira', last: v.last || 0 }; }
  const save = () => store.set(KEY(), db), clone = x => JSON.parse(JSON.stringify(x)), T = () => A.TOPICS[o], I = () => A.IDEAS[o], E = () => Kurallar[o];
  const slim = l => l.map(x => ({ path: x.path, ...(x.pr && { pr: x.pr }), ...(x.hit && { hit: x.hit }), v: x.v, w: x.w, mat: x.mat, d: x.d, pv: x.pv.slice(0, 8).map(m => ({ path: m.path, ...(m.pr && { pr: m.pr }), ...(m.hit && { hit: m.hit }) })) })), eq = (a, b) => Zeka.key(a) === Zeka.key(b);
  const here = () => ({ p: state.g.p, past: state.past || [] }), find = (p, x) => E().moves(p).find(m => m.path.join() === x.path.join() && (m.pr || '') === (x.pr || ''));

  // ---- Hamleyi değerlendirme ----
  const SCAN = { ms: 900, count: 5 };
  function scan() { const g = here(), k = state.gid + state.rolls; if (ahead && ahead.k === k) return ahead.p; const s = state; ahead = { k, p: drill && drill.lines ? Promise.resolve(drill.lines) : Zeka.ask(o, g, { ...SCAN, still: () => !!mode && (state === s || busy) }) }; ahead.p.catch(() => {}); return ahead.p; }
  async function judge(g, m, end, ply) {
    let list = (await ahead.p || await Zeka.ask(o, g, SCAN)).slice(), easy = E().moves(g.p).length < 2;
    const over = () => ({ path: m.path, ...(m.pr && { pr: m.pr }), ...(m.hit && { hit: m.hit }), v: end.w < 0 ? 0 : end.w === g.p.t ? Zeka.WIN : -Zeka.WIN, w: end.w < 0 ? .5 : end.w === g.p.t ? 1 : 0, mat: end.w === g.p.t ? 1 : 0, d: 99, pv: [m] });
    const measure = async ms => end ? over() : (await Zeka.ask(o, g, { ms, only: m }))[0];
    let mine = end ? over() : list.find(x => eq(x, m)); if (!mine) mine = await measure(600);
    // Suçlamadan önce doğrula: iki hamle de daha uzun süre yeniden ölçülür
    let checked = false;
    if (!easy && !(drill && drill.lines) && A.loss(list[0], mine) >= SMALL) { net('Hatayı daha derin arayarak doğruluyorum…'); const top = await Zeka.ask(o, g, { ms: 1500, count: 2 }), me_ = top.find(x => eq(x, m)) || await measure(1500); for (const x of [...top, me_]) { const i = list.findIndex(y => eq(y, x)); i < 0 ? list.push(x) : list[i] = x; } mine = list.find(x => eq(x, m)); checked = true; }
    if (!list.some(x => eq(x, m))) list.push(mine); else list = list.map(x => eq(x, m) ? mine : x); list.sort((a, b) => b.v - a.v);
    const best = checked ? list.filter(x => x.d >= mine.d - 4 || x === mine)[0] : list[0], loss = A.loss(best, mine);
    return { p: g.p, list, best, mine, loss, checked, easy, topic: drill ? drill.topic : A.topic(o, g.p, list.filter(x => x !== mine || list[0] === mine), ply), ideas: loss < GOOD ? [{ id: 'konum' }] : A.ideas(o, g.p, best, mine) };
  }

  // ---- Yorum sayfası ----
  const lost = l => `kazanma beklentinde ${num(l, 0)} puan kayıp`, cap = t => t[0].toLocaleUpperCase('tr') + t.slice(1);
  function verdict(q, next, again, ask) {
    if (q.loss < GOOD) ask = 0; const idea = q.ideas[0], N = I()[idea.id], box = $('panel'), good = q.loss < GOOD, seat = q.p.t; box.textContent = ''; box.dataset.page = 'coach'; box.hidden = false; box.scrollTop = 0; $('talk').hidden = true; sheet();
    make('h2', !ask && q.found ? 'Buldun!' : q.loss < .5 ? 'En iyi hamle!' : good ? 'İyi hamle' : cap(A.grade(q.loss)), box); make('p', `${T()[q.topic][0]}, ${good ? 'kayıp yok' : lost(q.loss)}`, box); if (q.checked) make('p', 'Hata, daha derin bir aramayla doğrulandı.', box, 'hint').id = 'deep';
    const row = make('div', undefined, box, 'row');
    if (ask) {
      button('Geri al, kendim bulayım', again, row, '').id = 'again'; button('Cevabı göster', () => verdict(q, next, again), row).id = 'show'; make('h3', 'İpucu', box); make('p', N[2], box);
      if (ask > 1) make('p', `Bir ipucu daha: ${Kurallar.name(q.best.path[0])} karesindeki taşı oynamayı düşün.`, box);
      const d = make('div', undefined, box, 'miss'); A.mini(o, q.p, seat, [[q.mine, '#ff3b2f', true]], d); make('p', 'Senin hamlen: ' + A.say(o, q.p, q.mine), d, 'bad'); return;
    }
    button(drill ? 'Sıradaki soru' : 'Devam', next, row, '').id = 'go'; if (again && !good) button('Geri al, tekrar dene', again, row).id = 'again';
    const same_ = eq(q.best, q.mine), d = make('div', undefined, box, 'miss'); A.mini(o, q.p, seat, [[same_ ? null : q.mine, '#ff3b2f', true], [q.best, '#18c964', false]], d);
    if (!same_) make('p', 'Sen (kesikli kırmızı): ' + A.say(o, q.p, q.mine), d, 'bad'); make('p', (same_ ? 'Hamlen: ' : 'Öneri (düz yeşil): ') + A.say(o, q.p, q.best), d, 'good');
    if (!good) { make('h3', 'Asıl fikir: ' + N[0], box).id = 'idea'; make('p', N[1], box); if (q.ideas[1]) make('p', 'Bununla birlikte: ' + q.ideas.slice(1, 3).map(x => I()[x.id][0].toLocaleLowerCase('tr')).join(', ') + '.', box); }
    if (!same_ && !good) { make('h3', 'Neden?', box); for (const t of A.reasons(o, q.p, q.best, q.mine)) make('p', t, box); }
    make('h3', 'Oyun nasıl devam ederdi?', box); make('p', 'Öneri: ' + A.text(o, q.p, q.best.pv, 7).join(' '), box, 'yol'); if (!same_) make('p', 'Hamlen: ' + A.text(o, q.p, q.mine.pv, 7).join(' '), box, 'yol');
    if (!same_ && q.mine.pv.length > 1) button('Hamlemin cezasını göster', e => { const b = $('ceza'); if (b) { b.remove(); return; } const w = make('div', undefined, null, 'miss'); w.id = 'ceza'; const l = A.walk(o, q.p, q.mine.pv, 4); A.mini(o, l[1].p, seat, [[l[1].m, '#ffb020', false]], w); make('p', `Rakibin cevabı: ${A.say(o, l[1].p, l[1].m)}`, w); list.before(w); }, make('div', undefined, box, 'row'), 'alt').id = 'why';
    const list = make('h3', 'Motorun sıralaması', box), t = make('table', undefined, box), h = t.insertRow(); for (const x of ['', 'Hamle', 'Puan', 'Beklenti']) make('th', x, h);
    const top = q.list.slice(0, 5); if (!top.includes(q.mine)) top.push(q.mine); for (const x of top) { const r = t.insertRow(), i = q.list.indexOf(x); if (x === q.mine) r.className = 'me'; make('td', i > 4 ? '…' : i + 1, r); make('td', A.say(o, q.p, x), r); make('td', x.mat ? (o === 'dama' ? (x.mat > 0 ? 'kazanç' : 'kayıp') : `mat ${Math.abs(x.mat)}${x.mat < 0 ? ' (rakip)' : ''}`) : A.score(x), r); make('td', '%' + num(100 * x.w, 0), r); }
    make('p', `Puanlar ${DESC[o]} hesabıdır, ${o === 'dama' ? '+1 kabaca bir er üstünlük' : '+1 bir piyon üstünlük'} demektir. ${GOOD} puandan küçük beklenti farkları pratikte eşittir.`, box, 'hint');
  }

  // ---- Kayıt ----
  const session = () => { let x = db.sessions.find(x => x.mid === state.mid); if (!x) { db.sessions.push(x = { mid: state.mid, t: Date.now(), n: 0, loss: 0, acc: 0, sq: 0, bad: 0, exam: db.exam, power: state.power, topics: {}, ideas: {} }); db.sessions = db.sessions.slice(-300); } return x; };
  const idOf = p => p.b + p.t + (p.c || '');
  function card(q) { const id = idOf(q.p); if (db.cards.some(c => c.id === id)) return; const m = [q.best, ...q.list.filter(x => x !== q.best)].slice(0, 4); if (!m.includes(q.mine)) m.push(q.mine); db.cards.push({ id, p: { ...q.p, n: 0 }, topic: q.topic, idea: q.ideas[0].id, loss: q.loss, lines: slim(m).sort((a, b) => b.v - a.v), box: 0, due: Date.now() }); if (db.cards.length > 300) db.cards = db.cards.sort((a, b) => b.loss - a.loss).slice(0, 300); }
  function record(q) {
    const x = session(), t = x.topics[q.topic] = x.topics[q.topic] || [0, 0], acc = A.accuracy(q.loss); x.exam = !!(x.exam && db.exam); x.n++; x.loss += q.loss; x.acc += acc; x.sq += acc * acc; t[0]++; t[1] += q.loss; if (q.loss >= BIG) x.bad++;
    if (q.loss >= SMALL) { const y = x.ideas[q.ideas[0].id] = x.ideas[q.ideas[0].id] || [0, 0]; y[0]++; y[1] += q.loss; card(q); } save();
  }

  // ---- Oyunun gidişi ----
  const put = (p, m) => { const g = here(); if (!perform(p, { type: 'move', path: m.path, ...(m.pr && { pr: m.pr }) })) return false; state.past = state.g.p.n ? [...g.past, { p: g.p, m: { path: m.path, ...(m.pr && { pr: m.pr }), ...(m.hit && { hit: m.hit }) } }] : []; return true; };
  async function play(a) {
    const s = state, g = here(), m = find(g.p, a); if (busy || !m || s.phase !== 'move' || s.turn !== 0) return; const k = s.gid + s.rolls, ply = s.rolls;
    scan(); snap = clone(s); busy = true; delete s.hint; if (!put(0, m)) { busy = false; return; } sync(); net('Hamlen inceleniyor…');
    const end = s.phase === 'over' ? { w: s.winner < 0 ? -1 : s.winner === 0 ? g.p.t : 1 - g.p.t } : null; let q = null; try { q = await judge(g, m, end, ply); } catch (e) { console.warn(e); net('Motor bu hamleyi değerlendiremedi. Bağlantını kontrol et.'); }
    busy = false; if (state !== s || !mode) return; if (q) net(''); if (drill) return q ? answer(q) : rewind();
    if (!$('panel').hidden) { if (q && !q.easy && asked !== k) { asked = k; record(q); } return tick(); }   // arada antrenman sayfası açıldıysa üstüne yazılmaz
    if (!q || q.easy) return tick(); const first = asked !== k; if (first) { asked = k; tries = 0; record(q); } if (db.exam) return tick();
    q.found = !first && q.loss < GOOD; if (q.loss < BAD && !q.found) { tick(); return banner(q.loss < .5 ? '✓ En iyi hamle' : q.loss < GOOD ? '✓ İyi hamle' : q.loss < SMALL ? '✓ Fena değil' : `Küçük hata −${num(q.loss, 0)}`); }
    tries++; verdict(q, () => { $('panel').hidden = true; tick(); }, () => { $('panel').hidden = true; rewind(); }, tries < 3 ? tries : 0);
  }
  function rewind() { if (!snap) return; const v = state.v; state = clone(snap); state.v = v + 1; sync(); }
  function tick() {
    const s = state; if (!mode || busy || drill || !s.o) return;
    if (s.phase === 'over') { if (judged !== s.mid && $('panel').hidden) { judged = s.mid; const x = session(); x.end = Date.now(); x.res = s.winner < 0 ? .5 : s.winner === 0 ? 1 : 0; save(); setTimeout(() => mode && state === s && home(true), 2600); } return; }
    if (s.turn === 0) { if (E().moves(s.g.p).length) scan(); return; }
    if (asked === 'cevap' + s.gid + s.rolls) return; const at = asked; asked = 'cevap' + s.gid + s.rolls; const t = Date.now(), n = s.rolls;
    Zeka.reply(o, here(), s.power).then(async m => { await new Promise(f => setTimeout(f, Math.max(0, 750 - (Date.now() - t)))); if (state !== s || !mode || s.turn !== 1 || s.rolls !== n || s.phase !== 'move') return; const x = find(s.g.p, m) || E().moves(s.g.p).find(y => eq(y, m)); if (x && put(1, x)) sync(); }).catch(e => { console.warn(e); asked = at; net('Motor yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'); });
  }

  // ---- Sorular ----
  const due = () => db.cards.filter(c => c.due <= Date.now()).sort((a, b) => a.due - b.due || b.loss - a.loss);
  function pose(c) {
    enter('soru'); drill = c; delete c.tried; ahead = null; snap = null; tries = 0; hints = 0; $('panel').hidden = true; const w = c.p.t ? 1 : 0;
    state = { ...Kare.fresh(o, { mid: random(), players: [profile, COACH], v: (state && state.v || 0) + 1 }, w), turn: 0, past: [] }; state.g = { p: clone(c.p), seen: [], text: [] }; state.soru = `Soru: ${T()[c.topic][0]}. ${c.p.t ? 'Siyah' : 'Beyaz'} oynar, en iyi hamleyi bul.`; if (c.last) state.last = c.last; render(); net(''); scan(); hintButton().hidden = false;
  }
  function hintButton() {
    let b = $('kipucu'); if (b) return b; b = make('button', 'İpucu', $('emotes'), 'alt'); b.id = 'kipucu';
    b.onclick = () => { const c = drill; if (!c || busy) return; hints++; if (hints === 1) state.soru = 'İpucu: ' + (I()[c.idea] || [0, 0, T()[c.topic][1]])[2]; else { state.hint = c.lines[0].path[0]; state.soru = `İpucu: ${Kurallar.name(state.hint)} karesindeki taşla başla.`; b.hidden = true; } render(); }; return b;
  }
  function answer(q) {
    const c = drill, next = () => c.id ? review() : fresh(wish), again = () => { $('panel').hidden = true; rewind(); };
    if (c.tried) { tries++; q.found = q.loss < GOOD; return verdict(q, next, again, !q.found && tries < 3 ? tries : 0); }
    tries = 1; const good = q.loss < GOOD, ok = good && !hints; c.tried = true; db.log.push([Date.now(), c.topic, ok ? 1 : 0, c.id ? 1 : 0, c.idea || '']); db.log = db.log.slice(-1500); if (c.bank !== undefined) db.seen = [...db.seen.filter(x => x !== c.bank), c.bank].slice(-2000);
    if (c.id) { if (ok) { c.box++; c.due = Date.now() + (GAPS[c.box] || 0) * DAY; if (c.box >= GAPS.length) { db.cards = db.cards.filter(x => x !== c); db.solved++; } } else if (good) c.due = Date.now() + DAY; else { c.box = 0; c.due = Date.now() + 6e5; } }
    else if (q.loss >= SMALL) { card(q); const n = db.cards.find(x => x.id === idOf(q.p)); if (n) n.due = Date.now() + 6e5; }
    save(); verdict(q, next, again, good ? 0 : 1);
  }
  function review() { const c = due()[0]; c ? pose(c) : home(); }
  function extra() { const c = db.cards.slice().sort((a, b) => a.due - b.due)[0]; c ? pose(c) : home(); }
  // Soru bankası: uzun aramayla doğrulanmış konumlar
  const banks = {}, bank = () => banks[o] ||= fetch(`sorular-${o}.json?v=1`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete banks[o]; return []; });
  const skill = f => { const l = db.log.filter(f).slice(-10); if (l.length < 4) return 1; const r = l.reduce((a, x) => a + x[2], 0) / l.length; return r > .75 ? 3 : r > .45 ? 2 : 1; };
  const weakest = () => { const s = recent(); return s ? Object.entries(s.t).filter(([, a]) => a[0] >= 5).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(x => x[0]) : []; };
  const pickTopic = () => { const w = weakest(), any = Object.keys(T()); return w.length && Math.random() < .7 ? w[Math.floor(Math.random() * Math.min(2, w.length))] : any[Math.floor(Math.random() * any.length)]; };
  async function fresh(want) {
    wish = want; const idea = want && I()[want] && !T()[want], game = o, l = await bank(); if (o !== game) return; if (!l.length) { net(''); const box = $('panel'); box.textContent = ''; box.hidden = false; make('p', 'Sorular yüklenemedi. Bağlantını kontrol et.', box); button('Kapat', () => home(), box); return; }
    const t = idea ? '' : want || pickTopic(), lvl = idea ? skill(x => x[4] === want) : skill(x => x[1] === t), age = new Map(db.seen.map((x, i) => [x, i + 1])), pool = l.filter(x => idea ? x.idea === want : x.topic === t);
    const c = (pool.length ? pool : l).map(x => [x, (age.get(x.n) || 0) * 10 + Math.abs(x.lvl - lvl) + Math.random()]).sort((a, b) => a[1] - b[1])[0][0];
    pose({ bank: c.n, p: { b: c.b, t: c.t, n: 0, ...(o === 'satranc' && { c: c.c || '', e: c.e === undefined ? -1 : c.e }) }, topic: c.topic, idea: c.idea, loss: 0, lines: unpack(c) });
  }
  // Bankadaki satırlar kısa yazılıdır: [puan, "e2e4 e7e5 …"]
  const sq = t => 'abcdefgh'.indexOf(t[0]) + 8 * (t[1] - 1);
  function unpack(c) { return c.l.map(([v, t]) => { const pv = t.split(' ').map(x => { const [m, pr] = x.split('='), path = m.match(/../g).map(sq); return { path, ...(pr && { pr }) }; }); let p = { b: c.b, t: c.t, n: 0, c: c.c || '', e: c.e === undefined ? -1 : c.e }; for (const m of pv) { const r = find(p, m); if (!r) break; m.hit = r.hit; p = E().apply(p, r); } const top = Math.abs(v) > Zeka.SURE; return { path: pv[0].path, ...(pv[0].pr && { pr: pv[0].pr }), hit: pv[0].hit, v, w: Zeka.chance(o, v), mat: top ? Math.sign(v) * Math.ceil((Zeka.WIN - Math.abs(v)) / 2) : 0, d: 20, pv }; }); }

  // ---- Gelişim ve yol haritası ----
  const real = () => db.sessions.filter(x => x.n), recent = () => { const l = []; let n = 0; for (const x of real().reverse()) { if (n >= 300) break; l.push(x); n += x.n; } return A.stat(o, l); }, per = a => a[1] / a[0], ac = n => '%' + num(n, 1);
  function newPlan(last) {
    const s = recent(), t = Date.now(); if (!s || s.n < 50) return { t, kind: 'tani', tasks: [{ k: 'exam', need: 2 }] };
    const goal = A.LEVELS[o].map(x => x[0]).filter(x => x > s.acc + .5).pop() || 99, rank = Object.entries(s.t).filter(([, a]) => a[0] >= 5).sort((a, b) => b[1][1] - a[1][1]).slice(0, 2), focus = rank.map(x => x[0]);
    const tasks = focus.map((k, i) => { const stuck = last && last.focus && last.focus.includes(k) && last.after && last.after[k] > .9 * last.before[k]; return { k: 'drill', topic: k, need: (i ? 10 : 15) + (stuck ? 10 : 0) }; }), top = A.missed(s)[0]; if (top && top[1][0] >= 3) tasks.splice(1, 1, { k: 'idea', idea: top[0], need: 10 });
    if (db.cards.length >= 3) tasks.push({ k: 'review', need: Math.min(15, db.cards.length) }); tasks.push({ k: 'match', need: 2 }, { k: 'exam', need: 1 });
    return { t, kind: 'yol', from: s.acc, pm: s.pm, goal, focus, share: rank.reduce((a, x) => a + x[1][1], 0) / (s.loss || 1), before: Object.fromEntries(rank.map(([k, a]) => [k, per(a)])), tasks };
  }
  function progress(plan, t) { const log = db.log.filter(x => x[0] >= plan.t), done = db.sessions.filter(x => x.end >= plan.t && x.n >= 8), n = t.k === 'drill' ? log.filter(x => x[1] === t.topic && !x[3]).length : t.k === 'idea' ? log.filter(x => x[4] === t.idea && !x[3]).length : t.k === 'review' ? log.filter(x => x[3]).length : t.k === 'exam' ? done.filter(x => x.exam).length : done.filter(x => !x.exam).length; return Math.min(n, t.need); }
  function renewPlan() {
    if (!db.plan) { db.plan = newPlan(); return save(); } const p = db.plan; if (!p.tasks.every(t => progress(p, t) >= t.need)) return;
    const s = A.stat(o, real().filter(x => x.t >= p.t)), after = {}; if (s) for (const k of p.focus || []) if (s.t[k] && s.t[k][0] >= 5) after[k] = per(s.t[k]);
    const old = { t: p.t, end: Date.now(), kind: p.kind, from: p.from, to: s ? s.acc : null, pm: s ? s.pm : null, goal: p.goal, focus: p.focus, before: p.before, after }; db.plans = [...db.plans, old].slice(-40); db.plan = newPlan(old); save();
  }
  function outcome(p, box) {
    if (p.to === null) return make('p', `${day(p.end)}: harita bitti.`, box); if (p.kind === 'tani') return make('p', `${day(p.end)}: seviye tespiti bitti, doğruluğun ${ac(p.to)} (${A.level(o, p.to)}).`, box);
    const d = p.to - p.from, sure = Math.abs(d) > (p.pm || 0); make('p', `${day(p.t)} – ${day(p.end)}: doğruluğun ${ac(p.from)} → ${ac(p.to)}. ` + (p.to >= p.goal ? `Hedefe (${ac(p.goal)}) ulaştın!` : !sure ? 'Fark şans payının içinde, henüz kesin bir şey söylenemez.' : d > 0 ? 'Gerçek bir ilerleme var.' : 'Bu dönem geriledin.') + (p.focus || []).filter(k => p.after[k] !== undefined).map(k => ` ${T()[k][0]}: hamle başına ${num(p.before[k], 1)} → ${num(p.after[k], 1)} kayıp.`).join(''), box);
  }
  function planCard(box) {
    const p = db.plan; make('h3', p.kind === 'tani' ? 'Yol haritan: seviye tespiti' : `Yol haritan: ${ac(p.from)} → ${ac(p.goal)}`, box);
    make('p', p.kind === 'tani' ? 'Önce uyarısız iki sınav maçı oyna. Hatalarını ölçüp sana özel haritayı ondan sonra çıkaracağım.' : `Sıradaki hedef: ${A.level(o, p.goal)}. ` + (p.focus.length ? `Kaybının ${pct(p.share)} kadarı ${p.focus.map(k => '“' + T()[k][0] + '”').join(' ve ')} kararlarından geliyor, önce bunlara çalışıyoruz.` : ''), box);
    const tb = make('table', undefined, box, 'plan'); for (const t of p.tasks) { const n = progress(p, t), r = tb.insertRow(), ok = n >= t.need; if (ok) r.className = 'me'; make('td', ok ? '✓' : '○', r); make('td', t.k === 'drill' ? `${T()[t.topic][0]} soruları` : t.k === 'idea' ? `Fikir: ${I()[t.idea][0]}` : t.k === 'review' ? 'Kendi hatalarını çöz' : t.k === 'exam' ? 'Sınav maçı (uyarısız)' : 'Uyarılı maç', r); make('td', `${n}/${t.need}`, r); const c = make('td', undefined, r); if (!ok) button('Başla', () => t.k === 'drill' ? fresh(t.topic) : t.k === 'idea' ? fresh(t.idea) : t.k === 'review' ? (due().length ? review() : extra()) : begin(t.k === 'exam'), c, 'alt small'); }
  }
  const saved = () => { const s = store.get(PREFIX + ROOM()); return s && s.o === o && s.gid && s.mid && !s.ended ? s : null; };
  function begin(exam) { const s = saved(), x = s && db.sessions.find(x => x.mid === s.mid); if (x && x.n && !!x.exam !== exam && !confirm(exam ? 'Yarım kalan uyarılı maçın silinip yeni bir sınav maçı başlasın mı?' : 'Yarım kalan sınav maçın silinip yeni bir uyarılı maç başlasın mı?')) return; if (!x || !!x.exam !== exam) store.set(PREFIX + ROOM(), null); db.exam = exam; save(); match(); }
  function match(again) {
    enter('mac'); drill = null; ahead = null; judged = ''; asked = ''; snap = null; $('panel').hidden = true; if ($('kipucu')) $('kipucu').hidden = true; const s = again ? null : saved(), v = (state && state.v || 0) + 1;
    if (s) state = s; else { const w = db.side === 'beyaz' ? 0 : db.side === 'siyah' ? 1 : (db.last = 1 - db.last, db.last ? 0 : 1); save(); state = Kare.fresh(o, { mid: random(), players: [profile, COACH], v }, w); state.past = []; state.power = db.power; }
    state.players = [profile, { ...COACH, name: Zeka.POWER[o][state.power].ad === 'Tam güç' ? 'Usta' : `Usta (${Zeka.POWER[o][state.power].ad})` }]; state.v = Math.max(v, state.v || 0) + 1; net(''); sync();
  }

  // ---- Sayfalar ----
  const OPEN = { tavla: () => { stop(); Gym.open(); }, dama: () => open('dama'), satranc: () => open('satranc') };
  function tabs(box, now) { const d = make('div', undefined, box, 'secim'); for (const k in OYUN) { const b = button(OYUN[k], () => { if (k !== now) { store.set(PREFIX + 'antrenman-oyun', k); if (now === 'tavla') Gym.stop(); OPEN[k](); } }, d); b.dataset.gym = k; b.setAttribute('aria-pressed', k === now); } }
  function open(k) { if (typeof k === 'string') { o = k; db = load(); mode = ''; drill = null; } home(); }
  function home(after) {
    const box = $('panel'); box.textContent = ''; box.dataset.page = 'gym'; box.hidden = false; box.scrollTop = 0; if (mode === 'soru') { mode = ''; drill = null; if ($('kipucu')) $('kipucu').hidden = true; }
    const had = db.plans.length; renewPlan(); const s = recent(), going = saved();
    button('Ana sayfa', leave, box, 'alt').classList.add('close'); make('h2', 'Antrenman', box); tabs(box, o);
    if (after === true && state.ended) { const x = session(); make('p', `${x.res === 1 ? 'Kazandın' : x.res ? 'Berabere kaldın' : 'Usta kazandı'}. ${x.n ? `Doğruluğun ${ac(x.acc / x.n)}, ${x.bad} ağır hata.` : ''}`, box, 'good'); const m = A.missed({ ideas: x.ideas })[0]; if (m) make('p', `Bu maçın dersi: ${I()[m[0]][0]}. ${I()[m[0]][1]}`, box); if (x.res === 1 && state.power < Zeka.POWER[o].length - 1) make('p', `Hazırsan rakibi bir üst seviyeye çıkar: ${Zeka.POWER[o][state.power + 1].ad}.`, box); }
    if (db.plans.length > had) { make('h3', 'Harita tamamlandı', box); outcome(db.plans[db.plans.length - 1], box); }
    if (s && s.n >= 10) make('p', `Doğruluğun ${ac(s.acc)}, ${A.level(o, s.acc)}`, box, 'big');
    const row = make('div', undefined, box, 'row'); button(going ? 'Maça devam et' : 'Usta ile yeni maç', () => match(), row, '').id = 'play'; if (going) button('Bırak, yeni maç', () => { if (confirm('Yarım kalan maç silinip yenisi başlasın mı?')) match(true); }, row).id = 'again2';
    const n = due().length, b = button(`Hatalarımı çöz (${n})`, review, row); b.id = 'review'; b.disabled = !n; button('Zayıf konularımdan sorular', () => fresh(), row).id = 'fresh'; button('Gelişim raporu', report, row).id = 'progress'; button(`Sınav modu: ${db.exam ? 'açık' : 'kapalı'}`, () => { db.exam = !db.exam; save(); home(); }, row).id = 'exam';
    make('p', db.exam ? 'Sınav modunda maç sırasında uyarı yok. Hataların yine soru olarak birikir.' : 'Hata yapınca oyun durur, nedenini anlatır ve geri alıp yeniden denemene izin verir.', box, 'hint');
    const set = (id, text, l, now, fn) => { const p = make('label', text, box, 'ayar'), e = make('select', undefined, p); e.id = id; l.forEach(([v, t]) => { const q = make('option', t, e); q.value = v; }); e.value = now; e.onchange = () => { fn(e.value); save(); home(); }; };
    set('power', 'Rakibin gücü', Zeka.POWER[o].map((x, i) => [i, x.ad + (x.not ? ` (${x.not})` : '')]), db.power, v => { db.power = +v; }); set('side', 'Rengim', [['sira', 'Sırayla'], ['beyaz', 'Beyaz'], ['siyah', 'Siyah']], db.side, v => { db.side = v; });
    make('p', `Motor: ${DESC[o]}. Güç ayarı yalnız rakibi etkiler, değerlendirme her zaman tam güçtedir.${going ? ' Seçtiğin güç yeni maçta geçerli olur.' : ''}`, box, 'hint'); planCard(box);
  }
  function report() {
    const box = $('panel'); box.textContent = ''; box.dataset.page = 'progress'; box.scrollTop = 0; const s = recent(), all = real().filter(x => x.n >= 8); button('Geri', () => home(), box, 'alt').classList.add('close'); make('h2', `${OYUN[o]} gelişim raporu`, box);
    if (!s || s.n < 10) make('p', 'En az 10 kararlık bir maç oynayınca raporun burada olacak.', box);
    else {
      make('p', `${ac(s.acc)} ± ${num(s.pm, 1)}, ${A.level(o, s.acc)}`, box, 'big'); make('p', `Son ${s.n} kararın. Karar sayısı arttıkça ± aralığı daralır.`, box); if (all.length > 1) chart(all.slice(-20).map(x => x.acc / x.n), box);
      make('h3', 'Hangi konu ne kadar kaybettiriyor?', box); const tb = make('table', undefined, box), h = tb.insertRow(); for (const x of ['', 'Konu', 'Karar', 'Ort. kayıp', 'Pay', '']) make('th', x, h);
      const l = Object.entries(s.t).sort((a, b) => b[1][1] - a[1][1]); l.forEach(([k, a], i) => { const r = tb.insertRow(); for (const v of [i + 1, T()[k][0], a[0], num(per(a), 1), pct(a[1] / (s.loss || 1))]) make('td', v, r); button('Çalış', () => fresh(k), make('td', undefined, r), 'alt small'); }); if (l[0]) make('p', T()[l[0][0]][0] + ': ' + T()[l[0][0]][1], box);
      const ms = A.missed(s).slice(0, 5); if (ms.length) { make('h3', 'En çok hangi fikri kaçırıyorsun?', box); const tb = make('table', undefined, box), h = tb.insertRow(); for (const x of ['', 'Fikir', 'Kaç kez', 'Kayıp', '']) make('th', x, h); ms.forEach(([k, a], i) => { const r = tb.insertRow(); for (const v of [i + 1, I()[k][0], a[0], num(a[1], 0)]) make('td', v, r); button('Çalış', () => fresh(k), make('td', undefined, r), 'alt small'); }); make('p', I()[ms[0][0]][0] + ': ' + I()[ms[0][0]][1], box); }
      const e = A.stat(o, real().filter(x => x.exam)), c = A.stat(o, real().filter(x => !x.exam)); if (e && c && e.n >= 30 && c.n >= 30) make('p', `Sınavda ${ac(e.acc)}, uyarılı maçta ${ac(c.acc)}. Gerçek maçta bekleyebileceğin değer sınavdakidir.`, box);
      const g = db.sessions.filter(x => x.res !== undefined), by = new Map(); for (const x of g) { const y = by.get(x.power) || [0, 0, 0]; y[x.res === 1 ? 0 : x.res ? 1 : 2]++; by.set(x.power, y); } if (by.size) { make('h3', 'Usta’ya karşı', box); const tb = make('table', undefined, box), h = tb.insertRow(); for (const x of ['Güç', 'Galibiyet', 'Berabere', 'Yenilgi']) make('th', x, h); for (const [k, y] of [...by].sort((a, b) => a[0] - b[0])) { const r = tb.insertRow(); for (const v of [(Zeka.POWER[o][k] || { ad: '?' }).ad, ...y]) make('td', v, r); } }
    }
    const lg = db.log.slice(-50); if (lg.length >= 5) make('p', `Son ${lg.length} sorunun ${pct(lg.reduce((a, x) => a + x[2], 0) / lg.length)} kadarını ilk denemede bildin. ${db.cards.length} hatan tekrar bekliyor, ${db.solved} tanesi öğrenildi.`, box);
    if (db.plans.length) { make('h3', 'Tamamladığın haritalar', box); for (const p of db.plans.slice(-6).reverse()) outcome(p, box); }
    make('p', 'Doğruluk, her hamlende kazanma beklentinden ne kadar kaybettiğine göre 0–100 arası hesaplanır (Lichess’in eğrisi). Seviye adları motorun ayarlı güçlerinin aynı yöntemle ölçülmüş doğruluklarıdır, resmî bir puan değildir.', box, 'hint'); make('h3', 'Yedek', box);
    const area = make('textarea', undefined, box), r2 = make('div', undefined, box, 'row'), info = make('p', '', box, 'hint'); area.placeholder = 'Yedeği buraya yapıştırıp Yükle’ye bas'; area.id = 'gymBackup';
    button('Yedek al', () => { area.value = JSON.stringify({ o, ...db }); area.select(); (navigator.clipboard ? navigator.clipboard.writeText(area.value) : Promise.reject()).then(() => { info.textContent = 'Yedek kopyalandı.'; }, () => { info.textContent = 'Yukarıdaki yazının tamamını kopyala.'; }); }, r2);
    button('Yükle', () => { try { const v = JSON.parse(area.value); if (!v || v.o !== o || !Array.isArray(v.sessions) || !Array.isArray(v.cards) || !v.cards.every(c => c.p && typeof c.p.b === 'string' && c.p.b.length === 64 && T()[c.topic] && Array.isArray(c.lines))) throw 0; if (!confirm('Bu telefondaki antrenman kaydının yerine geçsin mi?')) return; delete v.o; store.set(KEY(), v); db = load(); report(); } catch { info.textContent = `Bu yazı geçerli bir ${OYUN[o].toLowerCase()} yedeği değil.`; } }, r2);
  }
  function chart(v, box) {
    const lo = Math.max(0, Math.min(...v) - 8), g = el('svg', { viewBox: '0 0 400 104', class: 'mini', role: 'img', 'aria-label': 'Maç maç doğruluk: ' + v.map(n => num(n, 0)).join(', ') }, box), x = i => 38 + i * 346 / Math.max(1, v.length - 1), y = n => 92 - (n - lo) / (100 - lo) * 78;
    for (const n of [lo, (lo + 100) / 2, 100]) { el('path', { d: `M38 ${y(n)}H388`, stroke: '#ffffff22' }, g); label(g, 18, y(n) + 4, Math.round(n), '#b9c4bd', 11); } el('path', { d: 'M' + v.map((n, i) => `${x(i)} ${y(n)}`).join('L'), fill: 'none', stroke: '#e9c777', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g); v.forEach((n, i) => el('circle', { cx: x(i), cy: y(n), r: 3.5, fill: '#e9c777' }, g));
  }
  function enter(m) { mode = m; solo = api; isHost = true; watch = false; me = 0; online = true; guest = null; seed = null; secret = null; busy = false; room = m === 'soru' ? 'SORU-' + o.toUpperCase() : ROOM(); if ($('hint')) $('hint').hidden = true; document.body.classList.add('solo'); $('lobby').hidden = true; $('game').hidden = false; $('room').textContent = m === 'soru' ? 'Soru' : 'Antrenman'; layout(); try { history.replaceState(null, '', '#antrenman'); } catch {} }
  function stop() { mode = ''; drill = null; if ($('kipucu')) $('kipucu').hidden = true; }
  function leave() { stop(); history.replaceState(null, '', location.pathname + location.search); location.reload(); }
  const api = { open: () => home(), tick, tabs, stop, start: open, act(a) { if (a.type === 'move') { play(a); return true; } if (a.type === 'next') { if (state.ended) match(true); return true; } return true; }, get drill() { return drill; }, get db() { return db; }, get busy() { return busy; }, pose, unpack, save };
  return api;
})();
