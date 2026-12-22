// Hamle analizi: konular, fikirler, nedenler. Hem antrenman hem maç raporu kullanır.
const Analiz = (() => {
  const pct = x => '%' + Math.round(x * 100);
  const TOPICS = {
    acilis: ['Açılış', 'İlk hamlelerde 5, 4 ve bar (7) hanelerini kapatmaya bak. Üst üste taş yığma, arka taşları erkenden bir haneye bağlamayı düşün.'],
    kirma: ['Kırma kararı', 'Kırınca rakip zar kaybeder ama açık kalırsan geri kırılabilirsin. Kendi evinde kapın çoksa kırmak, rakibin evi güçlüyse güvenlik ağır basar.'],
    giris: ['Kırık taşla oyun', 'Girişte mümkünse rakip evinde ikinci taşın yanına in ve bir hane tut. Kalan zarla en acil işi yap: kır, kapı kur ya da açığı kapat.'],
    arka: ['Arka taşları kurtarma', 'Rakip önünü kapatmadan kaçmaya bak. Kaçamıyorsan 20 ya da 21 hanesini tutmak güvenli bir üs verir.'],
    kapi: ['Kapı kurma ve güvenlik', 'Art arda kapılar tek tek kapılardan değerlidir. Risk alacaksan rakibin evi zayıfken al, güçlüyken alma.'],
    yaris: ['Yarış', 'Temas bitince önce bütün taşları eve sok. Adımı boşa harcama, eve 6 hanesinden girmek çoğu zaman yeterlidir.'],
    temasli: ['Rakip varken toplama', 'Arkadan öne doğru temizle, üst hanelerde çift sayıda taş bırakmaya çalış. Hemen toplamaktan önce açık vermemeyi düşün.'],
    kup: ['Katlama zarı', 'Rakibin kabul edip etmemekte zorlanacağı yerde katla. Kaybetme pahasına bile olsa kabul sınırının üstündeysen pas geçme.'],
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
    katla: ['Zamanında katlama', 'Öndeyken ve bir sonraki zarda rakibi pas geçirecek kadar ilerleyebilecekken katla. Beklersen küpün gücünü boşa harcarsın.', 'Bir iki iyi zardan sonra rakip hâlâ kabul edebilir mi? Edemeyecekse şimdi ne yapmalısın?'],
    erken: ['Erken katlamama', 'Katlayınca küp rakibe geçer ve sana karşı kullanılır. Üstünlüğün küçükken küpü elinde ya da ortada tut.', 'Üstünlüğün küpü rakibe vermeye yetecek kadar büyük mü?'],
    marsa: ['Mars için oynama', 'Rakip pas geçecekse katlamak yalnız bir oyun kazandırır. Mars ihtimalin yüksek ve riskin azsa katlamadan devam et.', 'Rakip pas geçerse ne kazanırsın, oynamaya devam edersen ne kazanabilirsin?'],
    kabul: ['Kabul edebilme', 'Pas geçmek kesin kayıptır. Kabaca dörtte bir kazanma şansın varsa ve mars riskin yüksek değilse kabul et. Küp de sana geçer.', 'Bu konumu dört kez oynasan en az birini kazanır mısın? Skor ne diyor?'],
    pas: ['Zamanında pas', 'Kazanma şansın kabul sınırının altındaysa ya da mars riskin yüksekse küçük kaybı al, sonraki ele geç.', 'Kazanma şansın kadar mars olma ihtimaline de bak: kabul etmeye değer mi?'],
    konum: ['Taşların dengesi', 'Burada tek bir büyük fikir yok, fark küçük artıların toplamı: önerilen dağılım bir sonraki zarları daha iyi kullanıyor.', 'Bir sonraki zarın çoğunu rahat oynatacak dağılımı ara.']
  };
  function topic(c, p, list, rolls) {
    const mine = c[p], top = a => { for (let r = 25; r; r--) if (a[r]) return r; return 0; }, m = top(mine), h = top(c[1 - p]);
    if (m + h <= 25) return m <= 6 ? 'toplama' : 'yaris';
    if (mine[25]) return 'giris';
    if (m <= 6) return 'temasli';
    if (rolls <= 5) return 'acilis';
    if (list.some(x => Brain.unvec(x.q, p)[1 - p][25] > c[1 - p][25])) return 'kirma';
    return mine.slice(19, 25).some(n => n) ? 'arka' : 'kapi';
  }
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
  const grade = l => l < .02 ? 'iyi' : l < .04 ? 'küçük hata' : l < .08 ? 'hata' : l < .16 ? 'büyük hata' : 'ağır hata';
  const LEVELS = [[2.5, 'Super Grandmaster düzeyi'], [4, 'Grandmaster düzeyi'], [5, 'dünya sınıfı'], [7.5, 'uzman'], [12.5, 'ileri'], [17.5, 'orta'], [22.5, 'hevesli'], [1e9, 'başlangıç']];
  const level = r => LEVELS.find(x => r <= x[0])[1];
  // Bir ya da birçok maçın özeti
  function stat(l) {
    const add = (o, x, names) => { for (const k in x || {}) if (names[k]) { const a = o[k] = o[k] || [0, 0]; a[0] += x[k][0]; a[1] += x[k][1]; } return o; };
    const n = l.reduce((a, x) => a + x.n, 0), loss = l.reduce((a, x) => a + x.loss, 0), sq = l.reduce((a, x) => a + (x.sq || 5 * x.loss * x.loss / Math.max(1, x.n)), 0); if (!n) return null; // eski kayıtlarda kareler yok, tipik dağılım varsayılır
    return { n, loss, t: l.reduce((o, x) => add(o, x.topics, TOPICS), {}), ideas: l.reduce((o, x) => add(o, x.ideas, IDEAS), {}), pr: 500 * loss / n, pm: 1000 * Math.sqrt(Math.max(0, sq / n - (loss / n) ** 2) / n) };
  }
  const missed = s => Object.entries(s.ideas).filter(([k, a]) => a[0] > 0 && k !== 'konum').sort((a, b) => b[1][1] - a[1][1]);
  return { TOPICS, IDEAS, LEVELS, level, grade, topic, reasons, say, ideas, shots, stat, missed };
})();
