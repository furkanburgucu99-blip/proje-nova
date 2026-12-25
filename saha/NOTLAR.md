# Saha için çalışma notları

Aralık 2026'da PUBG, Call of Duty ve Counter-Strike 2 üzerine yapılan taramanın maddeleri. Her madde üç şey söyler: **ne öğrendik**, **bizim kararımız** ve **nereden**.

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

14. CS2'de hasar = taban × bölge × mesafe kaybı × zırh. Bölgeler: kafa 4, karın 1,25, göğüs ve kol 1, bacak 0,75. **Karar:** aynı formül. Bölgeler: karın 1,25, göğüs 1, kol 0,85, bacak 0,75. Zırh satın alma olmadığı için zırh, taban hasarın içinde. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata) [ölçüm] [14](https://dmarket.com/blog/cs2-damage)
15. AK-47'nin tabanı 36, zırha karşı 28 civarı; kafaya tek mermi öldürür. **Karar:** Tüfek 28 hasar, kafaya tek mermi, gövdeye dört. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)
16. AWP 115 hasarla gövdeye tek mermi, bacağa değil. **Karar:** Keskin 112: kafa, göğüs ve karın tek mermi; kol ve bacak sağ bırakır. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)
17. Pompalı yakında ezici, uzakta zayıf olmalı. **Karar:** dokuz saçma, 13'er hasar. 5 metrede tek atış, 12 metrede iki atış, 25 metrede neredeyse etkisiz. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata) [ölçüm] [15](https://pubgstatistics.com/weapons/s1897)
18. PUBG'de zırh seviyesi hasarı %30, 40 ve 55 azaltır. **Karar:** almadık; beş dakikalık maçta eşya toplamak oyunu yavaşlatır. [görüş] [16](https://pubg.co.za/guides/armour-and-damage)

## 4. Fizik ve isabet

19. CS2'de koşarken ateş dağılır, isabet için önce durulur. Eşiğin en yüksek hızın yaklaşık üçte biri olduğu topluluk ölçümüdür. **Karar:** aynı eşik. Tüfekle 12 metrede durarak isabet %100, yürürken %26. Nişan alarak yürümek telefonda oynanabilirlik için isabetli kalır. [ölçüm] [17](https://csguess.com/blog/cs2-counter-strafing-explained-how-stopping-works-and-what-guides-claim) [18](https://refrag.gg/blog/counter-strafing-the-key-to-precision-aim-in-counter-strike-2/)
20. Tepme deseni öğrenilebilir olmalı. **Karar:** desen her seride aynıdır; önce yukarı, sonra sağa sola. [görüş] [7](https://www.sportskeeda.com/esports/will-counter-strike-2-different-gun-sounds-spray-patterns-cs-go)\*
21. CS2 silahları ince engelleri deler. **Karar:** Tüfek ve Keskin sandık, varil ve ince metalden geçer, hasar düşer. Beton ve konteyner delinmez, saçma hiçbir şeyi delmez. [veri] [11](https://raw.githubusercontent.com/SteamDatabase/GameTracking-CS2/master/game/csgo/pak01_dir/scripts/weapons.vdata)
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
31. Çömelme C ya da Ctrl'dedir, Apex ikisini birden verir: C aç/kapat, Ctrl basılı tut. **Karar:** ikisi de var. Koşarken basınca kayar, Shift basılıysa kayma bitince koşu sürer. [veri] [Apex](https://help.ea.com/en/articles/apex-legends/pc-and-controller-settings/)\*
32. CS2'de Q son silah, F inceleme, Tab skor, orta tık işaret. **Karar:** dördü de aynı. İşaret telefonda küçük haritaya dokununca verilir. [veri] [CS2](https://www.yekbot.com/cs-go-pc-keyboard-controls/)\*
33. Oyuncuların en çok değiştirdiği yer farenin yan tuşları, bazıları zıplamayı tekerleğe alır. Krunker her işe iki tuş verir. **Karar:** her iş iki tuş alır; yan tuşlar ve tekerlek atanabilir. [görüş] [Valorant](https://www.setup.gg/guides/valorant-keybinds/)\* [Krunker](https://krunker.io/guides/controls)\*
34. Basılı tutmak herkes için kolay değildir, erişilebilirlik rehberi aç/kapat seçeneği ister. **Karar:** koşma ve nişan aç/kapat yapılabilir. [görüş] [rehber](https://gameaccessibilityguidelines.com/?p=3198)\*
35. CS2'de hassasiyet 1 iken fare sayımı başına 0,022 derece dönülür; profesyoneller 360 dereceyi 45-60 cm'de alır. Bizim eski değer 800 DPI'da 9,5 cm'ydi, aşırı hızlıydı. **Karar:** ölçek CS2 ile aynı, varsayılan 2. [ölçüm] [oyuncu verisi](https://csdb.gg/data/pro-player-settings/)\* [Liquipedia](https://liquipedia.net/counterstrike/Mouse_Settings)\*
36. İşletim sisteminin fare ivmesi nişan alışkanlığını bozar. **Karar:** ham giriş varsayılan açık, desteklemeyen tarayıcıda olağan girişe döner. [veri] [web.dev](https://web.dev/articles/disable-mouse-acceleration)\*
37. Ctrl ile çömelirken W'ye basmak tarayıcıda sekmeyi kapatır. Chrome ve Edge tam ekranda bu tuşları oyuna verebilir, Firefox ve Safari veremez. **Karar:** maç tam ekran açılır ve tuşlar kilitlenir; öteki tarayıcılarda kapanmadan önce onay sorulur. [veri] [Chrome](https://developer.chrome.com/docs/capabilities/web-apis/keyboard-lock)\*

## 7. Çatışma alanı

38. Call of Duty oyuncuları üç koridorlu, okunaklı haritaları ister; kalabalık ve kafanın ucunu gösteren siper sevilmez. **Karar:** orta platform, iki yan koridor, aralarında geçişler. [görüş] [GamesRadar](https://www.gamesradar.com/how-to-build-a-great-call-of-duty-multiplayer-map-according-to-the-players-that-know-the-game-best)\*
39. Küçük haritaların asıl derdi rakibin görüşünde doğmaktır. **Karar:** doğuş noktalarının hiçbiri rakip yarı alandan görünmez; doğan oyuncu duvara değil açıklığa bakar. [görüş] [PC Gamer](https://pcgamer.com/the-worst-map-in-all-of-videogames-is-coming-back)\*
40. Yeni Dust 2'nin hedefi oyuncunun arka plandan ayrılmasıydı. **Karar:** duvarlar açık ve sade, konteyner renkleri soluk; turuncu ve mavi yalnız takımlarındır. [veri] [PC Gamer](https://www.pcgamer.com/new-dust-2-map/)\*
41. İçinden geçilen konteyner ve ortadaki yüksek nokta Shipment ile Rust'ın akılda kalan yanıdır. **Karar:** iki tünel konteyner, ortada içine girilen bir konteyner, iki yanda sundurmalı rampa. [görüş] [Shipment](https://blog.activision.com/call-of-duty/2019-12/Modern-Warfare-Tactical-Map-Intel-Shipment)\*
42. Yön bulmak için uzaktan görünen işaret gerekir. **Karar:** kuzeyde kırmızı vinçler, batıda gemi, doğuda bacalar; duvarlarda A, B ve rıhtım yazıları. [görüş] [akış yazısı](https://www.gamedeveloper.com/design/deathmatch-map-design-the-architecture-of-flow)\*
43. Gerçekçiliğin büyük kısmı ışıktan gelir. **Karar:** seken ışık önceden hesaplanıp resme yazıldı, telefon yalnız okur. Zayıf bilgisayar güneş gölgesini de aynı resimden alır. [bizim]

## 8. Değiştirmeyeceğimiz ilkeler

- Takım rengi uzaktan okunur kalır; gerçekçilik rakibi görünmez yapmaz.
- Silahların üçü de herkese açıktır, satın alma ve gizli avantaj yok.
- Zayıf bilgisayar ve telefonda önce süs azalır, isabet ve hareket hesabı aynı kalır.
