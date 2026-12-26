# proje-nova

Oyun sunucusu gerektirmeyen küçük bir oyun platformu: tavla, dama, satranç, Saha ve Derbi. GitHub Pages `main` dalının kökünü yayımlar.

- `index.html`: oyun, kalıcı lobi, izleyici, skor defteri, maç raporu
- `antrenman.js`: tavla antrenmanı; `kantrenman.js`: dama ve satranç antrenmanı
- `kurallar.js`: Türk daması ve satranç kuralları; `kare.js`: bu iki oyunun tahtası
- `zeka.js`: dama ve satranç motorlarına ortak kapı; `kanaliz.js`: konu, fikir ve neden çıkarma; `krapor.js`: bu iki oyunun maç raporu
- `stockfish/`: Stockfish 19'un tek iş parçacıklı tarayıcı derlemesi (GPL-3.0, aşağıya bk.)
- `dama.wasm`, `dama-motor.js`, `dama-tablo.bin.gz`: dama motoru, işçisi ve üç taşlı oyun sonlarının kesin sonuçları; `motor-dama/`: Rust kaynağı
- `sorular-satranc.json`, `sorular-dama.json`: uzun aramayla doğrulanmış sorular
- `gorsel/`: tahta, pul ve satranç taşı görselleri (`uret.py` üretir); ana sayfanın sahne ve kapak görselleri `genis-`, `dikey-`, `kapak-*.webp` (Blender ile çizildi); Sofia Sans arayüz yazısı ile Yeseva One, Reem Kufi, Cormorant SC ve Saira Stencil One oyun adları (hepsi SIL OFL 1.1, `YAZI-LISANSI.txt`)
- `sorular.json`: cevabı denemeyle doğrulanmış, GNU Backgammon'un da onayladığı soru bankası
- `motor.js`, `motor.wasm`: hamle değerlendirme motoru (tarayıcıda çalışır)
- `motor/`: motorun Rust kaynağı

## Motor

`motor/agirlik.bin` üç sinir ağı içerir: temaslı konumlar, yarış ve hamleleri hızla eleyen küçük bir ağ. Başlangıç noktası [wildbg](https://github.com/carsten-wenderdel/wildbg) ağlarıdır (Carsten Wenderdel, MIT veya Apache-2.0, bkz. `motor/LICENSE-wildbg-MIT`). Bu ağlar, motorun kendi kendine oynadığı ve bir zar ileri bakarak etiketlediği konumlarla yeniden eğitildi.

Derlemek: `cd motor`, sonra `RUSTFLAGS="-C target-feature=+simd128" cargo build --release --lib --target wasm32-unknown-unknown`. Çıkan `motor.wasm` dosyasını köke kopyala, `motor.js` ve `index.html` içindeki `?v=` sayılarını artır.

Yeniden eğitmek:

1. `uret` veri üretir (`libob.so` adıyla bir OpenBLAS ister, AVX-512'li işlemci gerekir).
2. `egitim/egit.py` ağı eğitir, `egitim/paket.py` ağları `agirlik.bin` biçiminde birleştirir.
3. `mac` yeni motoru GNU Backgammon ile ya da eski sürümüyle oynatır, zar şansını hesaptan çıkarır. `hakem` hamle seçimlerini oyun sonuna dek oynatarak ölçer.
4. `denetim` insan gibi hata yapan bir oyuncunun hamlelerini uygulamadaki yolla değerlendirir, `egitim/denetle.py` sonucu GNU Backgammon'a sorar. `soru` soru bankası için aday konum üretir.
- `analiz.js`: hamle analizi, rapor ve antrenman ortak kullanır
- `kup.js`: katlama zarı kararları; `kupsorular.json`: doğrulanmış küp soruları
- `surum.json`: sürüm numarası, `index.html` içindeki `VER` ile birlikte artırılır; açık sayfalar kendini buna göre yeniler

## Satranç motoru

`stockfish/` klasöründeki dosyalar [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js) paketinden (npm `stockfish@19.0.2`, `stockfish-19-lite-single`) değiştirilmeden alınmıştır. [Stockfish](https://github.com/official-stockfish/Stockfish) GPL-3.0 lisanslıdır; lisans metni `stockfish/Copying.txt` içindedir, kaynak kodu bu iki depodadır. Site motorla yalnız UCI komutlarıyla konuşur.

## Dama motoru

Türk daması için turnuva sonucu ya da kabul görmüş sıralaması olan açık bir motor bulunamadı, bu yüzden `motor-dama/` yazıldı: bit tahtaları, alfa-beta (PVS) arama, zorunlu alışların sonuna kadar izlenmesi, üç taşlı kesin sonuç tablosu ve yalnız kendi kendine oynayarak eğitilen küçük bir sinir ağı. Kuralları `kurallar.js` ile konum konum karşılaştırılmıştır.

Derlemek: `cd motor-dama`, sonra `RUSTFLAGS="-C target-feature=+simd128" cargo build --release --lib --target wasm32-unknown-unknown`. Çıkan `dama.wasm` dosyasını köke kopyala, `dama-motor.js` içindeki `?v=` sayısını artır.

Yeniden eğitmek: `tablo` üç taşlı tabloyu, `uret` kendi kendine oynanan maçlardan veriyi üretir, `egit` ağı eğitir, `mac` iki ağı oynatır.

Ölçülen güç (hamle başına 20 ms, 200'er maç): eğitilen ağ, aynı aramayı elle yazılmış değerlendirmeyle kullanan sürüme karşı 140 galibiyet, 12 beraberlik, 48 yenilgi. Bu, motorun kendi sürümleri arasındaki bir karşılaştırmadır; başka motorlara ya da insanlara karşı ölçülmedi.

## Soru bankaları

Konumlar, insan gibi hata yapan ayarlarla oynanan motor maçlarından seçildi. En iyi hamlesi ikinciden açıkça iyi olanlar uzun aramayla yeniden denetlendi: satrançta Stockfish 19'un tam boy ağıyla, damada kendi motorumuzla. Zorluk (1–3), doğru hamlenin hangi arama derinliğinden sonra hep ilk sırada kaldığıdır.

## Seviye ölçeği (dama ve satranç)

Motorun ayarlı güçleri kendileriyle oynatıldı, hamlelerinin doğruluğu sitedeki yöntemle ölçüldü. Seviye adları bu tabloya dayanır, resmî puan değildir. Her satır 141–871 karardır, birkaç puanlık oynama olağandır.

| Ayar | Satranç | Dama |
|---|---|---|
| Yeni başlayan | 75,0 | 91,8 |
| Kolay | 82,7 | 88,4 |
| Orta | 86,6 (UCI_Elo 1400) | 94,0 |
| İyi | 91,1 (1700) | 97,4 |
| Güçlü | 92,9 (2000) | 99,0 |
| Usta | 91,9 (2400) | 99,4 |

Damada en alt iki ayar bu ölçüyle ayrılmıyor, bu yüzden tek düzey sayılır; satrançta Güçlü ile Usta da öyle. Ayarların birbirine karşı maçları (galibiyet-berabere-yenilgi): dama Yeni başlayan–Kolay 47-0-148, Kolay–Orta 19-0-132, Orta–İyi 3-1-42; satranç Yeni başlayan–Kolay 15-0-91, Kolay–Orta 0-0-7.

## Saha

`saha.html`, 1v1, 2v2 ve 3v3 oynanan küçük bir FPS'tir. Ana sayfadaki oyun listesinden açılır, diğer oyunlardan ayrı bir sayfadır ve kendi oda linkini kullanır. Boş yerleri botlar doldurur. Dört modu vardır: Takım, Herkes tek, Silah yarışı, Bölge; tek başına atış alanı da var.

- `saha/oyun.js`: harita, hareket, isabet bölgeleri, silahlar, bombalar, botlar, modlar ve maç kuralları. Çizim ve ağ bilmez, node içinde çalışır.
- `saha/sahne.js`: çatışma alanının görüntüsü. Dokular ve hazır ışık `saha/doku/` içindedir. `saha/atlas.js` her yüzün ışık resmindeki yerini söyler.
- `saha/yapim/`: bu resimleri üreten araçlar, sayfa bunları yüklemez. `oyun.js` içindeki `BOXES` değişirse ışık yeniden hesaplanmalı: `node saha/yapim/isik.mjs <klasör> 100` (`isik.ppm` ve `gunes.pgm` yazar, webp'ye çevrilip `saha/doku/` içine konur). Dokular: `python saha/yapim/doku.py saha/doku`.
- `saha/tus.js`: klavye ve fare atamaları, varsayılanlar.
- `saha/gorunum.js`: askerler, silahlar, efektler ve kamera. Silahlar `saha/silah.bin`, asker bedeni `futbol/oyuncu.bin` dosyasından gelir.
- `saha/ses.js`: ses. Kayıtlar `saha/ses.bin` içindedir; mesafe, duvar ve yankı çalışırken eklenir.
- `saha/NOTLAR.md`: oyun taramalarının maddeleri (silah, tuşlar, harita); hangi kararın nereden geldiği.
- `saha/ag.js`: telefonlar arası bağlantı. `saha/ana.js`: kontroller (dokunma, klavye, oyun kolu), lobi, göstergeler, son vuruş tekrarı, karne ve maç akışı.

Oyun sunucusu yoktur. Telefonlar WebRTC ile birbirine doğrudan bağlanır, maçı odayı kuran telefon yönetir. Tanışma mesajları herkese açık Nostr aktarıcılarından, oda koduyla şifrelenmiş olarak geçer; adres öğrenmek için Google ve Cloudflare'in açık STUN sunucuları kullanılır. Doğrudan bağlantı kurulamazsa oyun aktarıcılar üzerinden sürer, gecikme belirgin biçimde artar. Doğrudan bağlanan telefonlar birbirinin IP adresini görür.

İsabeti ateş eden telefon hesaplar, kuran telefon can, atış hızı ve skoru uygular. Bu düzen arkadaş arası oyun içindir, hileye karşı koruma sağlamaz.

Kullanılan kitaplıklar: [three.js](https://github.com/mrdoob/three.js) r180 (MIT, `saha/three-LISANS.txt`), [nostr-tools](https://github.com/nbd-wtf/nostr-tools) 2.26.1 (Unlicense).

Kullanılan kayıt ve modellerin hepsi kamu malıdır (CC0): silah sesleri [Free Firearm SFX Library](https://github.com/buddingmonkey/FreeFirearmsSFXLibrary) (Ben Jaszczak), adım ve çarpma sesleri Kenney Impact Sounds, patlama ve bıçak sesleri Kenney Sci-Fi Sounds ve RPG Audio, savurma, sis ve martı sesleri OpenGameArt (düzenlenmiş hâlleri: [game-sfx](https://github.com/ChrisWu132/game-sfx)), bıçak ve bomba modelleri Kenney, ateşli silah modelleri Quaternius ([kaynak](https://github.com/Touhid-HZ/shooter-asset-library)), insan bedeni MakeHuman.

İki harita vardır: Liman ve Fabrika. Fabrika'nın dış yerleşimi [OpenStreetMap](https://www.openstreetmap.org/copyright) verisinden esinlenir (© OpenStreetMap katkıcıları, ODbL; veri [Overture Maps](https://overturemaps.org) üzerinden alındı). İçerisi kurgusaldır.

## Derbi

`derbi.html`, beşe beş halı saha maçıdır. 1–8 kişi iki takıma dağılır, boş yerleri ve kalecileri botlar oynar. Bağlantı düzeni Saha ile aynıdır (`saha/ag.js`): maçı odayı kuran telefon yürütür, ötekilere saniyede 30 kez yollar.

- `futbol/NOTLAR.md`: oyundan önce yapılan literatür taraması ve her maddeden çıkan karar.
- `futbol/oyun.js`: top fiziği, kurallar, botlar, kaleci. Çizim ve ağ bilmez, node içinde çalışır.
- `futbol/kare.js`: yayınlanan anları ekrana çevirir. `futbol/gorunum.js`: saha, panolar, fileler, kamera. `futbol/stat.js`: tribün, seyirci, dev ekran, ışık, alev. `futbol/oyuncu.js`: futbolcu ve formalar.
- `futbol/hal.js`: yayın paketi, oynatma ve kendi futbolcunun öngörülmesi.
- `futbol/ses.js`: gerçek kayıtlar (`ses.bin`, `tribun.bin`; hepsi CC0, liste `futbol/KAYNAK-SES.md`). `futbol/ana.js`: kumanda, lobi, ayarlar, çalışma, karne, tekrar. `futbol/en.js`: İngilizce.
- `futbol/oyuncu.bin`: futbolcu bedeni ve hareketleri. `futbol/seyirci.bin`: seyirci.
- `futbol/ARASTIRMA.md`, `futbol/KARARLAR.md`, `futbol/ELESTIRI.md`: araştırma, kararlar, eleştirmen bulguları.
- `futbol/yapim/`: modeli ve sesleri üreten betikler ile denemeler. Tarayıcısız: `hal`, `devir`, `sut`, `temas`, `acemi`, `pas`, `bitis` (`node futbol/yapim/hal.mjs`). Tarayıcılı: `oda.cjs`, `kablo.cjs`.

Futbolcu bedeni [MakeHuman](https://github.com/makehumancommunity/makehuman) temel modelinden (CC0) türetildi. Koşu, şut ve pas hareketleri [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu) kayıtlarıdır; bu veri NSF EIA-0196217 desteğiyle oluşturulmuştur, BVH hâli [una-dinosauria/cmu-mocap](https://github.com/una-dinosauria/cmu-mocap) deposundan alındı. Takımlar ve reklam panoları uydurmadır.
