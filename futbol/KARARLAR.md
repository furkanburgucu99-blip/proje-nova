# Derbi kararları

| Karar | Neden | Kanıt |
|---|---|---|
| Beşe beş, bant, taç yok fikri aynı kaldı | Oyunun ana fikri | — |
| Botların isabeti düşürüldü | Şutların %72–90'ı kaleyi buluyordu | 14'er maç: Kolay %50, Orta %63, Zor %76. Sonraki daha kısa koşuda %57, %58, %74 |
| Vuruş ve müdahalede ayak, kurtarışta el topa uzanır (ters kinematik) | Top ile ayak arasında boşluk vardı | Ortanca: şut 0,25 → 0,18 m, pas 0,35 → 0,14 m, müdahale 0,58 → 0,26 m. Uçan kaleci hâlâ kusurlu |
| Kuran çıkınca oda içeriden birine geçer | Kuranın telefonu kapanınca maç ölüyordu | `yapim/oda.cjs`: 7,5 sn'de devir, skor korunur |
| Kopan oyuncunun yeri 60 sn tutulur, yerine bot oynar | Kısa kopmada maç bozulmasın | `yapim/oda.cjs` |
| Yayın ikili paket (379 bayt) | JSON büyük ve yavaştı | `yapim/hal.mjs` |
| Kendi futbolcun cihazında öngörülür, rakibe dayanınca öngörü geri çekilir | 160 ms gecikmede gecikme duyuluyordu, itişmede titriyordu | İlk hareket 3 karede; kötü bağlantıda titreme %0,45, sıçrama %1,35 (`yapim/kablo.cjs`) |
| Futbolcu gerçek yüz, parmak ve bol formayla yeniden modellendi | Eskisi oyuncak gibiydi | `yapim/beden.py` |
| Yansıma, ek ışık ve koltuklar düşük kalitede kapanır | Yeni görüntü daha ağır | Yazılım çiziminde kare: en düşük kalite 73 → 82 ms, orta 129 → 150, en yüksek 153 → 238. Oyun kaliteyi kendisi düşürür |
| Forma renkleri renk körlüğü benzetimiyle seçildi | Lodos ile Çınar yeşil-körde hem forma hem şortta aynıydı | Şort farkı 0,04 → 0,61 (OKLab) |
| Karne yalnız cihazda, ödül ve kilit yok | Baskı kuran düzen istemiyoruz | NOTLAR §10 |
