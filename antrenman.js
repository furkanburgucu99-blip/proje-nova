// Kişisel antrenman: motorla maç, anında değerlendirme, kendi hatalarından sorular.
const Gym = (() => {
  const KEY = PREFIX + 'antrenman', DAY = 864e5, GAPS = [0, 1, 3, 7, 16, 35];
  const COACH = { name: 'Usta', av: 7, col: 3 };
  const { TOPICS, IDEAS, LEVELS, level, grade, topic, reasons, say, ideas, shots, stat, missed } = Analiz;
  let db = load(), mode = '', tries = 0, drill = null, busy = false, ahead = null, judged = '', attempt = '';
  function load() { const v = store.get(KEY) || {}; return { sessions: Array.isArray(v.sessions) ? v.sessions : [], cards: Array.isArray(v.cards) ? v.cards : [], exam: !!v.exam, solved: v.solved || 0, log: Array.isArray(v.log) ? v.log : [], plan: v.plan || null, plans: Array.isArray(v.plans) ? v.plans : [], seen: Array.isArray(v.seen) ? v.seen : [], cube: v.cube !== false }; }
  const save = () => store.set(KEY, db);

  const worthOf = p => state.cube ? Kup.worth(Kup.context(state, p), state.cube.v) : worth(state.score, p), worthNow = () => drill ? drill.w : worthOf(0);
  const start = s => { const h = s.history[0] || s; return { points: h.points, bar: h.bar, off: h.off }; };
  const trivial = list => list.length < 2 || list[0].v - list[list.length - 1].v < .002;

  async function judge() {
    const s = state, a = Brain.from(start(s)), d = s.rolled, w = worthNow(), played = Brain.vec(Brain.from(s), 0), k = s.gid + s.rolls;
    let list = ahead && ahead.k === k ? await ahead.p.catch(() => null) : null;
    const eq = x => x.q.join() === played.join();
    if (!list || !(list.find(eq) || {}).depth) list = await Motor.rank(Brain.vec(a, 0), d, 2, 5, w, played);
    if (drill && drill.deep) { for (const x of list) { const y = drill.deep.find(y => y.q.join() === x.q.join()); if (y) Object.assign(x, y); } list.sort((a, b) => b.depth - a.depth || b.v - a.v); }
    const best = list[0], mine = list.find(eq);
    if (!mine) throw Error('oynanan hamle listede yok');
    return { a, d, w, list, best, mine, loss: Math.max(0, best.v - mine.v), easy: trivial(list), topic: drill ? drill.topic : topic(a, 0, list, s.rolls), ideas: ideas(a, list, best, mine) };
  }
  const cost = (l, w) => w.half ? `maçı kazanma şansında ${num(l * w.half * 100, 1)} puanlık kayıp` : `${num(l, 3)} puan kayıp`;

  // Şüpheli her hamle yüzlerce kez oynatılıp yeniden ölçülür; sonuç kayıttaki hatayı da düzeltir
  let queue = Promise.resolve(), shown = null;
  function deepen(q, fix) {
    if (q.loss < .02 || q.loss > .6) return;
    q.deep = 'wait';
    const top = q.list.filter(x => x.depth === q.best.depth && q.best.v - x.v < .1).sort((a, b) => b.v - a.v).slice(0, 3), set = [...top.filter(x => x !== q.mine), q.mine];
    queue = queue.then(() => Deep.check(set, q.w, () => !!mode)).then(l => {
      if (!l) return;
      const old = q.loss; for (const y of l) Object.assign(q.list.find(x => x.q.join() === y.q.join()), y);
      q.list.sort((a, b) => b.depth - a.depth || b.v - a.v); q.best = q.list[0]; q.loss = Math.max(0, q.best.v - q.mine.v); q.deep = l[0]; q.was = old; q.ideas = ideas(q.a, q.list, q.best, q.mine);
      if (fix) fix(old, l);
      if (shown && shown.q === q && !$('panel').hidden && $('panel').dataset.page === 'coach') { const y = $('panel').scrollTop; verdict(q, shown.next, shown.again, shown.ask); $('panel').scrollTop = y; }
    }).catch(e => { console.warn(e); q.deep = null; });
  }
  function deepText(q) {
    if (q.deep === 'wait') return 'Derin kontrol sürüyor: bu hamle yüzlerce kez oynatılıp doğrulanıyor…';
    const d = q.deep, off = Math.abs(q.was - q.loss) >= .02;
    return `Derin kontrol bitti: her aday ${d.n} kez oynatıldı, hata payı ±${num(2 * Math.hypot(q.best.se || 0, q.mine.se || 0), 3)}. ` + (q.loss < .02 ? 'Hamlen aslında iyiymiş, hata kaydından silindi.' : off ? `Kayıp ${num(q.was, 3)} yerine ${num(q.loss, 3)} olarak düzeltildi.` : 'Hata doğrulandı.');
  }

  // ask: önce yalnız ipucu verilir, doğru hamleyi oyuncunun bulması istenir; cevap ikinci yanlışta ya da istenince açılır
  function verdict(q, next, again, ask) {
    if (q.loss < .02) ask = false;
    shown = { q, next, again, ask }; const I = IDEAS[q.ideas[0].id];
    const box = $('panel'), good = q.loss < .02; box.textContent = ''; box.dataset.page = 'coach'; box.hidden = false; box.scrollTop = 0;
    make('h2', !ask && q.found ? 'Buldun!' : q.loss < .0005 ? 'En iyi hamle!' : good ? 'İyi hamle' : grade(q.loss)[0].toLocaleUpperCase('tr') + grade(q.loss).slice(1), box);
    make('p', `Zar ${q.d.join('-')} · ${TOPICS[q.topic][0]} · ${q.loss < .0005 ? 'kayıp yok' : cost(q.loss, q.w)}`, box);
    if (q.deep) make('p', deepText(q), box, 'hint').id = 'deep';
    const row = make('div', undefined, box, 'row');
    if (ask) {
      button('Geri al, kendim bulayım', again, row, '').id = 'again'; button('Cevabı göster', () => verdict(q, next, again), row).id = 'show';
      make('h3', 'İpucu', box); make('p', I[2], box); const from = Brain.moved(q.a, Brain.unvec(q.best.q, 0), 0)[0];
      if (ask > 1 && from) make('p', `Bir ipucu daha: ${from[0] === 25 ? 'kırık taşını' : from[0] + ' hanesindeki taşı'} oynamayı düşün.`, box);
      const d = make('div', undefined, box, 'miss'), mine = Brain.moved(q.a, Brain.unvec(q.mine.q, 0), 0); mini({ c: [q.a[0], q.a[1]], seat: 0, mine, best: [] }, d); make('p', 'Senin hamlen: ' + say(q.a, Brain.unvec(q.mine.q, 0)), d, 'bad');
      return;
    }
    button(drill ? 'Sıradaki soru' : 'Devam', next, row, '').id = 'go';
    if (again && !good) button('Geri al, tekrar dene', again, row).id = 'again';
    const same_ = q.best === q.mine, A = q.a, B = Brain.unvec(q.best.q, 0), M = Brain.unvec(q.mine.q, 0), d = make('div', undefined, box, 'miss');
    const mine = Brain.moved(A, M, 0), best = Brain.moved(A, B, 0);
    mini({ c: [A[0], A[1]], seat: 0, mine: same_ ? [] : mine, best }, d);
    if (!same_) make('p', 'Sen (kesikli kırmızı): ' + say(A, M), d, 'bad');
    make('p', (same_ ? 'Hamlen: ' : 'Öneri (düz yeşil): ') + say(A, B), d, 'good');
    if (!good) {
      make('h3', 'Asıl fikir: ' + I[0], box).id = 'idea'; const k = q.ideas[0]; make('p', I[1] + (k.r ? ` Burada söz konusu olan ${k.r} hanesi.` : ''), box);
      if (k.need) make('p', `Bu fikre uymayan en iyi hamle bile ${num(k.need, 3)} puan kaybediyor` + (k.need > .95 * q.loss ? ': bu fikri görmeden hatadan kaçış yok.' : `, bu da hatanın ${pct(k.need / q.loss)} kadarı.`), box);
      if (q.ideas[1]) make('p', 'Bununla birlikte: ' + q.ideas.slice(1, 3).map(x => IDEAS[x.id][0].toLocaleLowerCase('tr')).join(', ') + '.', box);
    }
    if (!same_ && !good) {
      make('h3', 'Sayılarla', box); for (const t of reasons(A, q.best, q.mine)) make('p', t, box);
      if (Brain.contact(M)) { const x = shots(M), y = shots(B); if (x.n > y.n + 2) make('p', `Senin hamlenden sonra rakip 36 zarın ${x.n} tanesiyle kırıyor (${x.l.length > 12 ? x.l.slice(0, 12).join(', ') + '…' : x.l.join(', ')}). Öneriden sonra ${y.n ? y.n + ' tanesiyle' : 'hiçbiriyle'}.`, box); }
    }
    make('h3', 'Motorun sıralaması', box);
    const t = make('table', undefined, box), h = t.insertRow(); for (const x of ['', 'Hamle', 'Kayıp', 'Kazanma']) make('th', x, h);
    const deep = q.list.filter(x => x.depth === q.best.depth).sort((a, b) => b.v - a.v), top = deep.slice(0, 5); if (!top.includes(q.mine)) top.push(q.mine);
    for (const x of top) { const r = t.insertRow(); if (x === q.mine) r.className = 'me'; const i = deep.indexOf(x); make('td', i < 0 || i > 4 ? '…' : i + 1, r); make('td', say(A, Brain.unvec(x.q, 0)), r); make('td', num(Math.max(0, q.best.v - x.v), 3), r); make('td', '%' + num((x.r[0] + x.r[1] + x.r[2]) * 100, 1), r); }
    make('p', 'Zar zar ileri bakılarak hesaplanır, tabloda en umut veren hamleler vardır. 0,02 altındaki farklar pratikte eşit sayılır.', box, 'hint');
  }

  const session = () => { let x = db.sessions.find(x => x.mid === state.mid); if (!x) { db.sessions.push(x = { mid: state.mid, t: Date.now(), n: 0, loss: 0, bad: 0, sq: 0, luck: 0, exam: db.exam, topics: {} }); db.sessions = db.sessions.slice(-300); } return x; };
  const cardId = q => Brain.vec(q.a, 0).join() + '/' + q.d.slice().sort().join();
  function record(q) {
    const x = session(), t = x.topics[q.topic] = x.topics[q.topic] || [0, 0], id = cardId(q); x.exam = !!(x.exam && db.exam);
    const note = k => { if (q.loss < .04) return; const o = x.ideas = x.ideas || {}, i = q.ideas[0].id, y = o[i] = o[i] || [0, 0]; y[0] += k; y[1] += k * q.loss; };
    const book = (l, k) => { x.loss += k * l; x.sq = (x.sq || 0) + k * l * l; t[1] += k * l; if (l >= .08) x.bad += k; };
    x.n++; t[0]++; book(q.loss, 1); note(1); const was = { loss: q.loss, ideas: q.ideas };
    if (q.loss >= .04 && !db.cards.some(c => c.id === id)) {
      db.cards.push({ id, pos: Brain.vec(q.a, 0), d: q.d, w: q.w, topic: q.topic, idea: q.ideas[0].id, loss: q.loss, box: 0, due: Date.now() });
      if (db.cards.length > 300) db.cards = db.cards.sort((a, b) => b.loss - a.loss).slice(0, 300);
    }
    save();
    deepen(q, (old, l) => {
      const now = { loss: q.loss, ideas: q.ideas }; Object.assign(q, was); note(-1); Object.assign(q, now); note(1);
      book(old, -1); book(q.loss, 1); const c = db.cards.find(c => c.id === id);
      if (c && q.loss < .02) db.cards = db.cards.filter(y => y !== c); else if (c) { c.loss = q.loss; c.idea = q.ideas[0].id; c.deep = l.map(y => ({ q: y.q, v: y.v, se: y.se, r: y.r, depth: 9 })); }
      save();
    });
  }
  const pass = () => { judged = ''; handle(0, { type: 'done' }); };
  function rewind() { while (state.history.length) perform(0, { type: 'undo' }); sync(); }

  // Onayla'ya basılınca: önce değerlendir, sonra sırayı ver
  async function done() {
    const s = state; if (busy || s.phase !== 'move' || s.turn !== 0 || Engine.legal(s, 0, s.dice).length) return;
    const k = s.gid + s.rolls; busy = true; net('Hamlen inceleniyor…');
    let q = null; try { q = await judge(); } catch (e) { console.warn(e); net('Motor bu hamleyi değerlendiremedi.'); }
    busy = false; if (state !== s || !mode) return;
    if (q) net('');
    if (drill) return q ? answer(q) : undefined;
    if (!q || q.easy) return pass();
    const first = attempt !== k; if (first) { attempt = k; tries = 0; record(q); }
    if (db.exam) return pass();
    q.found = !first && q.loss < .02;
    if (q.loss < .04 && !q.found) { pass(); return banner(q.loss < .0005 ? '✓ En iyi hamle' : q.loss < .02 ? '✓ İyi hamle' : `Küçük hata −${num(q.loss)}`); }
    tries++; verdict(q, () => { $('panel').hidden = true; pass(); }, () => { $('panel').hidden = true; rewind(); }, tries < 3 ? tries : 0);
  }
  // Motorun sırası ve ön hesap
  function tick() {
    const s = state; if (!mode || drill) return;
    if (s.phase === 'start') { if (seed) return; seed = random(); setTimeout(() => state === s && s.phase === 'start' && hostRoll(0, seed), 500); return; }
    if (s.phase === 'over') { if (s.ended && judged !== s.mid) { judged = s.mid; session().end = Date.now(); save(); setTimeout(() => mode && state === s && open(true), s.winner === 0 ? 3200 : 1800); } return; }
    if (s.phase === 'cube') { if (s.turn === 0) setTimeout(async () => { const q = await cubeNow().catch(() => null); if (state === s && s.phase === 'cube' && mode) { banner(q && q.dt >= 1 ? 'Usta pas geçti' : 'Usta kabul etti'); handle(1, { type: q && q.dt >= 1 ? 'drop' : 'take' }); } }, 900); else { cubeNow().catch(() => {}); } return; }
    if (s.phase === 'roll' && cubeOpen(s, s.turn)) cubeNow().catch(() => {});
    if (s.turn === 0) {
      if (s.phase === 'move' && !s.history.length && (!ahead || ahead.k !== s.gid + s.rolls)) { const a = Brain.from(s); ahead = { k: s.gid + s.rolls, p: Motor.rank(Brain.vec(a, 0), s.rolled, 2, 5, worthNow()) }; ahead.p.catch(() => {}); lucky(a, s.rolled, 1); }
      return;
    }
    const v = s.v;
    if (s.phase === 'roll') return void setTimeout(async () => { const q = cubeOpen(s, 1) ? await cubeNow().catch(() => null) : null; if (state === s && s.v === v && mode) q && q.dbl ? handle(1, { type: 'double' }) : hostRoll(1, random()); }, 650);
    if (s.phase === 'move' && !s.history.length) reply(s, v);
  }
  // ---- Katlama zarı ----
  // Karar anı başına bir kez hesaplanır. Yakın kararlar arka planda oyun sonuna dek oynatılarak doğrulanır.
  let cubeAhead = null;
  function cubeNow() {
    const s = state, k = s.gid + s.rolls + '/' + s.turn; if (cubeAhead && cubeAhead.k === k) return cubeAhead.p;
    const p = s.turn, pos = Brain.vec(Brain.from(s), p), o = s.cube.o < 0 ? -1 : s.cube.o === p ? 0 : 1; if (!cubeOpen(s, p) && s.phase !== 'cube') return Promise.reject(Error('küp yok'));
    const job = Kup.decide(pos, Kup.context(s, p), s.cube.v, o).then(q => Object.assign(q, { pos }));
    cubeAhead = { k, p: job.then(q => (p === 0 && s.phase === 'roll' && (Math.abs(Math.min(q.dt, 1) - q.nd) < .12 || (q.dbl && Math.abs(q.dt - 1) < .25))) || (s.phase === 'cube' && Math.abs(q.dt - 1) < .5) ? Kup.verify(pos, q).then(x => Object.assign(x, { pos })) : q) }; return cubeAhead.p;
  }
  const cubeLoss = Kup.loss, cubeIdea = Kup.idea;
  async function cubeAct(choice) {
    const s = state, kind = choice === 'roll' || choice === 'double' ? 'katla' : 'kabul', k = s.gid + s.rolls + '/' + s.turn;
    const go = () => { $('panel').hidden = true; choice === 'roll' ? hostRoll(0, random()) : handle(0, { type: choice }); };
    busy = true; net('Küp kararın inceleniyor…'); let q = null; try { q = drill ? drill.q : await cubeNow(); } catch (e) { console.warn(e); } busy = false; if (state !== s || !mode) return; net('');
    if (!q) return go();
    const loss = cubeLoss(q, choice), good = loss < .02;
    if (drill) return cubeAnswer(q, kind, choice, loss, good);
    const first = attempt !== k, close = choice !== 'roll' || Math.abs(Math.min(q.dt, 1) - q.nd) < .2 || loss > 0;
    if (first && close) { attempt = k; recordCube(q, kind, loss); }
    if (db.exam || loss < .04) { if (!db.exam && choice !== 'roll') banner(good ? '✓ Doğru karar' : `Küçük hata −${num(loss)}`); return go(); }
    cubePage(q, kind, choice, loss, go, () => { $('panel').hidden = true; });
  }
  const cubeCard = (q, kind) => ({ k: kind, pos: q.pos, v: q.v, o: q.o, sc: [5 - q.c.a, 5 - q.c.b], post: q.c.post, e: [q.nd, q.dt], r: q.r, topic: 'kup', idea: cubeIdea(q, kind === 'kabul' ? 'take' : 'roll') });
  function addCubeCard(q, kind, loss, due) { const c = cubeCard(q, kind), id = 'kup/' + kind + c.pos.join() + '/' + c.sc.join() + c.v; if (!db.cards.some(x => x.id === id)) db.cards.push({ ...c, id, loss, box: 0, due }); }
  function recordCube(q, kind, loss) {
    const x = session(), t = x.topics.kup = x.topics.kup || [0, 0]; x.exam = !!(x.exam && db.exam); x.n++; t[0]++; t[1] += loss; x.loss += loss; x.sq = (x.sq || 0) + loss * loss; if (loss >= .08) x.bad++;
    if (loss >= .04) { const o = x.ideas = x.ideas || {}, i = cubeIdea(q, kind === 'kabul' ? 'take' : 'roll'), y = o[i] = o[i] || [0, 0]; y[0]++; y[1] += loss; addCubeCard(q, kind, loss, Date.now()); } save();
  }
  function cubePage(q, kind, choice, loss, next, again, right) {
    shown = null; const box = $('panel'), good = loss < .02, I = IDEAS[cubeIdea(q, kind === 'kabul' ? 'take' : 'roll')], NAME = { roll: 'katlamadan oynadın', double: 'katladın', take: 'kabul ettin', drop: 'pas geçtin' }, me_ = kind === 'katla', pt = x => '%' + num(100 * x, 1);
    box.textContent = ''; box.dataset.page = 'coach'; box.hidden = false; box.scrollTop = 0;
    make('h2', good ? (right ? 'Buldun!' : 'Doğru karar') : grade(loss)[0].toLocaleUpperCase('tr') + grade(loss).slice(1), box);
    make('p', `Küp kararı: ${NAME[choice]} · ${good ? 'kayıp yok' : cost(loss, { half: q.half })}`, box); if (q.checked) make('p', `Konum ${q.checked} kez oyun sonuna dek oynatılarak doğrulandı.`, box, 'hint').id = 'deep';
    const row = make('div', undefined, box, 'row'); button(drill ? 'Sıradaki soru' : 'Devam', next, row, '').id = 'go'; if (!good && again) button('Geri al, tekrar dene', again, row).id = 'again';
    make('p', 'Doğrusu: ' + Kup.right(q, choice), box, 'big');
    const A = Brain.unvec(q.pos, me_ ? 0 : 1), d = make('div', undefined, box, 'miss'); mini({ c: [A[0], A[1]], seat: 0, mine: [], best: [] }, d);
    make('h3', 'Asıl fikir: ' + I[0], box).id = 'idea'; make('p', I[1], box);
    make('h3', 'Sayılarla', box); const r = me_ ? q.r : [3, 4, 5, 0, 1, 2].map(i => q.r[i]), won = r[0] + r[1] + r[2];
    make('p', `Skor ${me_ ? `${5 - q.c.a}–${5 - q.c.b}` : `${5 - q.c.b}–${5 - q.c.a}`}, küp ${q.v}. Kazanma şansın ${pt(won)}, mars yapma ${pt(r[1] + r[2])}, mars olma ${pt(r[4] + r[5])}.`, box);
    make('p', me_ ? `Rakibin kazanma şansı ${pt(1 - won)}. Bu skorda kabaca ${pt(q.need)} ve üstüyle kabul edebilir.${q.c.b > 2 * q.v ? ' Küp ona geçeceği için gerçek sınır biraz daha düşüktür.' : ' Bu skorda küpü yeniden katlamak işine yaramaz.'}` : `Bu skorda kabaca ${pt(q.need)} kazanma şansı kabul için yeter.${q.c.b > 2 * q.v ? ' Küp sana geçeceği için gerçek sınır biraz daha düşüktür.' : ' Bu skorda küpü yeniden katlamak işine yaramaz.'}`, box);
    const t = make('table', undefined, box), h = t.insertRow(); for (const x of ['', 'Seçenek', 'Sana değeri']) make('th', x, h);
    const rows = me_ ? [['Katlamadan oyna', q.nd], ['Katla, rakip kabul eder', q.dt], ['Katla, rakip pas geçer', 1]] : [['Kabul et', -q.dt], ['Pas geç', -1]], best = me_ ? (q.dbl ? (q.take ? 1 : 2) : 0) : q.take ? 0 : 1;
    rows.forEach(([n, v], i) => { const y = t.insertRow(); if (i === best) y.className = 'me'; make('td', i === best ? '✓' : '', y); make('td', n, y); make('td', num(v, 3), y); });
  }
  function poseCube(card) {
    const mine = card.k === 'katla', p = mine ? 0 : 1, c = Brain.unvec(card.pos, p), points = Array(24).fill(0), sc = mine ? card.sc : [card.sc[1], card.sc[0]]; for (let r = 1; r <= 24; r++) points[r - 1] = c[0][r] - c[1][25 - r];
    enter('soru'); drill = card; delete card.tried; ahead = null; cubeAhead = null; $('panel').hidden = true;
    const ctx = { a: 5 - card.sc[0], b: 5 - card.sc[1], post: card.post, no: false }; card.q = { ...Kup.pack(ctx, card.v, card.o, card.r, card.e[0], card.e[1]), pos: card.pos };
    state = { ...newGame(sc.slice(), p, newMatch([profile, COACH])), points, bar: [c[0][25], c[1][25]], off: [c[0][0], c[1][0]], phase: mine ? 'roll' : 'cube', rolls: 9, v: (state && state.v || 0) + 1, cube: { v: card.v, o: card.o < 0 ? -1 : card.o === 0 ? p : 1 - p }, post: card.post };
    tries = 0; hints = 0; hintButton().hidden = false; state.note = mine ? 'Soru: Katlar mısın?' : `Soru: Usta küpü ${2 * card.v} yapmak istiyor. Kabul mü, pas mı?`; before = null; selected = null; render(); net('');
  }
  function cubeAnswer(q, kind, choice, loss, good) {
    const c = drill, again = () => { $('panel').hidden = true; }, next = () => c.id ? review() : fresh(wish);
    if (!c.tried) {
      const ok = good && !hints; c.tried = true; db.log.push([Date.now(), 'kup', ok ? 1 : 0, c.id ? 1 : 0, c.idea]); db.log = db.log.slice(-1500); if (c.bank !== undefined) db.seen = [...db.seen.filter(x => x !== c.bank), c.bank].slice(-2000);
      if (c.id) { if (ok) { c.box++; c.due = Date.now() + (GAPS[c.box] || 0) * DAY; if (c.box >= GAPS.length) { db.cards = db.cards.filter(x => x !== c); db.solved++; } } else if (good) c.due = Date.now() + DAY; else { c.box = 0; c.due = Date.now() + 6e5; } }
      else if (loss >= .04) addCubeCard(q, kind, loss, Date.now() + 6e5);
      save(); cubePage(q, kind, choice, loss, next, again);
    } else cubePage(q, kind, choice, loss, next, again, good);
  }
  function lucky(a, d, sign) { const w = worthOf(sign > 0 ? 0 : 1), x = session(), p = sign > 0 ? 0 : 1, v = Brain.vec(a, p); Promise.all([Motor.rank(v, d, 0, 5, w), Motor.eval(v, 1, w)]).then(([l, e]) => { x.luck += sign * (l[0].v - e); save(); }).catch(() => {}); }
  async function reply(s, v) {
    const a = Brain.from(s), t = Date.now(); lucky(a, s.rolled, -1); let best;
    try { best = (await Motor.rank(Brain.vec(a, 1), s.rolled, 2, 4, worthOf(1)))[0]; } catch (e) { return net('Motor yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'); }
    const goal = Brain.unvec(best.q, 1).join('|'), path = route(s, goal), wait = ms => new Promise(f => setTimeout(f, ms));
    await wait(Math.max(0, 1000 - (Date.now() - t)));
    for (const m of path) { if (state !== s || !mode) return; handle(1, { type: 'move', steps: [m] }); if (s.phase === 'over') return; await wait(480); }
    if (state === s && mode && s.turn === 1 && s.phase === 'move') handle(1, { type: 'done' });
  }
  function route(s, goal) {               // hedef konuma götüren kurallı adımlar
    const dead = new Set();
    const go = (t, dice) => {
      const l = Engine.legal(t, 1, dice), key = Brain.from(t).join('|'); if (!l.length) return key === goal ? [] : null;
      if (dead.has(key + dice)) return null;
      for (const m of l) { const r = go(Engine.apply(t, 1, m), Engine.without(dice, m.die)); if (r) return [m, ...r]; }
      dead.add(key + dice); return null;
    };
    return go(s, s.dice) || [];
  }

  // ---- Sorular ----
  const due = () => db.cards.filter(c => c.due <= Date.now()).sort((a, b) => a.due - b.due || b.loss - a.loss);
  function pose(card) {
    if (card.k) return poseCube(card);
    const c = Brain.unvec(card.pos, 0), points = Array(24).fill(0);
    for (let r = 1; r <= 24; r++) points[r - 1] = c[0][r] - c[1][25 - r];
    enter('soru'); drill = card; delete card.tried; ahead = null; $('panel').hidden = true;
    state = { ...newGame([0, 0], 0, newMatch([profile, COACH])), points, bar: [c[0][25], c[1][25]], off: [c[0][0], c[1][0]], phase: 'move', rolled: card.d.slice(), dice: card.d[0] === card.d[1] ? Array(4).fill(card.d[0]) : card.d.slice(), rolls: 9, v: (state && state.v || 0) + 1 };
    tries = 0; hints = 0; hintButton().hidden = false; state.note = `Soru: ${TOPICS[card.topic][0]}. En iyi hamleyi bul.`; before = null; selected = null; render(); net('');
    ahead = { k: state.gid + state.rolls, p: Motor.rank(card.pos, card.d, 2, 5, card.w) }; ahead.p.catch(() => {});
  }
  let hints = 0;
  function hintButton() {
    let b = $('hint'); if (b) return b;
    b = make('button', 'İpucu', $('undo').parentNode, 'alt'); b.id = 'hint';
    b.onclick = async () => {
      const c = drill; if (!c || busy) return; hints++;
      if (c.k && hints > 1) { const r = c.k === 'katla' ? c.r : [3, 4, 5, 0, 1, 2].map(i => c.r[i]); state.note = `İpucu: kazanma şansın ${pct(r[0] + r[1] + r[2])}, mars yapma ${pct(r[1] + r[2])}, mars olma ${pct(r[4] + r[5])}. Kaba kabul sınırı ${pct(c.q.need)}.`; b.hidden = true; }
      else if (hints === 1) state.note = 'İpucu: ' + (IDEAS[c.idea] ? IDEAS[c.idea][2] : TOPICS[c.topic][1]);
      else { const l = c.deep || (ahead && await ahead.p.catch(() => null)); if (!l || drill !== c) return; const f = Brain.moved(Brain.unvec(c.pos, 0), Brain.unvec(l[0].q, 0), 0)[0]; if (f) { state.note = `İpucu: ${f[0] === 25 ? 'kırık taşınla' : f[0] + ' hanesindeki taşla'} başla.`; state.hint = f[0]; } b.hidden = true; }
      render();
    };
    return b;
  }
  function answer(q) {
    if (c0().tried) { tries++; q.found = q.loss < .02; return verdict(q, nextDrill, rewindDrill, !q.found && tries < 3 ? tries : 0); }
    tries = 1;
    const good = q.loss < .02, ok = good && !hints, c = drill; c.tried = true; db.log.push([Date.now(), c.topic, ok ? 1 : 0, c.id ? 1 : 0, c.idea || '']); db.log = db.log.slice(-1500);
    if (c.bank !== undefined) db.seen = [...db.seen.filter(x => x !== c.bank), c.bank].slice(-2000);
    if (c.id) {
      if (ok) { c.box++; c.due = Date.now() + (GAPS[c.box] || 0) * DAY; if (c.box >= GAPS.length) { db.cards = db.cards.filter(x => x !== c); db.solved++; } }
      else if (good) c.due = Date.now() + DAY; else { c.box = 0; c.due = Date.now() + 6e5; }
    } else if (!good && q.loss >= .04) db.cards.push({ id: c.pos.join() + '/' + c.d.slice().sort().join(), pos: c.pos, d: c.d, w: c.w, topic: c.topic, idea: q.ideas[0].id, deep: c.deep, loss: q.loss, box: 0, due: Date.now() + 6e5 });
    save(); if (!c.deep) deepen(q); verdict(q, nextDrill, rewindDrill, good ? 0 : 1);
  }
  const c0 = () => drill, nextDrill = () => drill && drill.id ? review() : fresh(wish);
  const rewindDrill = () => { $('panel').hidden = true; rewind(); };
  function review() { const c = due()[0]; c ? pose(c) : open(); }
  const totals = () => { const t = {}; for (const x of db.sessions.slice(-20)) for (const k in x.topics) if (TOPICS[k]) { const a = t[k] = t[k] || [0, 0]; a[0] += x.topics[k][0]; a[1] += x.topics[k][1]; } return t; };
  const weakest = () => Object.entries(totals()).filter(([, a]) => a[0] >= 5).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(x => x[0]);
  // Doğrulanmış soru bankası: cevapları uzun denemeyle ve ikinci bir motorla sınanmış konumlar
  let bank = null, wish; const loadBank = () => bank ||= Promise.all(['sorular.json?v=1', 'kupsorular.json?v=1'].map(f => fetch(f).then(r => { if (!r.ok) throw 0; return r.json(); }))).then(x => x.flat()).catch(() => { bank = null; return []; });
  const skill = f => { const l = db.log.filter(f).slice(-10); if (l.length < 4) return 1; const r = l.reduce((a, x) => a + x[2], 0) / l.length; return r > .75 ? 3 : r > .45 ? 2 : 1; };
  async function fresh(want) {
    wish = want; const idea = want && IDEAS[want] ? want : '', l = await loadBank();
    if (l.length) {
      const t = idea ? '' : want || pickTopic(), lvl = idea ? skill(x => x[4] === idea) : skill(x => x[1] === t), age = new Map(db.seen.map((x, i) => [x, i + 1]));
      const c = l.filter(x => idea ? x.idea === idea : x.topic === t).map(x => [x, (age.get(x.n) || 0) * 10 + Math.abs(x.lvl - lvl) + Math.random()]).sort((a, b) => a[1] - b[1])[0];
      if (c && (idea || t === 'kup' || !age.has(c[0].n))) { const x = c[0]; if (x.k) return pose({ ...x, n: undefined, bank: x.n }); return pose({ bank: x.n, pos: x.pos, d: x.d, w: worth([0, 0], 0), topic: x.topic, idea: x.idea, deep: x.l.map(y => ({ q: y[0], v: y[1], se: y[2], r: y[3], depth: 9 })) }); }
    }
    return make_(idea ? undefined : want);
  }
  function pickTopic() { const use = k => k !== 'kup' || db.cube, weak = weakest().filter(use), any = Object.keys(TOPICS).filter(use); return weak.length && Math.random() < .7 ? weak[Math.floor(Math.random() * Math.min(2, weak.length))] : any[Math.floor(Math.random() * any.length)]; }
  // Banka yüklenemezse ya da konunun soruları bitmişse yeni soru telefonda üretilir
  async function make_(want) {
    let k = want; while (!k || k === 'kup') k = pickTopic();
    const box = $('panel'); box.textContent = ''; box.hidden = false; make('h2', 'Soru hazırlanıyor…', box); make('p', 'Konu: ' + TOPICS[k][0], box); button('Vazgeç', () => { mark = {}; open(); }, box); const mine = mark = {};
    const w = worth([0, 0], 0), die = () => 1 + crypto.getRandomValues(new Uint32Array(1))[0] % 6;
    try {
      for (let g = 0; g < 80; g++) {
        let c = Brain.from(Engine.initialBoard()), n = 0;
        for (; n < 160; n++) {
          if (mark !== mine) return;
          const d = [die(), die()], v = Brain.vec(c, 0), l = await Motor.rank(v, d, 0, 5, w); if (!n && d[0] === d[1]) { n--; continue; }
          if (l.length > 3 && c[0][0] < 12 && topic(c, 0, l, n + 1) === k && l[0].v - l[l.length - 1].v > .1 && Math.random() < .35) {
            const x = await Motor.rank(v, d, 2, 5, w);
            if (mark === mine && x[0].v - x[1].v >= .025 && x[0].v < 1.2 && x[0].v > -1.2) return pose({ pos: v, d, w, topic: k });
          }
          // ara sıra ikinci en iyi hamle: gerçek maçlardaki çeşitlilik için
          const q = Brain.unvec(l[l[1] && l[0].v - l[1].v < .06 && Math.random() < .3 ? 1 : 0].q, 0); if (q[0][0] === 15) break;
          c = [q[1], q[0]];
          if (k === 'acilis' && n > 4) break;
        }
      }
      open();
    } catch (e) { box.textContent = ''; make('p', 'Motor yüklenemedi. Bağlantını kontrol et.', box); button('Kapat', () => { box.hidden = true; }, box); }
  }
  let mark = null;

  // ---- Gelişim raporu ve yol haritası ----
  // Hata puanı turnuvalarda kullanılan PR ile aynı ölçekte: karar başına ortalama kayıp x 500
  const real = () => db.sessions.filter(x => x.n);
  const recent = () => { const o = []; let n = 0; for (const x of real().reverse()) { if (n >= 300) break; o.push(x); n += x.n; } return stat(o); };
  const pr = a => 500 * a[1] / a[0];
  function newPlan(last) {
    const s = recent(), t = Date.now();
    if (!s || s.n < 60) return { t, kind: 'tani', tasks: [{ k: 'exam', need: 2 }] };
    const goal = LEVELS.map(x => x[0]).filter(x => x < .92 * s.pr).pop() || 2.5;
    const rank = Object.entries(s.t).filter(([, a]) => a[0] >= 5).sort((a, b) => b[1][1] - a[1][1]).slice(0, 2), focus = rank.map(x => x[0]);
    const tasks = focus.map((k, i) => { const stuck = last && last.focus && last.focus.includes(k) && last.after && last.after[k] && last.before[k] && last.after[k] > .9 * last.before[k]; return { k: 'drill', topic: k, need: (i ? 10 : 15) + (stuck ? 10 : 0) }; });
    const top = missed(s)[0]; if (top && top[1][0] >= 3) tasks.splice(1, 1, { k: 'idea', idea: top[0], need: 10 });
    const cards = db.cards.length; if (cards >= 3) tasks.push({ k: 'review', need: Math.min(15, cards) });
    tasks.push({ k: 'match', need: 2 }, { k: 'exam', need: 1 });
    return { t, kind: 'yol', from: s.pr, pm: s.pm, goal, focus, share: rank.reduce((a, x) => a + x[1][1], 0) / (s.loss || 1), before: Object.fromEntries(rank.map(([k, a]) => [k, pr(a)])), tasks };
  }
  function progress(plan, t) {
    const log = db.log.filter(x => x[0] >= plan.t), done = db.sessions.filter(x => x.end >= plan.t && x.n >= 10);
    const n = t.k === 'drill' ? log.filter(x => x[1] === t.topic && !x[3]).length : t.k === 'idea' ? log.filter(x => x[4] === t.idea && !x[3]).length : t.k === 'review' ? log.filter(x => x[3]).length : t.k === 'exam' ? done.filter(x => x.exam).length : done.filter(x => !x.exam).length;
    return Math.min(n, t.need);
  }
  // Harita bitince ölçer, sonucu saklar ve yenisini çıkarır
  function renewPlan() {
    if (!db.plan) { db.plan = newPlan(); save(); return; }
    const p = db.plan, over = p.tasks.every(t => progress(p, t) >= t.need); if (!over) return;
    const s = stat(real().filter(x => x.t >= p.t)), after = {}; if (s) for (const k of p.focus || []) if (s.t[k] && s.t[k][0] >= 5) after[k] = pr(s.t[k]);
    const old = { t: p.t, end: Date.now(), kind: p.kind, from: p.from, to: s ? s.pr : null, pm: s ? s.pm : null, goal: p.goal, focus: p.focus, before: p.before, after };
    db.plans = [...db.plans, old].slice(-40); db.plan = newPlan(old); save();
  }
  const day = t => new Date(t).toLocaleDateString('tr', { day: 'numeric', month: 'long' });
  function outcome(p, box) {
    if (p.kind === 'tani') return make('p', `${day(p.end)}: seviye tespiti bitti${p.to === null ? '' : `, hata puanın ${num(p.to, 1)} (${level(p.to)})`}.`, box);
    const d = p.from - p.to, sure = Math.abs(d) > (p.pm || 0);
    make('p', `${day(p.t)} – ${day(p.end)}: hata puanın ${num(p.from, 1)} → ${num(p.to, 1)}. ` + (p.to <= p.goal ? `Hedefe (${num(p.goal, 1)}) ulaştın!` : !sure ? 'Fark şans payının içinde, henüz kesin bir şey söylenemez.' : d > 0 ? 'Gerçek bir ilerleme var.' : 'Bu dönem geriledin.') + (p.focus || []).filter(k => p.after[k] !== undefined).map(k => ` ${TOPICS[k][0]}: ${num(p.before[k], 1)} → ${num(p.after[k], 1)}.`).join(''), box);
  }
  function planCard(box) {
    const p = db.plan; make('h3', p.kind === 'tani' ? 'Yol haritan: seviye tespiti' : `Yol haritan: ${num(p.from, 1)} → ${num(p.goal, 1)}`, box);
    if (p.kind === 'tani') make('p', 'Önce uyarısız iki sınav maçı oyna. Hatalarını ölçüp sana özel haritayı ondan sonra çıkaracağım.', box);
    else make('p', `Sıradaki hedef: ${level(p.goal)}. ` + (p.focus.length ? `Kaybının ${pct(p.share)} kadarı ${p.focus.map(k => '“' + TOPICS[k][0] + '”').join(' ve ')} kararlarından geliyor, önce bunlara çalışıyoruz.` : ''), box);
    const tb = make('table', undefined, box, 'plan');
    for (const t of p.tasks) {
      const n = progress(p, t), r = tb.insertRow(), ok = n >= t.need; if (ok) r.className = 'me';
      make('td', ok ? '✓' : '○', r); make('td', t.k === 'drill' ? `${TOPICS[t.topic][0]} soruları` : t.k === 'idea' ? `Fikir: ${IDEAS[t.idea][0]}` : t.k === 'review' ? 'Kendi hatalarını çöz' : t.k === 'exam' ? 'Sınav maçı (uyarısız)' : 'Uyarılı maç', r); make('td', `${n}/${t.need}`, r); const c = make('td', undefined, r);
      if (!ok) button('Başla', () => t.k === 'drill' ? fresh(t.topic) : t.k === 'idea' ? fresh(t.idea) : t.k === 'review' ? (due().length ? review() : extra()) : begin(t.k === 'exam'), c, 'alt small');
    }
  }
  function extra() { const c = db.cards.slice().sort((a, b) => a.due - b.due)[0]; c ? pose(c) : open(); }
  function begin(exam) {
    const live = store.get(PREFIX + 'USTA'), x = live && live.gid && !live.ended && db.sessions.find(x => x.mid === live.mid);
    if (x && x.n && !!x.exam !== exam && !confirm(exam ? 'Yarım kalan uyarılı maçın silinip yeni bir sınav maçı başlasın mı?' : 'Yarım kalan sınav maçın silinip yeni bir uyarılı maç başlasın mı?')) return;
    if (!x || !!x.exam !== exam) store.set(PREFIX + 'USTA', null);
    db.exam = exam; save(); match();
  }

  // ---- Antrenman ana sayfası ----
  function open(after) {
    const box = $('panel'); box.textContent = ''; box.dataset.page = 'gym'; box.hidden = false; box.scrollTop = 0; mark = null; shown = null;
    if (mode === 'soru') { mode = ''; drill = null; }
    const had = db.plans.length; renewPlan();
    const live = store.get(PREFIX + 'USTA'), going = live && live.gid && !live.ended && live.rolls > 1, s = recent();
    button('Ana sayfa', leave, box, 'alt').classList.add('close');
    make('h2', 'Antrenman', box); KGym.tabs(box, 'tavla');
    if (after && state.ended) { const x = session(); make('p', `Maç bitti: ${state.score.join('–')}. Hata puanın ${x.n ? num(500 * x.loss / x.n, 1) : '–'}, ${x.bad} büyük hata. Zar şansı ${Math.abs(x.luck) < .5 ? 'dengeliydi' : x.luck > 0 ? 'senden yanaydı' : 'Usta’dan yanaydı'} (${num(x.luck)}).`, box, 'good'); const m = missed({ ideas: x.ideas || {} })[0]; if (m) make('p', `Bu maçın dersi: ${IDEAS[m[0]][0]}. ${IDEAS[m[0]][1]}`, box); }
    if (db.plans.length > had) { make('h3', 'Harita tamamlandı', box); outcome(db.plans[db.plans.length - 1], box); }
    if (s && s.n >= 10) make('p', `Hata puanın ${num(s.pr, 1)} · ${level(s.pr)}`, box, 'big');
    const row = make('div', undefined, box, 'row');
    button(going ? `Maça devam et (${live.score.join('–')})` : 'Usta ile yeni maç', match, row, '').id = 'play';
    const n = due().length; const b = button(`Hatalarımı çöz (${n})`, review, row); b.id = 'review'; b.disabled = !n;
    button('Zayıf konularımdan sorular', () => fresh(), row).id = 'fresh';
    button('Gelişim raporu', report, row).id = 'progress';
    button(`Sınav modu: ${db.exam ? 'açık' : 'kapalı'}`, () => { db.exam = !db.exam; save(); open(); }, row).id = 'exam';
    button(`Katlama zarı: ${db.cube ? 'açık' : 'kapalı'}`, () => { db.cube = !db.cube; save(); open(); }, row).id = 'cube';
    make('p', db.exam ? 'Sınav modunda maç sırasında uyarı yok, turnuvadaki gibi. Hataların yine soru olarak birikir.' : 'Hata yapınca oyun durur, nedenini anlatır ve geri alıp yeniden denemene izin verir.', box, 'hint');
    planCard(box);
  }
  function report() {
    const box = $('panel'); box.textContent = ''; box.dataset.page = 'progress'; box.scrollTop = 0; const s = recent(), all = real().filter(x => x.n >= 10);
    button('Geri', () => open(), box, 'alt').classList.add('close'); make('h2', 'Gelişim raporu', box);
    if (!s || s.n < 10) make('p', 'En az 10 kararlık bir maç oynayınca raporun burada olacak.', box);
    else {
      make('p', `${num(s.pr, 1)} ± ${num(s.pm, 1)} · ${level(s.pr)}`, box, 'big');
      make('p', `Son ${s.n} kararın. Gerçek düzeyin büyük olasılıkla ${num(Math.max(0, s.pr - s.pm), 1)} ile ${num(s.pr + s.pm, 1)} arasında, karar sayısı arttıkça aralık daralır.`, box);
      const goal = 4; make('p', s.pr <= goal ? 'Bu, Grandmaster unvanının istediği 4,0 eşiğinin altında.' : `Grandmaster eşiği 4,0: hatanı ${num(s.pr / goal, 1)} kat azaltman gerekiyor.`, box);
      if (all.length > 1) chart(all.slice(-20).map(x => 500 * x.loss / x.n), box);
      make('h3', 'Hangi konu ne kadar kaybettiriyor?', box);
      const tb = make('table', undefined, box), h = tb.insertRow(); for (const x of ['', 'Konu', 'Karar', 'Hata puanı', 'Pay', '']) make('th', x, h);
      for (const [i, [k, a]] of Object.entries(s.t).sort((a, b) => b[1][1] - a[1][1]).entries()) { const r = tb.insertRow(); make('td', i + 1, r); make('td', TOPICS[k][0], r); make('td', a[0], r); make('td', num(pr(a), 1), r); make('td', pct(a[1] / (s.loss || 1)), r); button('Çalış', () => fresh(k), make('td', undefined, r), 'alt small'); }
      const w = Object.entries(s.t).sort((a, b) => b[1][1] - a[1][1])[0]; if (w) make('p', TOPICS[w[0]][0] + ': ' + TOPICS[w[0]][1], box);
      const ms = missed(s).slice(0, 5); if (ms.length) {
        make('h3', 'En çok hangi fikri kaçırıyorsun?', box); const tb = make('table', undefined, box), h = tb.insertRow(); for (const x of ['', 'Fikir', 'Kaç kez', 'Kayıp', '']) make('th', x, h);
        ms.forEach(([k, a], i) => { const r = tb.insertRow(); make('td', i + 1, r); make('td', IDEAS[k][0], r); make('td', a[0], r); make('td', num(a[1]), r); button('Çalış', () => fresh(k), make('td', undefined, r), 'alt small'); });
        make('p', IDEAS[ms[0][0]][0] + ': ' + IDEAS[ms[0][0]][1], box);
      }
      const e = stat(real().filter(x => x.exam)), c = stat(real().filter(x => !x.exam)); if (e && c && e.n >= 30 && c.n >= 30) make('p', `Sınavda ${num(e.pr, 1)}, uyarılı maçta ${num(c.pr, 1)}. Turnuvada bekleyebileceğin değer sınavdakidir.`, box);
    }
    const lg = db.log.slice(-50); if (lg.length >= 5) make('p', `Son ${lg.length} sorunun ${pct(lg.reduce((a, x) => a + x[2], 0) / lg.length)} kadarını ilk denemede bildin. ${db.cards.length} hatan tekrar bekliyor, ${db.solved} tanesi öğrenildi.`, box);
    if (db.plans.length) { make('h3', 'Tamamladığın haritalar', box); for (const p of db.plans.slice(-6).reverse()) outcome(p, box); }
    make('p', 'Hata puanı, turnuvalarda kullanılan PR ile aynı ölçektedir: düşük olan iyidir, 4,0 altı Grandmaster, 2,5 altı Super Grandmaster eşiğidir. Resmî unvan katlama zarı (küp) kararlarını da ölçer, burada yalnız taş hamleleri var.', box, 'hint');
    make('h3', 'Yedek', box);
    const area = make('textarea', undefined, box), r2 = make('div', undefined, box, 'row'), info = make('p', '', box, 'hint'); area.placeholder = 'Yedeği buraya yapıştırıp Yükle’ye bas'; area.id = 'gymBackup';
    button('Yedek al', () => { area.value = JSON.stringify(db); area.select(); (navigator.clipboard ? navigator.clipboard.writeText(area.value) : Promise.reject()).then(() => { info.textContent = 'Yedek kopyalandı.'; }, () => { info.textContent = 'Yukarıdaki yazının tamamını kopyala.'; }); }, r2);
    button('Yükle', () => { try { const v = JSON.parse(area.value); if (!v || !Array.isArray(v.sessions) || !Array.isArray(v.cards) || !v.cards.every(c => Array.isArray(c.pos) && c.pos.length === 26 && TOPICS[c.topic])) throw 0; if (!confirm('Bu telefondaki antrenman kaydının yerine geçsin mi?')) return; store.set(KEY, v); db = load(); report(); } catch { info.textContent = 'Bu yazı geçerli bir yedek değil.'; } }, r2);
  }
  function chart(v, box) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), hi = Math.max(10, ...v), x = i => 34 + i * 350 / Math.max(1, v.length - 1), y = n => 92 - n / hi * 78; g.setAttribute('viewBox', '0 0 400 104'); g.setAttribute('class', 'mini'); g.setAttribute('role', 'img'); g.setAttribute('aria-label', 'Maç maç hata puanı: ' + v.map(n => num(n, 1)).join(', ')); box.appendChild(g);
    for (const n of [0, hi / 2, hi]) { el('path', { d: `M34 ${y(n)}H388`, stroke: '#ffffff22' }, g); label(g, 16, y(n) + 4, Math.round(n), '#b9c4bd', 11); }
    el('path', { d: 'M' + v.map((n, i) => `${x(i)} ${y(n)}`).join('L'), fill: 'none', stroke: '#e9c777', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g); v.forEach((n, i) => el('circle', { cx: x(i), cy: y(n), r: 3.5, fill: '#e9c777' }, g));
  }
  function enter(m) { if ($('hint')) $('hint').hidden = true; mode = m; solo = api; isHost = true; watch = false; me = 0; online = true; guest = null; seed = null; secret = null; busy = false; room = m === 'soru' ? 'SORU' : 'USTA'; document.body.classList.add('solo'); $('lobby').hidden = true; $('game').hidden = false; $('room').textContent = m === 'soru' ? 'Soru' : 'Antrenman'; layout(); try { history.replaceState(null, '', '#antrenman'); } catch {} }
  function match() {
    enter('mac'); drill = null; ahead = null; judged = ''; $('panel').hidden = true;
    const s = store.get(PREFIX + 'USTA'); state = s && s.gid && s.mid && !s.ended ? s : { ...newGame([0, 0], null, newMatch([profile, COACH])), ...(db.cube && { cube: { v: 1, o: -1 } }) }; cubeAhead = null; state.players = [profile, COACH]; state.v = (state.v || 0) + 1;
    if (state.turn === 1 && state.phase === 'move' && state.history.length) while (state.history.length) Object.assign(state, state.history.pop());
    before = null; selected = null; net(''); sync();
  }
  function leave() { mode = ''; history.replaceState(null, '', location.pathname + location.search); location.reload(); }
  const api = {
    open, done, tick, stop() { mode = ''; drill = null; if ($('hint')) $('hint').hidden = true; },
    // true: antrenman bu isteği kendisi karşıladı
    act(a) {
      if (busy) return true;
      if (a.type === 'done') { done(); return true; }
      if (['double', 'take', 'drop'].includes(a.type) || (a.type === 'roll' && (drill ? drill.k === 'katla' : state.phase === 'roll' && state.turn === 0 && cubeOpen(state, 0)))) { cubeAct(a.type); return true; }
      if (a.type === 'roll') { if (!drill && state.phase === 'roll' && state.turn === 0) hostRoll(0, random()); return true; }
      if (a.type === 'next' && state.ended) { store.set(PREFIX + 'USTA', null); match(); return true; }
      return false;
    },
    ideas, shots, pose, topic, IDEAS, get drill() { return drill; }, get db() { return db; }
  };
  return api;
})();
