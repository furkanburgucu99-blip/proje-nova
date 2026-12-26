# Kararlar

Eski kararlar ve kaynakları [NOTLAR.md](NOTLAR.md) içinde (1–100). Burada yayın kalitesi çalışmasının kararları var. Etiketler: **[ölçüm]** kendi deneyimiz, **[kaynak]** [ARASTIRMA.md](ARASTIRMA.md), **[varsayım]** kanıtsız, oyuncu testinde sınanacak.

## Oyunun tanımı

- **Tür:** küçük alanda, kısa maçlı birinci şahıs nişancı (1v1–3v3).
- **Kitle:** birbirini tanıyan küçük gruplar; çoğu nişancı oyunu ustası değil, molada tek maç oynuyor. [varsayım: kullanıcının anlattığı grup]
- **Platform:** iPhone/Android tarayıcısı ve bilgisayar tarayıcısı; kurulum ve hesap yok.
- **Çekirdek döngü:** linke dokun → 5 saniyede sahada → gör, vur ya da vurul (ortanca ömür 8–16 sn) → neyle öldüğünü öğren → 2,6 sn sonra dön → maç sonu tekrar ve unvanlar → “Bir daha!”.

## Kararlar

| # | Karar | Gerekçe |
|---|---|---|
| 1 | Yayın yalnız onayla. Çalışma `claude/saha-v5` dalında birikir. | Yapım talimatı |
| 2 | Tek başına oynarken Duraklat dünyayı durdurur; telefonda uygulamadan çıkınca da durur. Arkadaşlarla maçta durmaz, bunu yazar. | Ölçüldü: 4 sn duraklatmada maç 4 sn ilerliyordu. [ölçüm] |
| 3 | Ayrı eğitim ekranı yok; ilk maçta sırayla beş altı tek cümlelik adım, yapınca geçer, 14 sn'de kendiliğinden ilerler. | Yaparak öğrenme. [kaynak] Önceden telefonda hiç ipucu yoktu. |
| 4 | Yeni oyuncuda “Dengeli” bot 0,8 yerine 0 ustalıkla başlar (0 Kolay, 1 Orta, 2 Zor); her maçtan sonra sonuca göre en çok 0,3 değişir. | Erken ölen geri dönmüyor. [kaynak] Acemi gibi oynatılan botla 12'şer maç: 0,8'de vuruş/ölüm 0,33, 0,3'te 0,42, 0'da 0,60; ilk vuruş 30, 28 ve 19. saniyede. [ölçüm] Bot gerçek aceminin yerini tutmaz. |
| 5 | Yeni oyuncuda varsayılan 2v2. Eskilerin seçimi korunur. | Bot maçında ölümler arası ortanca süre 1v1'de 7,1 sn, 2v2'de 2,9 sn (Liman). [ölçüm] Daha eğlenceli olduğu: [varsayım] |
| 6 | Ayar kaydının her alanı tür ve aralık denetiminden geçer. | Bozuk kayıtla “Botlarla oyna” hiç başlamıyordu. [ölçüm] |
| 7 | Lobi iki sütun, ayarlar ayrı sayfa ve dört grup. | Telefonda lobi 1617 noktaydı (4 ekran), 655'e indi. [ölçüm] |
| 8 | Her dokunma alanı en az 44×44 nokta. | Silah düğmeleri 32, menü 38 noktaydı. [ölçüm] |
| 9 | Göstergeler ve menü geniş ekranda orantılı büyür (en çok 2 kat). | 2560×1080'de yazılar 13 noktada kalıyordu. [ölçüm] |
| 10 | “Sesleri göster” seçeneği; varsayılan kapalı. | Duymayan ya da sessiz oynayan için. Açıkken üstünlük sağlayabilir, bu yüzden herkese açık bir seçenektir. [varsayım] |
| 11 | Haritada rakip beyaz çerçeveli baklava, arkadaş daire. | Kırmızı ile turuncu yeşil-körde Lab farkı 16; biçim renge bağlı değil. [ölçüm] Takım turuncusu ile mavisi her türde ≥ 108. |
| 12 | “Herkes tek”te yazı renkleri asker renkleriyle aynı. | Asker pembeyken yazı yeşildi. |
| 13 | Vuruş hissinin sayıları tek yerde (`HISLER`); `?his=b` ile ikinci takım denenir. Oyunu durduran duraksama (hit-stop) yok. | Çok kişili maçta zaman durdurulamaz; kamera ve ses kullanılır. [kaynak] Hangisi iyi: oyuncu testi karar verecek. |
| 14 | Oyun kaydı yalnız cihazda; oyuncu kendisi kopyalar. | Sunucu yok, KVKK yükü yok. Oyuncu testi ölçülerini verir. |
| 15 | Gizlilik sayfası ve “Kayıtlarımı sil”. | IP adresi kişisel veri sayılabilir ve doğrudan bağlantıda karşı tarafa ulaşır. [kaynak] |
| 16 | Doğuşta bakış yönü yandaki duvarı da hesaba katar. | Bir doğma yerinde görüşün %38'i 3 m içindeki duvardı, en çok %24'e indi. [ölçüm] |
| 17 | Gelir modeli: web portalında maç aralarında reklam payı. Ayrıntı [YAYIN.md](YAYIN.md). | [kaynak] |

## Eleştirmen turundan sonra

- **İsabet denetimi kuranda.** Hakem sunucu para ister; kuranın yaptığı denetim bedavadır ve misafirin uydurduğu isabeti keser. Dürüst oyuncunun isabetini yemek hileden daha kötü olduğu için pay geniştir: hedefin son 0,7 saniyesine bakılır. [ölçüm] 0 haksız ret.
- **Asker yakından doğal, uzaktan takım renginde.** Yalnız doğal kumaş denendi: Fabrika'da zor seçilen görüşler %10'dan %35'e çıktı. [ölçüm] Kumaş 4–12 metre arasında takım rengine döner.
- **“Vuruş” yerine “Öldürme”.** Birbirini görmeyen iki eleştirmen de sözü isabetle karıştırdı. [deney]
- **Kalite kendiliğinden geri çıkar.** Kademe düşürmek kareyi hızlandırmıyorsa sorun ekran kartı değildir; bulanıklık boşuna olur. [ölçüm]

## 3. tur

- **Üçüncü harita: Kasaba.** İkinci eleştirmen iki haritanın birkaç akşamda tükeneceğini yazdı. Yakın çatışma boşluğunu doldurur; yerleşimi ve görüntüsü özgündür. Ölçüt: rakip yarıdan görünen doğma %0, bakış ortancası en çok 11,5 m, çıkmaz yok. İlk çizim ölçütü tutmadı (14,0 m, %2,3), kemerli duvarlarla bölündü. [ölçüm] 10,7 m, %0.
- **Kapılar 1 m'lik yol karesinin ortasında.** Botlar kapı kareye denk gelmeyince eve hiç girmiyordu. [ölçüm] Evlerde bulunma %0 → %5.
- **Pompalı.** Eşit botlarla her haritada en zayıftı. Menzil düşüşü yumuşadı (0,6 → 0,7), tam hasar 6,5 m'ye çıktı, yürüyüş %5 hızlandı; bot artık yaklaşır. Liman'da hâlâ zayıf (0,57): uzun bakışlı haritada böyle olması beklenir, ikinci silahla taşınır. [ölçüm]
- **Asker giydirildi.** Bacak ve kol en az kumaş kalınlığında, bot ve saç ayrı, yelek dokuma ve cepli. İsabet kutuları değişmedi.
- **Lobide kendi askerin durur, harita resimle seçilir.** Tek kare çizilir, pil harcamaz.
- **Üçüncü eleştirmenin (7,4) bulguları kapatıldı.** Ad ve işaretler düğmelerin üstüne binmez [ölçüm: 32.000 yerleşimde çakışma 0]; menüde klavye odağı kaybolmaz [14 seçimde 0]; menü büyütülebilir; yazı karşıtlığı en az 6,3:1.
- **Makineli yakının silahı.** Hasar 21 → 25, düşüş 0,87 → 0,76. [benzetim] 3–8 m'de tüfekten %16–26 hızlı öldürür, 10 m'den sonra yavaştır.
- **Kuran donarsa devir.** Maçta kopma eşiği 9 → 5 sn, bekleme 3 → 1,8 sn. [ölçüm] 7,9 sn. Eleştirmenin 6 sn'lik ölçütü tutmadı: daha kısa eşik telefon ağındaki kısa takılmaları kopma sayar. [varsayım]
- **Kafa isabeti iddiası.** Mermi ucu hedefin kafasına yakın değilse gövde sayılır. Yeri de uyduran birini durdurmaz; bunun için sunucu gerekir.
- **Ustalık ve sekiz hedef.** Ödülü, süresi ve kilidi yoktur; bütün silahlar açık kalır. Günlük görev eklenmedi: geri dönmeye zorlayan düzenek istemiyoruz.

## 4. tur

- **Maç, harita herkeste hazır olunca başlar.** Dördüncü eleştirmen yavaş ağda görünmeyen duvarlara çarpıldığını buldu. Yükleme bitene kadar süre işlemez, kimse doğmaz; 20 saniyede hazır olmayan misafir beklenmez, haritası inince doğar.
- **Oda ekranında önce insanlar.** Katılan ad ve sesle duyurulur.
- **Maç sonunda harita oyu ve oda galibiyetleri.** Lobiye dönmeden devam edilir. Eşitlikte şimdiki harita kalır.
- **Tek başına modlarda doğma.** Sahanın 40 rastgele yerinden, görülmeyen ve uzak olanı seçilir.
- **Tüfek uzakta zayıflar.** 18 m'ye kadar tam hasar, 30 m'de kafadan tek mermi öldürmez; o mesafe Keskin'indir.
- **Silahlar inceltildi (yapim/silah.py).** Kenar yuvarlama, aşınmış metal, işçilik ve parmaklı eldiven yalnız birinci şahıs görüntüsündedir; askerlerin elindekiler hafif kalır.
- **Yapılmadı:** İngilizce arayüz (7. turda eklendi), ücretli aktarma sunucusu (para kararı oyun sahibinin).

## 6. tur

- **Kurallar baskı kurmaz.** Haftanın kuralı yalnız öne çıkarılır; öbürleri de her zaman seçilebilir, ödülü ve süresi yoktur (NOTLAR §10).
- **Koşuda silah sabit (Tüfek ve Tabanca).** Kayıtlar ancak böyle karşılaştırılır. Altın süresi parkur boyundan hesaplanır; insanla denenmedi, **varsayım**.
- **Meydan okuma linkte taşınır.** Hayalet adresin # kısmındadır, hiçbir sunucuya gitmez. Kayıt hileye karşı korunmaz, arkadaş arasıdır.
- **Gar kış ışığındadır.** Kar zemini takım renklerini öbür haritalardan daha belirgin gösterir. Bölge yerleri vagondan perona alındı: doğar doğmaz ölme payı %19,6'dan %13,5'e indi.
- **Kulaklık için 3B ses ayarlardan açılır, kapalı gelir.** Hoparlörde yön bilgisini bozar.
- **`window.SAHA` yalnız denemede açılır.** Konsoldan can ve konum değiştirmeyi zorlaştırır; kuranı yine denetlemez.

## 7. tur

- **İngilizce ayrı dosyada (`en.js`), yalnız seçilince iner.** Oyunun kodu Türkçe metinle çalışır, çeviri ekrana yazılırken yapılır. Tarayıcı diline göre kendiliğinden değişmez: iş bilgisayarları çoğu kez İngilizcedir.
- **Doğuş koruması 1,5 saniyede kaldı.** 2 saniye denendi, erken ölümü azaltmadı; siper azalttı.
- **Yeni hareket (tırmanma, duvardan sekme) eklenmedi.** Haritaların siper ve yükseklikleri bugünkü zıplamaya göre ölçüldü; konteynere çıkılması bu dengeyi bozar.

## 8. tur

- **Küçük harita iki takımda da aynı yönde.** Yer adları yön söylüyor (Doğu, Batı); arkadaşlar arasında aynı ad aynı yeri göstermeli.
- **Ağır hızlandırıldı (dakikada 560 yerine 680 mermi), hasarı artırılmadı.** Hasar 34 olsaydı üç mermide öldürür ve bütün silahları geçerdi. Yavaş taşınması ve geç nişan alması bedeli olarak kaldı.
- **Duvar resimleri soluk ve yarı saydam.** Önünde duran asker seçilmeli.
- **Yeni silah eklenince `yapim/atesle.cjs` çalıştırılır.** Kural testleri görüntü tablolarındaki eksik değeri göremez.

## 9. tur

- **Takım renkleri ayarlanmıyor.** Turuncu ve mavi, renk körlüğünün yaygın türlerinde ayrılan bir çift; arkadaşların aynı takımdan aynı renkle söz etmesi de gerekiyor.
- **Haftalık koşuda ödül kilidi, sayaç ya da kaçırma uyarısı yok.** Dönmek isteyene yeni bir parkur var, dönmeyen bir şey yitirmez.
- **"Herkes tek" doğması değişmedi.** Altı kişi küçük sahada saniyeler arayla ölüyor; doğma puanını ağırlaştırmak erken ölümü azaltmadı.

## 10. tur: eller ve beden

- **Eller elle çizilmedi, gerçek insan modelinden alındı.** MakeHuman (CC0) elinin kendi parmak eklemleri var. `yapim/el/coz.py` parmakları silahın yüzeyine değene kadar kapatır; her silahın kendi kavraması vardır. Tüfek sol elde Ağır'ın kavramasını kullanır (aynı kundak).
- **İşaret parmağı tetikte.** Ateşte sıkılır, beklerken gevşer. Bomba kavraması şarjör değiştirirken de kullanılır.
- **Kol gerçek boyunda (0,53 m), bilek ayrı eklem.** Eskiden kol avucun içinde bitiyordu.
- **Duruş yarım dönük:** sol omuz ve sol ayak önde, dipçik sağ omuzda, baş nişangâha eğik. Yürürken topuk basar, burun iter.
- **İsabet bölgeleri aynı eklemlerden çıkar, ellere ayrı bölge eklendi.** Ölçüm: çizilen el köşelerinin 3 cm'den çok dışta kalanı %1 (bölge eklenmeden %38).
- **Bıçağın sapı 6 cm'den 3 cm'ye indi.** Hiçbir el 6 cm'lik sapı kavrayamıyordu.
- **Yeni silah eklenince** `coz.py` ve `yaz.py` çalıştırılır, bilek yerleri `oyun.js` içindeki `SAG`/`SOL` tablolarına yazılır.

## 11. tur: bağlantı ve akıcılık

- **Pakete gönderimin değil hesabın saati yazılır.** Oyun sabit adımla yürür; gönderim saati yazılınca konum ile zaman birbirini tutmuyor, rakip titriyordu.
- **Rakibin saati hiç geri gitmez** (`hal.js`). Geciken bir paket eskiden rakibi geri sıçratıyordu; şimdi oynatma en çok %15 hızlanır, %12 yavaşlar.
- **Her konum paketi bir öncekini de taşır, konumlar ikili biçimdedir.** Kayıp bir sonraki pakette dolar. Bedeli: üç kişide kuranın yüklemesi 58'den 64 KB/s'ye çıktı.
- **Kesin olaylar (vuruş, ölüm, doğma) numaralı ve üç kopyadır:** biri kesin, ikisi hızlı kanaldan. İlk gelen işlenir, yinelenen atılır.
- **Yol 1,2 saniye susarsa arkada yenisi açılır,** eskisi canlanırsa vazgeçilir. Karşıya vardığı bilinmeyen olaylar yeni yoldan yinelenir.
- **Doğrudan yol 3,5 saniyede açılmazsa yedekten girilir** (eskiden 8), doğrudan yol arkada denenmeye devam eder.
- **Varsayım:** ağ koşulları (ev, wifi, mobil, kötü) yapay kablodur; gerçek operatör ve şirket ağı ölçülmedi.

## 12. tur: vuruş, hasar, tepme

- **Atış hızı yazan hızdır.** Bekleme 1/60 saniyelik adıma yuvarlanıyordu (Tüfek 600 yerine 514, Makineli 850 yerine 720). Artık süre sonraki mermiye sayılır.
- **İsabet bölgeleri çizilen askere sayısal olarak oturtuldu.** 4 görünüş, 5 duruş, 8 yön. Görülüp vurulamayan yere, boşlukta vurulan yerden 1,7 kat ağırlık verildi. Bölgeler görünüşe göre değişmez, çanta da herkeste aynıdır.
- **Kamera vurulunca yukarı aşağı oynamaz,** yana yatar ve silah sarsılır. Nişangâh her an merminin yönünü gösterir; kırmızı nokta da silah tepse bile o yönde kalır.
- **Tepme deseni şarjörle baştan başlar,** tetik basılı kalsa da bakış şarjör değişirken geri iner.
- **Silah değiştirip dönmek kurma süresini kısaltmaz.** Keskin 0,73 saniyede bir ateş edebiliyordu.
- **Köşe isabetinde hedefin 0,7 saniyelik izi gerçekten kullanılır.** Eskiden insan oyuncuda 0,3 saniyeye düşüyordu.

## 13. tur: ses, nesneler, silah ve bomba görünümü

- **Sesler gerçek kayıttan gelir:** adım, koşu, şarjör, bomba, çarpma ve ortam için CC0 Freesound kayıtları (KAYNAK-SES.md). Oyundan alınmış olabilecek kayıtlar kullanılmadı.
- **Şarjör sesi animasyonun anına oturur:** çıkarma, takma ve kurma ayrı kayıttır. Ortam sesi rakip adımının altında tutulur.
- **Vagonun altı gerçek alt takımdır.** Gövde kutusu 1 metreden başlar, altta dar ve görünmez bir gövde kalır. Çarpışma değiştiği için bağlantı sürümü 15 oldu; eski sayfa yenilenmeden odaya giremez.
- **Sandık kuşakları 2,8 cm öne çıkar, beton siperlerin köşesi pahlıdır.** Çarpışma kutusu aynıdır (süsün sınırı 3 cm).
- **Teçhizatın yakın tonu kısıldı, uzakta takım rengine döner.** 12 metrede arka plandan farkı eskisiyle eşit ölçüldü.
- **Patlama önceden hesaplanmış 16 karedir.** Hacim benzetimi telefonda çalıştırılamaz, resim olarak ucuzdur.
- **Yeni efekt yığılmadı.** Araştırmada başarıya bağlı geri bildirim keyfi artırıyor, aşırısı beceri hissini düşürüyor. Yalnız bilgi veren bir işaret eklendi: şarjörün son beşte birinde mekanizma sesi. Keyfi artırdığı ölçülmedi (varsayım).
