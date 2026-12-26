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
| Beşinci faulden sonra her faul penaltı | Kayarak müdahale bedavaydı; futsaldaki biriken faul kuralının benzeri | Botlar maçta ortalama 0,1 faul yapar, kural yalnız kötüye kullananı bulur |
| Santra yön vererek ya da pasla hemen başlar | 5,3 sn hiçbir tuş çalışmıyordu | Yazı 0,1 sn, kumanda 0,35 sn |
| Şut çalışmasının hedefi 7'den 5 gole indi, savunmacı son üç denemede gelir | Hiçbir deneme 7 gole ulaşmadı | Betikle ortalama 3,3, en çok 6 gol |
