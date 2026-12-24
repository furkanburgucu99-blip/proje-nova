# proje-nova

Tek sayfalık, sunucusuz bir oyun. GitHub Pages `main` dalının kökünü yayımlar.

- `index.html`: oyun, kalıcı lobi, izleyici, skor defteri, maç raporu
- `antrenman.js`: tavla antrenmanı; `kantrenman.js`: dama ve satranç antrenmanı
- `kurallar.js`: Türk daması ve satranç kuralları; `kare.js`: bu iki oyunun tahtası
- `zeka.js`: dama ve satranç motorlarına ortak kapı; `kanaliz.js`: konu, fikir ve neden çıkarma; `krapor.js`: bu iki oyunun maç raporu
- `stockfish/`: Stockfish 19'un tek iş parçacıklı tarayıcı derlemesi (GPL-3.0, aşağıya bk.)
- `dama.wasm`, `dama-motor.js`, `dama-tablo.bin.gz`: dama motoru, işçisi ve üç taşlı oyun sonlarının kesin sonuçları; `motor-dama/`: Rust kaynağı
- `sorular-satranc.json`, `sorular-dama.json`: uzun aramayla doğrulanmış sorular
- `gorsel/`: tahta, pul, satranç taşı ve kapak görselleri (`uret.py` üretir), Alegreya Sans yazı tipi (SIL OFL 1.1)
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
