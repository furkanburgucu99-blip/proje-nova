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
  // Fikirler: [ad, ilke, ipucu]. Hangi fikrin bir hatayı açıkladığı ideas() içinde ölçülür.
  const IDEAS = {
    kir: ['Kırma fırsatı', 'Kırmak rakibe hem adım hem zar kaybettirir. Her zarda önce “kırabiliyor muyum?” diye bak.', 'Rakibin açık taşlarına bak: birini kırabilir misin?'],
    bosvur: ['Gereksiz kırma', 'Kırarken kendi evinde açık kalırsan geri kırılınca rakipten çok daha fazla adım kaybedersin.', 'Kırmak burada şart mı? Kırmadan oynanan daha sağlam bir hamle ara.'],
    kapi: ['Kapı kurma', 'Kapı rakibin arka taşlarını tutar, senin taşlarına güvenli iniş yeri verir. En değerlileri 5, 4 ve 7 haneleridir.', 'İki taşını aynı haneye getirip yeni bir kapı kurabilir misin?'],
    bozma: ['Kapıyı koruma', 'İyi bir kapıyı ancak karşılığında daha iyisini alıyorsan boz.', 'Kapılarını bozmadan oynanan bir hamle ara.'],
    duvar: ['Duvar örme', 'Art arda kapılar rakibin arka taşlarını hapseder, altı kapılık duvar hiç geçilemez.', 'Kapılarını yan yana getirecek hamleyi ara.'],
    capa: ['Güvenli üs (çapa)', 'Rakibin evinde bir kapı tutarsan kapanıp kalmazsın, kırılınca da her zaman girecek yerin olur.', 'Rakip tarafındaki taşlarını yan yana getirebilir ya da birlikte tutabilir misin?'],
    kacis: ['Arka taşları kaçırma', 'Rakip önüne duvar örmeden arka taşlarını çıkar, geç kalırsan çıkış kapanır.', 'Arkadaki taşlarından biri şimdi yola çıkabilir mi?'],
    guven: ['Güvenli oyun', 'Rakibin evinde çok kapı varken ya da öndeyken açık verme, kırılmanın bedeli büyüktür.', 'Kırılabilecek taş sayısını azaltan hamleyi ara.'],
    cesur: ['Yerinde risk', 'Rakibin evi zayıfken açık vermek ucuzdur, iyi konumlar çoğu zaman küçük bir riskle kurulur.', 'En güvenli hamle en iyisi olmayabilir. Biraz riskle daha iyi bir konum kurabilir misin?'],
    yigma: ['Taş yığmama', 'Aynı hanedeki dördüncü, beşinci taş çalışmaz. Taşlarını farklı hanelere yay.', 'En kalabalık hanenden taş çıkarmayı düşün.'],
    derin: ['Taşı derine gömmeme', '1 ve 2 hanelerine erken inen taş oyundan çıkmış sayılır: artık kapı kuramaz, kimseyi tutamaz.', 'Taşı en derin hanelere sokmadan oynanan bir hamle ara.'],
    ev: ['Evi kapatma', 'Evinde ne kadar çok kapın varsa kırılan taş o kadar zor girer. Rakibin kırığı ya da arkada taşı varken evini tamamla.', 'Evinde bir hane daha kapatabilir misin?'],
    yapi: ['Yapı taşı getirme', '7 ile 11 arasına indirdiğin taşlar sonraki zarlarda kapı kurar. Yalnız kapalı taşlarla oynayan kapı kuramaz.', '7 ile 11 arasına bir taş indirmeyi ya da oradaki taşlarını yerinde bırakmayı düşün.'],
    bag: ['Taşları eşleme', 'Dışarıdaki açık taşı bir başkasının yanına getirmek hem güvenlidir hem sonraki hamlelere sağlam iniş yeri verir.', 'Dış sahada iki taşını yan yana getirebilir ya da eşli taşlarını ayırmadan oynayabilir misin?'],
    ileri: ['Arka taşları ilerletme', 'Arka taşlar en dipte beklerse rakip önlerini kapatır. Kapanmadan birkaç hane ilerletip üs ya da çıkış ara.', 'En arkadaki taşlarından birini öne çıkarmayı düşün.'],
    topla: ['Taş toplama', 'Toplama başladıysa her zar mümkünse bir taş çıkarmalı.', 'Daha çok taş toplayan hamleyi ara.'],
    temiz: ['Arkadan temizleme', 'Rakip varken toplarken önce en arkadaki haneleri boşalt, üst hanelerde çift sayıda taş bırak.', 'En arkadaki haneni güvenle boşaltabilir misin?'],
    yaris: ['Yarışta verim', 'Temas bitince önce bütün taşları eve sok. Eve girmek yeter, daha derine gitmek adım israfıdır.', 'Dışarıda kalan taşını eve sokan hamleyi ara.'],
    konum: ['Taşların dengesi', 'Burada tek bir büyük fikir yok, fark küçük artıların toplamı: önerilen dağılım bir sonraki zarları daha iyi kullanıyor.', 'Bir sonraki zarın çoğunu rahat oynatacak dağılımı ara.']
  };
  let db = load(), mode = '', tries = 0, drill = null, busy = false, ahead = null, judged = '', attempt = '';
  function load() { const v = store.get(KEY) || {}; return { sessions: Array.isArray(v.sessions) ? v.sessions : [], cards: Array.isArray(v.cards) ? v.cards : [], exam: !!v.exam, solved: v.solved || 0, log: Array.isArray(v.log) ? v.log : [], plan: v.plan || null, plans: Array.isArray(v.plans) ? v.plans : [], seen: Array.isArray(v.seen) ? v.seen : [] }; }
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
  // Yolda taş kıran hamle, kırmayanla aynı görünmesin diye kırılan hane de yazılır
  const say = (a, b) => { const hit = []; if (b[1][25] > a[1][25]) for (let r = 24; r; r--) if (a[1][25 - r] === 1 && !b[1][25 - r]) hit.push(r); return (Brain.moved(a, b, 0).map(STEP).join(', ') || 'yok') + (hit.length ? ` (kırar: ${hit.join(', ')})` : ''); };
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
    if (contact && rb - rm >= .1) out.push(`Öneri daha çok risk alıyor (kırılma ${pct(rb)}, seninki ${pct(rm)}) ama karşılığında daha iyi bir konum kuruyor.`);
    const gates = c => { const o = []; for (let r = 1; r <= 24; r++) if (c[0][r] > 1) o.push(r); return o; }, gb = gates(B), gm = gates(M);
    if (contact) {
      const more = gb.filter(r => !gm.includes(r) && r <= 9), less = gm.filter(r => !gb.includes(r) && r <= 9);
      const had = r => a[0][r] > 1, kept = more.filter(had), made = more.filter(r => !had(r));
      if (made.length) out.push(`Öneri ${made.join(' ve ')} hanesinde yeni bir kapı kuruyor, senin hamlen kurmuyor.`);
      if (kept.length) out.push(`Öneri ${kept.join(' ve ')} hanesindeki kapını koruyor, senin hamlen bozuyor.`);
      if (less.length && !more.length) out.push(`Senin hamlen ${less.join(' ve ')} hanesinde kapı ${less.every(had) ? 'tutuyor' : 'kuruyor'} ama bu kapının getirisi burada yukarıdaki farkı kapatmıyor.`);
      const run = o => { let n = 0, m = 0; for (let r = 1; r <= 12; r++) { n = o.includes(r) ? n + 1 : 0; m = Math.max(m, n); } return m; };
      if (run(gb) > run(gm) && run(gb) > 2) out.push(`Öneri art arda ${run(gb)} kapılık bir duvar kuruyor, seninki ${run(gm)}.`);
    }
    if (B[0][0] !== M[0][0]) out.push(B[0][0] > M[0][0] ? 'Öneri daha çok taş topluyor.' : 'Öneri daha az taş topluyor ama kalan taşların daha iyi yerleşiyor.');
    return out;
  }
  // Her fikir bir özelliktir. Önerinin taşıyıp senin hamlenin taşımadığı özelliklerden, onsuz oynanan en iyi hamlenin
  // en çok kaybettiği seçilir: "bu fikir olmadan en az şu kadar kaybediyorsun" demek ölçülebilir bir nedendir.
  function ideas(a, list, best, mine) {
    const U = new Map(), c = x => U.get(x) || (U.set(x, Brain.unvec(x.q, 0)), U.get(x)), B = c(best), M = c(mine), out = [];
    const up = f => { const m = new Map(); return x => { if (!m.has(x)) m.set(x, f(c(x))); return m.get(x); }; };
    const add = (id, has, r) => { if (has(best) && !has(mine)) out.push({ id, r, need: best.v - Math.max(...list.filter(x => !has(x)).map(x => x.v)) }); };
    const far = q => { for (let r = 25; r; r--) if (q[0][r]) return r; return 0; }, off = up(q => q[0][0]);
    if (!Brain.contact(a) || (!Brain.contact(B) && !Brain.contact(M))) {
      const out_ = up(q => q[0].slice(7).reduce((x, y) => x + y, 0)); add('topla', x => off(x) >= off(best)); add('yaris', x => out_(x) <= out_(best));
    } else {
      const hits = up(q => q[1][25] - a[1][25]), risk = up(q => Brain.risk(q, 0)), stack = up(q => Math.max(...q[0].slice(1, 25))), rear = up(q => q[0].slice(18).reduce((x, y) => x + y, 0));
      const run = up(q => { let n = 0, m = 0; for (let r = 2; r <= 12; r++) { n = q[0][r] > 1 ? n + 1 : 0; m = Math.max(m, n); } return m; });
      if (hits(best) > hits(mine)) add('kir', x => hits(x) >= hits(best)); if (hits(best) < hits(mine)) add('bosvur', x => hits(x) <= hits(best));
      for (const r of [5, 4, 7, 6, 3, 8, 2]) if (B[0][r] > 1 && M[0][r] < 2) add(a[0][r] > 1 ? 'bozma' : 'kapi', x => c(x)[0][r] > 1, r);
      for (const r of [20, 21, 22, 18, 19, 23, 24]) if (B[0][r] > 1 && M[0][r] < 2) add('capa', x => c(x)[0][r] > 1, r);
      if (run(best) > 3) add('duvar', x => run(x) >= run(best));
      if (rear(best) < rear(mine)) add('kacis', x => rear(x) <= rear(best));
      if (far(a) <= 6 && far(B) < far(M)) add('temiz', x => far(c(x)) <= far(B));
      if (risk(mine) - risk(best) >= .08) add('guven', x => risk(x) <= risk(best) + .04); if (risk(best) - risk(mine) >= .08) add('cesur', x => risk(x) >= risk(best) - .04);
      const sum = (lo, hi, f) => up(q => { let n = 0; for (let r = lo; r <= hi; r++) n += f(q[0][r], r); return n; });
      const deep = sum(1, 2, (n, r) => n * (3 - r)), home = sum(1, 6, n => n > 1 ? 1 : 0), build = sum(7, 11, n => n), blots = sum(1, 24, n => n === 1 ? 1 : 0), lag = sum(18, 25, (n, r) => n * (r - 17));
      if (far(a) > 6) add('derin', x => deep(x) <= deep(best));
      if (home(best) > home(mine) && home(best) > 3) add('ev', x => home(x) >= home(best));
      add('yapi', x => build(x) >= build(best));
      for (const r of [13, 9, 10, 11, 12, 14, 15, 16, 17]) if (B[0][r] > 1 && M[0][r] < 2) add('bag', x => c(x)[0][r] > 1, r);
      if (rear(best) === rear(mine)) add('ileri', x => lag(x) <= lag(best));
      if (risk(mine) - risk(best) >= .03) add('guven', x => blots(x) <= blots(best) && risk(x) <= risk(best) + .04);
      if (stack(mine) > 4) add('yigma', x => stack(x) < stack(mine));
      add('topla', x => off(x) >= off(best) && off(best) > a[0][0]);
    }
    // Risk ve yığma çoğu hamlede başka bir fikrin yan etkisidir: daha somut bir fikir varsa o öne geçer
    const SOFT = { kir: 1.4, cesur: .1, yigma: .7, guven: .8, yapi: .7, ileri: .85, duvar: .9 }, loss = best.v - mine.v, seen = new Set();
    const l = out.filter(x => x.need >= Math.max(.012, .2 * loss)).sort((x, y) => y.need * (SOFT[y.id] || 1) - x.need * (SOFT[x.id] || 1)).filter(x => !seen.has(x.id) && seen.add(x.id));
    return l.length ? l : [{ id: 'konum', need: 0 }];
  }
  // Rakibin hangi zarlarla kırdığı, sayısıyla
  function shots(c) { const l = []; let n = 0; for (let x = 1; x <= 6; x++) for (let y = x; y <= 6; y++) if (Brain.plays(c, 1, x, y).some(b => b[0][25] > c[0][25])) { l.push(`${y}-${x}`); n += x === y ? 1 : 2; } return { l, n }; }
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
  const grade = l => l < .02 ? 'iyi' : l < .04 ? 'küçük hata' : l < .08 ? 'hata' : l < .16 ? 'büyük hata' : 'ağır hata';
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
      if (hints === 1) state.note = 'İpucu: ' + (IDEAS[c.idea] ? IDEAS[c.idea][2] : TOPICS[c.topic][1]);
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
  let bank = null, wish; const loadBank = () => bank ||= fetch('sorular.json?v=1').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { bank = null; return []; });
  const skill = f => { const l = db.log.filter(f).slice(-10); if (l.length < 4) return 1; const r = l.reduce((a, x) => a + x[2], 0) / l.length; return r > .75 ? 3 : r > .45 ? 2 : 1; };
  async function fresh(want) {
    wish = want; const idea = want && IDEAS[want] ? want : '', l = await loadBank();
    if (l.length) {
      const t = idea ? '' : want || pickTopic(), lvl = idea ? skill(x => x[4] === idea) : skill(x => x[1] === t), age = new Map(db.seen.map((x, i) => [x, i + 1]));
      const c = l.filter(x => idea ? x.idea === idea : x.topic === t).map(x => [x, (age.get(x.n) || 0) * 10 + Math.abs(x.lvl - lvl) + Math.random()]).sort((a, b) => a[1] - b[1])[0];
      if (c && (idea || !age.has(c[0].n))) { const x = c[0]; return pose({ bank: x.n, pos: x.pos, d: x.d, w: worth([0, 0], 0), topic: x.topic, idea: x.idea, deep: x.l.map(y => ({ q: y[0], v: y[1], se: y[2], r: y[3], depth: 9 })) }); }
    }
    return make_(idea ? undefined : want);
  }
  function pickTopic() { const weak = weakest(), any = Object.keys(TOPICS); return weak.length && Math.random() < .7 ? weak[Math.floor(Math.random() * Math.min(2, weak.length))] : any[Math.floor(Math.random() * any.length)]; }
  // Banka yüklenemezse ya da konunun soruları bitmişse yeni soru telefonda üretilir
  async function make_(want) {
    const k = want || pickTopic();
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
  const LEVELS = [[2.5, 'Super Grandmaster düzeyi'], [4, 'Grandmaster düzeyi'], [5, 'dünya sınıfı'], [7.5, 'uzman'], [12.5, 'ileri'], [17.5, 'orta'], [22.5, 'hevesli'], [1e9, 'başlangıç']];
  const level = r => LEVELS.find(x => r <= x[0])[1];
  const real = () => db.sessions.filter(x => x.n);
  function stat(l) {
    const n = l.reduce((a, x) => a + x.n, 0), loss = l.reduce((a, x) => a + x.loss, 0), sq = l.reduce((a, x) => a + (x.sq || 5 * x.loss * x.loss / Math.max(1, x.n)), 0) /* eski kayıtlarda kareler yok, tipik dağılım varsayılır */, t = {}; if (!n) return null;
    for (const x of l) for (const k in x.topics) if (TOPICS[k]) { const a = t[k] = t[k] || [0, 0]; a[0] += x.topics[k][0]; a[1] += x.topics[k][1]; }
    return { n, ideas: l.reduce((o, x) => { for (const k in x.ideas || {}) if (IDEAS[k]) { const a = o[k] = o[k] || [0, 0]; a[0] += x.ideas[k][0]; a[1] += x.ideas[k][1]; } return o; }, {}), pr: 500 * loss / n, pm: 1000 * Math.sqrt(Math.max(0, sq / n - (loss / n) ** 2) / n), loss, t };
  }
  const recent = () => { const o = []; let n = 0; for (const x of real().reverse()) { if (n >= 300) break; o.push(x); n += x.n; } return stat(o); };
  const pr = a => 500 * a[1] / a[0], missed = s => Object.entries(s.ideas).filter(([k, a]) => a[0] > 0 && k !== 'konum').sort((a, b) => b[1][1] - a[1][1]);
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
    make('h2', 'Antrenman', box);
    if (after && state.ended) { const x = session(); make('p', `Maç bitti: ${state.score.join('–')}. Hata puanın ${x.n ? num(500 * x.loss / x.n, 1) : '–'}, ${x.bad} büyük hata. Zar şansı ${Math.abs(x.luck) < .5 ? 'dengeliydi' : x.luck > 0 ? 'senden yanaydı' : 'Usta’dan yanaydı'} (${num(x.luck)}).`, box, 'good'); const m = missed({ ideas: x.ideas || {} })[0]; if (m) make('p', `Bu maçın dersi: ${IDEAS[m[0]][0]}. ${IDEAS[m[0]][1]}`, box); }
    if (db.plans.length > had) { make('h3', 'Harita tamamlandı', box); outcome(db.plans[db.plans.length - 1], box); }
    if (s && s.n >= 10) make('p', `Hata puanın ${num(s.pr, 1)} · ${level(s.pr)}`, box, 'big');
    const row = make('div', undefined, box, 'row');
    button(going ? `Maça devam et (${live.score.join('–')})` : 'Usta ile yeni maç', match, row, '').id = 'play';
    const n = due().length; const b = button(`Hatalarımı çöz (${n})`, review, row); b.id = 'review'; b.disabled = !n;
    button('Zayıf konularımdan sorular', () => fresh(), row).id = 'fresh';
    button('Gelişim raporu', report, row).id = 'progress';
    button(`Sınav modu: ${db.exam ? 'açık' : 'kapalı'}`, () => { db.exam = !db.exam; save(); open(); }, row).id = 'exam';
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
    ideas, shots, pose, topic, IDEAS, get drill() { return drill; }, get db() { return db; }
  };
  return api;
})();
