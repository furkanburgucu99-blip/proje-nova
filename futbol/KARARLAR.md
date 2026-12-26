# Derbi kararları

| Karar | Neden | Kanıt |
|---|---|---|
| Beşe beş, bant, taç yok fikri aynı kaldı | Oyunun ana fikri | — |
| Botların isabeti düşürüldü | Şutların %72–90'ı kaleyi buluyordu | 14'er maç: Kolay %50, Orta %63, Zor %76. Sonraki daha kısa koşuda %57, %58, %74 |
| Vuruş ve müdahalede ayak, kurtarışta el topa uzanır (ters kinematik) | Top ile ayak arasında boşluk vardı | Ortanca: şut 0,25 → 0,18 m, pas 0,35 → 0,14 m, müdahale 0,58 → 0,26 m, uçan kaleci 0,58 → 0,14 m |
| Kuran çıkınca oda içeriden birine geçer; çıkan telefon haber verir | Kuranın telefonu kapanınca maç ölüyordu | Düzgün çıkışta 0,7–1,1 sn, ani kopmada 5,9 sn, skor korunur |
| Kopan oyuncunun yeri 60 sn tutulur, yerine bot oynar | Kısa kopmada maç bozulmasın | `yapim/oda.cjs` |
| Yayın ikili paket (379 bayt) | JSON büyük ve yavaştı | `yapim/hal.mjs` |
| Kendi futbolcun cihazında öngörülür, rakibe dayanınca öngörü geri çekilir | 160 ms gecikmede gecikme duyuluyordu, itişmede titriyordu | İlk hareket 3 karede; kötü bağlantıda titreme %0,45, sıçrama %1,35 (`yapim/kablo.cjs`) |
| Futbolcu gerçek yüz, parmak ve bol formayla yeniden modellendi | Eskisi oyuncak gibiydi | `yapim/beden.py` |
| Yansıma, ek ışık ve koltuklar düşük kalitede kapanır | Yeni görüntü daha ağır | Yazılım çiziminde kare: en düşük kalite 76 → 91 ms, orta 130 → 140, en yüksek 150 → 167. Tribün parçalı çizilir, görünmeyen parça çizilmez. Oyun kaliteyi kendisi düşürür |
| Forma renkleri renk körlüğü benzetimiyle seçildi | Lodos ile Çınar yeşil-körde hem forma hem şortta aynıydı | Şort farkı 0,04 → 0,61 (OKLab) |
| Karne yalnız cihazda, ödül ve kilit yok | Baskı kuran düzen istemiyoruz | NOTLAR §10 |
| Seviye yalnız rakip botları değiştirir; insanın bot arkadaşları sabit | Kolay seçince takım arkadaşların da kötüleşiyordu | Acemi vekili Kolay'da %8 → %67, Orta'da %17, Zor'da %0 kazanır |
| İki takımda da insan varsa iki yanın botları aynı | Kimseye gizli üstünlük olmasın | `lvl()` |
| Beşinci faulden başlayarak her faul penaltı | Kayarak müdahale bedavaydı; futsaldaki biriken faul kuralının benzeri | Botlar maçta Normal'de 0,7, Usta'da 2,3–3,5 faul yapar; Usta'da beş maçta bir penaltı çıkar |
| Santra yön vererek ya da pasla hemen başlar | 5,3 sn hiçbir tuş çalışmıyordu | Yazı 0,1 sn, kumanda 0,35 sn |
| Şut çalışmasının hedefi 7'den 5 gole indi, savunmacı son üç denemede gelir | Hiçbir deneme 7 gole ulaşmadı | Betikle ortalama 3,3, en çok 6 gol |
| Top ayağa yapışık değil, dokunuş dokunuş sürülür | Örnek oyunlarda ve ölçümlerde sürüş ayrı dokunuşlardan oluşur | Yürürken saniyede 3,0, deparda 1,8 dokunuş; ayak ile top arası ortanca 0,26 → 0,15 m |
| Çalım, karşılama ve topu saklama beşinci düğmeyle geldi | Bire bir ancak böyle seçime dönüşür | Üç telefon boyunda düğme arası en az 9,9 px |
| Pastan sonraki şut daha isabetli, yeni kapılan topla şut daha isabetsiz | Şut yağdırmak kazandırıyordu | 0,25 sn tepkili betikler, Normal: pas 6/12 → 14/16, şut yağdırma 10/12 → 9/16 galibiyet |
| Kalecinin bire birdeki dalışı rastgele yayılır | Sabit kurallı kaleci ya hiç yemiyor ya hep yiyordu | %96 ve %0–13 denemelerinden sonra 5–9 m'den %38–72 |
| Araya “Zor” girdi, eski Zor artık “Usta” | Orta ile Zor arası uçurumdu | Acemi vekili %92, %62, %25, %0 |
| Ani kopmada 5,7 sn beklenir | 3 sn'lik kesintide oda el değiştirmesin | Yayındaki sürüm 5,9 sn |
| Stat iki katlı; uzak seyirci resim, ilk beş sıra gövde | Dolu tribün, telefonda çizilebilsin | Yazılım çiziminde kare: en yüksek 299 → 340 ms, orta 275 → 294, düşük 127 → 137 (%7–14 ağır). Oyun kaliteyi kendisi düşürür |
| Pas çıkınca kumanda alıcıya geçer ve alıcı top gelene dek topa kilitlenir; çubuk ilk dokunuşun yönünü seçer | Oyuncu geri bildirimi: “pası attığım oyuncuya kilitlenmiyor”. Yön basılı kalınca alıcı o yöne koşup topu kaçırıyordu | Yön basılıyken önü açık arkadaşa pas %90, ara pas %74–78 alınıyor; düzeltmeden önce bütün paslarda %10 ve %4'tü (`yapim/pas.mjs`) |
| Pas yönü yakınlıktan ağır basar, yoldaki arkadaş topu geçirir, ara pas en boş yere gider | Kaybedilen pasların yarısında hedef gösterilen kişi değildi | Önü açık arkadaşa pas %73 → %82 |
| Buluşma hesabı 40 cm yerine 12 cm payla, fren geç | Alıcı topun yoluna 1 m kala durup kaçırıyordu; bütün oyuncular için geçerliydi | Ara pas %48 → %74 |
| Normal botları biraz yavaşlatıldı | Botlar da topu iyi karşılayınca acemi vekili %62'den %36'ya düştü | 40 maçta %70; pasla oynayan betik 12 maçta 11 galibiyet |
| Sert şutta ayak topa 0,12 yerine 0,18 sn'de değer | Vuruşta gerilme görünmüyordu | Eleştirmenin ölçütü ≥ 0,15 sn. Karşılığı 0,06 sn geç çıkan şut |
| Uzak ve topu yeni almışken vurulan şut daha isabetsiz; pastan gelen şut etkilenmez | Zor'da her yerden vurmak 12/12 kazandırıyordu | 7/24'e indi, pas 14/24 |
| Ara pas, rakibin yolu kesme süresini hesaplar | Yarısı kesiliyordu | Normal'de rakibe %20–25 |
| Kaleci topu eline alınca rakip botlar kendi yarısına çekilir, iki takım için de | Kaleci dağıttığı topların %66–72'sini 3 sn içinde kaybediyordu | Salon futbolundaki kale çıkışı gibi; kayıp %43–52'ye indi |
| Uzak şut az savrulur ama yavaş gider | Geniş sapma, kaçan şutu bedava ara pasa çeviriyordu: %35–40'ı atan takıma dönüyordu | Dönen şut %20'ye indi, kalecinin tuttuğu iki katına çıktı |
| Yere basan ayak o noktaya kilitlenir | Top sürerken ayak kayıyordu | Toplu koşuda kayma 0,72'den 0,31'e |
| Ayrıntılı seyirci yalnız sevinç ve tekrarda | Maç kamerasında yüz seçilmiyor, üçgen sayısı %70 artıyordu | |
