# Eleştiri listesi

Önem: **kritik** oyuncu oynayamaz ya da hemen bırakır, **yüksek** çoğu kişi fark eder, **orta**, **düşük**. “Durum” sütunu ölçülmeden “düzeldi” yazmaz.

## Yapımcının bulguları

| # | Önem | Sorun ve kanıt | Oyuncuya etkisi | Çözüm | Kabul ölçütü | Durum |
|---|---|---|---|---|---|---|
| 1 | kritik | Botlarla oynarken Duraklat durdurmuyor: 4 sn'de maç 4 sn ilerledi | Ayar açan ölüyor | Ağ yoksa dünya durur | 4 sn'de ilerleme 0 | düzeldi: 0,0 sn |
| 2 | kritik | Bozuk ayar kaydında “Botlarla oyna” hata verip lobide kalıyor | Oyun o cihazda bir daha açılmaz | Her alan denetlenir | 14 bozuk alanla maç başlar | düzeldi |
| 3 | kritik | Telefonda ilk maçta hiçbir ipucu yok; kurallar ayarların en altında | Ne yapacağını bilmez | Yaparak geçen adımlar | Adımlar yapınca ilerler | düzeldi (PC'de 4 adım denendi; telefonda ilk adımın göründüğü denendi) |
| 4 | yüksek | “Herkes tek”te yazı renkleri asker renklerinden farklı (pembe asker, yeşil yazı) | Kimin vurduğu karışır | Aynı renk ailesi | Eşleşme birebir | düzeldi |
| 5 | yüksek | Telefonda silah düğmesi 32, menü 38 nokta | Yanlış dokunma | En az 44 | Altı ekranda 44 altı yok | düzeldi: telefonda 0 |
| 6 | yüksek | Lobi ve ayarlar tek sayfada 1617–1713 nokta | Aradığını bulamaz | İki sütun, ayrı ayar sayfası | Telefonda ≤ 2 ekran | düzeldi: 655/390 |
| 7 | yüksek | Geniş ekranda yazılar 13 noktada kalıyor | Okunmaz | Orantılı büyüme | 1300 yükseklikte ≥ 1,7 kat | düzeldi |
| 8 | yüksek | Acemiye bot sert: vuruş/ölüm 0,33 | Ezilip bırakır | Başlangıç ustalığı 0 | ≥ 0,55 | düzeldi: 0,60 (bot denemesi) |
| 9 | yüksek | Ses bilgisi yalnız kulaktan; titreşim kapatılamıyor | Duymayan ve sessiz oynayan dezavantajlı | Sesleri göster, Titreşim ayarı | Rakip atışı yönüyle görünür | düzeldi |
| 10 | yüksek | Gizlilik bilgisi ve lisans adları oyunda yok | Hukuki eksik | İki sayfa | Oyundan ulaşılır | düzeldi; iletişim bilgisi sahibinden bekleniyor |
| 11 | orta | Bir doğma yerinde görüşün %38'i yakın duvar | İlk an boş | Bakış yönü hesabı | ≤ %25 | düzeldi: en çok %24 |
| 12 | orta | Haritada rakip ile turuncu arkadaş yeşil-körde yakın (Lab 16) | Karışır | Biçim farkı | Renk olmadan ayırt edilir | düzeldi |
| 13 | orta | Telefonda link yalnız kopyalanıyor | Davet uzun sürer | Paylaş menüsü | Tek dokunuş | yazıldı, gerçek telefonda denenmedi |
| 14 | orta | 1v1'de “Kaybettiniz” yazıyor | Dil özensiz | Tekil yazım | 1v1'de “Kaybettin” | düzeldi |
| 15 | orta | İki cihazdan biri hileli sürüm açarsa isabet uydurabilir | Yabancıyla oynanmaz | Hakem sunucu (para ister) | — | açık, bilerek |
| 16 | düşük | Yükleme ekranında ilerleme yok (9 Mbit'te 4,9 sn) | Bekleme belirsiz | — | < 10 sn | ölçüt karşılanıyor |

Ölçülüp sorun çıkmayanlar: girdi 1 karede ekrana yansıyor (bakış, ateş, zıplama; 8'er deneme, zıplamada bir kez 2). Zıplamada 0,1 sn kenar payı ve 0,12 sn erken basma, ateşte 0,25 sn erken basma payı var. Ekran kartı bağlamı kopunca görüntü geri geliyor. İki haritada rakibin zor seçildiği görüş %0 (105'er görüş). Çıkmaz köşe yok.

## Bağımsız eleştirmen, 1. tur

İşi görmemiş bir eleştirmen oyunu baştan oynadı: **6,8 / 10** (haritalar 7,5; karakterler 5,5; vuruş 7; ses 7, yalnız koddan; mekanik 7; arayüz 6,5; erişilebilirlik 7; teknik 7). Kritik sorun bulmadı.

| # | Önem | Sorun ve kanıt | Çözüm | Kabul ölçütü | Sonuç |
|---|---|---|---|---|---|
| E1 | yüksek | Telefonda maç sonu ekranı kaymış açılıyor, “Yeniden oyna” ekranın altında | Her sayfa en üstten açılır, düğmeler alta sabit | 844x390 ve 667x375'te 6 kişiyle kaydırmadan görünür | düzeldi; dik tutuşta da görünüyor |
| E2 | orta | Donanım ölmeden değişiyor, ekran tersini söylüyor | Donanım doğarken alınır | Can içinde değişmez | düzeldi |
| E3 | orta | Kuran, misafirin isabet ve konum iddiasına güveniyor | Son yerlere göre görüş, menzil ve hız denetimi | Duvar arkası ve ışınlanma sayılmaz, dürüst kayıp < %2 | düzeldi: 150 ve 300 ms gecikmede 0 kayıp; 268 bin hareket paketinde 0 haksız ret. Kuranın kendisi hâlâ denetlenmiyor |
| E4 | orta | Herkes “Oyuncu” olabiliyor | Odada ad alanı, aynı ada numara | Aynı görünen iki ad yok | düzeldi |
| E5 | orta | Telefonda tam ekran yok | İlk dokunuşta istenir, yatay kilitlenir | Destekleyen tarayıcıda açılır | düzeldi (Chromium). iPhone Safari buna izin vermiyor |
| E6 | orta | Asker tek renk, oyuncak gibi | Doğal kumaş ve ten; takım yelek, başlık ve bantta; uzakta kumaş takım rengine döner | Üç kamuflaj 3 m'den ayrılır, uzaktan seçilme kötüleşmez | düzeldi: seçilme oranı Liman 1,66 → 1,84, Fabrika 1,24 → 1,35 ve 1,17 → 1,36 |
| E7 | düşük | Oyun içi yazılar soluk, 12–13 nokta | Koyu zemin, en az 14 | — | düzeldi |
| E8 | düşük | Nişangâh ayarı yok | 5 renk, 3 boy | Seçim kalıcı | düzeldi |

Eleştirmenin “Liman'da mavi önde” şüphesi doğrulanmadı: eşit botlarla 75 maçta 37–38.

## Bağımsız eleştirmen, 2. tur

Başka bir eleştirmen, ilk turu ve belgeleri görmeden oynadı: **7,6 / 10** (haritalar 8; karakterler 6,5; vuruş 7,5; ses 8, yalnız koddan; mekanik 8; arayüz 7; erişilebilirlik 8; teknik 7,5). **Kritik ve yüksek sorun bulmadı**; turlar burada bitti.

| # | Önem | Sorun ve kanıt | Çözüm | Kabul ölçütü | Sonuç |
|---|---|---|---|---|---|
| F1 | orta | Kare hızı 30'da sabitse görüntü %39'a iniyor, geri çıkmıyor | İnmek işe yaramazsa geri alınır, rahatlayınca basamak basamak çıkar | 30 Hz'de çözünürlük ≥ %82; 3 sn takılmadan 30 sn sonra eski hâli | düzeldi: 30 Hz'de tam çözünürlük, takılmadan sonra tam dönüş |
| F2 | orta | Fabrika'nın küçük haritası okunmuyor | Büyüdü, odalar renkli, ufak eşya yok, altında yerin adı | 1280x720'de ≥ 100x133 nokta | düzeldi: 108x144. 5 kişilik okuma denemesi oyuncu testine kaldı |
| F3 | orta | Yedek yolda gecikme yüksek, ara sunucu (TURN) yok | TURN | Onay < 200 ms | açık: para ister, karar oyun sahibinin. Ateşi daha sık yollamak denenmedi, açık aktarıcıların sınırına takılabilir [varsayım] |
| F4 | düşük | Söz düğmelerinin üstü kapanıyor | Alt çubuğun içine alındı | Tamamına dokunulur | düzeldi: 44/44 |
| F5 | düşük | “Vuruş” hem isabet hem öldürme okunuyor (iki eleştirmen de) | “Öldürme”, “Öldürdün” | Aynı söz iki anlamda yok | düzeldi |
| F6 | düşük | İpucu, mod durumunun üstüne biniyor | Aşağı alındı | ≥ 4 nokta | düzeldi: 11 |

Görüşlerinden alınanlar: canın dolmadığı telefon metnine eklendi; hiç vuruşmayana unvan verilmiyor.
