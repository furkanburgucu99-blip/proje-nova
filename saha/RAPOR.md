# Saha: yapımcı raporu

Bütün iş `claude/saha-v5` dalında. İlk paket (`13a661e`) yayında. İki cihazlı deneme kuranın misafiri göremediğini kaçırmıştı; hata 6. turda bulundu ve dalda düzeldi. 3.–6. tur işleri `909b485` ile yayında; canlı sitede iki cihazla sınandı. Kararların gerekçesi [KARARLAR.md](KARARLAR.md), araştırma [ARASTIRMA.md](ARASTIRMA.md), sorun listesi [ELESTIRI.md](ELESTIRI.md), gelir, hukuk ve oyuncu testi planı [YAYIN.md](YAYIN.md).

## Yapılanlar, önce ve sonra

Görüntüler: [1](belge/once-sonra.webp), [2](belge/once-sonra-2.webp).

| Ölçü | Önce | Sonra |
|---|---|---|
| Duraklatınca 4 saniyede ilerleyen maç süresi (botlarla) | 4,0 sn | 0 |
| 14 alanı bozuk ayar kaydıyla açılış | maç başlamıyor | başlıyor |
| Telefonda ilk maç ipucu | yok | 5 adım, yaptıkça ilerliyor |
| Telefonda lobi boyu (390 noktalık ekranda) | 1617 | 655 |
| Telefonda 44 noktadan küçük düğme | silah 32, menü 38 | yok |
| Maç sonunda “Yeniden oyna” (6 kişi, telefon) | ekranın altında | kaydırmadan görünür |
| Acemi gibi oynayan botun vuruş/ölüm oranı | 0,33 | 0,60 |
| Doğuşta bakışı en çok kapatan yakın duvar payı | %38 | %24 |
| Askerin arka plandan ayrılması (Liman / Fabrika, 2 örnek) | 1,66 / 1,24 ve 1,17 | 1,84 / 1,35 ve 1,36 |
| Misafirin duvar arkasından uydurduğu isabet | 3/3 sayılıyor | sayılmıyor |
| Kare hızı 30'a sınırlıyken çözünürlük | %39 | %100 |
| 150 ve 300 ms gecikmede haksız elenen dürüst isabet | — | 0 |

Ayrıca: donanım ölene dek değişmiyor; odada ad alanı ve aynı ada numara; Android'de tam ekran; nişangâh rengi ve boyu; Sesleri göster ve Titreşim ayarları; Gizlilik ve Emeği geçenler sayfaları; yerel test kaydı; vuruş hissi için A/B ayarı (`?his=b`).

### 9. tur: 8. eleştirmen (8,1)

| Konu | Önce | Sonra | Ölçüm |
|---|---|---|---|
| Maçta sayfasını yenileyen misafir | Turuncunun doğma sırasında beliriyor, mermisi ve bombası doluyordu | Kuran son yerini söyler; mermi ve bomba sekmesinden okunur | Dört yenilemede yer farkı en çok 0,01 m, mermi ve bomba aynı |
| Yükseklik denetimi | Değiştirilmiş istemci uçabilirdi | Zıplamayla açıklanamayacak kadar havada kalan misafirin hareketi sayılmaz | Uçan misafir kuranda donar; olağan maç testlerinde yanlış ret yok |
| Pompalı | Rakiplerinden zayıf (benzetimde 0,76–1,13) | Dakikada 76 atış, tam hasar 7,5 metreye kadar | 0,76–1,03; Liman'da hâlâ zayıf |
| Nişan işareti | Üç otomatik silahta aynı kırmızı nokta | Tüfek nokta, Makineli halka, Ağır ok ucu | Ekran görüntüsü |
| Nişanda övgü yazısı | Silahın üstüne biniyordu | Nişangâhın soluna geçer | Kod |
| Dönüş nedeni | Sabit dört parkur | Her pazartesi değişen, herkeste aynı haftalık koşu; linki haftasını taşır | Test, on iki hafta ve dört harita |
| "Herkes tek" erken ölüm | %9–13 | Denenen yeni doğma puanı fark yaratmadı (%9–15), geri alındı | Harita başına 30 maç |

### 8. tur: 7. eleştirmen (7,8) ve denetimde bulunan iki hata

| Konu | Önce | Sonra | Ölçüm |
|---|---|---|---|
| **Kritik, denetimde bulundu:** Menzilli, Ağır ve Magnum ateşlenince ekran kararıyordu | Görüntü tablolarında yeni silahların değeri yoktu, kamera sayıları bozuluyordu | Değerler eklendi | `yapim/atesle.cjs` 9 silahı ateşler; canlıda da geçti |
| Bot kendi bombasıyla ölüyor | 2.317 bombada 111 kez | 1.025 bombada 7 kez; önce uçuşu hesaplar, atınca bekler | `yapim/bomba.mjs`, dört harita; bomba başına rakip öldürme %3,8'den %7,1'e çıktı |
| Çoğaltılan sekme | İki sekme de kuran oluyordu | İkinci oyuncu olarak girer; yenileyince kimlik kalır | İki sekmeyle denendi |
| 667×375 | Doldur düğmesi can kutusuna, uzun yer adı ateş düğmesine biniyor, maç sonunda harita kartları örtülüyor | Çakışma yok, dört kart kaydırmadan görünür | 667×375 ve 844×390, dört haritanın bütün yer adları |
| Yön adları | Mavi takımda küçük harita ters dönüyor, adlar dönmüyordu | Harita iki takımda da aynı yönde | Kod |
| Ağır silah | Tüfek'ten hızlı değildi | Nişanda duran atıcıda 15 ve 25 m'de 317 ms, Tüfek 367 ms | Benzetim, 400 deneme |
| Nişanda duman | Kırmızı noktayı örtüyordu | Nişan alırken kendi dumanı beşte bir | Ekran görüntüsü |
| Fabrika içinde silah | Neredeyse siyah | Gölgedeki silah ışığı artırıldı | Ekran görüntüsü |
| Kasaba ve Gar çevre duvarları | Çıplak ve birbirinin aynı | 19 ayrı soluk duvar resmi, köşeye göre değişir | Çizim sayısı en çok 14 artar |
| Doğuşta bakış | Bazı yerlerde 3,7 m önü kapalı | Bütün doğma noktalarında en az 11 m açık | Test |

### 7. tur: 6. eleştirmenin bulguları

| Konu | Önce | Sonra | Ölçüm |
|---|---|---|---|
| Liman'da doğar doğmaz ölüm | Çıkışlar ortadaki rampadan görülüyordu | Rampanın bakışını kesen siperler; doğma yeri rakibin birkaç adım sonra göreceği yere göre de seçilir | İlk 4 saniyede ölüm payı bot maçında %15,6'dan %8,9'a indi. Eleştirmenin %8 hedefine ulaşılmadı |
| Sol el | Silahın altında boşlukta, bilek sivri | Her silahta tutuş yerinde | Omuz–el arası en çok 0,54 m, kol 0,58 m; test eklendi |
| Doğuşta bakış | Çoğu kez duvar | Ortaya giden yola bakar | Önündeki açıklık bütün doğma yerlerinde 3 m'den fazla |
| Oda serisi | yok | İlk 2, 3 ya da 5 galibiyet, şampiyon ilanı | İki cihazla denendi |
| Dil | Türkçe | Türkçe ya da İngilizce; varsayılan Türkçe | Telefon ve bilgisayar boyunda sayfalar gezildi, çevrilmemiş yazı kalmadı |
| Küçükler | | Ölüm yazısı düğmeye binmez, devirden sonra ad değişmez, ilk maça kadar sade lobi, bıçak ucu, arpacık noktası, telefonda gösterge boyu | |

### 6. tur: büyük paketler

| Konu | Önce | Sonra | Ölçüm |
|---|---|---|---|
| Misafirin konumu | Kuran, misafirin doğduğu yeri yanlış kaydediyor ve sonraki konum paketlerini "ışınlanma" sayıp atıyordu; misafir görünmüyor, vurulamıyordu. `13a661e` sürümünde vardı, `909b485` ile yayında düzeldi | Doğma yeri doğru kaydedilir | Kuranın konumu bildiği an: önce 0/14, sonra 14/14 |
| Tek başına oyunda bot hasarı | Odasız maçta botların mermisi kimseye hasar vermiyordu; isabet denetimi `3a99da1` ile geldiğinden beri. `fefc074` ile yayında düzeldi | Konum izi odasız maçta da tutulur; yükselmiş bot zorluğu bir kez sıfırlanır | 45 saniyede skor: önce 0-0, sonra dört haritada 10–14 öldürme (`yapim/bothasar.cjs`) |
| Harita | 3 | 4: **Gar** (kar, vagonlar, bekleme salonu) | Doğma yerleri birbirini görmez 0/36, çıkmaz 0, takımlar 512-519 vuruş (14 bot maçı) |
| Silah | 5 ateşli | 8: Menzilli, Ağır, Magnum; resimli kıyas kartları | Liman ve Gar'da öldürme/ölüm 0,68–1,30; en zayıfı Liman'da Pompalı |
| Asker | 3 benzer | 4 belirgin asker, uzakta seyrek ağ | Fabrika'da en ağır kare 342 bin üçgen |
| Kural | yok | 8 kural; her hafta biri öne çıkar, hepsi hep açık | `saha/yapim/test.mjs` |
| Tek kişilik | atış alanı | **Koşu**: 12 hedef, yıldız, kendi hayaletin, linkle meydan okuma | uçtan uca denendi, link 167–856 harf |
| Can ve mermi yazısı | Açık zeminde okunmuyordu | Koyu zeminde | 800x600, 640x360 ve 1280x720'de gösterge çakışması 0 |
| İlk maç dersi | Erken yapılanı saymıyordu | Her adım ayrı izlenir | |
| Bomba hakkı | Kuran saymıyordu (10 saniyede 19) | Kuran sayar | 10 saniyede 1 bomba |
| Ortam sesi | Kasaba'da martı vardı | Her haritanın kendi sesi | Kulakla dinlenmedi |
| Maç sonu | Geniş ekranda sağ yarı boş | Maçın en iyisi sağda durur | |

### 4. ve 5. tur

| Ölçü | Önce | Sonra |
|---|---|---|
| Harita inmeden başlayan maç (yavaş ağ) | başlıyordu | başlamıyor, herkes beklenir (en çok 20 sn) |
| Oda ekranında katılanlar, 667x375 | 1034. pikselde | kaydırmadan görünür, adıyla duyurulur |
| Herkes tek: doğduktan sonraki 3 sn içinde ölüm | %20–31 | Liman %7,7, Fabrika %6,2, Kasaba %3,3 |
| Makineli, 3–8 m'de tüfeğe göre öldürme süresi | eşit ya da yavaş | %12–26 hızlı |
| Pompalı öldürme/ölüm (Liman / Fabrika / Kasaba) | 0,56 / 0,84 / 0,71 | 0,62 / 0,96 / 0,77 |
| Menü yazısının en düşük karşıtlığı | 1,3:1 | 6,3:1 |
| Kuran donarsa devir | yaklaşık 12 sn | yaklaşık 8 sn |

Bağımsız eleştirmen puanları sırayla: 6,8, 7,6, 7,4, 7,6. Her turda başka bir eleştirmen puanladı; 0,2'lik oynama ölçümün kendi belirsizliği içindedir.

### 3. tur: üçüncü harita, asker, lobi

| Ölçü | Önce | Sonra |
|---|---|---|
| Harita sayısı | 2 | 3 (Kasaba) |
| Kasaba: bakış uzunluğu ortancası (Liman 13,3 m, Fabrika 11,3 m) | ilk çizim 14,0 m | 10,7 m |
| Kasaba: rakip yarıdan görünen doğma yeri | ilk çizim %2,3 | %0 |
| Kasaba: askerin arka plandan ayrılması / zor seçilen | — | 1,93 / %7 |
| Makineli'nin ekranda kapladığı alan (844x390) | %9,8 | %6,4 |
| Pompalı öldürme/ölüm, eşit botlarla (Liman / Fabrika / Kasaba) | 0,46 / 0,80 / 0,61 | 0,57 / 0,87 / 0,73 |

Kare süresi değişmedi (ilk paket, yazılım ekran kartında 283 ve 281'e karşı 287 ve 275 ms).

## Bağımsız eleştirmen

| Tur | Puan | Kritik | Yüksek |
|---|---|---|---|
| 1 | 6,8 | 0 | 1 (düzeltildi) |
| 2 (başka eleştirmen) | 7,6 | 0 | 0 |
| 3 | 7,4 | | |
| 4 | 7,6 | | |
| 5 | 7,6 | | |
| 6 | 6,0 | 1 (bot hasarı, düzeltildi) | 0 |

Her puanı ayrı bir eleştirmen verdi; ondalık farklar kesin bir ölçü sayılmamalı. Hiçbiri kuranın misafiri göremediği hatayı fark etmedi. 6. eleştirmen bot hasarı hatasını buldu; yalnız o düzelirse puanı yaklaşık 7,8 olur dedi. Puan bir yapay zekâ eleştirmenindir, gerçek oyuncu puanı değildir.

## 10. tur: eller ve beden

| Ölçüt | Önce | Şimdi |
|---|---|---|
| El | kapsül parçalar, bütün tüfeklerde aynı | gerçek insan eli, 9 silaha ayrı kavrama |
| Parmak uçlarının silaha uzaklığı | ölçülmedi | çoğu 0–3 mm, en çok 4 mm (Tüfek'in sol eli ve Menzilli bu sınırın dışında olabilir) |
| Kol boyu | 0,58 m, bilek avucun içinde | 0,53 m, bilek ayrı |
| Duruş | dik, ayaklar bitişik | diz kırık, sol ayak önde, gövde yarım dönük |
| El köşelerinin isabet bölgesi dışında kalanı | %0 | %1 |
| Kare süresi (yazılımla çizim, 5 bot) | 83 ms | 67–83 ms |
| Ek indirme | | 190 KB |

Durarak öldürme süresi (Tüfek/Makineli/Ağır): 4, 15 ve 25 metrede aynı; 8 metrede Tüfek +9 ms, Makineli +40 ms, Ağır +68 ms. Telefon ve ekran kartlı bilgisayarda denenmedi.

## 11. tur: bağlantı ve akıcılık

İki ayrı ağda gerçek tarayıcılar, araya gecikme ve kayıp koyan sanal kablo (`yapim/ag`), üç oyuncu.

| Ölçüt | Önce | Şimdi |
|---|---|---|
| Geri giden rakip karesi, kötü ağ (%6 kayıp) | %1,5–2,2 | %0 |
| Rakibin hız sapması, iyi ağ | %5–8 | %1–2 |
| Rakibin ekrandaki gecikmesi, iyi ağ | 65 ms | 46 ms |
| Kesin olay gidiş-dönüşü, kötü ağ, ortanca / %95 | 259–301 / 480–588 ms | 189–201 / 298–373 ms |
| Yol kalıcı ölünce sessizlik | 5,5–6,1 sn | 1,7–1,9 sn |
| Doğrudan yol kapalıyken odaya giriş | 9,3 sn | 4,3 sn |
| Yedek yolda rakibin gecikmesi | 230 ms | 107 ms |

Kötü ağda rakibin gecikmesi 10–20 ms arttı (akıcılığın bedeli; ayar sonra kısıldı, kötü ağda yeniden ölçülmedi). 1–8 saniyelik tam kesintiden dönüş iki sürümde de 0,3 saniyenin altındadır. Mobil taklidinde misafirin öbür misafiri görüşünde karelerin %0,7'si donuyor.

## 12. tur: vuruş, hasar, tepme

Kalıcı deneme: `yapim/mekanik/dene.mjs` (hız, tepme, silah değiştirme, 160 hasar durumu), `goruntu.cjs` (beden, nişangâh), `kabul.cjs` (iki oyuncu).

| Ölçüt | Önce | Şimdi |
|---|---|---|
| Atış hızının yazandan sapması | %15'e kadar | %0,1 |
| Görünür ama vurulamayan beden | %6–11 | %3–6 |
| Boşlukta vurulan alan (çanta bölgesi eklenmeden) | %9–16 | %8–10 |
| Vurulunca nişangâhın mermiden sapması | 1,1–2,1° | 0° |
| Seride kırmızı noktanın mermiden sapması | 0,5° | 0° |
| 450 ms gecikmede köşede görülen isabetin kabulü | %79–86 | %99,5–100 |
| Hiç görülmeyen hedefe iddianın kabulü | ölçülmedi | %0,5–1,4 |
| İki oyunculu denemede misafirin isabetinin sayılması | ölçülmedi | 267 / 267 |

Öldürme süresi hız düzelince kısaldı (10 m, ilk mermiden): Tüfek 350 → 283 ms, Makineli 333 → 267, Ağır 300 → 250, Tabanca 500 → 467. Silahların sırası değişmedi. Çanta bölgesi arkada %3,5'e kadar boşluk ekler. Vuruş hissi (ses, titreşim, sarsıntı) insan oyuncuyla denenmedi.

## 13. tur: ses, nesneler, silah ve bomba görünümü

| Konu | Önce | Sonra |
|---|---|---|
| Ses kaydı | 622 KB | 1,4 MB, 186 kayıt; seçilen haritanın ortam sesi ayrıca 143–270 KB |
| Tabanca atışı, 60 ms güç | −26,5 dB | −19,8 dB (tüfek −15,6) |
| Vagon tekerleği | etek kutusunda düz daire | flanşlı tekerlek, dingil kutusu, yaprak yay, tampon |
| Rakibin arka plandan farkı, 12 m (Liman, iki takım) | 48,2 ve 50,6 | 48,9 ve 53,3 |
| Rakibin arka plandan farkı, 5 m (altı ölçümün aralığı) | 30,5–32,9 | 26,1–31,7 |
| Kare yükü (Liman, Kasaba, Gar; yazılım çizimi) | 133, 152, 170 ms | 141, 157, 178 ms (%4–6 artış) |

Kural testi 41/41, mekanik, bağlantı, devir, hile, kural ve silah testleri geçti. Fabrika'nın kare yükü ayrıca ölçülmedi. Sesler kulakla dinlenmedi, düzey ve süre motor çıktısından ölçüldü. Gerçek telefonda denenmedi.

## Kalan riskler

1. **Kuran denetlenmiyor.** Odayı kuran kişi hile yaparsa kimse durduramaz. Çözümü hakem sunucusudur, para ister.
2. **Yabancılarla eşleşme yok.** Portal oyuncusu yalnız gelir, botlarla kalır. Gelir hedefinin önündeki en büyük engel budur.
3. **Fabrika gerçek bir tesisten esinli.** Gelirli yayından önce yazılı izin ya da haritanın çıkarılması gerekir.
4. **Kısıtlı ağlar.** Yedek yolda gecikme yüksektir (isabet onayı doğrudan yolda 100, yedekte en az 283 ms); çözümü ücretli bir ara sunucudur; bazı şirket ağları bağlantıyı tümden keser.
5. **Gizlilik sayfasında veri sorumlusunun adı ve iletişimi eksik.**

## Doğrulanmamış varsayımlar

- Gerçek iPhone, Android ve ekran kartlı bilgisayarda hiçbir deneme yapılmadı. Telefon denemeleri tarayıcı taklididir.
- Sesler kulakla dinlenmedi; yalnız hata vermeden çaldığı denendi.
- Bot ölçümleri insan davranışı değildir. Zorluk, denge ve maç uzunluğu gerçek oyuncuyla doğrulanmalı.
- Araştırmadaki mağaza ve inceleme bilgileri arama özetlerinden gelir, sayfalar açılamadı.
- `?his=b` ayarının daha iyi olup olmadığı bilinmiyor.

## Elle denenecekler

1. iPhone'da linkle gir: ses geliyor mu, ipuçları parmakla ilerliyor mu, yazılar çentiğin altında kalıyor mu?
2. iPhone'da “Linki gönder” WhatsApp'ı açıyor mu?
3. Android'de maç tam ekran ve yatay açılıyor mu, çıkınca düzeliyor mu?
4. Bilgisayarda tam ekran, Esc ve fare kilidi: maçtan çık, geri dön.
5. İki ayrı ağdan üç kişi, iki haritada birer maç: isabetler sayılıyor mu, “vurdum ama saymadı” diyen var mı?
6. Kulaklıkla: rakip adımının yönü doğru mu, tüfek sesi iyi mi?
7. Normal adres ile `?his=b`: hangisinde vurduğunu daha çok hissediyorsun?
