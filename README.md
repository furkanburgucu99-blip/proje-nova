# proje-nova

Tek sayfalık, sunucusuz bir oyun. GitHub Pages `main` dalının kökünü yayımlar.

- `index.html`: oyun, kalıcı lobi, izleyici, skor defteri, maç raporu
- `antrenman.js`: motorla antrenman
- `kurallar.js`: Türk daması ve satranç kuralları; `kare.js`: bu iki oyunun tahtası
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
