// Dama ve satranç maç raporu: oyun biter bitmez kayıttan yeniden oynatılır, kendi hamlelerin motorla karşılaştırılır.
const KRapor = (() => {
  const A = KAnaliz;
  // m: { id, t, p, s, seat, o, b: beyaz koltuk, w: kazanan, x: hamle yazıları }
  async function inspect(m, say) {
    const o = m.o, E = Kurallar[o], mine = m.seat === m.b ? 0 : 1, r = { mid: m.id, t: m.t, o, rival: m.p[1 - m.seat], won: m.w < 0 ? .5 : m.w === m.seat ? 1 : 0, seat: mine, n: 0, loss: 0, acc: 0, sq: 0, small: 0, mid_: 0, big: 0, topics: {}, ideas: {}, top: [], win: [] };
    let g = Kurallar.begin(o), past = [];
    for (const [i, t] of m.x.entries()) {
      const p = g.p, moves = E.moves(p), x = moves.find(x => E.text(p, x, moves) === t); if (!x) break; const next = Kurallar.play(o, g, x.path, x.pr); if (!next) break;
      if (p.t === mine) {
        say(i / m.x.length); const at = { p, past };
        if (moves.length > 1) {
          let list = await Zeka.ask(o, at, { ms: 450, count: 3 }), best = list[0]; const end = next.end && { ...x, v: next.end.w < 0 ? 0 : Zeka.WIN, w: next.end.w < 0 ? .5 : next.end.w === p.t ? 1 : 0, mat: next.end.w === p.t ? 1 : 0, d: 99, pv: [x] }, only = async ms => end || (await Zeka.ask(o, at, { ms, only: x }))[0];
          let my = end || list.find(y => Zeka.key(y) === Zeka.key(x)) || await only(350), loss = A.loss(best, my); const topic = A.topic(o, p, list, i);
          if (loss >= A.SMALL) { const top = await Zeka.ask(o, at, { ms: 1300, count: 2 }); best = top[0]; my = end || top.find(y => Zeka.key(y) === Zeka.key(x)) || await only(1300); loss = A.loss(best, my); }   // suçlamadan önce daha derin kontrol
          const acc = A.accuracy(loss), q = r.topics[topic] = r.topics[topic] || [0, 0]; r.n++; r.loss += loss; r.acc += acc; r.sq += acc * acc; q[0]++; q[1] += loss; if (loss >= A.BIG) r.big++; else if (loss >= A.BAD) r.mid_++; else if (loss >= A.SMALL) r.small++;
          if (loss >= A.SMALL) { const idea = A.ideas(o, p, best, my)[0].id, z = r.ideas[idea] = r.ideas[idea] || [0, 0]; z[0]++; z[1] += loss; const cut = y => ({ path: y.path, ...(y.pr && { pr: y.pr }), ...(y.hit && { hit: y.hit }), v: y.v, w: y.w, mat: y.mat, pv: y.pv.slice(0, 8) }); r.top.push({ p, i, topic, idea, loss, best: cut(best), mine: cut(my) }); }
          r.win.push(Math.round(100 * my.w));
        }
      }
      past = next.g.p.n ? [...past, { p, m: x }] : []; g = next.g;
    }
    r.top = r.top.sort((a, b) => b.loss - a.loss).slice(0, 5); return r;
  }
  function chart(v, box) {
    const g = el('svg', { viewBox: '0 0 400 104', class: 'mini', role: 'img', 'aria-label': 'Hamle hamle kazanma beklentin' }, box), x = i => 38 + i * 346 / Math.max(1, v.length - 1), y = n => 92 - n / 100 * 78;
    for (const n of [0, 50, 100]) { el('path', { d: `M38 ${y(n)}H388`, stroke: '#ffffff22' }, g); label(g, 18, y(n) + 4, n, '#b9c4bd', 11); } el('path', { d: 'M' + v.map((n, i) => `${x(i)} ${y(n)}`).join('L'), fill: 'none', stroke: '#e9c777', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  }
  function page(box, r, all) {
    const p = t => make('p', t, box), h = t => make('h3', t, box), o = r.o, T = A.TOPICS[o], I = A.IDEAS[o]; p(`${day(r.t)}, ${r.rival.name} ile ${OYUN[o].toLowerCase()}: ${r.won === 1 ? 'kazandın' : r.won ? 'berabere' : 'kaybettin'}`);
    if (all.length > 1) button('Genel durumum', () => openPanel('genel'), make('div', undefined, box, 'row'), '').id = 'overall';
    if (r.n < 5) p('Değerlendirilecek kadar hamle seçimi olmadı.');
    else {
      const s = A.stat(o, [r]), old = A.stat(o, all.filter(x => x.t < r.t && x.n >= 5)), miss = A.missed(s)[0]; h('Karar kalitesi: ' + A.level(o, s.acc)); make('p', `Doğruluğun %${num(s.acc, 1)}`, box, 'big'); p(`${r.n} seçimde ${r.big} ağır hata, ${r.mid_} hata, ${r.small} küçük hata.`);
      if (old) p(`Önceki maçlarının ortalaması %${num(old.acc, 1)}: ${Math.abs(s.acc - old.acc) < Math.max(1.5, s.pm) ? 'aradaki fark tek maçlık dalgalanma olabilir' : s.acc > old.acc ? 'bu maçta daha iyi oynadın' : 'bu maçta daha çok hata yaptın'}.`);
      if (r.win.length > 3) { h('Kazanma beklentin'); chart(r.win, box); make('p', 'Soldan sağa hamlelerin. 50 çizgisinin üstü senin önde olduğun anlardır.', box, 'hint'); }
      if (miss) { h('Bu maçın dersi: ' + I[miss[0]][0]); p(I[miss[0]][1]); }
    }
    if (r.top.length) { h('Kaçan fırsatlar'); for (const q of r.top) { const d = make('div', undefined, box, 'miss'); make('p', `${Math.floor(q.i / 2) + 1}. hamle, ${T[q.topic][0].toLocaleLowerCase('tr')}: ${num(q.loss, 0)} puan kayıp`, d); A.mini(o, q.p, r.seat, [[q.mine, '#ff3b2f', true], [q.best, '#18c964', false]], d); make('p', 'Sen (kesikli kırmızı): ' + A.say(o, q.p, q.mine), d, 'bad'); make('p', 'Öneri (düz yeşil): ' + A.text(o, q.p, q.best.pv, 5).join(' '), d, 'good'); make('p', `${I[q.idea][0]}: ${I[q.idea][1]}`, d); for (const t of A.reasons(o, q.p, q.best, q.mine)) make('p', t, d, 'hint'); } }
    make('p', 'Bu rapor yalnız senin telefonunda durur. Hamleler oyun bittikten sonra motorla karşılaştırılır, hatalar daha derin bir aramayla doğrulanır.', box, 'hint');
  }
  function overall(box, o, l) {
    const all = l.filter(x => x.n >= 5), s = A.stat(o, all), p = t => make('p', t, box), h = t => make('h3', t, box); if (!s) return p(`Henüz yeterli ${OYUN[o].toLowerCase()} maçı yok.`);
    const won = all.filter(x => x.won === 1).length, draw = all.filter(x => x.won === .5).length, last = A.stat(o, all.slice(0, 5)), first = A.stat(o, all.slice(5)); make('p', `Doğruluğun %${num(s.acc, 1)} ± ${num(s.pm, 1)}, ${A.level(o, s.acc)}`, box, 'big'); p(`${all.length} maç, ${won} galibiyet, ${draw} beraberlik, ${s.n} hamle seçimi.`);
    if (first) p(`Son 5 maçın %${num(last.acc, 1)}, öncekiler %${num(first.acc, 1)}: ${Math.abs(last.acc - first.acc) < Math.hypot(last.pm, first.pm) ? 'henüz belirgin bir değişim yok' : last.acc > first.acc ? 'gelişiyorsun' : 'son maçlarda daha çok hata yapıyorsun'}.`);
    const table = (title, head, rows) => { if (!rows.length) return; h(title); const t = make('table', undefined, box), tr = t.insertRow(); for (const x of ['', ...head]) make('th', x, tr); rows.forEach((r, i) => { const q = t.insertRow(); for (const v of [i + 1, ...r]) make('td', v, q); }); };
    const miss = A.missed(s).slice(0, 5), tp = Object.entries(s.t).filter(x => x[1][0] >= 5).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]); table('En çok hangi fikri kaçırıyorsun?', ['Fikir', 'Kaç kez', 'Kayıp'], miss.map(([k, a]) => [A.IDEAS[o][k][0], a[0], num(a[1], 0)])); if (miss[0]) p(`Önce buna bak. ${A.IDEAS[o][miss[0][0]][1]}`);
    table('Oyunun hangi bölümünde zorlanıyorsun?', ['Bölüm', 'Hamle', 'Ort. kayıp'], tp.map(([k, a]) => [A.TOPICS[o][k][0], a[0], num(a[1] / a[0], 1)])); if (tp[0]) p(A.TOPICS[o][tp[0][0]][1]);
  }
  return { inspect, page, overall };
})();
