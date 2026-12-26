# Derbi eleştiri listesi

Önem: **kritik**, **yüksek**, **orta**, **düşük**. Sonuç sütununa yalnız ölçülen yazılır. Puanı oyunu yapan değil, kodu ve oyunu ayrıca inceleyen bağımsız bir eleştirmen verdi.

## 1. tur: 5,3 / 10

Oynanış 5, vuruş 6, bot 4, kaleci 5, karakter 5, saha ve seyirci 5, animasyon 5, ses 6 (yalnız koddan), arayüz 6, ilk deneyim 4, çevrim içi 7, erişilebilirlik 4, teknik 7. Aşağıdaki düzeltmelerden sonra yeniden puanlanmadı.

| # | Önem | Sorun | Kabul ölçütü | Sonuç |
|---|---|---|---|---|
| 1 | kritik | Botlar duran adama basmıyor | Orta'da ortanca ≤ 3 sn, hepsi ≤ 8 sn | düzeldi: Orta ortanca 1, en uzun 6 sn; Zor en uzun 2 sn. Kolay'da bilerek geç: en uzun 18 sn |
| 2 | yüksek | Penaltıda köşe seçen, yönsüz vurandan kötü | Köşe %70–85, yönsüz en az 15 puan altta | düzeldi: köşe %69–71, yönsüz %48–52 |
| 3 | yüksek | Zor kolay: tek numara hep kazandırıyor | Kusursuz basan betik ≤ %50 kazanır | büyük ölçüde: düz koşu 5/8, topa sürekli basma 4/8. Ortadan durmadan şut atan betik hâlâ hep kazanıyor (maçta 65 şut); aynı betik 0,25 sn tepkiyle 12 maçın 12'sini kaybediyor |
| 4 | yüksek | Uzak şut orta mesafeden iyi | Uzaklaştıkça düşer, > 20 m < %2 | düzeldi: < 8 m %44, 8–12 %9, 12–16 %3, 16–20 %4, > 20 m %0,5 |
| 5 | yüksek | Santrada 5,3 sn kumanda ölü, yazı yok | 0,3 sn içinde yazı | düzeldi: yazı 0,1 sn, kumanda 0,35 sn |
| 6 | yüksek | Kendi futbolcun zamanın %26'sında ekran dışında | Dışarıdayken her karede ok | düzeldi: adınla ok. Rastgele koşan denemede dışarıda kalma %5, en uzun 2,9 sn |
| 7 | orta | Klavye odağı her tıklamada kayboluyor | Aynı düğmede kalır | düzeldi |
| 8 | orta | Seyirci yüzleri boynuzlu maske gibi | Saç ve yüz ayrı | düzeldi |
| 9 | orta | Formada omuz yırtığı, kalçada leke, şort numarası çizginin üstünde | Yakın planda görünmez | düzeldi |
| 10 | orta | Sevinçte kamera direğin arkasında, “Gol” yazısı yüzü örtüyor | Kamera telin içinde, yazı altta | düzeldi |
| 11 | orta | Tekrarda yakın taraf boş, çim bandın dışına taşıyor | Boşluk yok | düzeldi: yakın tribün yalnız tekrar ve sevinçte çizilir |
| 12 | yüksek | Misafir adını yazarken sayfa yenileniyor | Yazı bölünmez | düzeldi |
| 13 | yüksek | Kuran çıkınca 7,5 sn bekleme | Düzgün çıkışta ≤ 1,5 sn, ani kopmada ≤ 4 sn | düzgün çıkış 0,7–1,1 sn. Ani kopma 5,9 sn: bilerek; 3 sn'lik internet kesintisi maçı devretmesin |
| 14 | yüksek | Yeşil-körde iki forma karışıyor | 15 çiftte forma ya da şort ayrılır | düzeldi: her çiftte forma ya da şort farkı en az 0,18 (OKLab) |
| 15 | yüksek | Dokunmatik düğmeler hücum alanını örtüyor, ikisi üst üste | Araları ≥ 6 px | düzeldi: ≥ 9,9 px, daha saydam, kamera düğmelere pay bırakır |
| 16 | orta | Tek kişilik maç arka sekmede sürüyor | Durur | düzeldi |
| 17 | yüksek | Kayarak müdahale bedava | Cezası var ve yazılı | düzeldi: beşinci faulden sonra her faul penaltı; dördüncüde uyarı çıkar |
| 18 | düşük | İngilizcede faul duyurusu “Fouls” | “Foul!” | düzeldi |
| 19 | orta | “Maçı bitir” tek dokunuşta | İki adım | düzeldi |
| 20 | orta | Misafir takım seçemiyor | Tek dokunuş | düzeldi |
| 21 | orta | iPhone'da zorluk ve ayarlar kaydırınca görünüyor | 750×342'de görünür | düzeldi: 750×342 ve 667×375 |

Eleştirmenin listesinde olmayan, düzeltirken çıkanlar: yavaş tepkili acemi vekili Kolay'da 12 maçın 1'ini kazanıyordu, şimdi 24 maçın 16'sını (`yapim/acemi.mjs`). İnsanın bot arkadaşları seçilen seviyeyle birlikte kötüleşiyordu, artık hep aynı. Kaleci uçarken beden ters yana gidiyordu.
## 2. tur: 5,5 / 10

Puan ikinci sürüme verildi, üçüncü sürüm henüz yeniden puanlanmadı. Oynanış 4,5, vuruş 5, bot 5,5, kaleci 5,5, karakter 5,5, saha ve seyirci 5,5, animasyon 5, ses 6, arayüz 7, ilk deneyim 5,5, çevrim içi 7,5, erişilebilirlik 6,5, teknik 7. İlk turun 21 bulgusundan 15'i düzelmiş, 6'sı kısmen düzelmiş bulundu.

| # | Önem | Sorun | Sonuç (üçüncü sürüm) |
|---|---|---|---|
| 1 | kritik | 0,8 sn'den uzun depar atarken basılan vuruş hiç çıkmıyor | düzeldi: kaybolan basış %100 → %0–0,5 |
| 2 | yüksek | Kaleciyle bire birde gol yok | düzeldi: Normal'de 5–9 m'den %43–72, Usta'da %38–54. 3,5 m içinde koşarak vurunca %3 |
| 3 | yüksek | Penaltıda ceza alanı dolu | düzeldi: topla kale arasında 0 oyuncu |
| 4 | yüksek | Şut yağdırmak pastan iyi | düzeldi: 0,25 sn tepkili betikler Normal'de 16'şar maçta pasla 14, düz koşuyla 12, şut yağdırarak 9 kazandı. Tepkisi sıfır olan düz koşu betiği Normal ve Zor'da hâlâ her maçı kazanıyor |
| 5 | orta | Maç sonunda herkes donuyor | düzeldi: sevinç, üzülme ve maçın oyuncusu kamerası |
| 6 | orta | Orta ile Zor arası uçurum; komşu seviyeler en çok 35 puan ayrılsın | büyük ölçüde: dördüncü seviye eklendi. Acemi vekili %92, %62, %25, %0 kazanır; Normal–Zor arası 37 puan (24'er maç) |
| 7 | orta | Meşgulken basılan tuş boşa gidiyor | düzeldi: basış saklanır |
| 8 | orta | Şut çalışmasında yazılı öneri işe yaramıyor (≥ 4 gol) | kısmen: öneri değişti, 10 denemede 1,5 → 3,1–4,2 gol |
| 9 | düşük | Kale arkası tekrarında karanlık kama | düzeldi: kamera öne alındı, araya giren direkler gizlenir |
| 10 | orta | Formanın göğsünde koyu yırtık | düzeldi. Kol ağzının içi kol açıkken hâlâ görünür |
| 11 | düşük | Botlar hiç faul yapmıyor | düzeldi: maçta Normal 0,7–0,8, Zor 2,3, Usta 2,3–3,5 |
| 12 | düşük | Çalışmada “1/10” skor gibi, beşinci faul yazısı yanlış | düzeldi. “Yürü” ipucunun kalması, “Gol” alt yazısının küçük haritaya değmesi ve uzaktan zor seçilen file açık |

Açık kalanlar: ani kopmada oda 5,7 sn'de devredilir ve ilk saniyelerde uyarı çıkmaz. 568 pikselden dar ekranda zorluk seçimi aşağıda kalır. Çınar ile Pusula kırmızı-körde birbirine yakındır (0,13).
## 3. tur: 5,7 / 10

Oynanış 5,5, vuruş 5,5, bot 5,5, kaleci 5,5, karakter 5,5, saha ve seyirci 6, animasyon 5,5, ses 6 (yalnız koddan), arayüz 6,5, ilk deneyim 5, çevrim içi 7,5, erişilebilirlik 6,5, teknik 5. Aşağıdaki düzeltmelerden sonra yeniden puanlanmadı.

| # | Önem | Sorun | Sonuç |
|---|---|---|---|
| 1 | kritik | Kaybedilen maçın sonunda oyun donuyor (58/58) | düzeldi: 80 maçta 0; tarayıcıda 30, 50 ve 60 karede son ekranı 30/30 (`yapim/bitis.mjs`) |
| 2 | yüksek | Zor'da her yerden şut en iyi taktik (12/12) | düzeldi: 24 maçta 7 galibiyet, pas betiği 14 |
| 3 | yüksek | Ara pasın yarıya yakını rakibe | düzeldi: Normal'de önü açık arkadaşa atılan ara pasın %20–25'i rakibe. Zor'da ayrıca ölçülmedi |
| 4 | yüksek | Şut çalışmasının son üç denemesi öğütle 0 gol | düzeldi: savunmacı arkadan gelir, öğüt 10 m oldu. Normal'de ortalama 5,3, son üçte %39. Usta'da ortalama 2,0 |
| 5 | orta | Usta seçimi yenilemede kayboluyor | düzeldi |
| 6 | orta | Seviye araları geniş | büyük ölçüde: acemi vekili Kolay %100, Normal %63, Zor %25, Usta %0 (20–60 maç). Aralar 37, 38, 25; ölçüt 35'ti |
| 7 | orta | Kolay botlar duran adama basmıyor | düzeldi: orta sahada en uzun 16,8 sn |
| 8 | orta | Ani kopmada uyarı geç | düzeldi: 1,6 sn'de uyarı, devir 5,9 sn |
| 9 | orta | Elle oyuncu değiştirince misafirde öngörü kapanıyor | düzeldi: 0,00 → 0,99 m. Rakip kesin önce yetişecekse kilit de bırakılır |
| 10 | orta | Vuruşta gerilme yok, yüz ve el sert | düzeldi: sert şutta 0,18 sn gerilme, kaş ve parmaklar yeniden. Kafa vuruşunda baş–top arası hâlâ 46 cm, yakın seyirci hâlâ kaba |
| 11 | düşük | İpucu, “Gol” yazısı, “Paused”, penaltıda seviye farkı | düzeldi; penaltı farkı yeniden ölçülmedi. Telefonda haritanın alt ortayı örtmesi açık |

## 4. tur: 6,2 / 10

Oynanış 6, vuruş 6, bot 5,5, kaleci 5,5, karakter 6, saha ve seyirci 6,5, animasyon 6, ses 6 (yalnız koddan), arayüz 7, ilk deneyim 6, çevrim içi 7,5, erişilebilirlik 6,5, teknik 7. Kritik bulgu yok. Aşağıdaki düzeltmelerden sonra yeniden puanlanmadı.

| # | Önem | Sorun | Sonuç |
|---|---|---|---|
| 1 | yüksek | Şut yağdırmak pasla oynamaktan iyi (Zor 42/64, pas 39/64) | **açık**: son yapıda Zor'da şut 19/24, pas 10/24. Uzak şut yavaşlatıldı, kaleci tutunca rakip kendi yarısına çekiliyor; kalecinin dağıttığı topu 3 sn içinde kaybetmesi %66'dan %52'ye indi. Galibiyet oranını düşürmedi. Süngerli kale arkası, sönük blok ve uzun şuttan sonra yorgunluk da denendi, fark gürültü içinde kaldığı için alınmadı |
| 2 | yüksek | Normal–Zor arası 52 puan | düzeldi: acemi vekili Kolay 18/20, Normal 39/60, Zor 18/60. Aralar 25 ve 35 |
| 3 | orta | Kafa şutunda beden hedefe dönmüyor (ortanca 101°) | büyük ölçüde: ortanca 45°, alın–top %90'da 36 cm. 90°'yi aşan kafa %22 (ölçüt %5'ti) |
| 4 | orta | Top sürerken ayak kayıyor | düzeldi: basan ayak yere kilitlenir. Toplu koşu 0,72 → 0,31, yürüyüş 1,27 → 0,32 |
| 5 | orta | Şut aldatması Usta'yı %62 geçiyor | düzeldi: %34–44. Makas %1, yana %2 hâlâ etkisiz |
| 6 | orta | Ayrıntılı seyirci maç kamerasında ağır | düzeldi: yalnız sevinç ve tekrarda; maçta 272 bin üçgen, önceki yayında 262 bin |
| 7 | düşük | 568 pikselde lobi, harita okunurluğu, büyük düğmeyle çakışma, penaltıda seviye farkı, kopma yazısı, seyirci eli | düzeldi: penaltı köşe vuruşu Kolay %75, Usta %59. 3,5 m içine koşarak vurmak hâlâ %1 gol |
