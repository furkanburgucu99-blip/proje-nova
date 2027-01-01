# Yayın dosyası

Oyun sahibinin onayıyla ilk paket kendi GitHub Pages adresinde yayında. Hiçbir oyun sitesine başvurulmadı, hesap açılmadı, para harcanmadı. Bu dosya hazırlıktır; yayın, hesap açma ve ödeme kararı oyun sahibinindir. Hukuk bölümü bir avukat görüşü değildir.

## 1. Gelir modeli

**Seçim: bir web oyun portalında, yalnız maç aralarında gösterilen reklamın geliri. İlk aday CrazyGames.**

Neden:
- Oyun zaten tarayıcıda çalışıyor; ilk indirme 2,5 MB. Portalın sınırı ilk indirmede 50 MB, telefon ana sayfasında 20 MB ([derleme](https://app.cinevva.com/guides/publish-game-crazygames)).
- Belgelerine göre oyuncuların birbirine doğrudan (WebRTC) bağlanması kabul ediliyor ([CrazyGames belgeleri](https://docs.crazygames.com/sdk/game/)).
- Poki'de portaldan gelen trafiğin geliri yarı yarıya paylaşılıyor ([Poki](https://sdk.poki.com/index.html)), ama beş yıla varan web tekeli isteniyor ([gamebro](https://gamebro.org/en/blog/where-to-publish-your-game)) ve dış adresler kapalı; oda kurmak için dış aktarıcı kullandığımızdan uymuyor.
- Görünüm satışı, ödeme ve hesap altyapısı ile kalıcı oyuncu kitlesi ister; ikisi de yok. Bütün görünümler açık ilkesini de bozar.

Kurallar: maç içinde, doğuş beklerken ve ölüm ekranında reklam yok. Zorla izletme, sahte geri sayım, avantaj veren ödül yok. Arkadaş linkiyle gelinen sayfa reklamsız kalır.

**Gelir beklentisi yok sayılmalı.** Portal pay oranını yayınlamıyor, ödeme alt sınırı 100 € ([dizin](https://github.com/cy3329520/awesome-html5-game-portals)). Bir rehber ilk web oyunu için ayda 500–3000 $ yazıyor ([cinevva](https://app.cinevva.com/guides/publish-game-poki)), kaynağı belirsizdir. [varsayım]

**Portala çıkmadan önce eksik olan:** portal oyuncusu çoğunlukla yalnız gelir. Bizde yabancılarla eşleşme yok, yalnız bot var. Eşleşme bir hakem sunucusu ister, o da para ister. Bu karar verilmeden portal başvurusunun başarı ihtimali düşüktür.

## 2. Hukuk ve mağaza denetimi

| Konu | Durum | Yapılacak |
|---|---|---|
| Yaş | İnsana benzeyen karaktere gerçekçi görünen şiddet [PEGI 16](https://en.wikipedia.org/wiki/PEGI) ölçütüne girer | 16+ ile başvur. “Kan efekti” kapatılabilir |
| KVKK/GDPR | Hesap, reklam, izleme yok. IP adresi odadakilere, aktarıcılara ve STUN sunucularına gider | Oyunda Gizlilik sayfası var. **Eksik:** veri sorumlusunun adı ve iletişimi, yurt dışı aktarım dayanağı. Reklam SDK'sı eklenirse çerez onayı gerekir |
| Çocuklar | Yaş sorulmuyor | 16+ sınıfı ve portal kuralı esas alınır; hukukçuya sor |
| Fabrika haritası | Yerleşimi gerçek bir tesisten esinli; ad ve logo yok. Türkiye için bir hukuk yazısı binayı fonda kullanmayı sorunsuz, ayırt edici ayrıntı ve hasar göstermeyi izne bağlı sayıyor ([Mondaq](https://www.mondaq.com/turkey/gaming/1311986/digital-gaming-law-part-2)) | **Gelirli yayında ya yazılı izin al ya da haritayı çıkar.** Arkadaş arası sürümde de iş yerinin rızası iyi olur |
| Silah adları | Tür adları (Tüfek, Keskin…), marka yok | Tamam |
| Karanlık desen | Satış, süre baskısı, şans kutusu yok | Tamam |

## 3. Varlık lisansları

| Varlık | Kaynak | Lisans | Ticari kullanım |
|---|---|---|---|
| Silah sesleri | Free Firearm SFX Library | CC0 | evet |
| Adım, koşu, şarjör, bomba, ortam | Freesound, kayıt listesi KAYNAK-SES.md | CC0 | evet |
| Bazı çarpma ve bıçak sesleri | Kenney | CC0 | evet |
| Silah, kumaş ve yakın yüzey dokusu | ambientCG | CC0 | evet |
| Telsiz konuşmaları (yapay ses) | Supertonic 3, Supertone Inc. | OpenRAIL-M | evet, ücretli yayından önce lisansın kendisi okunmalı |
| Sandık tahtası | Poly Haven | CC0 | evet |
| Taş, sıva, parke, beton, sac, tahta, kiremit, kapı, çim, çakıl, yol yüzeyleri | Poly Haven: sandstone_blocks_05, painted_plaster_wall, large_grey_tiles, concrete_wall_006, concrete_wall_008, concrete_floor_02, corrugated_iron_02, weathered_planks, clay_roof_tiles_02, medieval_wood, brushed_concrete_03, leafy_grass, plastered_wall_04, gravel_floor_02 | CC0 | evet |
| Silah çeliği, cevizi, polimeri; asker kumaşı | ambientCG (kumaş: Fabric030; ötekiler `yapim/malzeme.py` içinde) | CC0 | evet |
| Savurma, sis, martı | OpenGameArt (game-sfx deposu) | CC0 | evet; tek tek sayfalarından doğrulanmadı |
| Silah modelleri | Quaternius | CC0 | evet |
| Bıçak modeli | Kenney | CC0 | evet |
| Bomba modelleri, patlama kareleri | kendi üretimimiz (bomba.js, yapim/yuzey.py) | bizim | evet |
| İnsan bedeni ve eller | MakeHuman | CC0 | evet |
| Askerlerin yüz biçimi ve derisi | “Infinite, 3D Head Scan”, Lee Perry-Smith, triplegangers.com | CC BY 3.0 | evet; ad ve değişiklik notu oyunda (Ayarlar, Emeği geçenler) kalmalı |
| Yürüyüş hareketi (varsa) | CMU Mocap | serbest kullanım, veri olarak satılamaz | evet |
| Gövde, koşu, çömelme, zıplama, atma, savurma, kurma ve ölüm hareketleri (klip.js) | Quaternius Universal Animation Library 1 ve 2 (opengameart.org) | CC0 | hayır (kayıt için) |
| Fabrika yerleşimi | OpenStreetMap | ODbL | evet, ad yazmak şart: Ayarlar → Emeği geçenler |
| Yazı tipleri | Sofia Sans, Saira Stencil One | OFL 1.1 | evet |
| three.js / nostr-tools | GitHub | MIT / Unlicense | evet |
| Doku, ışık, harita modeli, müzik, öteki sesler | kendi betiklerimiz (`yapim/`, `ses.js`) | bizim | evet |

Kök klasördeki `stockfish/` GPL-3.0'dır. Saha onu kullanmaz; portala yalnız Saha dosyaları gönderilmelidir. Görüş tepmesindeki iki katsayı ticari kullanımı sınırlı bir koddan alınmıştı, kendi değerlerimizle değişti. Silah hasarları bir oyunun açık sayılarından uyarlandı; sayılar tek başına korunmaz diye düşünüyoruz [varsayım].

## 4. Mağaza sayfası (taslak)

**Saha: linkle maç**

Linki at, arkadaşın gelsin, maç başlasın. Saha tarayıcıda açılan kısa bir takım çatışması: indirme yok, hesap yok.

- 1v1'den 5v5'e. Eksik kalan yeri botlar doldurur.
- Dört oyun: Takım, Herkes tek, Silah yarışı, Bölge.
- İki harita: konteynerlerin arasında Liman, içine girilen Fabrika.
- Bütün silahlar, bombalar ve görünümler baştan açık.
- Telefon, bilgisayar ve oyun kolu birlikte oynar.

Etiketler: nişancı, çok oyunculu, arkadaşla, 3B, silah. Yaş: 16+.
Görseller: `gorsel/genis-saha.webp` (1760×990), `dikey-saha.webp`, `kapak-saha.webp`. Portalın istediği kesin ölçüler başvuruda denetlenmeli.

## 5. Yayın kontrol listesi

- [ ] Elle deneme listesi geçti (RAPOR.md)
- [ ] En az beş kişilik oyuncu testi yapıldı, engelleyen sorun kalmadı
- [ ] Fabrika için izin var ya da harita çıkarıldı
- [ ] Gizlilik sayfasına veri sorumlusu ve iletişim yazıldı
- [ ] `ana.js`, `oyun.js`, `ses.js` sürüm sayıları artırıldı; kural değiştiyse `SURUM` da
- [ ] Canlı adreste iki cihaz birbirine bağlandı
- [ ] Yayından önceki sürümün etiketi alındı (geri dönüş)
- [ ] Portal için: SDK, `robots noindex` kaldırılması, ses kısma isteğine uyma, reklamın yalnız maç arasında olması

## 6. Oyuncu testi planı

**Kim:** tur başına en az 5 kişi. En az 2'si nişancı oyunu oynamayan, en az 2'si iPhone, 1'i Android, 2'si bilgisayar. Oyunu yapan kimse sayılmaz.

**Nasıl (kişi başı 25 dk):**
1. Linki ver, hiçbir şey anlatma. “Aklından geçeni sesli söyle.”
2. Botlarla bir maç. Yardım etme; takıldığı yeri ve süresini yaz.
3. Arkadaşını odaya kendisi çağırsın.
4. İki maç daha: ilkinde normal adres, ikincisinde `?his=b`. Sırayı kişiden kişiye değiştir, hangisi olduğunu söyleme.
5. Lobide Karne → “Test kaydını kopyala”, sana göndersin. Ertesi gün ve yedinci gün yeniden göndersin.

**Kısa anket (1–5):** Ne yapacağımı hemen anladım. Rakibi rahat gördüm. Vurduğumu hissettim. Neden öldüğümü anladım. Yarın yine oynarım. Küçük haritaya bakıp hangi odada olduğunu söyle. Açık soru: Seni en çok ne sinirlendirdi?

**Ölçüler ve eşikler (eşikler [varsayım], ilk turdan sonra ayarlanır):**

| Ölçü | Kayıttaki alan | Geçme |
|---|---|---|
| İlk maçı bitirme | ilk maçın `bitti` değeri | ≥ 4/5 kişi |
| İlk vuruş | `vur` | ortanca ≤ 45 sn |
| İpuçlarını tamamlama | `ders2` | ≥ 4/5 kişi |
| Bırakma noktası | `bitti: 0` olan maçın `sure` değeri | aynı yerde 2 kişi varsa sorun açılır |
| İkinci maç | maç sayısı | ≥ 4/5 kişi |
| Akıcılık | `fps`, `kad` | ortanca ≥ 50, kademe ≤ 2 |
| Ertesi gün, 7. gün | `gunler` içinde 1 ve 7 | 5 kişiyle oran hesaplanmaz, yalnız not edilir |

Beş kişi sorun bulmaya yeter, oran hesaplamaya yetmez. Geri dönüş oranı için onlarca kişi gerekir.
