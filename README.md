# proje-nova

Tek sayfalık, sunucusuz bir oyun. GitHub Pages `main` dalının kökünü yayımlar.

- `index.html`: oyun, izleyici modu, skor defteri, maç raporu
- `antrenman.js`: motorla antrenman
- `motor.js`, `motor.wasm`: hamle değerlendirme motoru (tarayıcıda çalışır)
- `motor/`: motorun Rust kaynağı

## Motoru derlemek

1. [wildbg](https://github.com/carsten-wenderdel/wildbg) deposunun `nets` dalından `neural-nets` klasörünü al.
2. `cd motor && python agirlik.py KLASOR` (`onnx` ve `numpy` gerekir)
3. `RUSTFLAGS="-C target-feature=+simd128" cargo build --release --lib --target wasm32-unknown-unknown`
4. Çıkan `motor.wasm` dosyasını köke kopyala, `motor.js` ve `index.html` içindeki `?v=` sayısını artır.

Sinir ağları wildbg projesindendir (Carsten Wenderdel, MIT veya Apache-2.0), bkz. `motor/LICENSE-wildbg-MIT`.
