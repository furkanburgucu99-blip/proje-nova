# Saha için çalışma notları

Aralık 2026'da PUBG, Call of Duty ve Counter-Strike 2 üzerine yapılan taramanın ve oyuncu psikolojisi çalışmalarının maddeleri. Her madde üç şey söyler: **ne öğrendik**, **bizim kararımız** ve **nereden**.

Kanıtın türü köşeli parantezde yazar:

- **[veri]** oyunun kendi dosyasından ya da yapımcının açıklamasından gelen bilgi
- **[ölçüm]** akademik çalışma ya da oyuncuların tuttuğu ölçüm tablosu
- **[görüş]** oyuncu yorumu, forum, inceleme ya da ders yazısı. Çoğunluk ölçümü değildir, yalnız tekrar eden şikâyeti ya da övgüyü gösterir
- **[bizim]** kaynağa dayanmayan kendi tercihimiz

Yıldızlı (\*) kaynakların sayfası bu ortamdan açılamadı, yalnız arama özetinden okundu.

## 1. Silah sesi

1. Modern Warfare'de silah sesi tek dosya değildir: parçalara ayrılır ve duruma göre yeniden birleşir, aynı atış iki kez duyulmaz. **Karar:** her atış yakın kayıt, orta mesafe kaydı ve yankıdan kurulur; kayıt, perde ve düzey her seferinde biraz değişir. [veri] [1](https://www.asoundeffect.com/call-of-duty-modern-warfare-sound/)\* [2](https://blog.activision.com/call-of-duty/2019-07/Modern-Warfare-Initial-Intel-Creating-an-Orchestra-of-Incredible-Audio-Effects-Weapon-Sounds-in-Call-of-Duty-Modern-Warfare)
2. Aynı oyunda yankı, bulunulan yere göre değişir. **Karar:** avlunun duvarlarına göre hesaplanmış tek bir yankı var. Mekâna göre değişen yankı almadık, haritada kapalı yer olarak yalnız kısa konteyner geçişleri var. [veri] [1](https://www.asoundeffect.com/call-of-duty-modern-warfare-sound/)\*
3. Gerçek silah kaydı, koddan üretilen sesten açık farkla inandırıcı. **Karar:** eski yapay seslerin yerine kamu malı gerçek kayıtlar geldi (AK-47, Benelli Nova, Tikka T3). [veri] [3](https://github.com/buddingmonkey/FreeFirearmsSFXLibrary)
4. "Güçlü silah" hissi yalnız bastan değil, mekanizmanın metal sesinden de gelir. **Karar:** her atışta sürgü sesi, boş şarjörde tetik sesi, şarjör ve kurma kolunun ayrı sesleri var. [görüş] [4](https://gamedev.net/forums/topic/657954-making-a-weapon-feel-powerful/) [5](https://violetrecording.com/how-to-design-weapon-sounds/)
5. Telefon hoparlörü derin bası çalamaz. İlk denememizde sesin onda dokuzu 150 Hz'in altındaydı. **Karar:** orta ve tiz katman güçlendirildi, enerji 150 Hz üstüne yayıldı. [bizim]
6. Sesten hızlı mermi önce kendi şaklamasını, sonra silahın sesini duyurur. **Karar:** yakından geçen mermi gerçek kayıttan şaklar, silah sesi mesafeye göre 340 m/sn ile gecikir. [ölçüm] [6](https://en.wikipedia.org/wiki/Gunshot)
7. CS2'de seslerin yön ve silah ayrımını bozması şikâyet konusu. **Karar:** adım, vuruş ve uyarı sesleri kendi silahının altında kaybolmasın diye önceki atışın kuyruğu kısılır; duvar arkasındaki ses boğuklaşır. [görüş] [7](https://www.sportskeeda.com/esports/will-counter-strike-2-different-gun-sounds-spray-patterns-cs-go)\*

## 2. Vuruş hissi

8. Vuruş hissini en çok etkileyen üç şey: anlık duraklama, sesin görüntüyle uyumu ve kamera. **Karar:** isabette ses, işaret, kan ve rakibin sarsılması aynı karede başlar. Zamanı durdurma almadık, çevrimiçi oyunda iki telefonu ayrıştırır. [ölçüm] [8](https://arxiv.org/pdf/2208.06155)\* [9](https://arxiv.org/pdf/2011.09201)\*
9. İsabet, kafa ve öldürme birbirinden ayırt edilmeli. **Karar:** üçünün hem sesi hem işareti farklı. Kafada miğfer sesi, öldürmede ağır bir vuruş sesi var. [görüş] [10](https://www.strayspark.studio/blog/fps-game-design-fundamentals-ue5)
10. Rakibin tepki vermesi silahı güçlü hissettirir. **Karar:** mermi nereye geldiyse beden oradan sarsılır; ölen, vuruşun yönüne doğru yıkılır ve silahı elinden düşer. [görüş] [4](https://gamedev.net/forums/topic/657954-making-a-weapon-feel-powerful/)
11. CS2'de vurulan oyuncu yavaşlar; tüfekte etki güçlüdür. **Karar:** vurulan yaklaşık üçte bir hız kaybeder ve 0,4 saniyede toparlar. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)
12. Modern Warfare 2'de namlu dumanı ve görüntü sarsıntısı rakibi gizlediği için çok eleştirildi, yapımcı dumanı azalttı; MW3 sarsıntıyı da kıstı. **Karar:** silah sertçe teper ama nişan noktası görünür kalır, duman ince, nişan alırken namlu alevi küçülür. [görüş] [12](https://sportskeeda.com/esports/news-infinity-ward-addresses-visibility-issues-plaguing-modern-warfare-2)\* [13](https://www.techradar.com/gaming/call-of-duty-fans-rejoice-at-recoil-changes-in-the-modern-warfare-3-campaign)
13. Kan herkesin istediği bir şey değil. **Karar:** ayarlarda "Kan efekti" kapatılabilir. [bizim]

## 3. Silah hasarı

14. CS2'de hasar = taban × bölge × mesafe kaybı × zırh. Bölgeler: kafa 4, karın 1,25, göğüs ve kol 1, bacak 0,75. **Karar:** aynı formül, aynı bölgeler. Zırh satın alma olmadığı için zırh, taban hasarın içinde. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata) [ölçüm] [14](https://dmarket.com/blog/cs2-damage)
15. AK-47'nin tabanı 36, zırha karşı 28 civarı; kafaya tek mermi öldürür. **Karar:** Tüfek 28 hasar, kafaya tek mermi, gövdeye dört. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)
16. AWP 115 hasar, zırha karşı 112; gövdeye ve kola tek mermi, bacağa değil. İki atış arası 1,455 saniye. **Karar:** Keskin 112, kol dahil tek mermi, yalnız bacak sağ bırakır; atış aralığı 1,46 saniye. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)
17. Pompalı yakında ezici, uzakta zayıf olmalı. **Karar:** dokuz saçma, 13'er hasar. 5 metrede tek atış, 12 metrede iki atış, 25 metrede neredeyse etkisiz. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata) [ölçüm] [15](https://pubgstatistics.com/weapons/s1897)
18. PUBG'de zırh seviyesi hasarı %30, 40 ve 55 azaltır. **Karar:** almadık; beş dakikalık maçta eşya toplamak oyunu yavaşlatır. [görüş] [16](https://pubg.co.za/guides/armour-and-damage)

Denetimden sonra eklenenler:

69. Ekrandaki hasar sayısı ateş edenin tahminiydi, can ise kuranın hesabıyla düşüyordu; bağlantı takılınca biriken mermiler de reddediliyordu. **Karar:** vuruş işareti anında çıkar, sayı kuranın candan gerçekten düştüğü tam sayıdır. Geciken mermiler bir saniyelik pay içinde sayılır, ölmeden hemen önce sıkılan mermi geçerlidir. [bizim]
70. Can kendiliğinden dolmaz, yeniden doğana kadar kalır; Counter-Strike ve Valorant'ta da çatışmada can kendiliğinden dolmaz. **Karar:** dolma kalktı. Düşük canda kırmızı çerçeve ve kalp sesi yalnız vurulduktan sonra birkaç saniye güçlüdür. [bizim]
71. Valorant'ın Ghost tabancası 30 metreye kadar kafaya 105, gövdeye 30, bacağa 20 ile 26 arası verir. **Karar:** Tabanca 25 metreye kadar 105, 30, 23. [veri] [PC Gamer](https://www.pcgamer.com/valorant-guns-damage-recoil-guide)\* [Dot Esports](https://dotesports.com/valorant/news/damage-stats-for-all-weapons-in-valorant)\*
72. CS2'de bıçağın hızlı kesiği ve ağır saplaması ayrıdır, arkadan saplama öldürür. **Karar:** sol tık 34 (arkadan 76), sağ tık 55 (arkadan 153); kesik saniyede iki, saplama bir. Değerler zırhlı bedene göredir ve bu notta kaynağı yoktur, oyun dosyasında ayrı yazmaz. [bizim]

## 4. Fizik ve isabet

19. CS2'de koşarken ateş dağılır, isabet için önce durulur. Eşiğin en yüksek hızın yaklaşık üçte biri olduğu topluluk ölçümüdür. **Karar:** aynı eşik. Tüfekle 12 metrede durarak isabet %100, yürürken %26. Nişan alarak yürümek telefonda oynanabilirlik için isabetli kalır. [ölçüm] [17](https://csguess.com/blog/cs2-counter-strafing-explained-how-stopping-works-and-what-guides-claim) [18](https://refrag.gg/blog/counter-strafing-the-key-to-precision-aim-in-counter-strike-2/)
20. Tepme deseni öğrenilebilir olmalı. **Karar:** desen her seride aynıdır; önce yukarı, sonra sağa sola. [görüş] [7](https://www.sportskeeda.com/esports/will-counter-strike-2-different-gun-sounds-spray-patterns-cs-go)\*
21. CS2 silahları ince engelleri deler. **Karar:** Tüfek ve Keskin sandık ve ince metalden geçer, hasar düşer. Beton ve konteyner delinmez, saçma hiçbir şeyi delmez. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)
22. PUBG'de merminin uçuş süresi ve düşüşü vardır. **Karar:** almadık. Haritanın uzun kenarında bile mermi birkaç yüzde saniyede varır, fark hissedilmez ama ağ gecikmesiyle karışır. [görüş] [19](https://medium.com/@midopooler/does-bullet-velocity-really-matter-in-pubg-cba1d571ce6f)
23. Koşudan ateşe geçiş anlık olmamalı. **Karar:** silahın kalkması 0,15 ile 0,2 saniye sürer. [bizim]
24. CS2'de pompalı fişek fişek dolar. **Karar:** her fişek 0,5 saniye; ateşe basınca dolum kesilir. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)

## 5. Görüntü

25. Modern Warfare silahları gerçek silahların taranmasıyla yapıldı. **Karar:** tarama yapamayız; kamu malı üç silah modeli, gerçek insan bedeni, kamuflaj, yelek ve miğfer kullandık. Marka ve üretici adı yok. [veri] [20](https://www.inverse.com/article/58506-call-of-duty-modern-warfare-gun-bench-scanning-captain-price-sound)
26. Doldurma aşamaları görünmeli: şarjör çıkar, yenisi girer, kol çekilir. **Karar:** ses ve hareket aynı ana bağlı; Keskin her atıştan sonra kurulur ve dürbün kısa süre kapanır. [bizim]
27. Mermi taşta, tahtada ve metalde ayrı iz bırakır. **Karar:** her malzemenin kendi parçası, izi ve sesi var. [bizim]
28. Çizilen beden isabet bölgelerinin tam üstüne oturmalı, yoksa "vurdum ama saymadı" olur. **Karar:** beden doğrudan isabet iskeletine bağlıdır. [bizim]

## 6. Klavye ve fare

Bu bölümün ve 7. bölümün kaynakları yalnız arama özetinden okundu.

29. Ortak düzen: WASD, Boşluk zıpla, R doldur, sol tık ateş, sağ tık nişan, 1-2-3 ve tekerlek silah. İncelenen oyunların hepsinde aynı ya da çok yakın. **Karar:** varsayılan bu. [veri] [CS2](https://www.bisecthosting.com/blog/counter-strike-2-cs2-controls-mouse-keyboard-pc)\* [PUBG](https://support.pubg.com/hc/en-us/articles/360002074913-What-are-the-basic-game-commands)\* [Apex](https://help.ea.com/en/articles/apex-legends/pc-and-controller-settings/)\*
30. Shift iki ailede farklıdır: Call of Duty, Apex ve PUBG'de koşar, CS2 ve Valorant'ta sessiz yürür. **Karar:** Saha'da koşma ve kayma olduğu için Shift koşar. [veri] [CoD](https://www.xfire.com/warzone-pc-controls-guide)\* [Valorant](https://shacknews.com/article/117434/valorant-pc-controls-and-keybindings)\*
31. Çömelme C ya da Ctrl'dedir, Apex ikisini birden verir: C aç/kapat, Ctrl basılı tut. **Karar:** C aç/kapat, X basılı tut; Ctrl neden yok, 37'de. Koşarken basınca kayar, Shift basılıysa kayma bitince koşu sürer. [veri] [Apex](https://help.ea.com/en/articles/apex-legends/pc-and-controller-settings/)\*
32. CS2'de Q son silah, F inceleme, Tab skor, orta tık işaret. **Karar:** dördü de aynı. İşaret telefonda küçük haritaya dokununca verilir. [veri] [CS2](https://www.yekbot.com/cs-go-pc-keyboard-controls/)\*
33. Oyuncuların en çok değiştirdiği yer farenin yan tuşları, bazıları zıplamayı tekerleğe alır. Krunker her işe iki tuş verir. **Karar:** her iş iki tuş alır; yan tuşlar ve tekerlek atanabilir. [görüş] [Valorant](https://www.setup.gg/guides/valorant-keybinds/)\* [Krunker](https://krunker.io/guides/controls)\*
34. Basılı tutmak herkes için kolay değildir, erişilebilirlik rehberi aç/kapat seçeneği ister. **Karar:** koşma ve nişan aç/kapat yapılabilir. [görüş] [rehber](https://gameaccessibilityguidelines.com/?p=3198)\*
35. CS2'de hassasiyet 1 iken fare sayımı başına 0,022 derece dönülür; profesyoneller 360 dereceyi 45-60 cm'de alır. Bizim eski değer 800 DPI'da 9,5 cm'ydi, aşırı hızlıydı. **Karar:** ölçek CS2 ile aynı, varsayılan 2. [ölçüm] [oyuncu verisi](https://csdb.gg/data/pro-player-settings/)\* [Liquipedia](https://liquipedia.net/counterstrike/Mouse_Settings)\*
36. İşletim sisteminin fare ivmesi nişan alışkanlığını bozar. **Karar:** ham giriş varsayılan açık, desteklemeyen tarayıcıda olağan girişe döner. [veri] [web.dev](https://web.dev/articles/disable-mouse-acceleration)\*
37. Ctrl basılıyken W, T, N sekmeyi kapatır ya da açar; sayfa bunu tek başına engelleyemez. **Karar:** Ctrl varsayılan tuş değil, çömelme C ve X. Maçta tam ekran açılır ve bütün tuşlar oyuna kilitlenir; Chrome ve Edge bunu ayrı istekle, Firefox 151 ve Safari 26.4 sonrası tam ekran seçeneğiyle verir. Kilit yoksa kapanmadan önce onay sorulur. [veri] [Chrome](https://developer.chrome.com/blog/better-full-screen-mode)\* [uyumluluk](https://caniuse.com/mdn-api_element_requestfullscreen_options_parameter_keyboardlock_option)\*

Denetimden sonra eklenenler:

73. Chrome, Esc'ten sonra fare kilidini bir süre yeniden vermez. Oyun bir kez isteyip vazgeçtiği için fare yan ekrana kaçıyordu. **Karar:** kilit alınana kadar yeniden istenir; alınamazsa ekranda “Fare serbest” yazar ve ateş edilmez. [görüş] [three.js forumu](https://discourse.threejs.org/t/how-to-avoid-pointerlockcontrols-error/33017)\*
74. **Karar:** bomba tuşu bombayı ele alır; sol tık basılıyken yolu gösterir ve bırakınca atar, sağ tık yakına bırakır. Telefonda düğme eskisi gibi basılı tutulur. [bizim]

## 7. Çatışma alanı

38. Call of Duty oyuncuları üç koridorlu, okunaklı haritaları ister; kalabalık ve kafanın ucunu gösteren siper sevilmez. **Karar:** orta platform, iki yan koridor, aralarında geçişler. [görüş] [GamesRadar](https://www.gamesradar.com/how-to-build-a-great-call-of-duty-multiplayer-map-according-to-the-players-that-know-the-game-best)\*
39. Küçük haritaların asıl derdi rakibin görüşünde doğmaktır. **Karar:** doğuş noktalarının hiçbiri rakip yarı alandan görünmez; doğan oyuncu duvara değil açıklığa bakar. [görüş] [PC Gamer](https://pcgamer.com/the-worst-map-in-all-of-videogames-is-coming-back)\*
40. Yeni Dust 2'nin hedefi oyuncunun arka plandan ayrılmasıydı. **Karar:** duvarlar açık ve sade; bir yarının konteynerleri yeşil, öbürününki kum rengi, ikisi de soluk; turuncu ve mavi yalnız takımlarındır. [veri] [PC Gamer](https://www.pcgamer.com/new-dust-2-map/)\*
41. İçinden geçilen konteyner ve ortadaki yüksek nokta Shipment ile Rust'ın akılda kalan yanıdır. **Karar:** iki tünel konteyner, ortada içine girilen bir konteyner, iki yanda sundurmalı rampa. [görüş] [Shipment](https://blog.activision.com/call-of-duty/2019-12/Modern-Warfare-Tactical-Map-Intel-Shipment)\*
42. Yön bulmak için uzaktan görünen işaret gerekir. **Karar:** kuzeyde tek vinç, batıda gemi, doğuda bacalar; duvarlarda A ve B. [görüş] [akış yazısı](https://www.gamedeveloper.com/design/deathmatch-map-design-the-architecture-of-flow)\*
43. Gerçekçiliğin büyük kısmı ışıktan gelir. **Karar:** seken ışık önceden hesaplanıp resme yazıldı, telefon yalnız okur. Zayıf bilgisayar güneş gölgesini de aynı resimden alır. [bizim]

Geri bildirimden sonra eklenenler:

66. Bir oyuncu haritayı kalabalık ve göz yorucu buldu. Aksiyon oyunu görüntülerinde kalabalık, hedef aramayı uzmanlarda bile bozuyor (58 kişi). **Karar:** varil, palet, lastik, çuval ve jeneratör kalktı; çatışma alanındaki eşya yalnız beton engel ve sandık. [ölçüm] [Delmas ve ark.](https://www.bohrium.com/paper-details/searching-in-clutter-visual-behavior-and-performance-of-expert-action-video-game-players/813331608114298881-3898)\*
67. Doğadaki görüntülere benzemeyen, orta sıklıkta sert karşıtlıklı desen gözü rahatsız eder; oyunlarda ayrıca sınanmadı. **Karar:** pas, akıntı, çatlak ve çizik neredeyse yok, oluklar geniş ve yumuşak. Aynı altı bakışta sert kenar %9,3'ten %3,9'a, orta sıklık karşıtlığı 4,2'den 2,9'a indi. [ölçüm] [Penacchio ve Wilkins](https://repository.essex.ac.uk/12641/)\* [Juricevic ve ark.](https://pmc.ncbi.nlm.nih.gov/articles/PMC2941908)\*
68. Valorant'ta haritanın görünüşü oynanış netliğinden sonra gelir; Valve, Mirage'da oyuncu boyundaki duvarların gürültüsünü azalttı. **Karar:** duvar ve zemin düz, tabela, boru, kablo ve lastik izi yok; arka plan açık ve soluk. Yeni eşya eklemeden önce aynı ölçüm yapılır. [veri] [Riot](https://playvalorant.com/en-us/news/dev/the-art-of-valorant-map-environments)\* [PC Gamer](https://www.pcgamer.com/valve-has-finally-addressed-player-visibility-in-csgo-but-its-not-perfect-yet)\*

## 8. Oyuncu ruh hâli ve topluluk: neden keyif alınıyor

Bu bölümün kaynakları deneysel çalışmalar ağırlıklıdır. Hepsi arama özetinden okundu, makalelerin tamamı açılmadı; örneklem sayıları özetlerde yazdığı gibidir. Bizim kararlarımızın keyfi artırdığı **ölçülmedi**, yalnız bu bulgulara dayanır.

44. Keyfi en iyi açıklayan üç ihtiyaç: seçebilmek, becerebilmek, birileriyle bağ kurmak. **Karar:** iki silahı, bombayı ve görünümü herkes serbestçe seçer; ilerleme becerinin kendisidir; sonuç ekranında herkes iyi yaptığı bir işle anılır. [ölçüm] [21](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf)\*
45. Dereceli ve okunur geri bildirim iyi gelir, aşırısı beceri hissini bozar. **Karar:** vuruş, kafa ve öldürme ayrı kalır; övgü tek satırdır, en çok iki söz gösterir. [ölçüm] [22](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)\*
46. Gerilim FPS keyfini artırır (n=63); orta zorluk en çok sevilendir (n=74). **Karar:** son 30 saniye ve maç sayısı müzikle gerilir, eşitlikte “altın vuruş” oynanır. [ölçüm] [23](https://madoc.bib.uni-mannheim.de/49692/)\* [24](https://link.springer.com/content/pdf/10.1007/978-3-642-04052-8_1.pdf)\*
47. Başa baş biten maç farklı bitenden keyifli; az farkla kazananların %69’u yeniden oynamak istedi (n=72). **Karar:** “Dengeli” botlar sayı farkına göre kolaylaşır ya da zorlaşır, varsayılan budur. [ölçüm] [25](https://www.eurekalert.org/news-releases/511802)\*
48. Activision denemesinde seviyeye göre eşleştirme gevşetilince oyuncuların %90’ı oyuna daha az döndü. **Karar:** üç kişilik arkadaş grubunda eşleştirme olmaz; yerine isteğe bağlı “Denge yardımı” var: geride kalanın hasarı en çok %20 artar. [veri] [26](https://www.videogameschronicle.com/news/removing-skill-based-matchmaking-leads-to-a-drop-in-players-activision-study-suggests/)\*
49. Yardım açıkça söylenince oyuncular kabul ediyor. **Karar:** denge yardımı kapalı gelir, odayı kuran açar, açıkken yüzdesi ekranda yazar. Gizli yardım yok. [ölçüm] [27](https://prism.ucalgary.ca/handle/1880/50672)\*
50. Ölümün ne olduğunu anlamak adil hissettirir. **Karar:** ölüm ekranı silahı, mesafeyi, senin verdiğin hasarı ve karşındakinin kalan canını söyler. [ölçüm] [28](https://mspace.lib.umanitoba.ca/items/19babee3-45fd-491a-afdc-3ad394193fa6)\*
51. Arkadaşa karşı oynamak yabancıya, yabancıya karşı oynamak bilgisayara karşı oynamaktan daha güçlü duygu verir. **Karar:** karnede arkadaşlarınla aranızdaki sayı tutulur; hesabı kapatmak ayrı söylenir. [ölçüm] [29](https://typeset.io/pdf/spatial-presence-and-emotions-during-video-game-playing-does-35sqtvw8iy.pdf)\*
52. Ses, deneyimin ölçülen bütün boyutlarını etkiledi. Müziğin tek başına etkisi belirsiz; güçlü müzik gerilimi ve risk almayı artırıyor. **Karar:** müzik yalnız gergin anlarda çalar, ayrı düzeyi vardır, kapatılabilir. [ölçüm] [30](https://uwaterloo.ca/scholar/lnacke/node/1495)\* [31](https://unbscholar.lib.unb.ca/handle/1882/37590)\*
53. Kendi karakterini biçimlendiren kişi onunla özdeşleşir, daha istekli oynar. **Karar:** başlık, kamuflaj ve gözlük seçimi; hepsi baştan açıktır, isabet alanını değiştirmez. [ölçüm] [32](https://researchr.org/publication/BirkABM16)\*
54. Eğitim bölümü yalnız karmaşık oyunlarda işe yarıyor. **Karar:** zorunlu eğitim yok; ilk maçlarda tek satır ipucu ve isteyene atış alanı var. [ölçüm] [33](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/)\*
55. Puan ve seviye daha çok iş yaptırır, içten gelen isteği artırmaz. **Karar:** seviye ve kilit yok; karne yalnız bilgi verir. [ölçüm] [34](https://glassmanlab.seas.harvard.edu/annotated_works/mekler17.pdf)\*
56. Günlük görevler ve kaçırma korkusu angarya olarak yaşanabiliyor; incelenen 1.496 mobil oyunun yalnız yaklaşık onda birinde karanlık desen yoktu. **Karar:** günlük görev, seri baskısı, sandık, satış ve geri çağırma bildirimi yok. [ölçüm] [35](https://arxiv.org/abs/2412.05039)\* [36](https://research-portal.uu.nl/en/publications/daily-quests-or-daily-pests-the-benefits-and-pitfalls-of-engageme/)\*
57. Sesli sohbet kırıcı davranışın başlıca yollarından biri. **Karar:** sohbet yok; maç sonunda üç hazır olumlu söz var, iki saniyede birden sık yollanmaz. [ölçüm] [37](https://arxiv.org/html/2410.00978v2)\*
58. Turuncu-kırmızıya yakın takım rengi bir çalışmada maçların %55’ini kazandı (1.347 maç); sıcak ışık daha iyi oynattı. **Karar:** sıcak akşam ışığı kaldı. Takımların rengi değişmedi, ama yeni bir rakip rengi seçilirken bu akılda tutulur. [ölçüm] [38](https://www.nbcnews.com/id/wbna25129927)\* [39](https://pubmed.ncbi.nlm.nih.gov/18422403/)\*

## 9. En sevilen oyunlarla karşılaştırma

59. Halo’nun “altın üçgeni” silah, bomba ve yakın dövüştür; hepsi her an elinin altındadır. **Karar:** iki silah, tek tuşla bomba ve bıçak. Bomba 22 saniyede yenilenir, para ya da toplama istemez. [görüş] [40](https://www.halopedia.org/Weapons_(gameplay))\*
60. Counter-Strike ve Valorant’ta sis ve flaş, vurmadan alan kazandırır. **Karar:** üç bomba: el bombası, sis, flaş. Sis botların da görüşünü keser; flaşa arkasını dönen kurtulur. [bizim]
61. Call of Duty’de takım ölüm maçı temel, silah yarışı en sevilenlerden. **Karar:** Takım, Herkes tek, Silah yarışı ve Bölge. [görüş] [41](https://www.thegamer.com/call-of-duty-modern-warfare-best-game-modes-ranked/)\*
62. Son vuruşun tekrarı kaldırılınca oyuncular geri istedi. **Karar:** maçı bitiren vuruş vuranın gözünden ağır çekimle gösterilir, dokununca geçilir. [görüş] [42](https://www.charlieintel.com/black-ops-cold-war/cold-war-players-want-best-play-scrapped-and-final-killcam-to-return-96883/)\*
63. Valorant kafadan vuruş yazısını ekranı sadeleştirmek için kaldırdı, itiraz geldi; değişen kafa sesi bir günde geri alındı. **Karar:** kafa sesi olduğu gibi kaldı, yazısı küçük ve kısa. [görüş] [43](https://dotesports.com/valorant/news/why-was-the-valorant-headshot-banner-removed)\* [44](https://kotaku.com/players-disliked-valorants-new-headshot-sound-so-much-t-1843183562)\*
64. Krunker kurulum istemediği, hareketi derin olduğu ve görünümler dengeyi bozmadığı için seviliyor. **Karar:** linkle giriş, kayma ve siper tırmanma sürüyor; görünüm yalnız görünümdür. [görüş] [45](https://dinogame.gg/blog/krunker-io-review/)\*
65. Nişancı oyunu sevenler en çok yıkım, heyecan ve topluluk arıyor. **Karar:** heyecan ve topluluk işlendi. **Yıkılan harita yok:** hazır ışık ve telefon hızı buna elvermiyor. [ölçüm] [46](https://quanticfoundry.com/2016/09/08/design-rubric-map-of-shooter-games/)\*

Bağlantı:

75. Sunucu olmadığı için maç kuranın sayfasında yürür. **Karar:** kuran çıkarsa oda, içeridekilerden birine aynı skorla geçer. Kopan oyuncunun yeri 12 saniye tutulur ve bu sürede vurulmaz. Linke ilk giren, kuran yoksa on saniye sonra odayı devralır; iki kuran olursa maçı olan kalır. [bizim]
76. Doğrudan yol en düşük gecikmedir. **Karar:** kurulamazsa oyun aktarıcıdan yürür, arkada doğrudan yol denenmeye devam eder ve açılınca maç kesilmeden geçilir. Tanışma için üç aktarıcı kullanılır, biri yeterlidir. Kendi aktarma sunucumuz (TURN) yok: bazı şirket ağlarında oyun yalnız yedek yoldan yürür. [bizim]
77. Kuran sekmeyi arkaya alınca tarayıcı çizimi durdurur. **Karar:** bilgisayarda kurallar ayrı bir zamanlayıcıyla yürümeye devam eder. Telefon arkadaki sayfayı tümüyle durdurabilir, o zaman oda devredilir. [bizim]
78. İkinci harita: Fabrika. **Karar:** dış görünüş açık harita verisindeki bina izinden ve herkese açık tanıtım karelerinden esinlenir. İçerisi kurgusaldır, şirket adı ve logosu yazılmaz, uydu görüntüsü üzerinden çizim yapılmaz. [bizim]
79. Tek cepheli bir bina 180° dönünce anlamını yitirir. **Karar:** Fabrika kuzey-güney ekseninde aynadır; iki takım da aynı yolu aynı uzaklıkta yürür. Doğuş yerinden rakip yarı hiç görünmez. [bizim]
80. Haritayı odayı kuran seçer. Kurallar o anda, görüntü dokular inince değişir; kuran çıkarsa maç aynı haritada sürer. Haritanın kutuları `oyun.js` içindeki `MAPS` listesindedir. Liman'ın ışığı `yapim/isik.mjs` ile, Fabrika'nın bütün görüntüsü 83. maddedeki yolla hazırlanır. [bizim]
81. Fabrika, tesisin herkese açık tanıtım filmi ile harita sitelerindeki ziyaretçi fotoğraflarına bakılarak baştan kuruldu: cephe boyunca beton yol, iki katlı yeşil cam şerit, yuvarlak pencereli kuleler, kamelya, toplanma tabelası, orta gerilim hücreleri, sarı vinç yolu, mavi askı rayları. **Karar:** görüntülerin kendisi kullanılmaz, her şey baştan modellenir. Kişi, ad, marka, ekran içeriği ve gerçek üretim yerleşimi haritaya girmez. [bizim]
82. Gerçek hissi süsten değil doğru biçimden ve ışıktan gelir. **Karar:** her eşya gerçek ölçüsünde ve yerinde mantıklıdır (minibüs park çizgisinde, sandık yükleme kapısında, hücre tekerlekli kızakta). Zemin ve duvarlar soluk ve desensiz bırakılır, doygun renk küçük parçalarda kalır: göz yorulmaz, rakip arka plandan ayrılır. [bizim]
83. Fabrika görüntüsü `yapim/` içinde Blender betiğiyle üretilir: `doku2.py` dokuları, `fabrika.py … pisir` Cycles ışığını, `fabrika.py … yaz` `fabrika.bin` dosyasını çıkarır (kutular önce `kutu.json` olarak doku klasörüne yazılır). Zemin ve duvar ışığı `isik3`/`gunes3` dokusunda, eşyalarınki köşelerdedir. Işık her üçgenin biraz içinden ölçülür, böylece başka parçanın altında kalan köşe siyah çıkmaz. Kutular değişirse üçü de yeniden koşulur. [bizim]
84. Çalışanların gözünde fabrika yalnız üretim bandı değildir. **Karar:** iç mekân üç ayrı odadır: ortada döner kapılı ve galerili lobi, +z yanında yemekhane, −z yanında üretim. Çarpışma kutuları iki yarıda aynıdır (tek fark yemekhanenin asma tavanı), yalnız görünüş değişir: `fabrika.py` içindeki `ikili()` aynı kutuya bir yanda yemekhane, öbür yanda üretim eşyası koyar. [bizim]
85. Uzaktaki ayrıntı görünmez ama çizilir. **Karar:** harita on dört bölüme ayrılır, her bölümün dört sade üçgen listesi vardır; atılan ayrıntı ekranda bir buçuk noktadan küçükse sade liste çizilir. Gökyüzü ve zemin en son boyanır. [bizim]
86. Yol bulmada iki kare arası ancak hedef karenin yüksekliğine de varılırsa yürünebilir sayılır. Eskiden rafın dibine varmak üstüne çıkmak sayılıyor, bot rafa dayanıp kalıyordu. [bizim]
87. Harita düzeni ölçülerek ayarlandı: görünen alan, en uzun görüş, sipere uzaklık ve bot maçlarında ölümlerin yeri. Araştırmalar ölçütleri verdi; kesin bir siper aralığı sayısı veren kaynak bulunamadı, eşikler Liman'la karşılaştırılarak seçildi. **Karar:** oda duvarları, servis pencereleri ve galeriyle uzun hatlar kırıldı; doğuş noktaları rakip yarıdan görünmez; Bölge modunda dört ayrı yer vardır (yol, galeri, kamelya, giriş). [ölçüm] [AIIDE](https://ojs.aaai.org/index.php/AIIDE/article/download/12680/12528/16197) [Güttler ve Johansson](https://svn.sable.mcgill.ca/sable/courses/COMP763/oldpapers/guttler-03-spatial.pdf) [Hullett ve Whitehead](https://eis.ucsc.edu/papers/khullett-fdg-doccon-camera-ready.pdf)
88. Parlak zemin yansıması odanın duvar, cam ve lambalarından açılışta bir kez çizilen küplerden okunur (`fabrika.js`, `parlat`); her karede ek çizim yoktur. Turuncu ve mavi takım renkleridir, iri siperlerde soluk tonları kullanılır. [bizim]
89. Her odanın ayrı ortam sesi vardır (üretimde uğultu ve havalı tabanca, yemekhanede mırıltı ve çatal, dışarıda serçe); ayak sesini örtmeyecek kadar kısıktır. [bizim]
90. **Rakip artık saklanmaz, tanınır.** Eski kamuflaj işini fazla iyi yapıyordu: turuncu takımın kumaşı haki, duvarlar ve sandıklar da öyle. Ölçüm (`rakip ile çevresindeki halkanın Lab renk farkı / çevrenin dağınıklığı`; iki haritada bot konumlarından rastgele görüşler, her sürüm ve haritada 105 görüş): rakibin zor seçildiği anlar Liman'da %44'ten %2'ye, Fabrika'da %42'den %6'ya indi; yalnız turuncuda ikisinde de %66 idi, %4 ve %6 oldu. Kumaş artık takım renginin koyu tonları, yelek ve miğfer takım rengi. Vuruş alanı değişmedi. Hedefin fark edilmesi, çevresiyle parlaklık farkına bağlıdır. [ölçüm] [çalışma](https://pmc.ncbi.nlm.nih.gov/articles/PMC5031667)
91. **Kenar ışığı** (`belir`, gorunum.js): askerin kenarında takım renginde ince ışık var, uzakta güçlenir; gölgede tamamen kararmaz, sis üstüne binmez. Duvar arkasından görünmez, herkeste aynıdır, bütün kademelerde çalışır. Valorant'ın kenar ışığı ve CS'nin oyuncu kontrastı ayarından alınan ilke. [Riot](https://www.riotgames.com/en/news/valorant-shaders-and-gameplay-clarity) [PC Gamer](https://www.pcgamer.com/valve-has-finally-addressed-player-visibility-in-csgo-but-its-not-perfect-yet)
92. **Takım renklerinde yeşil yok.** Yaprakta ve fabrikanın yeşil duvarında kayboluyordu; yerine pembe geldi.
93. **Liman'ın yan koridorlarının ortasına iki katlı sandık** kondu (x ±8, z ±1). Bir noktadan görünen alan %36'dan %30'a indi, ortanca vuruş uzaklığı 18.7 metreden 15.9'a. 43 aday yer tarandı, görüşü en çok bu kesti.
94. **Görüntüde kapalı, kuralda açık yer bırakma.** Fabrika lobisindeki iri saksı bitkisi ve geniş ağaç, kurşunun geçtiği yerde rakibi örtüyordu. Bitki alçaldı, ağaç inceldi, robotun direği iki yanda da çarpışma kutusu oldu. Süs eklerken yaprak kutunun dışına taşmasın.
95. **Göz hizası sakin.** Yemekhane raflarının 1.15–1.70 arası boş yeşil pano; içecek dolapları beyaz ve gri, şişeler soluk. Mavi ve turuncu yalnız takımlarındır.
96. **Adım sesi önceliklidir.** Yakında adım varken ortam sesi bir an kısılır, rastgele oda sesleri bekler. Bahçede çim hışırtısı, içeride hafif yankı: yer kulaktan anlaşılır.
97. **Fabrika yolu ortadan bölündü** (sevk sandıkları, x −0.5, z ±3.3, boy 2.3). Bot maçlarında ölümlerin %60'ı yoldaydı, %44'e indi; lobi, yemekhane ve üretimin payı arttı. Yoldan görünen alan %29'dan %23'e, doğar doğmaz ölüm %5'ten %2'ye indi. 40 yer tarandı; ikinci bir çift belirgin bir şey katmadığı için konmadı. Bahçe hâlâ az kullanılır (bulunma %10): dolaşma yolu olarak kaldı. [ölçüm]
98. **Her engel hesaba girdi.** Her kutunun tek başına kestiği görüş ölçüldü; hiçbir şey kesmeyenler yalnız basamaklar ve duvar dibi eşyasıdır. İki haritada da çıkmaz köşe yok: her yerin en az iki çıkışı var. Küçük haritada iki halka ve ortada kesişme, çıkmaz olmaması genel kabul gören ilkedir. [ölçüm] [Good FPS map design](https://critpoints.net/2018/02/18/good-fps-map-design/)
99. **Adım sesi ölçüldü** (300–4000 Hz, ortam sesine göre). Koşan rakip 18 metrede her odada ortamın en az 9 dB üstündedir; bahçede 3 dB idi, ortam kısıldı ve çim adımı güçlendi. Ses değişince bu ölçüm yinelenir. [ölçüm]
100. Mirage ve eski CS haritalarından alınan: orta alan iki yanı bağlar ve herkes orada karşılaşır (Fabrika'da yol, Liman'da rampa); az ama belirgin sandık. Kaynakların çoğu oyuncu rehberi ve blogdur, bilimsel kanıt değildir. [Mirage rehberi](https://csdb.gg/maps/mirage/)

Denetim karnesi (10 üzerinden, kendi değerlendirmemiz; ölçü Counter-Strike 2, Valorant ve Krunker):

| Konu | Önce | Sonra | 10 olmasına engel |
|---|---|---|---|
| Silah hasarı | 7 | 9,5 | zırh satın alma yok |
| Hasarın doğruluğu | 5 | 9 | isabeti atan hesaplar, bağımsız hakem yok |
| Hareket ve mermi fiziği | 8 | 8 | bu turda değişmedi |
| Klavye ve fare | 5 | 9 | tuş kilidi vermeyen tarayıcıda Ctrl kısayolları tarayıcınındır |
| Tarayıcı uyumu | 6 | 8,5 | gerçek Safari ve iPhone'da denenmedi |
| Bağlantı | 5 | 8 | kendi sunucumuz ve TURN yok |
| Görüntü | 7 | 7 | yalnız kol kumaşı düzeldi |

## 10. Değiştirmeyeceğimiz ilkeler

- Takım rengi uzaktan okunur kalır; gerçekçilik rakibi görünmez yapmaz.
- Bütün silahlar, bombalar ve görünümler herkese açıktır, satın alma ve gizli avantaj yok.
- Zayıf bilgisayar ve telefonda önce süs azalır, isabet ve hareket hesabı aynı kalır.
- Oyuna geri çağırmak için baskı kurulmaz: günlük görev, seri, süreli ödül, şans kutusu yok.
- Oyunu değiştiren her yardım ekranda yazar.
- Serbest yazı ve sesli sohbet yok.
