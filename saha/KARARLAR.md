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

## 14. tur: elit paket (ayrıntı ELIT-PLAN.md)

- **Bot yalnız gördüğünü ve duyduğunu bilir.** Ateşi 45, koşuyu 16, yürüyüşü 9 metreden duyar; çömelen duyulmaz. Kolay bot geç tepki verir ve dolanmaz, böylece seviye zorlaşmaz.
- **Botlar arkadaşına söyler, oyuncuya da işaretler.** Takım arkadaşı bot, görmediğin rakibi en çok 8 saniyede bir gösterir.
- **Işık katmanı yalnız en üst kalitededir ve yavaşlayınca ilk o kapanır.** Karartma, bulanıklık ve kumlanma yok: okunurluk önce gelir.
- **Canlı köşe gölgesi eklenmedi.** Durağan köşelerin gölgesi ışık haritasında zaten var; ek kare süresi yalnız askerlerin dibinde fark yaratırdı.
- **Ses açıklıktan dolaşır.** Duyulan yön, sesin geçtiği son köşedir. Yol çok uzunsa duvar arkası boğuk kalır.
- **Derece ya da lig eklenmedi.** Yabancıyla eşleşme yokken sıralama yalnız arkadaşları küstürür. Yerine kendi geçmişiyle kıyas ve tek somut öneri kondu. Öğreticiliği varsayım.
- **Takım dengeleme düğmeye basınca olur,** gizli değildir; yalnız o odadaki maçları kullanır ve kayıt tutmaz.
- **Bağlantı sürümü 16.** Yürüyüş ve isabet bölgeleri değişti; eski sayfa yenilenmeden odaya giremez.

## 15. tur: lobi, takım seçimi, ana sayfa

- **Herkes kendi takımını seçer.** Önce yalnız odayı kuran değiştirebiliyordu. Misafir `takim` isteği yollar, kuran denetler: yalnız lobide, takımlı modda, karşı takımda yer varsa. Maç sürerken değişmez, çünkü kazanan tarafa geçmek maçı bozar. Kuran kişi dolu takıma birini geçirirse oranın son oyuncusuyla yer değiştirir. Ölçüt: iki tarayıcıda misafir ve kuran geçebilsin, geçersiz istek yok sayılsın. Sonuç: geçti (`yapim/lobi.cjs`).
- **Lobi haritanın içinde.** Odadakiler seçilen haritada adlarıyla durur; ayarlar solda tek kartta, başlat düğmesi hep görünür. Neden: eski lobi oyunun görüntüsünü göstermiyor, düğme yığını gibi duruyordu.
- **Dik telefonda lobi ve sonuç düz durur**, yalnız maç yan döner.
- **Lobi görüntüsü durağandır**, bu yüzden zayıf makinede de tam çözünürlükte üç kare çizilir ve durur.
- **Sabit alt çubuk tam opak değildir.** Tam opakken Chromium tuvalin üst kısmını çizmiyordu (ekran görüntüsünde ölçüldü).
- **Saha kapağı oyunun kendi motoruyla çizilir** (`yapim/kapak.cjs`), eski modelin görseli kaldırıldı.

## 16. tur: bomba kurma modu, 5v5, çok oda

- **Bomba kurma modu (`kurma.js`).** Saldıran A ya da B alanına bomba kurar (3 sn), savunan imha eder (7 sn), bomba 35 saniyede patlar. Tur 90 saniye, turda yeniden doğma yok, 6 tur alan kazanır, 5 turdan sonra taraflar değişir, 11. turun tarafı kurayla belirlenir. Yalnız 3v3 ve 5v5.
- **Silah satın alma ve dereceli sıra yok.** Para sistemi turu uzatır ve geride kalanı ezer; derece için yabancıyla eşleşme gerekir.
- **Tarafların adı “saldıran” ve “savunan”.** Gerçek dünyadaki gruplara gönderme yok.
- **Alanların yeri benzetimle seçildi.** Bot maçlarında saldıranın kazandığı tur payı, 70'er tur, hata payı yaklaşık ±%12: 5v5 Liman %56, Fabrika %59, Kasaba %53, Gar %56; 3v3 Liman %57, Fabrika %60, Kasaba %47, Gar %60. İnsan maçıyla doğrulanmadı (varsayım).
- **Vurulan, arkadaşının gözünden izler.** Serbest kamera yok: rakibin yerini takıma söyletirdi.
- **Geç gelen sıradaki turu bekler, ayrılanın yerine geçen bot canını, yerini ve bombasını alır.** Böylece tur ortasında denge bozulmaz.
- **Altı kişiyi aşan odada konum saniyede en çok 30 kez gider**, her misafire kendi konumu yollanmaz. Kuranın yükü 2,7'den 1,24 Mbit/sn'ye indi (3v3: 1,0). Sınır kareye değil zamana bağlıdır: ilk denemede yavaş kuran 14 paket/sn yolluyordu, düzeltildi ve 28 oldu.
- **Ekranda olmayan asker çizilmez** (5 metreden yakınlar hariç, gölgeleri görünebilir). Tek ölçümde 5v5 çizim çağrısı 3v3'ün üstüne çıkmadı.
- **Oda duyuruları seyrekleşti:** maçta 12 saniyede bir. 8 oda ve 80 kişide oda başına saniyede 0,06 aktarıcı mesajı.
- **Saha bağlantı sürümü 17, Derbi 16'da kaldı.** İki oyun `ag.js` dosyasını paylaşır, sürümü oyun verir.

## 17. tur: 9. eleştirmenin 15 bulgusu (8,1)

- **Tur başında orta hattı 8 saniye duman kapatır.** Uzun koridorda iki taraf 2,8–5 saniyede birbirini vuruyor, tur başlamadan çözülüyordu. Yalnız bekleme yerlerini taşımak yetmedi (4,0–6,7 sn). Dumanla 5v5'te ilk ölümün ortancası 14,5–21,7 saniye oldu (ölçüt en az 8, geçti). Mermi dumandan geçer, bot görmez.
- **Saldıran botlar kendi yarısında, karşıdan en az görünen yerde toplanır.** Savunan birden çok rakip görünce öteki alandan herkes gelir.
- **Fabrika ve Gar'da alanlar taşındı.** 300'er tur, 5v5, saldıranın payı: Liman %54, Fabrika %56, Kasaba %50, Gar %61 (hata payı yaklaşık ±%6). Ölçüt %45–55 idi: Liman ve Kasaba geçti, Fabrika sınırda, **Gar geçmedi**. Gar'da on beş kadar yerleşim denendi, güvenle daha iyisi çıkmadı. 3v3 (150 tur): 55, 58, 52, 59. Taraflar maç içinde değiştiği için fark iki takıma da işler. 16. turdaki sayılar 70 turluktu ve Liman ile Gar'ı düşük göstermişti.
- **Bomba bırakılır:** T tuşu, telefonda düğmeyi basılı tutmak, oyun kolunda aşağı yön. Bırakan 2 metre uzaklaşmadan geri alamaz. 15 saniye kıpırdamayan oyuncunun bombası, yaşayan arkadaşı varsa düşer: tek kişi turu kilitleyemesin.
- **Kuran değişince kalan süre korunur.** Eskiden baştan başlıyordu. Gerçek odada 23,0 saniyeden 7 saniyelik devirle 16,3'e indi.
- **Savunana bombayı kimin taşıdığı gönderilmez.** Savunan biri kuran olursa saldıranlar söyler; 4 saniye söyleyen olmazsa bir saldırana verilir. Rakip konumları hâlâ gönderiliyor; onu süzmek ayrı bir iştir.
- **İmha için bombayı görmek gerekir,** duvar arkasından olmaz.
- **Bot takım arkadaşları bomba modunda takım başına 8 saniyede bir işaret koyar.** Bot başına olunca duvar arkası sürekli görünüyordu.
- **10 kişilik “herkes tek” ve silah yarışında doğuş koruması 1,2 saniye uzadı** (ateş edince biter). İlk 3 saniyede ölüm %7–17'den %0–4'e indi. Düşüşün bir kısmı doğrudan korumanın süresinden gelir.
- **Küçük ekranda** öldürme satırları skorun altına indi, kurma çubuğu düğmeye değmiyor, ölünce kullanılmayan düğmeler gizleniyor. 10 kişilik listede takım değiştirme tek simge.
- **Taşıyanın sırtında bomba görünür** (yalnız takımına), kurarken silah iner.
- **Bağlantı sürümü 18:** alan yerleri ve kurallar değişti, eski sayfa yenilenmeden odaya giremez.
- **Duman iki katmandır.** Üç katman kareyi %15 yavaşlatıyordu; iki katman yaklaşık %10, yalnız 8 saniye (ekran kartsız ölçüm).

## 18. tur: Kervan, bomba moduna özel büyük harita

Kaynak uyarısı: aşağıdaki sayfaların kendisi bu ortamdan açılamadı, sayılar arama sonuçlarındaki özetlerden alındı.

- **Yeni harita, eskilere dokunulmadı.** 64 × 72 metre (ötekiler 36 × 48). Üç yol: doğuda Uzun yol, ortada Han kapısı, batıda üstü örtülü Mahzen. Dust 2'den alınan yalnız iskelettir (üç yol, iki alan, ortadan ikisine geçiş); yerleşim, ad ve görünüm bizimdir.
- **Yalnız bomba modunda seçilir.** O moda geçince kendiliğinden gelir, moddan çıkınca önceki harita döner. Koşu, atış alanı, rozetler ve öteki modlar dört genel haritada kalır.
- **Süreler oranlandı, kopyalanmadı.** Dust 2'de saldıran A'ya yaklaşık 16 sn, savunan 3,4 sn, A'dan B'ye 10,7 sn ([csbepro](https://csbepro.com/counter-strike-2/dust-2/)). Bizde koşu daha hızlı, tur daha kısa; 0,65–0,78 ile çarpıldı. Harita yapımcılarının kuralı da savunanın yarı sürede varmasıdır ([mapcore](https://www.mapcore.org/topic/17880-de_summer-wip/)).

| Ölçüt (`yapim/kervan.mjs`) | Hedef | Sonuç |
|---|---|---|
| Savunan alana varış | 2,6–5,5 sn | iki alan da 3,4 |
| Saldıran alana varış, yol başına | 8–13 sn | 8,8–11,4 |
| İki alanın en kısa yolu farkı | en çok 1,2 sn | 1,0 |
| A–B geçişi | 4,5–8 sn | 5,0 (ilk hedef 6–10 idi, tutmadı; savunanın arka geçidi bilerek kısa bırakıldı ve hedef değiştirildi) |
| En erken temas | 3–8 sn | 3,4 |
| En uzun bakış | 30–48 m | 42 |
| En yakın siper, karelerin %95'i | en çok 4 m | 3,5 |
| Rakip doğma yerini 4 sn içinde gören yer | 0 | 0 |

- **Denge botlarla ölçüldü.** Saldıranın payı: 5v5 %55,0 (1.000 tur), 3v3 %53–54 (2.000 tur), hata payı ±%2–3. Hedef %45–55. A ve B hemen hemen eşit. Taraflar maçta değiştiği için takımlar zaten eşit koşulda oynar. İnsanla doğrulanmadı (varsayım).
- **Dengeyi bozan iki şey bulundu.** Alan girişlerindeki siper saldıranı kolluyordu; söküldü (B'de %62'den %54'e). Savunan bot koşanları duymuyor ve yardıma tek tek geliyordu; artık iki kişinin koşusunu 16 metreden duyar, yardımcılar arkada buluşup birlikte girer. Bomba ve kurma süresini değiştirmenin belirgin etkisi olmadı, süreler aynı kaldı.
- **Yayındaki hata:** bomba modu her haritada Liman'ın doğma yerlerini kullanıyordu. Düzeltildi. Eski haritalar yeniden ölçüldü (250 tur, ±%6, saldıranın payı 5v5 / 3v3): Liman 54/51, Fabrika 52/47, Kasaba 47/48, Gar 46/60. Gar 3v3 hedefin dışında; iki kişi sayısında da 250 turun 14'ünde ilk ölüm 5 saniyeden erken.
- **Rakip görünümü.** 2017'de Dust 2 de oyuncu seçilsin diye aydınlatılıp sadeleştirildi ([gamedeveloper](https://www.gamedeveloper.com)). Göz hizasında düz ve açık taş var, süs 2,7 metrenin üstünde. Renk farkı (`yapim/secilme.cjs`, 40'ar örnek, ΔE ortancası): Kervan 42,5, Liman 39,3, Kasaba 38,7, Gar 38,6; 10'un altında örnek yok. Turuncu asker (38,9) maviden (49,0) zor seçilir; taraf değişimi bunu gidermez, çünkü renk takımındır.
- **Mahzen aydınlatıldı.** İlk ışık hesabında karanlıktı; dört ışık bacası açıldı, lambalar güçlendirildi.
- **Yön bulma.** A tarafında üst kuşak yeşil çini, B tarafında tuğla kırmızısı; duvarda ve yerde harf, kuzeyde kule, güneyde kale.
- **Akıcılık.** Ekran kartsız, aynı ölçüm: Kervan 224 ms, Liman 206, Kasaba 215, Gar 250. En düşük kademede 84 (79–89). Ek indirme 121 KB; dokular ve ortam sesi Kasaba'nınkidir.
- **Yol hesabı.** Kervan'da 1.040 ms'den 155 ms'ye, öteki haritalarda 240–580'den 75–100'e indi; sonuç bire bir aynı. Maç başındaki takılmayı azaltır.
- **Damlara çıkılamaz.** “Ay yürüyüşü” kuralında sandıktan dama atlanabiliyordu, test yakaladı. Mermi ve bomba damın üstünden geçer.
- **Bağlantı sürümü 19:** eski sayfa bu haritayı tanımaz, yenilenmeden odaya giremez.

## 19. tur: bombanın sesi

Eskiden bip iki kısa yapay tondu; kurma ve imha aynı tıkı tekrarlıyordu; ışık ile bip ayrı hesaplandığı için birbirini tutmuyordu.

- **Aciliyeti sıklık taşır, perde destekler.** Uyarı sesi araştırmalarında aciliyet hissini en verimli artıran şey vuruş sıklığıdır, ardından perde gelir ([Hellier, Edworthy ve Dennis 1993](https://researchportal.plymouth.ac.uk/en/publications/improving-auditory-warning-design-quantifying-and-predicting-the-/), [Edworthy ve ark. 1991](https://researchportal.plymouth.ac.uk/en/publications/improving-auditory-warning-design-relationship-between-warning-so/); sayfalar açılamadı, arama özetinden). **Karar:** bip arası 1 saniyeden 0,1 saniyeye iner; perde 20, 10 ve 7 saniye kala basamak atlar.
- **Basamaklar bilgi taşır.** Yedi saniyenin altında imha yetişmez: bip o anda gerilimli çift sese döner, savunana “İmhaya süre yetmez, uzaklaşın” yazar. CS2'de de son on saniyenin ayrı sesi var ([strafe](https://www.strafe.com/news/read/counter-strike-c4-guide-placement-defusal-and-tactics/) ve sürüm notu özetleri). CS2'nin bip aralıkları yayımlanmış değil, bizimkiler kendi kararımız (varsayım).
- **Tek zaman listesi (`BIPLER`).** Ses, bombanın ışığı ve üstteki sürenin yanıp sönmesi aynı listeden gelir; bip kareye değil ses saatine göre dizilir, düşük kare hızında tempo bozulmaz. Işığı görmek duymayan oyuncuya da aynı bilgiyi verir.
- **Kurma 12, imha 17 adımdan oluşur.** Cırt, kapak, yedi tuş, şalter; kapak, vida, kablo çekme, pense, tel kesme, kıvılcım. Her adım kendi anında ve yapanın o andaki yerinden çalar. Bırakılan işin kalanı duyulmaz, onun yerine kapak sesi gelir: sahte imha işe yarar.
- **Gerilim katmanı.** Kalp 74'ten 164'e hızlanır, altında pes bir ses açılır, son on saniyede yaylılar sıkışır, patlamadan hemen önce her şey susar. Müzik ayarına bağlıdır, sıfırda yalnız bomba duyulur.
- **Patlama** kendi kaydını aldı; 26 metreden yakındaysan kulağın 2–4 saniye boğuk duyar.

| Ölçüt (`yapim/bomba-olc.cjs`, oyunun kendi motoru) | Hedef | Sonuç |
|---|---|---|
| Düzey her evrede artar | evet | −30, −28, −23, −21 dB |
| Patlamadan önceki sessizlik | en az 6 dB düşüş | 8 dB |
| Patlama son evreden yüksek | en az 6 dB | 9 dB |
| Müzik, adım bandında (300–4000 Hz) rakip adımının altında | en az 5 dB | 6 dB |

- **Denenip bırakılan:** ilk ayarda pes ses baştan en yüksek düzeydeydi (−14 dB): gerilim tırmanmıyor, patlama öne çıkmıyordu.
- **Bomba modeli:** kalan saniyeyi gösteren ekran, tuş takımı, kablolar, anten.
- **Bomba modu yalnız Kervan'da (kullanıcı kararı).** Moda geçilince harita kendiliğinden Kervan olur, başkası seçilemez; tek harita olduğu için maç sonunda harita oylaması çıkmaz. Öteki haritalarda tur başında orta hattı kapatan duman kodla birlikte kaldırıldı (duman bombası duruyor). Eski haritaların alan noktaları yalnız kural testlerinde kullanılır.
- **Gar 3v3** 750 turda %55 (±3,6): önceki %60, 250 turluk örneğin oynamasıydı. Haritaya dokunulmadı.
- **Boyut:** 309 KB, yalnız bomba modunda iner. Kulakla değerlendirme yapılamadı; ölçüldü (varsayım: iyi duyulur).

### Eleştirmenin 15 bulgusundan sonra (ilk puan 8,1)

- **Final artık yaşanıyor.** Botlarla oynanan 449 kurulu turun 2'sinde son on saniyeye varılmıştı, hiç patlama yoktu: savunma tükenince tur anında bitiyordu. Şimdi tur kesinleşir, bomba 10,5 saniyeye atlar, on saniye uyarısı ve hızlanan bipler duyulur, sonra patlar (ilk denemede 6 saniyeydi: bipler birden beş kat hızlanıyordu); puan bir kez yazılır, o patlamada ölmek karneye işlemez. 1.000'er turda kurulan turların %63–70'si son on saniyeyi yaşar.
- **Denge korundu:** Kervan 5v5 %52,5, 3v3 %54 saldıran (1.000'er tur, ±3,1).
- **Süreler (global örneklerle).** Patlama 35, kurma 3, imha 7 sn. CS2: 40 sn, 10 sn (setle 5), kurma yaklaşık 3 sn; Valorant: 45 sn, 7 sn, 4 sn. İmhanın patlamaya oranı bizde %20; CS2'de %25, Valorant'ta %16. Harita ve tur daha kısa olduğu için süreler de kısaldı, oran arada tutuldu.
- **Patlamanın kendi ses yolu var.** Telefon hoparlörü 200 Hz altını veremez; eski patlama 500 Hz üstünde tüfekle aynıydı. Gövde (150–900 Hz) ve çatlak (1–4 kHz) eklendi, öteki sesler 0,6 sn geri çekilir.
- **Eller seslerle aynı listeden oynar (`ADIM`).** Kurarken parmak o anda çalan tuşa basar, imhada kablolar ses anında kesilir.
- **Kervan:** oymalı ahşap Han kapısı, cumbalar, saksılı balkonlar, ipte çamaşır, tabelalar; A'nın ardında saat kulesi, B'nin ardında yel değirmeni. Hepsi 3,3 metrenin üstünde: göz hizası sade kalır.
- **Radar** bilgisayarda 180 piksel; yürünen yer açık, bina koyu, alanlar kendi renginde.

| Ölçüt | Önce | Sonra |
|---|---|---|
| Patlama kendi tüfeğimden yüksek (tüm bant / 500 Hz üstü) | – / 0 dB | 9 / 7 dB |
| Bip 53 m'de, duvar arkasında | −55 dB | −35 dB |
| Son on saniyeyi gören kurulu tur | %0,4 | %63–70 |

- **Yapılmayan:** sözlü telsiz sesleri (20. turda eklendi).

## 20. tur: boşlukta duran mermi, havada kalan kan, telsiz

- **Mermi görünmeyen engele çarpıyordu.** Neden: masa, raf, minibüs, turnike gibi eşyalar mermi için dolu bir kutuydu, çizimleri boşluklu. Çözüm: ekrandaki modelden ince mermi gövdesi çıkarıldı (`ince.js`, `yapim/ince.cjs`). Mermi, bomba, botların görüşü ve ses aynı gövdeyi kullanır; yürüyüş büyük kutuyla sürer (takılma olmasın). Harita kutuları değişirse `ince.cjs` yeniden çalıştırılmalıdır.
- **Kan havada kalıyordu.** Asıl neden: harita değişince eski haritanın kan izleri silinmiyor, mermi izleri ilk atışta geri geliyordu. İkinci neden: iz köşeden taşıyordu. İzler artık harita değişince silinir; köşedeki iz içeri kayar, sığmazsa küçülür.
- **Yanık izi** büyütülmüş mermi deliğiydi; ayrı bir is lekesi oldu. Patlama dumanı farklı boy ve koyulukta, toprak kolları dışa fışkırır.

| Ölçüt | Önce | Sonra |
|---|---|---|
| Boşlukta duran mermi (12 cm içinde görünen yüzey yok, `bosluk.cjs`) | Fabrika %7,13; Gar %0,17 | %0,04; 0 (5.000'er atış; öteki üç harita 0) |
| Harita değişince kalan eski kan izi (`iz.cjs`) | 40 | 0 |
| Köşeden taşan kan izi | Kervan %8,3; Gar %12,2 | %0; %0,8 (en çok Fabrika %2,2) |

- **Telsiz: 12 cümle, Türkçe ve İngilizce, iki takım sesi.** Arama sonucu: Freesound'da CC0 İngilizce birkaç kayıt var, ses ve dil bütünlüğü yok; Türkçe yok. OpenGameArt "Radio Soldier" CC BY-SA (paylaşım şartı), bomba cümlesi yok. Piper'ın Türkçe sesleri elendi: temel modeli yalnız araştırma için lisanslı veriyle eğitilmiş. Seçilen: Supertonic 3 (OpenRAIL-M, ticari kullanım serbest). 19. turdaki "makine sesi ucuzlatır" çekincesi telsiz süzgeciyle karşılandı; kulakla değerlendirilemedi (varsayım).
- **Ölçü:** her cümle süzgeçten sonra konuşma tanımayla geri okundu; Türkçede en düşük benzerlik 0,96, İngilizcede 0,88 ("defused" sözcüğü sesteşiyle yazıldı). Oyunda her an tam bir kez söylenir (`telsiz.cjs`), yakında rakip adımı varsa kısılır, Ayarlar'dan kapanır. Yalnız herkesin gördüğü ya da takımın bildiği şeyi söyler.
- **Yakın doku:** tek 77 KB'lık ayrıntı dokusu duvara, kumaşa ve deriye sekiz metreden yakında eklenir. Yazılımla çizimde kare süresi artışı %0–4; hafif kademede yok. Dokuyu yalnız yakında okuyan dallanma denendi, %30 yavaşlattı, bırakıldı.
- **Telefonda bomba haritası radarı** 100'den 118 piksele çıktı; düğmelere değmez.
- **Protokol 20:** mermi gövdesi değiştiği için eski sürümle aynı odaya girilmez.

## 21. tur: gerçek mermi fiziği, taranmış malzemeler, çalışan mekanizmalar

- **Mermi delme enerjiyle hesaplanır.** Eskiden tahta ve ince sac kalınlığa bakmadan aynı kaybı veriyordu. Şimdi her silahın namlu enerjisi (J) ve malzemede santimetre başına kaybı var; merminin gerçekten geçtiği yol ölçülür, eğik giren daha çok kaybeder, çıkışta en çok 1,5 derece sapar. Kalan hasar, kalan enerjinin payıdır. Beton, taş ve toprak durdurur. Değerler yayımlanmış atış denemelerinden (7,62×39 çam ve çelik sonuçları) ve CS'nin delme tablolarından kuruldu; betondaki 460 J/cm **varsayım**.
- **Mermi anında varır.** Haritalardaki uzaklıkta düşüş 1–3 cm; ayrı uçuş hesabı görünür fark vermez, ağda adaletsizlik getirir.

| Kalan hasar | Han kapısı (7 cm) | Tahta sandık | İki sandık |
|---|---|---|---|
| Tüfek | %85 | %70 | %41 |
| Keskin | %92 | %84 | %68 |
| Tabanca | %61 | %21 | geçmez |
| Pompalı | %33 | geçmez | geçmez |

- **Han kapısı** iki kanatlı, gerçekten yarı açık. Yan duvarlar 1,9 metreden başlar, kapının kenarından geçilmez; kanatlar mermi geçirir. Kervan'da kurma 3v3 %50, 5v5 %58 (hedef %45–60).
- **Yüzeyler taranmış:** taş, sıva, parke, beton, sac, tahta, kiremit, kapı ve Fabrika'nın zeminleri gerçek yüzey taraması (renk, normal, pürüz). Yerleşim kutuları değişmedi, eski ortalama renk korundu; rakip seçilirliği bu yüzden bozulmaz.
- **Silah:** çelik, ceviz ve polimer üç yönden sarılır, doku uzamaz; parça köşelerinde hesaplanmış gölge var. Asker kumaşında taranmış dokuma, yakında doğal renk; 8 metreden uzakta takım rengi aynı.
- **Hareket:** tetik ayrı parça, parmakla döner ve bırakılır. Şarjör önden kurtulup yatarak çıkar, yerine oturunca avuç vurur; tüfek ve makinelide kurma kolu çekilip bırakılır. Bombada on tuş ayrı ayrı 4 mm iner, işaret parmağı tuşun üstüne oturur; imhada pense avuçta, sapları keserken kapanır. Süreler değişmedi.
- **Protokol 21:** kapı ve delme kuralı değiştiği için eski sürümle aynı odaya girilmez.
- **Kare süresi** (ekran kartsız, yazılımla çizim, en yüksek kademe, 9 asker; önce → sonra): Liman 218 → 230, Kasaba 225 → 252, Gar 260 → 288, Kervan 244 → 258 ms (%6–12). En hafif kademe 79–95 ms. Gerçek ekran kartı ve telefonda ölçülmedi; yavaş cihazda oyun kademeyi kendisi düşürür.

## 22. tur: çekirdek'in insanı Saha'da

- **Karar:** çekirdek'teki karakter Saha'ya WebGL ağı olarak taşındı, WebGPU bağımlılığı alınmadı: Saha her telefonda açılmalı. İki iskelet aynı MakeHuman iskeletinden geldiği için yalnız ağırlıklar eşlendi. İsabet bölgesi, hareket, silah tutuşu ve protokol değişmedi.
- **Dört yüz:** ana yüz çekirdek'inki; ötekiler MakeHuman yüz hedeflerinden 84 KB'lık kayma ızgarasıyla türer (deri, göz, saç birlikte kayar). Piyade'nin başı açık, ötekilerde bere, kep, miğfer sürer. Gözlük artık yüzü saran cam; yeni oyuncuda gözlüksüz başlar.
- **Takım rengi:** yelek yakında daha doygunsuz, uzakta kural aynı. Rakip ile çevresinin renk farkı (ΔE ortanca, 40 örnek, önce → sonra): Liman 39,8 → 39,3, Kasaba 39,7 → 39,0; 10'un altında örnek yok.
- **Yük:** tel tel saç yalnız en yakın iki askerde ve düz kademede hiç yok; teller gölgeye çizilmez. Sekiz askerli kare (yazılımsal çizim, tek ölçüm, yalnız kıyas; önce → sonra): 3 m 248 → 305, 8 m 162 → 181, 20 m 103 → 120 ms; düz kademede 87 → 99, 62 → 71, 39 → 48 ms. Gerçek ekran kartında ölçülmedi.
- **İndirme:** 909 KB yerine 1.432 KB. Yeni dosyalardan biri inmezse ya da tarayıcı gzip açamazsa eski asker (kisi.bin) yüklenir; bu yüzden o dosya silinmez.
- **Üretim sırası** (yapim/insan): yuzler.py, doku.py, kivrim.py, donustur.mjs, donanim.mjs. Kaynak: cekirdek/yapim/insan.py'nin ara dosyaları. Hız kıyası: hiz.cjs.
- **Vagon zemini siyah görünüyordu** (oyuncu bildirdi): şasi kutusunun üstü döşemeyle aynı yükseklikteydi (0,30 m), ekran kartı ikisini karıştırıyordu. Şasi 4 cm indi, tekerleğin döşemeden taşan üstü kesildi. `yapim/cakisik.cjs` beş haritanın zemininde bu hatayı arar: vagonlarda 180 nokta → 0.

## 23. tur: beden oyuna tepki verir

| Karar | Neden | Ölçü |
|---|---|---|
| Çekirdek'teki beden denklemleri `biyo.js` olarak Saha'ya geldi; koşma, çömelme, zıplama, iniş, ateş, şarjör, nişan, vurulma, yakın mermi, patlama, göz bombası, bomba atma ve ölüm tetikler | Yüzler donuktu; oyuncu ayar değil, tepki görmeli | 7 yeni test; 38 sn 3v3 maçta 123 atış, 103 irkilme, 34 vurulma tepkisi, bozuk sayı yok |
| Yalnız görüntü ve kişinin kendi sesi; nişan, hız, hasar ve isabet bölgesi değişmez | Rastgele titreyen nişan haksızlık hissi verir. Kendi silahın bedenle oynamaz | Omuz en çok 2,2 cm, baş en çok 1,4 cm oynar |
| Ağdan ek veri gitmez, herkes gördüğü olaydan hesaplar | Bant genişliği ve hile yüzeyi büyümesin | 10 beden kare başına 0,02 ms |
| Yüz kasları on kanal, ayrı dosyada (`mimik.bin.gz`, 37 KB); inmezse yüz donuk kalır, oyun açılır | İki yakın düzeyde oynar (14 m'ye kadar), uzakta yük yok | Yazılımsal çizimde kare farkı 3 m'de 280 → 299 ms, 20 m'de değişmedi |
| Kapak göz küresinin üstünden kayar, kapak bölgesi seyreltilmez, kirpik dibindeki deriyle iner; ağızda diş ve dil var | Kapak küreye giriyor, açık ağızda ten görünüyordu | Yakın görüntüyle denetlendi |

Varsayım: can kaybının kan kaybına oranı (%30), acı ve irkilme sürelerinin eğrisi, güç yüzü. Gerçek ekran kartında ve telefonda hız ölçülmedi. Ses kulakla dinlenmedi.

**Düzeltme:** El titremesi (8-12 Hz) silahtan çıkarıldı. Oyuncu "sürekli titreme var" dedi; ölçümde silah gergin anda kare başına 8 mrad'a kadar sıçrıyordu, çıkarınca 0 (`yapim/titre.cjs`). İkinci kaynak: peş peşe irkilme yarıda kesilip baştan başlıyordu (tek karede 20 mrad); artık yumuşak sönüyor, silahta en çok 1,4 mrad. Oyuncu yine "dururken bile titriyor" dedi: soluk silahı ekranda 3,5 piksel kaydırıyor, kenarlar kıpırdıyordu (karede 284 piksel; silah gizliyken 56). Soluk ve irkilme de silahtan çıkarıldı, dururken silah tam sabit (`yapim/piksel.cjs`). Beden tepkileri diğer askerlerde ve seste sürüyor.

## 24. tur: çekirdek'in son karakteri Saha'da

Oyuncu "çekirdekteki karakter çok daha iyi, iyi aktarılmamış" dedi. Neden: Saha'nın insanı çekirdek'in eski kaynağından üretilmişti.

| Karar | Neden | Ölçü |
|---|---|---|
| Baş, saç, kaş, kirpik ve bot çekirdek'in son kaynağından yeniden üretildi; deri rengi fotoğraf dokusundan, ten farkı üstüne hesaplanır | Boyama ten plastik duruyordu | Yakın görüntüyle denetlendi |
| Öteki üç yüzün farkı büyütüldü | Dördü aynı kişi gibiydi | En büyük kayma 13 / 47 / 48 mm |
| Gömlek, pantolon ve botta dikiş, cep, bağcık; yelekte taşıyıcı şerit | Düz yüzey oyuncak gibi | Yalnız yakında çizilir, uzak takım rengi kuralı değişmedi |
| Zırhlı'nın çene koruması yüzü saran kabuk oldu | Burun içinden çıkıyordu | Yakın görüntüyle denetlendi |
| Kaymada arka diz altta katlı, ön bacak uzanır | Asker havada oturuyordu | Diz ve topuk yerde (test). Yalnız bacağın isabet bölgesi değişti |
| Duran askerin ayağı yere iner | Yarım kalan adımın yüksekliği durunca kalıyordu | 5 cm → 0 (test) |
| Gölge payı daraltıldı, ayak altına temas gölgesi kondu | Gölge ayaktan kopuktu, asker havada görünüyordu | Yakın görüntüyle denetlendi |

**Yük** (sekiz asker, yazılımsal çizim, tek ölçüm, yalnız kıyas; bütün kare, önce → sonra): 3 m 296 → 317, 8 m 162 → 162, 20 m 103 → 104 ms; düz kademe 90 → 93, 70 → 70, 38 → 38. **İndirme:** insan dosyaları 1,46 MB yerine 2,08 MB.

**Lisans:** yüz taraması CC BY 3.0; ad "Emeği geçenler" sayfasında durmalı. Varsayım: gerçek ekran kartında ve telefonda oran benzer; ölçülmedi.

## 25. tur: çekirdek'in donanımı ve son yüzü Saha'da

Oyuncu "çalıştığın kıyafetleri, yüzleri, her şeyi canlı oyuna aktar" dedi. Beden 24. turda gelmişti; yelek, miğfer ve eldiven hâlâ Saha'nın eski, elle çizilmiş parçalarıydı.

| Karar | Neden | Ölçü |
|---|---|---|
| Yelek, cepler, kemer, miğfer, kulaklık, çanta, dizlik ve eldiven çekirdek'in ağından, Saha'nın iskeletine bağlanarak üretilir (`donanim.mjs` → `donanim.bin.gz`) | Eski parçalar kutu gibi duruyordu, iki sayfada iki ayrı karakter vardı | 7 parça, üç ayrıntı düzeyi aynı köşeleri paylaşır |
| Kumaş türleri (naylon, kolan, plastik, metal, deri, örgü, köpük) formülle çizilir, ek doku inmez | İndirme büyümesin | Yeni görsel dosyası yok |
| Kemer ve omuz askısı gömleğin kemik ağırlığını alır; cebin bütün parçaları tek ağırlıkla oynar | Asker dönünce kemerin arkası açılıyor, cebin kapağı gövdesinden ayrılıyordu | Önden, arkadan, çömelme, koşma ve ölüm görüntüsüyle denetlendi |
| Yelek kendi renginde, kol bandı ve armalar takım renginde; 3,5 metreden sonra bütün beden takım rengine döner | Yakında kıyafet gerçek görünsün, uzakta takım karışmasın | 16 m görüntüsünde iki takım açıkça ayrılıyor |
| Birinci şahısta yeni eldiven, daha koyu ve soluk | Toprak rengi örgü çıplak el sanılıyordu | Yakın görüntüyle denetlendi |
| Düz kademede donanım tek renkle boyanır | Zayıf cihaza yük binmesin | Aşağıdaki ölçüm |
| İsabet bölgeleri değişmedi | Görünüş üstünlük sağlamasın | Kural dosyası `oyun.js` aynı, 97 test geçti |

**Aktarılmayan (göz kapağı şeridi 26. turda aktarıldı):** sakalın ikinci katmanı, donanımın yaylanması ve kumaş benzetimi. Bunlar çekirdek'in ekran kartı hesabına bağlı; Saha'nın çizicisinde karşılığı yok.

**Yük** (sekiz asker, yazılımsal çizim, tek ölçüm, yalnız kıyas; bütün kare, önce → sonra): 3 m 317 → 321, 8 m 164 → 168, 20 m 104 → 108 ms; düz kademe 95 → 98, 70 → 75, 38 → 43. **İndirme:** insan dosyaları 1,81 MB yerine 2,50 MB. Gerçek ekran kartında ve telefonda ölçülmedi.

## 26. tur: donma ve kaybolan atış

Oyuncu "oyun kasıyor, donuyor, ateş etmede aksaklık var" dedi. İlk kez gerçek ekran kartında ölçüldü (Intel Iris Xe, Chrome, 1080p, boş önbellek, tek ölçüm).

| Karar | Neden | Ölçü (önce → sonra) |
|---|---|---|
| Maçta kademe değişince gölgelendiriciler önce arka planda derlenir, geçiş hazır olunca yapılır (`View.hazirla`) | Otomatik kalite kademe değiştirince hepsi tek karede derleniyor, oyun donuyordu | En iyi kademeye geçiş 2539 → 45 ms; düz kademeye geçiş 959 → 175 ms |
| Asker, el ve silahın gölgelendiricileri lobide hazırlanır (`View.onIsit`) | Maçın ilk kareleri takılıyordu | Maç başındaki en uzun kare 541 → 86 ms |
| Yeni basış her zaman yeni atıştır | Bırakma ile basma aynı kareye düşünce tek tek atan silahta basış kayboluyordu; kare hızı düştükçe sıklaşır | Aynı karede bırakıp basarak 4 basışta 1 → 4 mermi (Tabanca, Pompalı, Menzilli) |

Telefonda ve çevrimiçi maçta ölçülmedi.

## 27. tur: süren kasma

Oyuncu "oyun hâlâ kasıyor" dedi. Aynı bilgisayarda iki ekran kartı var: Chrome NVIDIA'yı (60 kare/sn), Edge Intel Iris Xe'yi kullanıyor; kasma Intel'de. Ölçüm: Edge, Intel, penceresiz, 1920×945, 3v3 bot maçı, tek ölçümler.

| Karar | Neden | Ölçü (önce → sonra) |
|---|---|---|
| Kademe, son iki saniyenin ortalaması 55'in altına inince düşer (önce 48) | En iyi kademe Liman'da 48,9 kare/sn veriyordu; eşik 48 olduğu için hiç düşmüyor, titreme sürüyordu. Bir alt kademe aynı çözünürlükte 60 | Gar, ekran ölçeği 1,5, en iyi kademeden başlatılınca: 50,8 → 56,6 kare/sn; geçişten sonra kesintisiz 60 |
| Bir alt kademe lobide derlenir ve üç uzaklıktaki örnek askerle bir kez çizilir; örnekler silinmez (`isin`, `View.sakla`) | İlk geçişteki donmanın neredeyse tamamı asker gölgelendiricilerinin ilk çizimiydi. Örnek silinince derlenmiş hâli de gidiyordu | Aynı koşulda en uzun kare 700 → 133 ms |
| En iyi kademeye dönüş dört kat bekler, tutmazsa sonraki deneme sekiz kat uzar | 8 saniyede geri çıkıp yeniden yavaşlıyordu | 24 saniyede geri çıkış yok |
| Açılışta kademe sınırı 13 → 10 ms, dört ölçümün en iyisi | Lobi karesinde asker ve silah yok, maç daha ağır; tek gürültülü ölçüm NVIDIA'da Gar'ı %66 çözünürlükte başlatıyordu | Intel, ölçek 1,5: Liman 60,2, Gar 59,9 kare/sn. NVIDIA'da Gar tam kalitede 60,1 |

Telefonda ve çevrimiçi maçta ölçülmedi. Boş önbellekte sayfanın açılışı bu bilgisayarda 9-15 sn sürüyor; bu tur ele alınmadı.

## 28. tur: ilk görülende donma, susan silah, kalite

Oyuncu "5v5'te açılışta ve rakip görünce donuyor, fare basılıyken silah atmayı bırakıyor" dedi ve kalitenin düşüp düşmediğini sordu. Düşebiliyordu: açılıştaki ölçüm derleme sürerken yapıldığı için NVIDIA'da oyunu %66 çözünürlükte, Intel'de %52 çözünürlük ve düz malzemeyle başlattığı görüldü. 27. turun 10 ms sınırı bunu sıklaştırdı.

| Karar | Neden | Ölçü (önce → sonra; 5v5, Liman, 1920×945) |
|---|---|---|
| Bütün hazırlık yükleme ekranında (`hazirlik`): paralel derleme, dört kılık, üç uzaklık, bütün silahlar bir kez çizilir | İlk çizim ekran kartını bekletiyordu; yaklaşan askerin yakın modeli de o an üretiliyordu | Açılışta derleme beklemesi 10,2 → 1,5 sn |
| Kademe, hazırlıktan sonra maç sahnesiyle ölçülür (ortanca, 14 ms sınırı) | Boş ve soğuk ölçüm güçlü kartı yavaş sanıyordu | Çözünürlük NVIDIA %66 → %100, Intel %52 → %100; ikisi de 60 kare/sn |
| Askerin ve elin sınır küresi elle verilir | three.js ilk görülen askerin bütün köşelerini geziyordu | Maç başında 82 ms → yok |
| Ses düzeneği yükleme ekranında kurulur (`ses.kur`) | "Botlarla oyna" tıklamasını çeyrek saniye bekletiyordu | Tıklama 325 → 45 ms |
| Göstergelerin her hâli yükleme ekranının ardında bir kez boyanır (`hudProva`, kopya üstünde) | Chrome yazı, halka ve hasar göstergesini ilk göründüğü an derliyordu; şarjör bitince ve yeniden ateşe başlarken duruyordu. Göstergeler gizlenince takılma kayboluyordu | Gar 5v5: 50-270 ms'lik duruşlar → 5 maçta 50 ms üstü yok |
| Ölünce ve doğunca basılı tuşlar unutulmaz (`birak`) | `loose()` fareyi de WASD'yi de bıraktırıyordu | Tuş basılıyken doğunca 2,5 sn'de 0 → 22 mermi, 0 → 12,4 m yol |

Şarjör bitince 2,4 saniyelik doldurma (Tüfek) kuraldır, değişmedi. Telefonda ve çevrimiçi maçta ölçülmedi.

## 29. tur: bomba modunda kahverengi ekran

Oyuncu "ses geliyor, oyun akıyor ama ekran kahverengi" dedi. Bombayı taşıyan bot görünürken çanta askerin `sirt` parçasına takılıyordu; `don` modelli askerde o parça yok, her karede çizim çöküyordu. Taşıyan gözden kaybolana ya da bomba kurulana kadar görüntü gelmiyordu.

| Karar | Neden |
|---|---|
| Çantanın yeri her modelde bulunan `sirtYer`den gelir (kalça + gövdenin dönüşü) | Parçanın varlığına bağlı kalmaz |
| Sırttaki çanta, yerdeki bomba, kuran ve imha eden eller yükleme ekranında hazırlanır (`onIsit`, `ornekBomba`) | Bomba ilk kurulurken 376 ms donuyordu |
| Yeni harita bütünüyle hazırlanana kadar maç başlamaz, "yükleniyor" ekranı durur (`iniyor`) | Mod seçip hemen girince harita maç içinde 1,4 sn donuyor, kademe de boşuna düşüyordu |
| Yayından önce bütün oyun türleri baştan sona oynatılır, hata sayısı 0 olmalı | 28. turda yalnız Takım ölçülmüştü, bu hata görülmedi |

## 30. tur: çatışma uzadıkça artan takılma, bombadan sonra susan silah

Oyuncu "5v5'te mermi sıkarken ara ara takılıyor, fare basılıyken ateş kesiliyor, 5-6 kişi ve bombalarla da sürüyor; kaliteyi düşürmeden çöz" dedi. Ölçüm: 9 bot ekranda, ateş basılı, 0,7 saniyede bir bomba.

| Karar | Neden | Ölçü (önce → sonra) |
|---|---|---|
| Biten ses zincirden ayrılır (`birak`, ses.js) | Her atış birkaç kayıt, süzgeç ve yön düğümü kurar; bitenler bağlı kalıp birikiyordu. Ses motorunun yükü çatışma uzadıkça büyüyordu | Bir çekirdekteki pay 3/6/12 sn'de %10/19/32 → %8/11/12. Ses çıktısı örnek örnek aynı (fark −90 dB) |
| Gölge, el ve gözlük için ayrı malzeme (`GOLGE`, `GOLGE_YUZ`, `elDeri`, `gozluk`) | Bir malzeme kemikli ve kemiksiz ağda dönüşümlü kullanılınca three.js gölgelendiriciyi her çizimde yeniden arar | Karede 66 → 2 arama |
| Patlama topaklarının dokusu baştan kurulur | İlk üç bomba 640 piksellik dokuyu yeniden yüklüyordu | Bomba başına 9 ms → 0 |
| Ekran kartının süresi ölçülür; kart boşken (9 ms altı) ve hız 40'ın üstündeyken kademe inmez | Geciken işlemciyken çözünürlüğü düşürmek görüntüyü boşuna bozuyordu | Normal hızda çözünürlük 0,82 → 1,00 |
| Ateş, basılı duran fareyi izler | Bombayı ele alıp bırakınca basılı fare unutuluyordu | Bombadan sonra 0 → 9 mermi |

Birlikte, 35 saniye, yarı hıza düşürülmüş işlemci: kaçan kare 316 → 90, çizim ortancası 14,3 → 8,2 ms. Normal hızda 1977 karede kaçan 0. Beş haritada 18'er saniye: 5376 karede 25 ms üstü 6; Intel ekran kartında 899 karede 0. Altı tür baştan sona hatasız.

**Denenip bırakılan:** aynı anda çalan kayıt sayısını sınırlamak. Yükü yalnız %1,5 azaltıyor, sesi değiştiriyordu.

**Ölçüm notu:** görünmez Chrome penceresinde 300-500 ms'lik duruşlar olur (`DXGISwapChain Present`); boş WebGL sayfasında da görülür, oyundan değildir. Test tarayıcısı `--disable-component-update --disable-background-networking` ile açılmalı, yoksa arka plan indirmeleri ölçümü oynatır.

Şarjör bitince doldurma ve tek tek atan silahlar kuraldır, değişmedi. Telefonda, çevrimiçi maçta ve gerçek tam ekranda ölçülmedi.

## 31. tur: yakın görünüşteki kusurlar

| Karar | Neden | Ölçü |
|---|---|---|
| Göz kapağının kenar şeridi çekirdek'ten aktarıldı (tür 7, yakın ve orta düzey) | Kapakla göz yuvarı arasında açıklık kalıyordu | Tek göz büyütülerek önce ve sonra bakıldı |
| Derinin göz yuvarı çevresindeki arka yüzü çizilmez | Üst kapağın iç yüzü göz yuvarının önüne sarkıp lacivert bir boşluk gibi görünüyordu | Parçalar ayrı renklere boyanarak bulundu |
| Kapak kenarında güneş ışığı kısıldı, arka yüzler parlamaz | Alt kapak boyunca açık noktalar | Yalnız kalan açık nokta sayısı göz bölgesinde 329 → 258 ve 120 → 89; yüz kenarında ve göz çukuru çizgisinde tek piksellik noktalar çok yakından hâlâ seçiliyor |
| Tişört ceketin altında kalan yerde içeri çekildi | Askının dibinde siyah parçalar ceketi deliyordu | Omuzlara donanımla dört açıdan bakıldı |
| Botun koncu paçanın altında daraltıldı | Uzak düzeyde bot kumaştan dışarı çıkıyordu | Yakın görüntü |

Denenip geri alınan: ara değerlerin üçgen içinde tutulması ve başta gölge kaydırmasının küçültülmesi; açık noktaları azaltmadılar.

## 32. tur: gerçek silah modelleri (başlangıç: tabanca)

| Karar | Neden | Ölçü |
|---|---|---|
| Tabanca, Poly Haven'ın `service_pistol` modeli oldu (CC0, Mateusz Sadek): gövde, sürgü, tetik, horoz ve şarjör ayrı parça, 1024 piksel renk, yüzey ve metal dokusu | Eski model az köşeli çizim modeliydi | 16.650 üçgen (elde), 4.003 (askerin elinde); indirme 0,81 MB |
| Sürgü her atışta geri gider ve şarjör değiştirirken açık kalır, horoz sürgüyle kurulur | Gerçek tabancanın döngüsü | Kare kare henüz ölçülmedi |
| Marka ve logo yok; oyun değerleri (13 mermi, hasar, hız) aynı | Görünüş üstünlük sağlamasın | `oyun.js` değişmedi |

| Keskin nişancı tüfeği Poly Haven `bolt_action_rifle_7_62` (CC0, Mateusz Sadek): kutu şarjör, sürgü kolu ve tetik ayrı parça; sürgü kolu kalkıp geri çekilir | Gerçek sürgülü tüfek döngüsü | 15.494 üçgen ve üç gövde parçası; indirme 1,8 MB |
| Ana tüfek OpenGameArt AKM (CC0, LonesomeDucky); gerçek boya (880 mm) ölçeklendi; şarjör, sürgü taşıyıcı ve tetik ayrı | Aynı | 5.322 üçgen (az köşeli; dokusu ayrıntılı) |
| AKM'de nokta dürbünü yerine gerçek arpacık ve gez | İstek: gerçek silahla birebir | Nişan alınca arpacık gez çentiğinde, ekranın ortasında (görüntüyle bakıldı) |
| Üç silahın el duruşları yeni yüzeylere göre yeniden çözüldü | Parmaklar yeni kabzaya otursun | Yalnız bu silahların duruşu değişti, el ağı aynı |

**Eksik:** namlu alevi, duman, kovan ve ısı yapılmadı; diğer altı silah ve bıçak eski halinde; yeni silahların atış süreleri gerçek ölçüme dayanmıyor (varsayım); lobi resimleri eski modelleri gösteriyor; telefonda ve kare hızı ölçülmedi.

## 33. tur: modern silahlar (kendi modelimiz), nişangâhlar, atış mekaniği

Yönergede adı geçen dosyalar (`silah.py`, `silah.wgsl`, `anatomical_ik_physics.rs`, `cizer.ts`) Saha'nın silahlarını çizmiyor; Saha WebGL ve JavaScript ile çizilir. İş Saha'da yapıldı; Rust/WebGPU bütçesi burada geçerli değil.

| Karar | Gerekçe | Ölçüt |
|---|---|---|
| Tüfek, keskin nişancı ve tabanca `yapim/silah_modern.py` ile üretilir; marka ve logo yok | İstenen modern tasarımların serbest lisanslı modeli bulunamadı. 32. turdaki AKM ve Poly Haven modelleri kaldırıldı | İndirme: üç silah yakın + uzak toplam yaklaşık 340 KB |
| Malzeme köşe verisinden: aşınan kenar, çizik, tırtık kabartısı, köşe gölgesi; doku dosyası yok | İndirme küçülür, yakında keskin kalır | Ekran görüntüsü |
| Tüfekte camlı holografik nişangâh: 65 MOA halka + 2 MOA nokta, sonsuzda | Silah kımıldasa da işaret silahın ekseninde kalır | Nişanda işaret ekran ortasında (görüntü) |
| Keskin nişancıda mil noktalı dürbün, kırmızı orta, göz merceği karartması | | Görüntü |
| Sürgü 12 ms'de geri, 25 ms'de ileri; şarjör boşalınca geride; tetik 18° | Sürgü hızı için güvenilir ölçüm bulunamadı: değerler yönergeden (varsayım) | |
| Namlu alevi üç düzlem + ön yıldız, 35 ms; ışığı silahı ve eli aydınlatır, nişanda %75 kısılır (merceği boyuyordu); pirinç kovan; uzun seride namlu dumanı | | Görüntü |
| Tepme yayı yaklaşık 30 ms vurur, 150 ms oturur; mermi dağılımı ve silah değerleri değişmedi | Oyun dengesi korunur | 97 test |
| Varsayılan üniforma antrasit ripstop; birinci şahıs kolu seçili deseni gösterir. "Benekli" dördüncü seçenek oldu, "Düz" yerine geçti | Kol ile beden aynı olsun; oyuncunun desen seçimi kalsın | Görüntü |
| Destek eli tüfekte C tutuşu, tabancada başparmaklar ileri | Yönerge | Başparmağın yönü yalnız görüntüden bakıldı |

Eksik: pompalı, makineli, menzilli, ağır, magnum ve bıçak eski modelde; lobi resimleri eski; namluda sıcak hava titremesi yapılmadı; sürgü çekerken sağ elin teması yakından doğrulanmadı; telefonda denenmedi.

## Birinci şahıs: hazır hareketli kol ve silah modelleri

**Karar.** Elle yazılmış eller ve silah hareketleri yerine, iskeletli kol + silah modelleri ve sanatçının elle yaptığı ateş, doldurma, kurma, inceleme hareketleri kullanılır (`kol.js`, `kol/`). Dokuz silahın hepsi aynı sanatçıdan: kollar, eldiven ve kol kumaşı her silahta aynı.

**Neden.** Sol el silahı tutmuyor, bilek bükülüyor, parmaklar silaha giriyor, doldururken kol kayboluyordu. Kodla poz vererek bu düzey tutturulamadı.

**Kaynak ve lisans.** bumstrum, sketchfab.com/bumstrum, CC BY 4.0; dosyalar Allen Institute Objaverse arşivinden. Ticari kullanım serbest, adının yazılması şart: "Emeği geçenler" sayfasında yazılı. Paketleme: `yapim/kol_paket.py`. Dokularda marka veya logo yok (gözle bakıldı).

**Ayrıntılar.**
- Kırmızı nokta tek 2 MOA; namlu eksenine göre hesaplanır, göz kaysa da hedefte kalır.
- Dürbün: ince artı, kenarlarda kalın uçlar, küçük kırmızı merkez; görüş alanı büyütüldü ki rakip kapanmasın.
- Doldururken silah kalkıp yan yatar; yoksa el ve şarjör ekranın altında kalıyordu (ekran görüntüsüyle görüldü).
- Bomba atışı bıçağın sağ koluyla. Bomba kurma ve imha elleri eski el modelidir, yalnız rengi uyduruldu.
- Model inmezse o silah eski elle çizilen görünümle açılır.
- Ek indirme: yaklaşık 11 MB.

**Ölçüm.** Yazılımla çizimde (ekran kartı yok) kare süresi önceki sürümle aynı aralıkta: 163-181 ms karşısında 170-181 ms. Gerçek ekran kartı ve telefonda ölçülmedi.

## Silah hissi ve görünümü, ikinci tur (kullanıcı isteği: dürbün görüşü kapatıyor, eller, efektler, lobi)

| Karar | Gerekçe ve kanıt |
|---|---|
| Tüfek ve makineli silahta tüp dürbün yerine açık çerçeveli kırmızı nokta (kodla yapıldı) | Tüp ekranda küçük bir delik bırakıyordu; yeni pencerede rakip ve çevresi görünüyor (ekran görüntüsü, nişan hâli). |
| Tabanca ve magnum iki elle tutulur; kollar iki kemikli ters kinematikle omuzdan çözülür | Model tek elliydi, sağ kol yatay giriyordu. Yandan, üstten ve önden bakılarak ayarlandı. |
| Tepme birikir (seri uzadıkça namlu tırmanır, yana yalpalar), silah ağırlığına göre gecikir; yana yürürken yatar; nefes | Ağır silah hafiften yavaş toparlanır. Değerler **varsayım**: gerçek oyuncuyla denenmedi. |
| Magnum atışta kovan atmaz, silindir açılınca altısını döker | Toplu tabancanın çalışma biçimi. |
| Kovan biçimi silaha göre (av fişeği kırmızı gövde pirinç dip, ağır silahta bakla), alevde rastgele biçim, parıltı, yanan barut taneleri, asılı kalan duman; nişanda azaltılır | Efekt görüşü kapatmasın. |
| Askerin elindeki silah ve lobi kartları birinci şahıs modelinden üretilir | Eski düşük çokgenli modeller yeni silahlarla uyuşmuyordu. |

Kabul ölçütleri ve durum: 6 oyun modu ve 5 harita 0 hata (geçti); kare süresi yayındaki sürüme göre %2 içinde (yazılımla çizimde geçti, **gerçek ekran kartında ve telefonda ölçülmedi**).
Açık kalan: bomba kurma/çözme elleri hâlâ eski el modeli.

## Asker taraması: duruş, hareket, yüz, kumaş

| Bulgu (kare kare bakıldı) | Karar ve dayanağı |
|---|---|
| Dururken dizler yaklaşık 47° bükülü (yarım çömelme) | Kalça 0,905 → 0,958 m (modelin dinlenme boyu 0,95), gövde 0,465 → 0,432 m; baş yüksekliği korunur. |
| Yürüme ve koşu adımı elle uydurulmuş | Ayağın havadaki yolu, burun açısı ve kalçanın inip çıkması CMU hareket kaydından (07_01 yürüyüş; 35_17, 35_20 koşu) alındı. Basışta ayak yine yerde kilitli. |
| Hızlı koşarken silah nişanda | 5,4–6,3 m/s üstünde silah göğse çapraz iner. Oyunda koşudan sonra silahı doğrultmak zaten süre alıyor; yürüyüş (5 m/s) etkilenmez. |
| Şarjör değiştirme dışarıdan görünmüyor | Sol el: şarjör yuvası, kemerdeki yedek, geri takma, kurma. Pompalı fişek fişek. |
| Kaşlar çatık, gözler kısık | Modelin dinlenme hâlindeki kaş çatma ve göz kısma gevşetildi; üst kapak biraz indirildi, yoksa göz fal taşı gibi duruyordu (dört ayar yan yana bakıldı). |
| Kol kalkınca yaka dişleniyor | Yaka ve tişört omuz/kol kemiklerinden ayrılıp göğse bağlandı. |

Vurulma bölgeleri aynı iskeletten hesaplanır; yürüyüş ayağının bölgesi artık ayakla birlikte döner.

Ölçümler (yeni / önceki yayın): kural testi 97/97; iki oyunculu isabet 260/260 sayıldı (260/260); koşarken görünüp vurulmayan alan %4,2 / %5,1;
yerde ayak kayması yürüme, koşu, nişan, yana, geri %0 / %0–11, çömelik **%14 / %11 (biraz kötü)**; 6 mod ve 5 harita 0 hata; kare süresi aynı (yazılımla çizim).
Denenmedi: telefon, gerçek ekran kartı. Yapılmadı: asker ve silah modellerinin kendisi bu turda değiştirilmedi; bomba kurma elleri eski model.

## Asker taraması, ikinci tur ("elit seviye")

| Bulgu (yakın plan bakıldı) | Karar ve dayanağı |
|---|---|
| Üniforma yorgan gibi boğumlu ve kareli | Kare ızgara ince dikey ripstop'a indi; kırışık gölgesi ve kabartısı yaklaşık yarıya (yan yana bakıldı). |
| Üniforma siyaha yakın, ayrıntı okunmuyor; yelek ve kask kahverengi deri gibi | Kumaş bir ton açıldı, teçhizat haki yeşile çekildi. Takım kol bandı değişmedi. |
| Botun kalıbı yumuşak | Deri birkaç milimetre şişirildi, taban düzleştirilip dışa taşırıldı. Fark küçük. |
| Göz çukurları koyu | Kaş gölgesi %85 → %50. |
| Omuzda açık renk leke | Boyun derisi gömlekten taşıyordu; kumaş altındaki deri 8 mm içeri alındı. |
| Çömelik yürüyüşte ayak kayıyor | Salınan ayak 0,15 → 0,22 m kalkar: kayma %14 → %8 (yayında %11). |
| Bomba kurarken tüfek ekranda kalıyor (üç el) | Kurma ve çözme sırasında silah iner ve gizlenir. |

Ölçüldü: kural testi 97/97, 6 mod ve 5 harita 0 hata, iki oyunculu isabet 258/258, kare süresi yayındakiyle aynı (yazılımla çizim).
Denenmedi: telefon, gerçek ekran kartı; bomba elleri sabit durum verilerek bakıldı, gerçek maçta elle denenmedi.
Sınır (varsayım): yüz ve bedende bir üst seviye, taranmış ya da hazır ayrıntılı bir karakter modeli ister; eldeki CC0 modelden ayar yaparak çıkmıyor.
Test betikleri oyunun `?v=` numarasıyla aynı numarayı çağırmalı: farklıysa oyun iki kopya yüklenir ve bomba testi yanlışlıkla düşer.

## En iyi kaynak araştırması (asker, silah, efekt, hareket, mekanik, fizik)

Üç ölçüt: ticari kullanım, dosyanın herkese açık depoda durabilmesi, tarayıcıda akıcılık.

**Pazar yerleri.** Fab: varlık tek başına yeniden dağıtılamaz, yalnız ekip arkadaşıyla özel depoda paylaşılır ([Fab EULA](https://www.fab.com/eula)). CGTrader: ürün uygulamadan sökülemeyecek biçimde gömülmeli ([koşullar](https://www.cgtrader.com/pages/terms-and-conditions)). Yorumum (hukuk görüşü değil): tarayıcıdan indirilebilen glb bu koşulu sağlamaz, bu yüzden açık depoda pazar yeri modeli kullanılmaz. Character Creator: özgün karakter oyunda yayınlanabilir, model yalnız uygulamaya gömülü dağıtılabilir ([EULA](https://www.reallusion.com/Content/EULA/AP/EULA_AP.htm)); aynı engel. MetaHuman: Unreal EULA sayfası okunamadı (403), doğrulanmadı.

**Asker: jeandiz "FSB Operator" / "S.W.A.T. Operator" (CC BY 4.0, Objaverse arşivinde).** İndirildi, three r180 ile çizildi. Ölçüm: 106-114 bin üçgen, 66 kemik (Mixamo adları), 1024 doku, 23-31 MB; dokular WebP ile 15-23 MB'tan 2-3 MB'a iner (geometri ve animasyon 8 MB, ayrıca sıkıştırılmalı).
Benimsemeden önce: (1) gerçek kurum armaları (FBI, FSB, bayrak) çıkarılacak, bot etiketindeki yazı silinecek; (2) gömülü animasyon atılacak (Mixamo'dan olabilir: varsayım); (3) parçalar başka yapımcılardan, yükleyen CC BY dediği için CC BY; parça sayfaları tek tek doğrulanamadı; (4) 22 kemikli duruş kodumuz bu iskelete aktarılacak, isabet bölgeleri yeniden ölçülecek; (5) kumaş fazla parlak çiziliyor, malzeme ayarı; (6) uzak asker için azaltılmış model gerekir, kare hızı ölçülmedi.

**Silah ve el: bumstrum (CC BY) kalır.** Aynı arşivde/aramada belirgin üstünü doğrulanmadı. 1Matzh paketleri 4096 doku ve daha zengin animasyonlu, ama listesinde "M4A1-S (CS2)" ve "Division Agent" adları var: başka oyundan sökme olabilir, kullanılmaz. barcodegames M4 (CC BY, 14,8 bin yüz, çekme/atış/iki dolum) denenebilir; Sketchfab hesabıyla elle indirilmesi gerekir.

**Hareket: Quaternius Universal Animation Library (CC0)** çömelme, koşu, ölüm gibi genel hareketler için ([sayfa](https://quaternius.com/packs/universalanimationlibrary.html)); tüfekli koşu seti içerdiği doğrulanmadı. Tüfek tutuşu bizim ters kinematiğimizle kalır.

**Efekt:** alev ve duman bugün kodla çiziliyor. CC0 kare dizisi adayları (CGHEVEN, Unity VFX dizileri) yalnız arama sonucundan; lisans sayfaları okunmadı.

**Fizik: değiştirilmez.** Ölünce verlet bez bebek, mermide enerji ve malzeme zaten var. Rapier (Apache 2.0, paket açılmış 15 MB) bu oyun için yük; karar ölçüme değil kapsama dayanıyor.

**Mekanik: değiştirilmez.** Öğrenilebilir tepme deseni ve hızla artan saçılma var. Eksik olan desen alıştırması (TEKNIK-KAVRAMLAR.md satır 66).

## Taranmış asker (jeandiz "FSB Operator", CC BY 4.0)

Üretim: `yapim/asker.py` (iskelete oturtma, atlas) ve `yapim/asker.mjs` (meshoptimizer, MIT). Silah, gerçek kurum ve bayrak armaları, eldivenler ve gömülü animasyon çıkarıldı; bot etiketi ile dürbündeki yazılar boyandı. 23 MB'lık kaynak yaklaşık 1,3 MB'a indi.

| Karar | Gerekçe | Ölçü |
|---|---|---|
| Oyunun 22 kemiği kalır, model ona oturtulur | Duruş, yürüyüş, ölüm ve isabet kodu aynen çalışır | 97 test geçti, ayak kayması değişmedi (çömelik %8) |
| İsabet bölgeleri yeniden oturtuldu (`oturt.mjs`); sırt çantası bölgesi kaldırıldı | Yeni beden farklı, sırt çantası yok | Boşlukta vurulan: canlıda %26-31, şimdi %9-12. Görülüp vurulamayan: canlıda %3,2-5,1, şimdi %4,4-5,1 |
| Gövde ve bacak bölgeleri değiştiği için bağlantı sürümü 22 | Eski sayfa odaya giremez | |
| İki ayrıntı düzeyi (34 bin, 19 bin üçgen) | Daha azı miğferi ve bacağı bozdu, botları sildi (denendi) | 9 askerle yazılım çizicide kare 356 -> 258 ms, çizim çağrısı 150 -> 103, üçgen 543 bin -> 410 bin |
| Takım: iki üst kolda renk bandı, uzakta takım rengi | Arma yok, okunurluk korunur (NOTLAR §10) | |
| Kamuflaj seçimi kalır; "Asker" ve "Gözlük" seçimleri gizlenir | Yüz, gözlük ve teçhizat modelin içinde | |
| Dosya inmezse ya da gzip yoksa eski asker | Zayıf cihaz oyunsuz kalmasın | Denendi: 0 hata. Eski askerde isabet bölgesi artık sırt çantasını kapsamaz |

Varsayım / denenmeyen: gerçek telefon ve ekran kartında kare hızı; parça lisansları yükleyenin beyanı.

## Duman ve alev: kendi akışkan benzetimimizden

Hazır kare dizilerinin lisans sayfalarına erişilemedi (kenney.nl 403). Lisansı okunmamış görsel kullanılmadı; `yapim/duman.py` küçük bir 3B akışkan benzetimiyle (yarı Lagrange taşınım, basınç izdüşümü, girdap güçlendirme) 36 duman karesi ve 4 alev dili üretir (62 KB). Dosya inmezse eski elle çizilen görseller kullanılır. Parçacık sayısı değişmedi (28 duman). Gerçek fotoğraf değildir.

## Tepme alıştırması (atış alanı)

Desen vardı, öğreten yoktu (TEKNIK-KAVRAMLAR). Otomatik silahla atış alanında ateş edilirken halka serinin başladığı yeri gösterir; en az 8 mermilik seri bitince kaç merminin 20 metrede gövde genişliğinde (±0,6°) kaldığı ve en iyi yüzde yazılır (silah başına, cihazda saklanır). Yalnız tepme ölçülür, rastgele saçılma sayılmaz. Maçlarda görünmez, atışı değiştirmez.

Kabul ölçütü (test): hiç karşılanmayan 20 mermide %40'ın altında, tam karşılanınca %100. Varsayım: ±0,6° eşiğinin zorluk düzeyi gerçek oyuncuyla denenmedi.

## Göz düzeltmesi

Askerin gözleri beyaz görünüyordu: modeldeki saydam kornea kabuğu opak çizilip göz bebeğini örtüyordu. Kabuğun üçgenleri `asker.py`'de çıkarıldı. Aynı denetimde açık kalan eksikler: birinci şahıs kol kumaşı seçilen kamuflaja uymuyor; başkalarının gördüğü askerde bomba atma, bomba kurma ve imha, bıçak sallama hareketi yok; şarjör değiştirirken şarjör silahtan çıkmıyor.

## Açık eksiklerin kapatılması

Denetimde bulunan eksikler ve seçilen çözüm:

- **Kol kumaşı.** Birinci şahıs kol dokusunun yen bölümü, askerin kumaşıyla aynı kaynaktan tarayıcıda boyanır (`kolBoya`). Yeni dosya inmez.
- **Bomba atma, bıçak savurma, kurma ve imha.** `bones()` içinde `hare` durumu. Olaylar zaten herkese gidiyordu; ağ iletisi değişmedi.
- **Sekme.** Rakip ateş edince namlu kalkar, silah omza oturur (60 ms'de söner).
- **Şarjör.** `govde()` şarjör parçalarını ayrı ağda tutar; sol el yuvadan alıp kemere götürür, yenisini getirir.
- **Kadraj.** `AYAR.kaldir`: tüfek yukarı alındı (şarjör görünür), Menzilli aşağıda (görüşü kapatmaz).
- **Çeşitlilik.** Oyuncu kimliğinden maske rengi, kask rengi, gece görüşü. İsabet bölgesi aynıdır.

İsabet: el hareketleri görüntüyle atış hesabının ortak durumuna (`x.s`) yazılır; atan, gördüğü duruşu vurur. Önceki kayıtta bunun tersi yazılmıştı, yanlıştı: gerçek oyunda el 30-38 cm kayarken atış yeni yerde `kol` sayıldı. Ekran dışındaki askerde hareket durumu artık takılı kalmıyor.

Sonradan kapatılanlar: bıçağın kolu da kamuflaja boyanır; Menzilli'de `AYAR.sar` ile şarjörün takılışı görünür (silahı uzaklaştırmak kolların kesik ucunu gösterdiği için denenip bırakıldı); maç sonu ekranı o cihazdaki ortalama ve en yavaş kare hızını yazar. Gerçek telefonda akıcılık henüz ölçülmedi.

## Koşu hareketi ve telefonda kasma

**Koşu insan gibi değildi.** Ölçüm (CMU hareket kaydı 07_01, 09_02, 09_05, 35_22): 3,6 m/sn koşan insan saniyede 2,7 adım atar, adımı 1,35 m, ayak zamanın %31'inde yerdedir. Oyundaki asker 7 m/sn'de saniyede 4,7 adım atıyordu. Düzeltilenler, hepsi kayıtlardaki değerlerle: adım boyu hızla uzar (`adimHizi`); savruluşta topuk geride ve yukarıda toplanıp sonra öne uzanır (`ILERI`, `KALDIR`); ayaklar koşarken 14 cm aralıkla basar; kalça ve omuz ters yönde döner, kalça yana yatar ve basan ayağın üstüne kayar; kalçanın en alçak anı basışın ortasıdır.
Ölçü: yere basan ayağın kayması ileri yürüyüşte %3, koşuda %7, yana ve geri %15-16 (`yapim/ayak.mjs`; ölçü savruluşun yere yakın uçlarını da sayar). Sınır: yana ve geri koşu için ayrı hareket kaydı kullanılmadı.

**Telefonda kasma.** Neden: telefon bilgisayarla aynı "yüksek kalite" ayarıyla açılıyordu; 5'e 5'te bir karede 530 bin üçgen ve her karede gölge. Telefonda artık (bir kez, ayarlardan geri açılabilir) düz aydınlatma, gölgesiz, 1,35 nokta sınırı, hafif asker; askere 4 bin üçgenlik uzak düzey eklendi (`yapim/asker-uzak.mjs`). Aynı sahnede üçgen 105-133 bin. Gerçek telefonda kare hızı henüz ölçülmedi: maç sonu ekranındaki akıcılık satırı okunmalı.

## Yana, çömelik, zıplama ve koşu düzeltmesi

Sorun (oyunda kare kare görüldü): yana giderken bacaklar çaprazlanıyor; çömelik yürüyüşte diz yere sürünüyor; havada ayaklar donmuş koşu evresinde; koşuda basış kısa.

Ölçüm (CMU kayıtları, bacak .895 m'ye ölçekli): yana yürüyüş (69_42) ayak aralığı .15–.64 m, ayak kalkışı .04–.08 m; sinsi yürüyüş (17_03, 17_04) gövde 28–32° eğik, kalça .82 m.

Karar: yana adım kısa ve ayaklar ayrık; çömelik yürürken kalça .63 m (varsayım: göz hizası 1.1 m'de kalsın diye kayıttan daha alçak), gövde öne eğik; havada bacak duruşu dikey hızdan; koşuda basış uzatıldı, kalça 3 cm indirildi.

Sınır: üst gövde ve kollar nişan duruşundan geliyor, kayıttan değil. Yana adımda ayak kayması %13 (önce %16).

## Bütün hareketler kliplerden

İstek: üst gövde dahil her eklem insan gibi.

Kaynak: Quaternius Universal Animation Library 1-2 (CC0, yapımcının OpenGameArt sayfası). yapim/klip.py 18 eklemin konumunu klip.js'e yazar; hareket.js oyunun ölçülerine çevirir.

Klipten gelen: ileri yürüme/koşu/depar/çömelik yürüyüşte ayak yolu, kalça, omurga, omuz ve kalça dönüşü, baş; durma ve nefes; zıplama; bomba atma; bıçak savurma; bıçakla koşarken boş kol; kurma/imha (diz çökme); önden vurulunca geriye düşme.

Klipten gelmeyen: silah tutan kollar (tüfek nişana göre yerleşir, kollar ona uzanır), geri ve yana adım (CMU ölçüleri), şarjör değiştirme, kayma, öteki yönlerden ölüm (fizik). Paketteki klipler elle düzenlenmiş animasyondur; gerçek tüfekli asker kaydı değildir.

Ölçüm: 98 test geçti; dört oyun türü hatasız; duruş hesabı asker başına ~8 µs; ayak kayması ileri %0, geri %5, yana %15, çömelik %16.

## Kalan hareket eksikleri

- **Ayak kayması:** önceki %5-16 ölçümü yanlıştı; havada ileri giden ayağın yere yakın kısmı da sayılıyordu. Yalnız basış evresi sayılınca altı yürüyüşte de %0 (yapim/ayak.mjs).
- **Geri ve yana adım:** önce ayağın ucu değer, sonra topuk iner.
- **Zıplama ve iniş:** havaya geçiş 0,12 sn; inişte 0,3 sn diz kırma (en çok 17 cm). Süreleri görüntü tutar (s.hava, s.inis, s.sert); bomba atma hareketi gibi isabet hesabı aynı durumu görür.
- **Yerde kayma:** giriş 0,14 sn, çıkış 0,15 sn yumuşak. Paketteki Slide_Loop'ta asker yatıyor, silah tutmaya uymadığı için bacak duruşu oyunun kendisinin.
- **Şarjör:** baş ve boyun silaha eğilir. Pakette tüfek şarjör klibi yok.
- **Tüfek tutan kollar:** silah nişana göre yerleşir, kollar ona uzanır (bu kalıyor). Eklenen: köprücük hareketi, yürürken ve nefes alırken silahın oynaması.
- **Ölüm:** arkadan ve yandan fizik düşüşü (resimle denetlendi), yalnız belirgin biçimde önden vuruşta Death01 klibi. Pakette öne ya da yana düşme klibi yok.
- **Kalan sınır:** klipler elle düzenlenmiş oyun animasyonu; tüfekli gerçek asker kaydı değil. Gerçek telefonda kare hızı ölçülmedi.

## Tüfek tutuşu gerçek kayıttan

- **Arama:** ticari kullanıma açık, bedava bir tüfekli asker hareket kaydı bulunamadı. Bandai Namco verisi ticari kullanıma kapalı, SFU da öyle; tüfek paketlerinin çoğu ücretli.
- **Kaynak:** CMU 080_03 ve 079_96 ("shooting a gun"): sol el 0,5 m önde, iki el arası 0,45-0,6 m, yani iki elle uzun silah tutuşu. Kayıttaki kişinin asker olup olmadığı ve elinde ne tuttuğu bilinmiyor.
- **Ölçü (kayıt / eski / yeni):** omuz dönüşü 59-70° / 31° / 53°; kalça 48-54° / 14° / 42°; tetik dirseği dışa 54-90° / 25° / 53°; destek dirseği -9..4° / -6° / -8°.
- **İsabet bölgesi** yeni duruşa oturtuldu. Görünüp vurulamayan / boş olup vurulan (%): canlıdaki 5,5 / 9,2; duruş dönünce 6,2 / 10,3; oturtunca 6,0 / 9,8.
- Tabanca boyu silahlarda ve bıçakta duruş değişmedi.

## Koşu: sekme ve çapraz bilek (kullanıcı geri bildirimi)

Sorun (kare kare ve ölçümle): koşarken kalça 12,6 cm inip kalkıyor, deparda en alçak an basışla uyuşmuyor; ileri giderken bilekler 14 cm, çaprazda 7 cm arayla geçiyor; yavaş ve nişanlı yürüyüşte basan ayak bacağın yetişemeyeceği yere uzanıp havada kalıyor.

| Karar | Gerekçe | Ölçü |
|---|---|---|
| İnip kalkma klipten değil oyunun kendi basışından: koşuda basış ortasında en alçak | Klibin evresi oyunun basışıyla uyuşmuyordu; koşucu ölçümlerinde kütle merkezi 6-8 cm oynar, silahlı askerde daha az | Kalça oynaması 12,6 -> en çok 5,4 cm |
| Yerde kalma payı hıza göre (`basis`), basış yolu en çok ~0,44 m, yavaşta adım kısa | Uzun basışta ayak yere değemiyordu | Yavaş %50, nişanlı %36, koşu %25, depar %20, çömelik %50 |
| İleri giderken ayaklar 21 cm arayla, yana ve çaprazda daha açık | Çizmeler birbirine giriyordu | Hiçbir yönde 16 cm'nin altı yok |
| Silahla giderken kalça 3 cm alçak, ayak kalkışı küçük; bıçakta geriye giden el omza kalkmaz | Sekme ve savruk görünüş | Kare denetimi |
| Bağlantı sürümü 23 | İsabet bölgesi duruşla birlikte değişti, eski sayfa odaya giremez | Görünüp vurulamayan %6,0, boş olup vurulan %9,7 (önce 6,0 / 9,8) |

Testler: üç duruş ölçütü ve "basan ayak yerden kesilmez" (`yapim/test.mjs`). Sınır: yana 5 m/sn koşuda ayak yerde çok kısa kalır (%12), adım sıçramalıdır; gerçek insan yana bu hızda koşamaz. Gerçek hareket kaydıyla yan yana karşılaştırma bu turda yapılmadı (kayıtlar depoda yok); oranlar yayınlanmış koşu ölçümlerinden.

## Eller: bomba atma ve bıçak (kullanıcı geri bildirimi)

Yakın çekimde görülen: bomba atan kol dümdüz geriye geriliyor; bıçak elden ~10 cm ötede duruyor; boş el yüzün önünde.

Nedenler: el yolu klipten göğse göre alınıyordu, klipteki gövde dönüşü hesaba katılmıyordu; bıçağın yönü kola değil nişana bağlıydı; askerin bıçağı birinci şahıs pozundan kayık kopyalanıyordu.

Karar: atış ve savurma el yolu `bones()` içinde saniye saniye yazıldı (atışta dirsek kutbu dışarı); bıçağın ekseni ön kolu izler; kopyalanan bıçak modeli `bicakDuzelt` ile kabzaya oturtulur; bıçakta iki el göğsün altında hazır duruşta. Ölçü: üç el testi (`yapim/test.mjs`). Sınır: atılan bomba elde çizilmiyor (önceden de yoktu); el yolları gerçek hareket kaydı değil.

## Son tarama: geçişler ve uç durumlar

Nasıl bakıldı: 9 silah × 30 durum eklem eklem sayıyla tarandı; her silah ve hareket büyük boyda iki açıdan, şüpheliler dört açıdan çizilip tek tek incelendi; ölüm, birinci şahıs, şarjör, bıçak, bomba ayrıca.

| Bulgu | Düzeltme |
|---|---|
| Kayışın ilk karelerinde baldır 56 cm'e uzuyor | Ayak bacak boyundan uzağa basamaz |
| Bıçakla hızlanırken / zıplarken kol bir karede 34 cm fırlıyor | Kol sallama klipleri ağırlıkla karışır, zıplama geçişi .18 sn |
| Kurmada omuz yerinden çıkıyor, uzun süren kurmada hareket başa atlıyor | El kol boyuyla sınırlı, döngü ileri geri |
| Kurarken ve atarken beldeki bıçak gövdenin içinde | Bıçak kalçanın dışında |
| Yukarı nişanda tabanca yüzün içinden geçiyor | Tabanca yukarı bakarken öne uzanır |

Testler: `yapim/test.mjs` "geçiş:" ve "el:" satırları.

## Yana koşu, ölüm ve bel (kullanıcı: "düzelmeyen tek detay kalmasın")

| Konu | Karar | Ölçü |
|---|---|---|
| Yana koşu sıçramalı | Kalça ve bacaklar gidiş yönüne döner (sağa 70°, sola 57°), geri giderken ters yana; gövde ve silah nişanda kalır (`donus()`). Yalnız hızlı gidişte, 1,5-3,5 m/sn arasında devreye girer | Ayağın yerde kalma payı %11 → %24; yön her açıda sürekli |
| Bel aşırı burulma | Sola koşarken omuzlar biraz açılır, burulma en çok 70° | test |
| Destek kolu yetişemiyor | Omuz uzamaz, el kundakta geriye kayar | taramada omuz bulgusu kalmadı |
| Düşen asker bacaklarının üstüne katlanıyor, bilekler çaprazlanıyor | Kalça-ayak en az 65 cm, dizler ve ayaklar arası en az 20 cm (`Fall`) | 8 düşüş durumu × 24 deneme: katlanan 0 |

Önceki notta yazan "kaymanın başında bacaklar geniş açılıyor" yanlıştı: deneme karesi oyunda olamayacak bir durumla kurulmuştu (çömelik ve 7 m/sn). Oyun adımlarıyla alınan karelerde açılma yok.

## Nişan açısında gövde, dirsek, bıçak (kullanıcı: "yukarı aşağı ve sola duruşlarda sıkıntı var")

| Konu | Karar |
|---|---|
| Yukarı/aşağı nişanda kafa ve yüz bozuk | Göğüs, omuz ve baş açının %60'ı kadar belden eğilir; dik açıda uzun silah öne açılır |
| Sola koşarken dirsek yana açık | Sağ dirsek aşağıda (dik aşağı bakarken kademeli açılır). Yana iten eski ayarlar kaldırıldı |
| Bilek ölçüsü | 80° sınırı uydurmaydı (kabza vektörüne göre, gerçek bilek bükülmesi değil) ve dirseği bozdu. Test 95°, pompalıda 115°; ölçüt görüntü |
| Bıçak atarken/kurarken ışınlanıyor | El bıçağı kına götürüp bırakır, atışta dönüp alır (bıçaklıda hareket 0,78 sn) |


## Kol yeni yassılaşıyordu (kullanıcının ekran kaydı)

- Sorun: nişan alan askerin ön kolu şerit gibi inceliyor, kamuflajı geriliyordu.
- Kök neden: modelin kol yeni kol başına yaklaşık 120 üçgen, ön kolun ortasında hiç köşe yok; ön kol ayrıca üst koldan bağımsız döndürülüyordu (dirsekte burulma).
- Karar: omuz başı modelden kalır, kolun kalanı yüklenirken sık halkalı yenle değiştirilir (`asker.js` `yen`). Koltuk altını kapatan eski üçgenler tutulur, kol köşeleri yenin içine çekilir. Ön kol üst kola göre döner (`gorunum.js` `limb`).
- Birinci şahıs bıçakta ağır saplama 84. karede bitiyordu; 83-84 sonraki hareketin başı (el açık, sap elin içinden). Artık 82.
- Dört kamuflaj, beş silah, yukarı/aşağı nişan görüntüyle bakıldı. Ölen askerin kolu ayrıca görüntülenmedi; telefonda görülmedi.
- Asker dosyası yeniden üretilirse (`yapim/asker.py`) bu onarım yüklemede yine çalışır.

## Silah omza giriyordu, yen eldivenden taşıyordu, Ağır nişangâhı kapatıyordu (ölçümle)

Kural (kullanıcı): görünüş kusurları ekran görüntüsüyle değil, 3B hesapla ölçülür. Araçlar: `yapim/goruntu/denet.cjs` (108 kare, iç içe geçme), `yapim/goruntu/nisan.cjs` (nişanda görüşün kapalı yüzdesi).

| ölçü (108 kare) | önce: sorunlu kare / en kötü | sonra |
|---|---|---|
| silah gövdeye | 59 / 8,0 cm | 31 / 4,7 cm |
| silah kafaya | 33 / 3,7 cm | 12 / 2,3 cm |
| silah kola | 11 / 2,5 cm | 1 / 2,5 cm |
| yen eldivenden taşıyor | 99 / 4,3 cm | 2 / 3,2 cm |
| eldiven gövdeye | 3 / 3,8 cm | 1 / 3,8 cm |
| bilekte boşluk | 0 / 0 cm | 5 / 2,8 cm (yeni kusur: yen kısaldı) |

- Silah başına omuz kaydırması `OMUZ` (oyun.js): `OPT=1` ile arandı.
- Yen ucu eldiven manşetinin içinde biter (asker.js `KESIT`).
- Sola giderken destek eli el kundağına 4–14 cm yetişemiyordu, eldiven silaha sabit olduğu için bilek kopuyordu. Göğüs yan duruşunu daha çok korur; en çok 3,2 cm kaldı (Keskin, Menzilli). Denenip bırakılanlar: eli geri kaydırmak (bilek koptu), göğüse burulma sınırı (silah 8,6 cm gövdeye girdi), kalçaya sınır (yana koşu testi bozuldu).
- Ağır (silah 8): demir nişan yerine açık nokta nişangâhı. Merkez 1° dairede kapalı %16 → %0, 3° üst yarıda %9.
- Açık kalan: Pompalı, Tabanca, Magnum demir nişanı 0,5° dairenin %64–77'sini kapatıyor.

## Açık nişangâhlar, geçişler, ölüm ve duruşlar (hepsi ölçümle)

Liste: `saha/KABUL.md`. Araçlar: `yapim/hareket-denet.mjs` (33 bin kare, eklem ve geçiş), `yapim/olum-denet.mjs` (288 düşüş), `yapim/goruntu/denet.cjs`, `nisan.cjs`.

- Pompalı, Tabanca, Magnum'a açık nişangâh: 0,5° dairede kapalı %64–77 → %0.
- Geçişler (`oyun.js` `akit`): duruş bir karede sıçrarsa bütün eklemler birlikte akar, kemik boyu korunur. Sıçrama 115 → 24 cm, kol uzaması 16 → 0 cm.
- Sola yürürken bel 99° → 69,7° (omuz salınımı söner, kalça 50°'ye kadar döner).
- Eldiven bileğe bağlı: atarken, savururken, diz çökerken kolla gider.
- Ölümde el omza yapışmaz (dirsek 180° → 146°).
- Uzun silahlar çömelirken, yukarı bakarken, sola ve geri giderken biraz dışarı alınır.

Doğru ölçümle (denetim önce görünmeyen eski silah ağını da sayıyordu) önceki turdan bu yana: silah gövdeye 40 → 7 kare (7,4 → 4,4 cm), kafaya 25 → 5 (3,4 → 1,2 cm), kola 11 → 1, yen taşması 99 → 3 kare, bilek boşluğu 0 → 4 kare (2,8 cm; yen kısaldı).

## Eldiven pozları, yen, kırpma (ölçümle)

- **Bilek:** eldiven pozlarında el ön kolun geldiği yöne göre çözülmemişti. `yapim/el/coz.py` `BILEK` tablosu elin kabzadaki açısını tarayarak seçilen dönüşü tutar (tetik parmağı yerinde, el tetiğin çevresinde döner). 80°'yi aşan kare: sağ 7.023 → 3.502, sol 6.018 → 845. Kalanı kabzayı bırakmadan çevrilemiyor.
- **Yen:** `el.js` yeni, ilk kurulan askerin dirsek yönüyle bir kez pişirip herkese veriyordu. Yön artık anahtarda. Bilek boşluğu 2,8 → 0,4 cm.
- **Boş el:** bıçaklıyken dik yukarıda yeleğe 3,8 cm giriyordu, dışarı alındı.
- **Kırpma:** süren kırpma baştan başlayıp kapağı bir karede açıyordu.
- Eldivenleri yeniden üretmek: `pip install bpy numpy scipy pillow`, MakeHuman `base.obj`, `default.mhskel`, `default_weights.mhw` ve `targets/macrodetails` → `kay/`; `yapim/el/*.py` ve `yapim/kisi/kisi.py` aynı klasörde; `SAHA=.../saha python coz.py && python yaz.py cik`; `el.bin` → `saha/`, dokular → `saha/doku/`, yazılan bilek yerleri → `oyun.js` `SAG`/`SOL`.

## Açık maddelerin kapatılması (ölçümle)

- **Bilek:** dirsek, omuz-bilek ekseni çevresinde her silahın rahat yönüne döner (`oyun.js` `dirsekCevir`, `BILEK`; el yerinden oynamaz). Pompalının sağ eli yeniden çözüldü (`coz.py` `KAY`; karşılığında avuçta 8 mm boşluk). 80° üstü kare: sağ 3.502 → 0, sol 845 → 0.
- **Yeni eldiven pozu üretilirse** `oyun.js` `BILEK` tablosu `el.bin`'den yeniden hesaplanmalı; `hareket-denet.mjs` bozulursa ilk buraya bakılır.
- **Silah yeleğe:** sola yürürken, koşarken ve tepeye bakarken silah başına küçük kaydırma (`SOLA`, `TEPE`, `KOS`). 108 duruşta sorunlu kare: gövde 5 → 1, kafa 4 → 1, kol 2 → 0. Kalan pompalı sola yürüyüşü: daha çok kaydırınca destek eli eldivenden kopuyor (4 cm sınırı).
- Bıçakla sağa yürürken sol ön kol yeleğe 2,9 cm giriyordu: dirsek dışarı alındı (0).
- **Sıçrama, diz:** akışta kol, bacak ve gövdeye ayrı kare sınırı; düzleşen kolun dirseği kare başına en çok 9 cm döner; bacak çok katlanmaz.
- **Ölüm:** kemikler son adımda boyuna döner. "Yatmayan" 6 ölü sandığın üstünde yatıyordu; denetim artık altındaki zemine göre ölçer.

## Görsel + ölçümlü tarama (yüz, eller, duruş)
- Silahı tutan eller artık silah modelinin kendi elleridir (kol.js `eller()`): çözülmüş eldiven pozları 3 numaralı silahta ve makinelilerde silahı sarmıyordu. El silahtan 6 cm'den çok ayrılınca serbest eldivene geçilir. Bıçak ve keskin nişancının sağ eli eldiven kalır; tabancanın destek eli toplu tabancanınkinden alınır.
- Atış duruşu: gövde 12° öne eğik (önce 4–7°). Tabanca 20 cm ileride tutulur (.40 → .56): dirsek 95–100° yerine 47–61° bükük.
- Yüz: kızıl göz bebeği kahveye çevrildi, kar maskesinin dişe benzeyen dikişi yumuşatıldı. Yen ucu kapatıldı, manşetin içi görünmüyor.
- Ders: 124 test, çizim sırasında patlayan bir hatayı (`elDeri`) görmedi; ekran görüntüsü gördü. İki yöntem birlikte kullanılır.
- İkinci tur: ölü kollar iki yana düz açılmaz (8/144 dümdüz, 18 açık → 0), devrilirken ayak kalçanın .3 m üstünü geçmez. Ten, göz rengi ve maske kişiden kişiye (maske numarası eksiye düşüyordu). Gece görüşü gündüz alna kaldırılı. Atarken/kurarken tüfek askıda, tabanca kılıfta.
- İsabet bölgeleri yeni bedene oturtuldu (`oyun.js` `shape`): boşa isabet %10,7 → %8,7, görünen yerden ıskalama %5,6 → %6,2.
- Katılık: karakterler birbirini iter (`ayril`; en az yol yan yana .66 m, yüz yüze .98 m). Çizimde görünüp kutusu olmayan yüzeyler (çalı, servi, ağaç tacı, eğimli çatı) ölçümle bulunup `dolgu.js`'e yazıldı (`yapim/goruntu/gecis.cjs`); yalnız yürüyeni durdurur, mermi ve bot görüşü değişmez.
- Askerin eldiveni: birinci şahıs modelinin manşeti kaldırıldı, yen bileğe kadar iner.
- Dijital nişangâh: uzun silahta holografik gövde, tabanca ve magnumda sürgüye oturan mini; ayakların arası açık, ağır makinelide üst kapakla kalkar. Keskin ve menzillide kendi dürbünü kalır, bıçakta yok.
- Silah tutuşu (üçüncü şahıs): ön kolun hedefi eldivenin birinci şahıs modelinde çizildiği yöndür; sapma en çok 32°, sağ üst kol düşeyden en çok yaklaşık 55°; koşarken silah göğse, bilekler rahat kalacak biçimde alınır. Dipçik omuz çukurundadır (eklemden en çok 8 cm yukarıda), baş dipçiğe eğilir. İkisi de testle korunur.

- Ajian-Motion (MIT) incelendi: silah hareketi yok, veri alınmadı. İki ölçü fikri `hareket-denet.mjs`'e yeniden yazıldı: tek karelik sıçrama (beş karelik yoldan sapma) ve dururken ağırlık merkezi. Bunlar savrulan ayağın donup fırlamasını yakaladı: klipteki geriye savruluş iki yerde sert kırpılıyordu, yumuşatma da hızlı ayağı "sıçrama" sanıp bütün gövdeyi donduruyordu.
- Keskin nişancının sağ eli de artık silah modelinin kendi elidir: eldiven (`el.bin`) kabzayı kavramıyor, parmaklar açık duruyordu.
- Kayarken yere yatan diz döşemenin içine giriyordu (yaklaşık 7 cm); artık yerin üstünde kalacak kadar öne döner. Ayağın ileri uzanışı gövdenin inişinden uzun sürer.
- Bacağın yumuşak uzama sınırı 0,87 m'dir: daha aşağısı ayağı yerde kaydırıyor.
- Çizilen beden, ivmesi 13 m/sn² ile sınırlı bir hızı izler (`gorunur`): fizik yönü 0,1 saniyede çevirdiği için ayak bir karede yarım metre sıçrıyordu. Oynanış ve isabet hesabı gerçek hızla kalır.
- Bıçak kını ileri eğiktir ve kına uzanırken dirsek geride kalır: bilek 40°'yi aşmaz. Kınlama 0,18 sn (atışta 0,12 sn) sürer.
- Geçiş harmanında bilek 38°'yi aşarsa dirsek yalnız aşan kadar, kare kare döner.
