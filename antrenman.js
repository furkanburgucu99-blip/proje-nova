// Kişisel antrenman: motorla maç, anında değerlendirme, kendi hatalarından sorular.
const Gym = (() => {
  const KEY = PREFIX + 'antrenman', DAY = 864e5, GAPS = [0, 1, 3, 7, 16, 35];
  const COACH = { name: 'Usta', av: 7, col: 3 };
  const TOPICS = {
    acilis: ['Açılış', 'İlk hamlelerde 5, 4 ve bar (7) hanelerini kapatmaya bak. Üst üste taş yığma, arka taşları erkenden bir haneye bağlamayı düşün.'],
    kirma: ['Kırma kararı', 'Kırınca rakip zar kaybeder ama açık kalırsan geri kırılabilirsin. Kendi evinde kapın çoksa kırmak, rakibin evi güçlüyse güvenlik ağır basar.'],
    giris: ['Kırık taşla oyun', 'Girişte mümkünse rakip evinde ikinci taşın yanına in ve bir hane tut. Kalan zarla en acil işi yap: kır, kapı kur ya da açığı kapat.'],
    arka: ['Arka taşları kurtarma', 'Rakip önünü kapatmadan kaçmaya bak. Kaçamıyorsan 20 ya da 21 hanesini tutmak güvenli bir üs verir.'],
    kapi: ['Kapı kurma ve güvenlik', 'Art arda kapılar tek tek kapılardan değerlidir. Risk alacaksan rakibin evi zayıfken al, güçlüyken alma.'],
    yaris: ['Yarış', 'Temas bitince önce bütün taşları eve sok. Adımı boşa harcama, eve 6 hanesinden girmek çoğu zaman yeterlidir.'],
    temasli: ['Rakip varken toplama', 'Arkadan öne doğru temizle, üst hanelerde çift sayıda taş bırakmaya çalış. Hemen toplamaktan önce açık vermemeyi düşün.'],
    toplama: ['Toplama', 'Taş toplayabiliyorsan genellikle topla. Toplayamıyorsan boş haneleri doldur, taşları alt hanelere yığma.']
  };
  let db = load(), mode = '', drill = null, busy = false, ahead = null, judged = '', attempt = '';
  function load() { const v = store.get(KEY) || {}; return { sessions: Array.isArray(v.sessions) ? v.sessions : [], cards: Array.isArray(v.cards) ? v.cards : [], exam: !!v.exam, solved: v.solved || 0 }; }
  const save = () => store.set(KEY, db);

  const worthNow = () => drill ? drill.w : worth(state.score, 0);
  function topic(c, p, list, rolls) {
    const mine = c[p], top = a => { for (let r = 25; r; r--) if (a[r]) return r; return 0; }, m = top(mine), h = top(c[1 - p]);
    if (m + h <= 25) return m <= 6 ? 'toplama' : 'yaris';
    if (mine[25]) return 'giris';
    if (m <= 6) return 'temasli';
    if (rolls <= 5) return 'acilis';
    if (list.some(x => Brain.unvec(x.q, p)[1 - p][25] > c[1 - p][25])) return 'kirma';
    return mine.slice(19, 25).some(n => n) ? 'arka' : 'kapi';
  }
  const start = s => { const h = s.history[0] || s; return { points: h.points, bar: h.bar, off: h.off }; };
  const trivial = list => list.length < 2 || list[0].v - list[list.length - 1].v < .002;

  // Neden? İki son konumun ölçülebilir farkları
  function reasons(a, best, mine) {
    const B = Brain.unvec(best.q, 0), M = Brain.unvec(mine.q, 0), out = [], win = x => x.r[0] + x.r[1] + x.r[2], pt = x => (x * 100).toFixed(1).replace('.', ',');
    const contact = Brain.contact(B) || Brain.contact(M), rb = Brain.risk(B, 0), rm = Brain.risk(M, 0);
    out.push(`Oyunu kazanma: öneriyle %${pt(win(best))}, seninkiyle %${pt(win(mine))}.`);
    const g = best.r[1] + best.r[2] - mine.r[1] - mine.r[2], l = mine.r[4] + mine.r[5] - best.r[4] - best.r[5];
    if (Math.abs(g) >= .015) out.push(`Mars yapma: öneriyle %${pt(best.r[1] + best.r[2])}, seninkiyle %${pt(mine.r[1] + mine.r[2])}.`);
    if (Math.abs(l) >= .015) out.push(`Mars olma: öneriyle %${pt(best.r[4] + best.r[5])}, seninkiyle %${pt(mine.r[4] + mine.r[5])}.`);
    const hb = B[1][25] - a[1][25], hm = M[1][25] - a[1][25];
    if (hb > hm) out.push(hm ? 'Öneri bir taş daha kırıyor.' : 'Öneri rakibin taşını kırıyor, senin hamlen kırmıyor.');
    if (hm > hb) out.push('Senin hamlen taş kırıyor ama bu konumda kırmanın bedeli kazancından büyük.');
    if (contact && Math.abs(rm - rb) >= .05) out.push(rm > rb ? `Senin hamlenden sonra kırılma olasılığın ${pct(rm)}, öneriden sonra ${pct(rb)}.` : `Öneri daha çok risk alıyor (kırılma ${pct(rb)}, seninki ${pct(rm)}) ama karşılığında daha iyi bir konum kuruyor.`);
    const gates = c => { const o = []; for (let r = 1; r <= 24; r++) if (c[0][r] > 1) o.push(r); return o; }, gb = gates(B), gm = gates(M);
    if (contact) {
      const more = gb.filter(r => !gm.includes(r) && r <= 9), less = gm.filter(r => !gb.includes(r) && r <= 9);
      if (more.length) out.push(`Öneriden sonra ${more.join(' ve ')} hanesinde kapın oluyor, seninkinde olmuyor.`);
      if (less.length && !more.length) out.push(`Senin hamlen ${less.join(' ve ')} hanesini tutuyor ama program bunu yeterli bulmuyor.`);
      const run = o => { let n = 0, m = 0; for (let r = 1; r <= 12; r++) { n = o.includes(r) ? n + 1 : 0; m = Math.max(m, n); } return m; };
      if (run(gb) > run(gm) && run(gb) > 2) out.push(`Öneri art arda ${run(gb)} kapılık bir duvar kuruyor, seninki ${run(gm)}.`);
    }
    if (B[0][0] !== M[0][0]) out.push(B[0][0] > M[0][0] ? 'Öneri daha çok taş topluyor.' : 'Öneri daha az taş topluyor ama kalan taşların daha iyi yerleşiyor.');
    return out;
  }
  async function judge() {
    const s = state, a = Brain.from(start(s)), d = s.rolled, w = worthNow(), played = Brain.vec(Brain.from(s), 0), k = s.gid + s.rolls;
    let list = ahead && ahead.k === k ? await ahead.p.catch(() => null) : null;
    const eq = x => x.q.join() === played.join();
    if (!list || !(list.find(eq) || {}).depth) list = await Motor.rank(Brain.vec(a, 0), d, 2, 5, w, played);
    const best = list[0], mine = list.find(eq);
    if (!mine) throw Error('oynanan hamle listede yok');
    return { a, d, w, list, best, mine, loss: Math.max(0, best.v - mine.v), easy: trivial(list), topic: topic(a, 0, list, s.rolls) };
  }
  const grade = l => l < .02 ? 'iyi' : l < .04 ? 'küçük hata' : l < .08 ? 'hata' : l < .16 ? 'büyük hata' : 'ağır hata';
  const cost = (l, w) => w.half ? `maçı kazanma şansında ${num(l * w.half * 100, 1)} puanlık kayıp` : `${num(l, 3)} puan kayıp`;

  function verdict(q, next, again) {
    const box = $('panel'), good = q.loss < .02; box.textContent = ''; box.dataset.page = 'coach'; box.hidden = false; box.scrollTop = 0;
    make('h2', q.loss < .0005 ? 'En iyi hamle!' : good ? 'İyi hamle' : grade(q.loss)[0].toLocaleUpperCase('tr') + grade(q.loss).slice(1), box);
    make('p', `Zar ${q.d.join('-')} · ${TOPICS[q.topic][0]} · ${q.loss < .0005 ? 'kayıp yok' : cost(q.loss, q.w)}`, box);
    const row = make('div', undefined, box, 'row');
    button(drill ? 'Sıradaki soru' : 'Devam', next, row, '').id = 'go';
    if (again && !good) button('Geri al, tekrar dene', again, row).id = 'again';
    const same_ = q.best === q.mine, A = q.a, B = Brain.unvec(q.best.q, 0), M = Brain.unvec(q.mine.q, 0), d = make('div', undefined, box, 'miss');
    const mine = Brain.moved(A, M, 0), best = Brain.moved(A, B, 0);
    mini({ c: [A[0], A[1]], seat: 0, mine: same_ ? [] : mine, best }, d);
    if (!same_) make('p', 'Sen (kesikli kırmızı): ' + (mine.map(STEP).join(', ') || 'yok'), d, 'bad');
    make('p', (same_ ? 'Hamlen: ' : 'Öneri (düz yeşil): ') + best.map(STEP).join(', '), d, 'good');
    if (!same_) { make('h3', 'Neden?', box); for (const t of reasons(A, q.best, q.mine)) make('p', t, box); }
    if (!good) { make('h3', 'Bu konuda kural', box); make('p', TOPICS[q.topic][1], box); }
    make('h3', 'Motorun sıralaması', box);
    const t = make('table', undefined, box), h = t.insertRow(); for (const x of ['', 'Hamle', 'Kayıp', 'Kazanma']) make('th', x, h);
    const deep = q.list.filter(x => x.depth === q.best.depth).sort((a, b) => b.v - a.v), top = deep.slice(0, 5); if (!top.includes(q.mine)) top.push(q.mine);
    for (const x of top) { const r = t.insertRow(); if (x === q.mine) r.className = 'me'; make('td', x === q.mine && deep.indexOf(x) > 4 ? '…' : deep.indexOf(x) + 1, r); make('td', Brain.moved(A, Brain.unvec(x.q, 0), 0).map(STEP).join(', '), r); make('td', num(Math.max(0, q.best.v - x.v), 3), r); make('td', '%' + num((x.r[0] + x.r[1] + x.r[2]) * 100, 1), r); }
    make('p', 'Zar zar ileri bakılarak hesaplanır, tabloda en umut veren hamleler vardır. 0,02 altındaki farklar pratikte eşit sayılır.', box, 'hint');
  }

  const session = () => { let x = db.sessions.find(x => x.mid === state.mid); if (!x) { db.sessions.push(x = { mid: state.mid, t: Date.now(), n: 0, loss: 0, bad: 0, luck: 0, topics: {} }); db.sessions = db.sessions.slice(-300); } return x; };
  function record(q) {
    const x = session(), t = x.topics[q.topic] = x.topics[q.topic] || [0, 0]; x.n++; x.loss += q.loss; t[0]++; t[1] += q.loss; if (q.loss >= .08) x.bad++;
    if (q.loss >= .04) {
      const pos = Brain.vec(q.a, 0), id = pos.join() + '/' + q.d.slice().sort().join();
      if (!db.cards.some(c => c.id === id)) db.cards.push({ id, pos, d: q.d, w: q.w, topic: q.topic, loss: q.loss, box: 0, due: Date.now() });
      if (db.cards.length > 300) db.cards = db.cards.sort((a, b) => b.loss - a.loss).slice(0, 300);
    }
    save();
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
    const first = attempt !== k; if (first) { attempt = k; record(q); }
    if (db.exam) return pass();
    if (q.loss < .04) { pass(); return banner(q.loss < .0005 ? '✓ En iyi hamle' : q.loss < .02 ? '✓ İyi hamle' : `Küçük hata −${num(q.loss)}`); }
    verdict(q, () => { $('panel').hidden = true; pass(); }, () => { $('panel').hidden = true; rewind(); });
  }
  // Motorun sırası ve ön hesap
  function tick() {
    const s = state; if (!mode || drill) return;
    if (s.phase === 'start') { if (seed) return; seed = random(); setTimeout(() => state === s && s.phase === 'start' && hostRoll(0, seed), 500); return; }
    if (s.phase === 'over') { if (s.ended && judged !== s.mid) { judged = s.mid; setTimeout(() => mode && state === s && open(true), s.winner === 0 ? 3200 : 1800); } return; }
    if (s.turn === 0) {
      if (s.phase === 'move' && !s.history.length && (!ahead || ahead.k !== s.gid + s.rolls)) { const a = Brain.from(s); ahead = { k: s.gid + s.rolls, p: Motor.rank(Brain.vec(a, 0), s.rolled, 2, 5, worthNow()) }; ahead.p.catch(() => {}); lucky(a, s.rolled, 1); }
      return;
    }
    const v = s.v;
    if (s.phase === 'roll') return void setTimeout(() => { if (state === s && s.v === v && mode) hostRoll(1, random()); }, 650);
    if (s.phase === 'move' && !s.history.length) reply(s, v);
  }
  function lucky(a, d, sign) { const w = worth(state.score, sign > 0 ? 0 : 1), x = session(), p = sign > 0 ? 0 : 1, v = Brain.vec(a, p); Promise.all([Motor.rank(v, d, 0, 5, w), Motor.eval(v, 1, w)]).then(([l, e]) => { x.luck += sign * (l[0].v - e); save(); }).catch(() => {}); }
  async function reply(s, v) {
    const a = Brain.from(s), t = Date.now(); lucky(a, s.rolled, -1); let best;
    try { best = (await Motor.rank(Brain.vec(a, 1), s.rolled, 2, 4, worth(s.score, 1)))[0]; } catch (e) { return net('Motor yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'); }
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
    const c = Brain.unvec(card.pos, 0), points = Array(24).fill(0);
    for (let r = 1; r <= 24; r++) points[r - 1] = c[0][r] - c[1][25 - r];
    enter('soru'); drill = card; ahead = null; $('panel').hidden = true;
    state = { ...newGame([0, 0], 0, newMatch([profile, COACH])), points, bar: [c[0][25], c[1][25]], off: [c[0][0], c[1][0]], phase: 'move', rolled: card.d.slice(), dice: card.d[0] === card.d[1] ? Array(4).fill(card.d[0]) : card.d.slice(), rolls: 9, v: (state && state.v || 0) + 1 };
    state.note = `Soru: ${TOPICS[card.topic][0]}. En iyi hamleyi bul.`; before = null; selected = null; render(); net('');
    ahead = { k: state.gid + state.rolls, p: Motor.rank(card.pos, card.d, 2, 5, card.w) }; ahead.p.catch(() => {});
  }
  function answer(q) {
    const ok = q.loss < .02, c = drill;
    if (c.id) {
      if (ok) { c.box++; c.due = Date.now() + (GAPS[c.box] || 0) * DAY; if (c.box >= GAPS.length) { db.cards = db.cards.filter(x => x !== c); db.solved++; } }
      else { c.box = 0; c.due = Date.now() + 6e5; }
    } else if (!ok && q.loss >= .04) db.cards.push({ id: c.pos.join() + '/' + c.d.slice().sort().join(), pos: c.pos, d: c.d, w: c.w, topic: c.topic, loss: q.loss, box: 0, due: Date.now() + 6e5 });
    save(); verdict(q, () => c.id ? review() : fresh(), rewindDrill);
  }
  const rewindDrill = () => { $('panel').hidden = true; rewind(); };
  function review() { const c = due()[0]; c ? pose(c) : open(); }
  const totals = () => { const t = {}; for (const x of db.sessions.slice(-20)) for (const k in x.topics) if (TOPICS[k]) { const a = t[k] = t[k] || [0, 0]; a[0] += x.topics[k][0]; a[1] += x.topics[k][1]; } return t; };
  const weakest = () => Object.entries(totals()).filter(([, a]) => a[0] >= 5).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(x => x[0]);
  async function fresh(want) {
    const weak = weakest(), any = Object.keys(TOPICS), k = want || (weak.length && Math.random() < .7 ? weak[Math.floor(Math.random() * Math.min(2, weak.length))] : any[Math.floor(Math.random() * any.length)]);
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

  // ---- Antrenman ana sayfası ----
  const LEVELS = [[3, 'dünya çapında'], [5, 'uzman'], [8, 'ileri'], [12, 'iyi'], [18, 'orta'], [1e9, 'gelişiyor']];
  const rating = l => { const n = l.reduce((a, x) => a + x.n, 0); return n ? 500 * l.reduce((a, x) => a + x.loss, 0) / n : null; };
  function open(after) {
    const box = $('panel'); box.textContent = ''; box.dataset.page = 'gym'; box.hidden = false; box.scrollTop = 0; mark = null;
    if (mode === 'soru') { mode = ''; drill = null; }
    const live = store.get(PREFIX + 'USTA'), going = live && live.gid && !live.ended && live.rolls > 1, played = db.sessions.filter(x => x.n >= 10), last = played.slice(-5), now = rating(last), prev = rating(played.slice(-10, -5));
    button('Ana sayfa', leave, box, 'alt').classList.add('close');
    make('h2', 'Antrenman', box);
    if (after && state.ended) { const x = session(); make('p', `Maç bitti: ${state.score.join('–')}. Hata puanın ${x.n ? num(500 * x.loss / x.n, 1) : '–'}, ${x.bad} büyük hata. Zar şansı ${Math.abs(x.luck) < .5 ? 'dengeliydi' : x.luck > 0 ? 'senden yanaydı' : 'Usta’dan yanaydı'} (${num(x.luck)}).`, box, 'good'); }
    const row = make('div', undefined, box, 'row');
    button(going ? `Maça devam et (${live.score.join('–')})` : 'Usta ile yeni maç', match, row, '').id = 'play';
    const n = due().length; const b = button(`Hatalarımı çöz (${n})`, review, row); b.id = 'review'; b.disabled = !n;
    button('Zayıf konularımdan sorular', () => fresh(), row).id = 'fresh';
    button(`Sınav modu: ${db.exam ? 'açık' : 'kapalı'}`, () => { db.exam = !db.exam; save(); open(); }, row).id = 'exam';
    make('p', db.exam ? 'Sınav modunda maç sırasında uyarı yok, turnuvadaki gibi. Hataların yine soru olarak birikir.' : 'Hata yapınca oyun durur, nedenini anlatır ve geri alıp yeniden denemene izin verir.', box, 'hint');
    make('h3', 'Hata puanın', box);
    if (now === null) make('p', 'En az 10 kararlık bir maç oynayınca burada görünecek.', box);
    else {
      make('p', `${num(now, 1)} · ${LEVELS.find(x => now < x[0])[1]} (son ${last.length} maç, ${last.reduce((a, x) => a + x.n, 0)} karar)`, box, 'big');
      if (prev !== null) make('p', `Önceki maçlarda ${num(prev, 1)} idi: ${now < prev - .5 ? 'gelişiyorsun.' : now > prev + .5 ? 'son maçlarda daha çok hata yaptın.' : 'aynı düzeydesin.'}`, box);
      make('p', 'Karar başına ortalama kaybın 500 katıdır, düşük olan iyidir. Düzey adları yaklaşıktır, 100 karardan azında çok oynar.', box, 'hint');
      if (played.length > 1) chart(played.slice(-20).map(x => 500 * x.loss / x.n), box);
    }
    const t = Object.entries(totals()).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]);
    if (t.length) {
      make('h3', 'Konu konu (son 20 maç)', box);
      const tb = make('table', undefined, box), h = tb.insertRow(); for (const x of ['', 'Konu', 'Karar', 'Hata puanı', '']) make('th', x, h);
      t.forEach(([k, a], i) => { const r = tb.insertRow(); make('td', i + 1, r); make('td', TOPICS[k][0], r); make('td', a[0], r); make('td', num(500 * a[1] / a[0], 1), r); button('Çalış', () => fresh(k), make('td', undefined, r), 'alt small'); });
      const w = weakest()[0]; if (w) { make('h3', 'Şimdi buna çalış: ' + TOPICS[w][0], box); make('p', TOPICS[w][1], box); }
    }
    make('p', `Soru bankası: ${db.cards.length} hata bekliyor, ${db.solved} tanesi öğrenildi. Doğru çözdüğün soru 1, 3, 7, 16 ve 35 gün sonra yeniden sorulur.`, box, 'hint');
    make('h3', 'Yedek', box);
    const area = make('textarea', undefined, box), r2 = make('div', undefined, box, 'row'), info = make('p', '', box, 'hint'); area.placeholder = 'Yedeği buraya yapıştırıp Yükle’ye bas'; area.id = 'gymBackup';
    button('Yedek al', () => { area.value = JSON.stringify(db); area.select(); (navigator.clipboard ? navigator.clipboard.writeText(area.value) : Promise.reject()).then(() => { info.textContent = 'Yedek kopyalandı.'; }, () => { info.textContent = 'Yukarıdaki yazının tamamını kopyala.'; }); }, r2);
    button('Yükle', () => { try { const v = JSON.parse(area.value); if (!v || !Array.isArray(v.sessions) || !Array.isArray(v.cards) || !v.cards.every(c => Array.isArray(c.pos) && c.pos.length === 26 && TOPICS[c.topic])) throw 0; if (!confirm('Bu telefondaki antrenman kaydının yerine geçsin mi?')) return; store.set(KEY, v); db = load(); open(); } catch { info.textContent = 'Bu yazı geçerli bir yedek değil.'; } }, r2);
  }
  function chart(v, box) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), hi = Math.max(10, ...v), x = i => 34 + i * 350 / Math.max(1, v.length - 1), y = n => 92 - n / hi * 78; g.setAttribute('viewBox', '0 0 400 104'); g.setAttribute('class', 'mini'); g.setAttribute('role', 'img'); g.setAttribute('aria-label', 'Maç maç hata puanı: ' + v.map(n => num(n, 1)).join(', ')); box.appendChild(g);
    for (const n of [0, hi / 2, hi]) { el('path', { d: `M34 ${y(n)}H388`, stroke: '#ffffff22' }, g); label(g, 16, y(n) + 4, Math.round(n), '#b9c4bd', 11); }
    el('path', { d: 'M' + v.map((n, i) => `${x(i)} ${y(n)}`).join('L'), fill: 'none', stroke: '#e9c777', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g); v.forEach((n, i) => el('circle', { cx: x(i), cy: y(n), r: 3.5, fill: '#e9c777' }, g));
  }
  function enter(m) { mode = m; solo = api; isHost = true; watch = false; me = 0; online = true; guest = null; seed = null; secret = null; busy = false; room = m === 'soru' ? 'SORU' : 'USTA'; document.body.classList.add('solo'); $('lobby').hidden = true; $('game').hidden = false; $('room').textContent = m === 'soru' ? 'Soru' : 'Antrenman'; layout(); try { history.replaceState(null, '', '#antrenman'); } catch {} }
  function match() {
    enter('mac'); drill = null; ahead = null; judged = ''; $('panel').hidden = true;
    const s = store.get(PREFIX + 'USTA'); state = s && s.gid && s.mid && !s.ended ? s : newGame([0, 0], null, newMatch([profile, COACH])); state.players = [profile, COACH]; state.v = (state.v || 0) + 1;
    if (state.turn === 1 && state.phase === 'move' && state.history.length) while (state.history.length) Object.assign(state, state.history.pop());
    before = null; selected = null; net(''); sync();
  }
  function leave() { mode = ''; history.replaceState(null, '', location.pathname + location.search); location.reload(); }
  const api = {
    open, done, tick,
    // true: antrenman bu isteği kendisi karşıladı
    act(a) {
      if (busy) return true;
      if (a.type === 'done') { done(); return true; }
      if (a.type === 'roll') { if (!drill && state.phase === 'roll' && state.turn === 0) hostRoll(0, random()); return true; }
      if (a.type === 'next' && state.ended) { store.set(PREFIX + 'USTA', null); match(); return true; }
      return false;
    },
    get drill() { return drill; }, get db() { return db; }
  };
  return api;
})();
