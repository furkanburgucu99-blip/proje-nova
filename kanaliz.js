// Dama ve satranç hamle analizi: konular, fikirler, nedenler. Hem antrenman hem maç raporu kullanır.
// Kayıp birimi: kazanma beklentisinde yüzde puan (0–100). Fikirler ve nedenler motorun gösterdiği devam yollarından çıkarılır.
const KAnaliz = (() => {
  const S = c => Kurallar.side(c), F = q => q & 7, R = q => q >> 3, nm = q => Kurallar.name(q), key = m => Zeka.key(m);
  const TOPICS = {
    satranc: {
      acilis: ['Açılış', 'Merkeze bir iki piyon sür, at ve filleri çıkar, erken rok at. Aynı taşı iki kez oynamadan önce ötekileri geliştir.'],
      taktik: ['Taktik fırsat', 'Her hamlede sırayla bak: şah çeken, taş alan, tehdit yaratan hamleler. Kazandıran hamle çoğu zaman bunlardan biridir.'],
      savunma: ['Tehdidi karşılama', 'Hamleni seçmeden önce “rakip şimdi iki kez oynasa ne yapardı?” diye sor. Tehdidi al, engelle, kaç ya da daha büyüğüyle karşıla.'],
      plan: ['Oyun ortası planı', 'Taktik yoksa en kötü duran taşını iyileştir, kaleleri açık hatta getir, şahının önündeki piyonları gereksiz oynatma.'],
      cevirme: ['Üstünlüğü kazanca çevirme', 'Öndeyken sadeleş: taş değiştir, rakibin oyununu kes, acele etme. Piyonları değil taşları değiştir.'],
      oyunsonu: ['Oyun sonu', 'Şahını merkeze getir, geçer piyonunu ilerlet, kaleni geçer piyonun arkasına koy.']
    },
    dama: {
      acilis: ['Açılış', 'Taşlarını dağıtmadan, arkası dolu ilerlet. Rakibin zorunlu alışla boşluğa çekebileceği tek taş bırakma.'],
      taktik: ['Vuruş arama', 'Almak zorunlu olduğu için rakibi istediğin yere çekebilirsin. Bir taş verip iki ya da daha çok alacağın yolu ara.'],
      savunma: ['Tehdidi karşılama', 'Rakibin bir sonraki alışını önceden gör: arkasını doldur, kaçır ya da önce sen değiş.'],
      plan: ['Oyun ortası planı', 'Hamle sırası çok önemlidir. Boş hamlen kalmazsa kötü bir taş sürmek zorunda kalırsın, yana hamlelerini sakla.'],
      damali: ['Damalı oyun', 'Dama açık hatta çok güçlüdür. Kendi damanı uzun hatlarda tut, rakip damanın önüne taş verip onu tuzağa çekmeyi düşün.'],
      oyunsonu: ['Oyun sonu', 'Az taş kalınca dama çıkaracak yolu say. Kim önce çıkıyor, çıkınca nereyi vuruyor?']
    }
  };
  // Fikirler: [ad, ilke, ipucu]
  const IDEAS = {
    satranc: {
      mat: ['Mat fırsatı', 'Rakip şahın kaçacak yeri azsa önce bütün şah çeken hamlelere bak, sonuna kadar hesapla.', 'Şah çeken hamlelerin hepsine bak. Birinin sonu mata gidiyor.'],
      matver: ['Mat tehdidini görme', 'Şahının çevresindeki boş karelere bak: rakip oraya vezir ya da kaleyle gelirse ne olur?', 'Şahın tehlikede. Rakibin mat yolunu kapatan hamleyi ara.'],
      askida: ['Taşı alınacak yere koymama', 'Bir taşı oynamadan önce gideceği kareye kimin baktığını say.', 'Oynamak istediğin karelere rakibin hangi taşları bakıyor?'],
      tehdit: ['Rakibin tehdidini görme', 'Rakibin son hamlesi ne istiyor? Kendi planından önce bunu cevapla.', 'Rakip şu anda bir taşını almakla tehdit ediyor. Hangisi?'],
      koruma: ['Koruyan taşı çekmeme', 'Bir taş başka bir taşı ya da kareyi koruyorsa görevi vardır. Oynarsan koruduğu yer açılır.', 'Hangi taşların başka taşları koruyor? Onları yerinde bırakan hamleyi ara.'],
      catalver: ['Rakibin çatalını önleme', 'Tek hamleyle iki taşına saldırabilecek at, vezir ve piyon hamlelerini gözle.', 'Rakibin aynı anda iki taşına saldırabileceği kareyi bul.'],
      bedava: ['Açık taşı alma', 'Korumasız ya da eksik korunan taşı al. Her hamlede “bedava bir şey var mı?” diye bak.', 'Rakibin yeterince korunmayan bir taşı var.'],
      catal: ['Çatal', 'Tek hamleyle iki hedefe birden saldırırsan rakip ancak birini kurtarır.', 'Bir taşınla aynı anda iki hedefe saldırabilir misin?'],
      acmaz: ['Açmaz ve şiş', 'Aynı hatta duran iki rakip taşından öndeki oynayamıyorsa ya da kaçınca arkadakini bırakıyorsa kale, fil ya da vezirle o hattı tut.', 'Rakibin aynı hatta ya da çaprazda dizili taşlarına bak.'],
      acik: ['Açarak saldırı', 'Öndeki taş çekilince arkadaki uzun menzilli taş saldırır: tek hamlede iki tehdit.', 'Bir taşını çekince arkasındaki taşın hattı nereye açılıyor?'],
      feda: ['Hesaplı feda', 'Verdiğinden fazlasını geri alıyorsan ya da mata gidiyorsan taş vermek doğru hamledir.', 'Bir taş versen karşılığında daha fazlasını alabilir misin?'],
      hesap: ['Bir adım daha hesaplama', 'Alış ya da tehdit zincirini rakibin en iyi cevabıyla birlikte, ortalık durulana kadar say.', 'Zorlayan hamleleri rakibin en iyi cevabıyla sonuna kadar hesapla.'],
      degis: ['Değişimi iyi seçme', 'Değişmeden önce ne verip ne aldığını say. Öndeyken taş değiştirmek, gerideyken gerginliği korumak genellikle iyidir.', 'Hangi taşı hangisiyle değiştirdiğini say.'],
      terfi: ['Piyonu vezir yapma', 'Önü açık piyon oyunun en güçlü tehdididir. Yolunu aç ve ilerlet.', 'Bir piyonun son yatay sıraya ulaşabilir mi?'],
      terfiver: ['Rakip piyonu durdurma', 'Geçer piyonun önüne erken bir taş koy. Geç kalırsan durdurmak bir taşa mal olur.', 'Rakibin hangi piyonu vezir olmaya gidiyor?'],
      rok: ['Rok atma', 'Rok şahı güvene alır ve kaleyi oyuna sokar. Merkez açılmadan önce at.', 'Şahın hâlâ ortada.'],
      sahguven: ['Şah güvenliği', 'Şahının önündeki piyonları gereksiz oynatma, açılan kareler geri kapanmaz.', 'Şahının önünü zayıflatmayan bir hamle ara.'],
      gelisim: ['Taş geliştirme', 'Açılışta her hamle yeni bir taşı oyuna sokmalı: önce atlar ve filler.', 'Henüz oynamamış bir at ya da filin var mı?'],
      merkez: ['Merkezde yer kapma', 'e4, d4, e5, d5 karelerini tutan taraf taşlarını daha rahat oynatır.', 'Merkeze piyon sürebilir misin?'],
      kale: ['Kaleyi açık hatta koyma', 'Kale piyonsuz dikey hatta ve rakibin ikinci sırasında güçlüdür.', 'Kalelerin çalışıyor mu? Açık dikey hatlara bak.'],
      sahaktif: ['Şahı oyuna sokma', 'Vezirler gidince şah güçlü bir taştır. Merkeze yürüt.', 'Oyun sonunda şahın saklanmamalı.'],
      gecer: ['Geçer piyonu ilerletme', 'Önünde ve yanında rakip piyon olmayan piyon ilerledikçe rakibin taşlarını bağlar.', 'Önünde rakip piyon kalmayan bir piyonun var.'],
      tempo: ['Tehdit ederek oynama', 'Rakibi cevap vermeye zorlayan hamle sana zaman kazandırır.', 'İşini yaparken rakibin bir taşına da saldıran hamleyi ara.'],
      konum: ['Taşları iyileştirme', 'Burada tek bir büyük fikir yok: öneri taşlarını daha etkili karelere koyuyor.', 'En az iş yapan taşın hangisi? Onu daha iyi bir kareye götür.']
    },
    dama: {
      vur: ['Çoklu vuruş', 'Almak zorunlu olduğundan rakibin taşlarını dizip hepsini birden alabilirsin.', 'Bir hamle sonra birden çok taş alabileceğin dizilişi ara.'],
      feda: ['Verip fazlasını alma', 'Bir taş ver, rakip almak zorunda kalsın, açılan yoldan daha çok al. Damanın en temel vuruşudur.', 'Rakibe bir taş verirsen taşı nereye gitmek zorunda kalır? Ardından ne alırsın?'],
      bedava: ['Taş kaptırmama', 'Taşının arkası boşsa ve önüne rakip geldiyse alınır. Oynamadan önce arkasına bak.', 'Arkası boş kalan taşına dikkat et.'],
      tehdit: ['Rakibin tehdidini görme', 'Rakip bir sonraki hamlede neyi alıyor? Kendi planından önce onu cevapla.', 'Rakibin şu anki alış tehdidini bul.'],
      tuzak: ['Zorunlu alış tuzağı', 'Rakip sana bir taş verirse almak zorundasın. Aldıktan sonra taşının nerede kalacağını hesapla.', 'Hamlenden sonra rakip bir taş verip seni nereye çekebilir?'],
      secim: ['Doğru alış yolu', 'Aynı sayıda taş alan yollar arasında, bittiği karede geri alınmayanı ve daha değerli taşı alanı seç.', 'Alış yollarının bittiği kareleri karşılaştır.'],
      degis: ['Taş değişme', 'Öndeyken bire bir değişmek üstünlüğü büyütür, gerideyken değişmekten kaçın.', 'Bire bir taş değişebileceğin bir hamle var mı?'],
      damaol: ['Dama çıkma', 'Dama açık hatta bir erden çok daha değerlidir. Son sıraya giden boş yolu bul.', 'Hangi erin son sıraya en kısa yoldan ulaşır?'],
      damaver: ['Rakibin dama çıkmasını önleme', 'Arka sıranı tamamen boşaltma, rakibin önü açık erini zamanında durdur.', 'Rakibin dama olmaya en yakın eri hangisi?'],
      damatut: ['Damayı koruma', 'Rakip bir er verip damanı çekerse dama gider. Damanın alış yollarını kontrol et.', 'Damanın zorunlu alışla nereye çekilebileceğine bak.'],
      destek: ['Arkası dolu ilerleme', 'Erin hemen arkasında kendi taşın varsa önden alınamaz. Birlikte yürü.', 'İlerlettiğin erin arkası dolu kalsın.'],
      bekle: ['Hamle saklama', 'İki taraf da ilerleyemezken yana oynayacak hamlesi biten taraf taş kaybeder.', 'Konumu bozmadan bekleyebileceğin bir yan hamle var mı?'],
      konum: ['Taşların dizilişi', 'Burada tek bir büyük fikir yok: öneri taşlarını birbirini koruyacak ve rakibin yolunu daraltacak biçimde diziyor.', 'Taşlarını birbirine yakın tutan hamleyi ara.']
    }
  };
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0, m: 1, d: 3 }, NAME = { p: 'piyon', n: 'at', b: 'fil', r: 'kale', q: 'vezir', k: 'şah', m: 'er', d: 'dama' };
  const mat = (p, t) => { let n = 0; for (const c of p.b) if (c !== '.') n += (S(c) === t ? 1 : -1) * VAL[c.toLowerCase()]; return n; };
  // Devam yolunu oynatır: [{p, m, t: hamleyi yapan}], ardından son konum
  function walk(o, p, pv, n = 10) { const E = Kurallar[o], out = []; for (const x of pv.slice(0, n)) { const m = E.moves(p).find(m => key(m) === key(x) || (!x.hit && m.path.join() === x.path.join() && (m.pr || '') === (x.pr || ''))); if (!m) break; const q = E.apply(p, m); out.push({ p, m, q, t: p.t }); p = q; } return out; }
  // Yol sonunda t tarafının taş kazancı; son hamle alışsa alışverişin ortasında kalmamak için geri sarılır
  function gain(o, l, t) { if (!l.length) return 0; let k = l.length; while (k > 1 && l[k - 1].m.hit.length) k--; if (k < l.length && k === 1) k = l.length; return mat(l[k - 1].q, t) - mat(l[0].p, t); }
  const text = (o, p, pv, n = 6) => { const E = Kurallar[o], out = []; for (const x of walk(o, p, pv, n)) out.push(E.text(x.p, x.m, E.moves(x.p))); return out; };
  const say = (o, p, m) => text(o, p, [m], 1)[0] || '?';

  // ---- Satrançta saldırılar ----
  function hits(p, from) {            // from'daki taşın alabileceği rakip taşlar
    const t = S(p.b[from]); if (t < 0) return []; const q = { ...p, t, e: -1, c: '' }; return Kurallar.satranc.moves(q).filter(m => m.path[0] === from && m.hit.length).map(m => m.path[1]);
  }
  const attackers = (p, sq, t) => { const v = Kurallar.satranc.moves({ ...p, b: S(p.b[sq]) === t ? p.b.slice(0, sq) + (t ? 'P' : 'p') + p.b.slice(sq + 1) : p.b, t, e: -1, c: '' }); return [...new Set(v.filter(m => m.path[1] === sq && m.hit.length).map(m => m.path[0]))]; };
  function fork(p, sq) {              // sq'daki taş oynadıktan sonra kaç değerli hedefe saldırıyor
    const c = p.b[sq], me = VAL[c.toLowerCase()], them = 1 - S(c), l = hits(p, sq).filter(q => { const v = VAL[p.b[q].toLowerCase()]; return v > me || !attackers(p, q, them).length && v >= 1; }); const check = p.t === them && Kurallar.satranc.check(p); return l.length + (check ? 1 : 0) >= 2 && (check || l.some(q => VAL[p.b[q].toLowerCase()] >= 3));
  }
  function pin(p, sq) {               // uzun menzilli taş, aynı hatta arka arkaya iki rakip taşa bakıyor mu
    const c = p.b[sq].toLowerCase(), t = S(p.b[sq]); if (!'rbq'.includes(c)) return false; const D = [...(c !== 'b' ? [[0, 1], [1, 0], [0, -1], [-1, 0]] : []), ...(c !== 'r' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [])];
    return D.some(([x, y]) => { const l = []; for (let f = F(sq) + x, r = R(sq) + y; f >= 0 && f < 8 && r >= 0 && r < 8 && l.length < 2; f += x, r += y) { const d = p.b[f + 8 * r]; if (d !== '.') { if (S(d) === t) return false; l.push(d.toLowerCase()); } } return l.length === 2 && l[0] !== 'p' && (l[1] === 'k' || VAL[l[1]] > VAL[l[0]] || l[0] === 'k' && VAL[l[1]] >= 3); });
  }
  const passed = (b, q) => { const t = S(b[q]), d = t ? -1 : 1; for (let r = R(q) + d; r > 0 && r < 7; r += d) for (let f = Math.max(0, F(q) - 1); f <= Math.min(7, F(q) + 1); f++) if (b[f + 8 * r] === (t ? 'P' : 'p')) return false; return true; };
  const pieces = p => [...p.b].filter(c => /[nbrqNBRQ]/.test(c)).length;
  // Sırayı geçse rakip taş kazanır mıydı (alış tehdidi)
  function threatened(o, p) {
    if (o === 'dama') return !Kurallar.dama.moves(p)[0]?.hit.length && !!Kurallar.dama.moves({ ...p, t: 1 - p.t })[0]?.hit.length;
    if (Kurallar.satranc.check(p)) return true; const q = { ...p, t: 1 - p.t, e: -1 };
    return Kurallar.satranc.moves(q).some(m => { if (!m.hit.length) return false; const a = VAL[p.b[m.path[0]].toLowerCase()] || 100, v = VAL[p.b[m.hit[0]].toLowerCase()]; return v > a || v >= 3 && !attackers(p, m.path[1], p.t).length; });
  }

  // list: motorun sıraladığı satırlar, ply: oynanan yarım hamle sayısı
  function topic(o, p, list, ply) {
    const best = walk(o, p, list[0].pv), up = gain(o, best, p.t), next = list[1], gap = next ? 100 * (list[0].w - next.w) : 0;
    if ((list[0].mat > 0 || up >= (o === 'dama' ? 1 : 2)) && gap >= 5) return 'taktik';
    if (o === 'dama') { const n = [...p.b].filter(c => c !== '.').length; if (ply < 12) return 'acilis'; if (threatened(o, p)) return 'savunma'; if (n <= 10) return 'oyunsonu'; return /d/i.test(p.b) ? 'damali' : 'plan'; }
    if (ply < 20 && pieces(p) >= 11) return 'acilis'; if (threatened(o, p)) return 'savunma'; if (pieces(p) <= 4 || pieces(p) <= 6 && !/q/i.test(p.b)) return 'oyunsonu'; return list[0].w > .85 ? 'cevirme' : 'plan';
  }

  // Asıl fikir: önerinin ve oynanan hamlenin devam yolları karşılaştırılır. İlk sıradaki en somut olandır.
  function ideas(o, p, best, mine) {
    const t = p.t, A = walk(o, p, best.pv), B = walk(o, p, mine.pv), up = gain(o, A, t), dn = gain(o, B, t), out = [], add = (id, r) => out.some(x => x.id === id) || out.push({ id, r }); if (!A.length || !B.length) return [{ id: 'konum' }];
    const a = A[0], b = B[0], re = B[1], to = a.m.path[a.m.path.length - 1], my = b.m.path[b.m.path.length - 1], cr = l => l.findIndex(x => o === 'dama' ? /m/i.test(x.p.b[x.m.path[0]]) && /d/i.test(x.q.b[x.m.path[x.m.path.length - 1]]) : !!x.m.pr), crownBy = (l, s) => { const k = cr(l.filter(x => x.t === s)); return k < 0 ? 99 : k; };
    if (o === 'satranc') {
      if (best.mat > 0 && !(mine.mat > 0)) add('mat'); if (mine.mat < 0 && !(best.mat < 0)) add('matver');
      if (up - dn >= 1) {
        const lost = re && re.m.hit.length ? re.m.hit[0] : -1, piece = lost >= 0 ? NAME[re.p.b[lost].toLowerCase()] : '';
        if (dn < -.5 && re) {
          if (lost === my) add('askida', piece); else if (lost >= 0) { const before = S(p.b[lost]) === t && attackers(p, lost, 1 - t).includes(re.m.path[0]) && !(attackers(p, lost, t).includes(b.m.path[0])); add(before ? 'tehdit' : 'koruma', piece); }
          else if (fork(re.q, re.m.path[1])) add('catalver');
        }
        if (up > .5) {
          const deep = A[1] && A[1].m.hit.includes(to) && VAL[a.q.b[to].toLowerCase()] > (a.m.hit.length ? VAL[p.b[a.m.hit[0]].toLowerCase()] : 0); if (deep) add('feda');
          const from = a.m.path[0], open_ = [...p.b].some((c, q) => q !== from && S(c) === t && 'rbq'.includes(c.toLowerCase()) && hits(a.q, q).some(z => !hits(p, q).includes(z) && VAL[a.q.b[z].toLowerCase()] >= 3)); if (open_) add('acik');
          if (fork(a.q, to)) add('catal'); if (pin(a.q, to)) add('acmaz'); if (a.m.hit.length && !deep) add(attackers(p, a.m.hit[0], 1 - t).length ? 'hesap' : 'bedava', NAME[p.b[a.m.hit[0]].toLowerCase()]);
        }
      }
      if (crownBy(A, t) < 5 && crownBy(B, t) > crownBy(A, t) + 1) add('terfi'); if (crownBy(B, 1 - t) < 5 && crownBy(A, 1 - t) > crownBy(B, 1 - t) + 1) add('terfiver');
      if (up - dn >= 1) add('hesap');
      const k = p.b[a.m.path[0]].toLowerCase(), j = p.b[b.m.path[0]].toLowerCase(), home = t ? 7 : 0, early = pieces(p) >= 11, late = pieces(p) <= 5, K = p.b.indexOf(t ? 'k' : 'K');
      if (a.m.rook) add('rok'); if (b.m.hit.length && !a.m.hit.length && up >= dn) add('degis');
      if (early && 'nb'.includes(k) && R(a.m.path[0]) === home && !('nb'.includes(j) && R(b.m.path[0]) === home)) add('gelisim');
      if (early && k === 'p' && [27, 28, 35, 36, 26, 34].includes(to)) add('merkez');
      if (j === 'p' && k !== 'p' && !late && Math.abs(F(b.m.path[0]) - F(K)) <= 1 && F(K) !== 4 && R(K) === home) add('sahguven');
      if (late && k === 'k') add('sahaktif'); if (k === 'p' && passed(p.b, a.m.path[0]) && !early) add('gecer');
      if (k === 'r' && ([...Array(8)].every((_, r) => p.b[F(to) + 8 * r] !== (t ? 'p' : 'P')) || R(to) === (t ? 1 : 6))) add('kale');
      if (a.m.hit.length && !out.length) add('degis'); if (hits(a.q, to).some(q => VAL[a.q.b[q].toLowerCase()] > VAL[a.q.b[to].toLowerCase()])) add('tempo');
    } else {
      const forced = a.m.hit.length > 0, kings = q => [...q.b].filter(c => S(c) === t && /d/i.test(c)).length;
      if (up - dn >= 1) {
        if (forced) add('secim');
        else {
          if (up > .5) { const gave = A[1] && A[1].m.hit.length, k = A.findIndex((x, i) => i && x.t === t && x.m.hit.length > 1); if (gave) add('feda'); if (k > 0) add('vur', A[k].m.hit.length); }
          if (dn < -.5 && re) { if (re.m.hit.length) add(threatened(o, p) && Kurallar.dama.moves({ ...p, t: 1 - t }).some(m => m.hit.some(q => re.m.hit.includes(q))) ? 'tehdit' : 'bedava'); else if (B[2] && B[2].m.hit.length) add('tuzak'); }
          if (kings(p) && B.some(x => x.t !== t && x.m.hit.some(q => /d/i.test(x.p.b[q])))) add('damatut');
        }
      }
      if (crownBy(A, t) < 5 && crownBy(B, t) > crownBy(A, t) + 1) add('damaol'); if (crownBy(B, 1 - t) < 5 && crownBy(A, 1 - t) > crownBy(B, 1 - t) + 1) add('damaver');
      if (forced) add('secim'); if (A[1] && A[1].m.hit.length === 1 && A[2] && A[2].m.hit.length === 1 && !(B[1] && B[1].m.hit.length)) add('degis');
      const back = q => q + (t ? 8 : -8), man = /m/i.test(p.b[a.m.path[0]]); if (man && R(to) !== R(a.m.path[0]) && S(a.q.b[back(to)] || '.') === t && !(S(b.q.b[back(my)] || '.') === t && R(my) !== R(b.m.path[0]))) add('destek');
      if (man && R(to) === R(a.m.path[0]) && R(my) !== R(b.m.path[0])) add('bekle'); if (up - dn >= 1 && !out.length) add(dn < -.5 ? 'tuzak' : 'feda');
    }
    if (!out.length) add('konum'); return out;
  }

  const pts = (v, n = 1) => v.toFixed(n).replace('.', ','), score = x => x.mat ? (x.mat > 0 ? `${x.mat} hamlede ${x.v > 0 ? 'kazanç' : ''}` : `${-x.mat} hamlede kayıp`) : (x.v > 0 ? '+' : x.v < 0 ? '−' : '') + pts(Math.abs(x.v) / 100, 2);
  const worth_ = (o, n) => o === 'dama' ? (n >= 1 ? `${Math.round(n)} er değerinde taş` : '') : n >= 8.5 ? 'bir vezir' : n >= 4.5 ? 'bir kale' : n >= 2.5 ? 'bir hafif taş (at ya da fil)' : n >= 1.5 ? 'iki piyon' : 'bir piyon';
  function reasons(o, p, best, mine) {
    const t = p.t, A = walk(o, p, best.pv), B = walk(o, p, mine.pv), up = gain(o, A, t), dn = gain(o, B, t), out = [`Kazanma beklentin: öneriyle %${pts(100 * best.w, 0)}, hamlenle %${pts(100 * mine.w, 0)}.`];
    if (best.mat > 0) out.push(o === 'dama' ? `Öneri en çok ${best.mat} hamlede oyunu kazanıyor.` : `Öneri ${best.mat} hamlede mat ediyor.`); if (mine.mat < 0) out.push(o === 'dama' ? `Hamlenden sonra rakip ${-mine.mat} hamlede oyunu kazanıyor.` : `Hamlenden sonra rakip ${-mine.mat} hamlede mat ediyor.`);
    if (!best.mat && !mine.mat) { if (up >= 1) out.push(`Öneri doğru oynanırsa ${worth_(o, up)} kazandırıyor.`); if (dn <= -1) out.push(`Hamlenden sonra rakip en iyisini oynarsa ${worth_(o, -dn)} kaybediyorsun.`); }
    const re = B[1]; if (re && re.m.hit.length && best.w - mine.w >= .05) out.push(`Rakibin en iyi cevabı ${say(o, re.p, re.m)}: ${re.m.hit.length > 1 ? re.m.hit.length + ' taşını birden' : `${nm(re.m.hit[0])} karesindeki ${{ p: 'piyonu', n: 'atı', b: 'fili', r: 'kaleyi', q: 'veziri', m: 'eri', d: 'damayı' }[re.p.b[re.m.hit[0]].toLowerCase()]}`} alıyor.`);
    return out;
  }
  const loss = (best, x) => Math.max(0, 100 * (best.w - x.w)), GOOD = 2, SMALL = 5, BAD = 10, BIG = 15;
  const grade = l => l < GOOD ? 'iyi' : l < SMALL ? 'fena değil' : l < BAD ? 'küçük hata' : l < BIG ? 'hata' : 'ağır hata';
  // Lichess'in hamle doğruluğu eğrisi
  const accuracy = l => Math.max(0, Math.min(100, 103.1668 * Math.exp(-.04354 * l) - 3.1669));
  // Motorun kendi güç ayarlarının aynı yöntemle ölçülmüş doğrulukları (README: Seviye ölçeği)
  // En az bu doğruluk → aynı doğrulukta oynayan rakip ayarı (ölçümler README'de)
  const LEVELS = { satranc: [[92, '“Güçlü” rakip düzeyi'], [89, '“İyi” rakip düzeyi'], [85, '“Orta” rakip düzeyi'], [79, '“Kolay” rakip düzeyi'], [0, '“Yeni başlayan” rakip düzeyi']], dama: [[99, '“Güçlü” rakip düzeyi'], [96.5, '“İyi” rakip düzeyi'], [93, '“Orta” rakip düzeyi'], [0, '“Kolay” rakip düzeyi ya da altı']] };
  const level = (o, acc) => { const l = LEVELS[o]; return (l.find(x => acc >= x[0]) || l[l.length - 1] || [0, ''])[1]; };
  function stat(o, l) {
    const sum = k => l.reduce((a, x) => a + (x[k] || 0), 0), add = (r, x, names) => { for (const k in x || {}) if (names[k]) { const a = r[k] = r[k] || [0, 0]; a[0] += x[k][0]; a[1] += x[k][1]; } return r; }, n = sum('n'); if (!n) return null;
    const acc = sum('acc') / n; return { n, loss: sum('loss'), acc, pm: 2 * Math.sqrt(Math.max(0, sum('sq') / n - acc * acc) / n), t: l.reduce((r, x) => add(r, x.topics, TOPICS[o]), {}), ideas: l.reduce((r, x) => add(r, x.ideas, IDEAS[o]), {}) };
  }
  const missed = s => Object.entries(s.ideas).filter(([k, a]) => a[0] > 0 && k !== 'konum').sort((a, b) => b[1][1] - a[1][1]);

  // Küçük tahta: kesikli kırmızı senin hamlen, düz yeşil önerilen
  function mini(o, p, seat, arrows, parent) {
    const M = 36, Q = 91, d = make('div', undefined, parent, 'mini kmini'), img = make('img', undefined, d); img.src = `gorsel/${o}.webp`; img.alt = '';
    const xy = q => seat ? [7 - F(q), R(q)] : [F(q), 7 - R(q)], mid = q => xy(q).map(v => M + (v + .5) * Q);
    [...p.b].forEach((c, q) => { if (c === '.') return; const g = make('div', undefined, d, 'tas' + (/[md]/i.test(c) ? ' pul' : '')), [x, y] = xy(q), b = make('div', undefined, g, 'govde'); g.style.cssText = `left:${(M + x * Q) / 8}%;top:${(M + y * Q) / 8}%;width:${Q / 8}%`; b.style.cssText = c === 'M' || c === 'm' ? `background:url(gorsel/pullar.webp) ${(c === 'm' ? 4 : 0) / 9 * 100}% 0/1000% 100%` : `background:url(gorsel/taslar.webp) ${(c === 'D' ? 12 : c === 'd' ? 13 : 'kqrbnpKQRBNP'.indexOf(c.toLowerCase()) + (c < 'a' ? 0 : 6)) / 13 * 100}% 0/1400% 100%`; });
    const g = el('svg', { viewBox: '0 0 800 800' }, d); for (let i = 0; i < 8; i++) { label(g, M + (i + .5) * Q, 792, 'abcdefgh'[seat ? 7 - i : i], '#e3c691', 25); label(g, 18, M + (i + .5) * Q + 8, seat ? i + 1 : 8 - i, '#e3c691', 25); }
    for (const [m, color, dash] of arrows) { if (!m) continue; const l = m.path.map(mid), [x, y] = l[l.length - 1], [u, v] = l[l.length - 2], a = Math.atan2(y - v, x - u), tip = [[x, y], [x - 30 * Math.cos(a - .5), y - 30 * Math.sin(a - .5)], [x - 30 * Math.cos(a + .5), y - 30 * Math.sin(a + .5)]]; l[l.length - 1] = [x - 20 * Math.cos(a), y - 20 * Math.sin(a)];
      for (const [c, w] of [['#000a', 17], [color, 10]]) el('polyline', { points: l.map(z => z.join()).join(' '), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...(dash && { 'stroke-dasharray': '18 16' }) }, g); el('polygon', { points: tip.map(z => z.join()).join(' '), fill: color, stroke: '#000a', 'stroke-width': 4 }, g); }
    return d;
  }
  return { TOPICS, IDEAS, LEVELS, GOOD, SMALL, BAD, BIG, topic, ideas, reasons, loss, grade, accuracy, level, stat, missed, say, text, walk, gain, score, mini, threatened };
})();
