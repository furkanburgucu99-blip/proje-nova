# Futbol oyunu için çalışma notları

Aralık 2026'da yapılan taramanın maddeleri. Her madde üç şey söyler: **ne öğrendik**, **bizim kararımız** ve **nereden**.

Kanıtın türü köşeli parantezde yazar:

- **[ölçüm]** bilimsel ölçüm ya da resmî bilgi
- **[kod]** açık kaynaklı bir futbol motorunun kodunda gördüğümüz değer
- **[görüş]** oyuncu yorumu, forum ya da inceleme yazısı. Çoğunluk ölçümü değildir, yalnız tekrar eden şikâyeti ya da övgüyü gösterir
- **[bizim]** kaynağa dayanmayan kendi tercihimiz

Forum maddelerinin çoğu arama özetlerinden okundu, sayfaların tamamı bu ortamdan açılamadı.

## 1. Top fiziği

1. Top ayağa yapışık olmamalı. PES 5 ve 6'nın yıllar sonra hâlâ övülen yanı topla oyuncunun ayrı iki cisim gibi durması; Sensible Soccer'da da hızlı koşarken sert dönen topu kaçırabiliyordu. **Karar:** top her zaman kendi fiziğiyle yuvarlanır, oyuncu ona adım adım dokunur. Yavaşken top ayağın dibinde, deparda bir metreden fazla önde. Rakip araya girebilir. [görüş] [1](https://evoweb.uk/threads/why-are-pes-5-6-so-highly-regarded.98169/) [2](https://www.giantbomb.com/wd/3030-27453)
2. Hava direnci hıza göre değişir: katsayı yavaş topta 0,5'e yakın, hızlı topta 0,2'ye yakındır. Sert şut bu yüzden "süzülür", yavaşlayınca birden düşer. **Karar:** iki değer arasında yumuşak geçiş. [ölçüm] [3](https://arxiv.org/pdf/1710.02784) [4](https://nasa.gov/aeronautics/aeronautics-stem/bga/drag-on-a-soccer-ball)
3. Falso, dönüş ve hızla orantılı yan kuvvettir (Magnus). **Karar:** köşeye yerleştirilen şut ve uzun pas gerçek dönüş alır, topun yolu bu kuvvetle bükülür. Sonradan sihirli düzeltme yok. [ölçüm] [5](https://eprints.whiterose.ac.uk/11156/1/paper_2.pdf) [6](https://nasa.gov/aeronautics/aeronautics-stem/bga/forces-on-a-soccer-ball)
4. Yetişkinde en sert ayak üstü vuruşu 18-35 m/sn arasında. **Karar:** şutlar 17-31 m/sn. [ölçüm] [7](https://jssm.org/jssm-06-154.xml-abst)
5. Açık kaynak motorda top saniyede 100 adımda hesaplanıyor; yerde hem sabit hem hızın karesiyle artan bir sürtünme var, sert çarpan top yerde daha çok yavaşlıyor. **Karar:** 120 adım, aynı iki parçalı sürtünme. [kod] [8](https://github.com/google-research/football)
6. Aynı motor topun birkaç saniye sonrasını önceden hesaplayıp herkese veriyor; pas karşılama ve kaleci bununla çalışıyor. **Karar:** biz de öyle. [kod] [8](https://github.com/google-research/football)

## 2. Pas ve şut

7. En çok övülen şey "pas hissi". Kötüsü de en çok kızdıran şey: pasın nişan alınan kişiye gitmemesi. **Karar:** pas yönü önce çubuğun gösterdiği yöndür; yardım yalnız o yöne yakın arkadaşı seçer. Seçilecek arkadaşın altında işaret görünür, basmadan önce kime gideceği bellidir. [görüş] [1](https://evoweb.uk/threads/why-are-pes-5-6-so-highly-regarded.98169/) [9](https://steamcommunity.com/app/996470/discussions/0/1629663905418910440) [10](https://steamcommunity.com/app/2195250/discussions/0/3886100869059332297)
8. Motorda hedef seçimi uzaklık ve açı farkının toplamıyla yapılıyor, arkadaşın koşusu pas süresi kadar ileri alınıyor. **Karar:** aynı mantık. [kod] [8](https://github.com/google-research/football)
9. Motorda şutun zorluğu tek zara bağlı değil: beden açısı, koşu hızı, topa uzanma, topun geliş hızı ve istenen güç ayrı ayrı etkiler. **Karar:** aynı beş etken, artı baskı. Isabetsizliğin nedeni hep görülebilir bir şey olur. [kod] [8](https://github.com/google-research/football)
10. Falso ve yön vuruştan sonra da biraz etkilenebiliyordu (Sensible Soccer). **Karar:** almadık; ağ gecikmesinde farklı telefonlarda farklı hissettirir. [görüş] [11](https://www.escapistmagazine.com/sensible-soccer/)

## 3. Savunma ve ikili mücadele

11. EA FC'de tekrar eden şikâyet: savunma, zamanlama yerine otomatiğe bağlı; bilgisayar kendiliğinden top kapıyor. FC 26'nın övülen değişikliği otomatik müdahalelerin azalması. **Karar:** oyuncunun yönettiği futbolcu kendiliğinden müdahale etmez. Önünü kesmek ve doğru anda basmak gerekir. [görüş] [12](https://forums.ea.com/discussions/fc-26-general-discussion-en/let%E2%80%99s-all-be-honest-with-ourselves---ea-fc-26-is-terribly-bad-/12779632) [13](https://www.goal.com/en-ug/news/fc-26-first-impressions-is-ea-finally-delivering-the-gameplay-revolution-we-ve-been-waiting-for/blt775599ac49f1a489)
12. Müdahale animasyonu çalıma göre çok yavaş kalınca savunma imkânsız geliyor. **Karar:** ayakta müdahale çeyrek saniyede biter; ıskalamanın bedeli yarım saniyelik denge kaybıdır. [görüş] [14](https://www.sportskeeda.com/esports/5-common-ea-fc-24-complaints-devs-address-next)
13. Sonsuz sekme: top hep hücum edene geri dönüyor. **Karar:** başarılı müdahalede top müdahale edenin önüne gider, kaleci de topu kaleden uzağa ve yana çeler. [görüş] [12](https://forums.ea.com/discussions/fc-26-general-discussion-en/let%E2%80%99s-all-be-honest-with-ourselves---ea-fc-26-is-terribly-bad-/12779632)
14. Yanlış oyuncuya geçiş savunmanın en sinir bozucu anı. **Karar:** savunmada geçiş yalnız düğmeyle; topa ve kaleye en uygun kişi seçilir, sıradaki seçilecek kişi önceden işaretlidir. [görüş] [15](https://www.ea.com/en-gb/news/the-backpage-tactical-defending-help)
15. İstenmeden yapılan kayarak müdahaleler telefonda sık şikâyet. **Karar:** kayma ayrı düğmede, top bizdeyken aynı düğme çalımdır ve kısa süre içinde el değiştirirse kaymaya dönüşmez. [görüş] [16](https://www.hardcoredroid.com/ea-sports-fc-mobile-review/)

## 4. Kaleci

16. En sık şikâyet: dibindeki topu yiyen ya da bir maçta duvar, ötekinde elek olan kaleci. **Karar:** kaleci hile yapmaz, sonuç önceden belirlenmez; tepki süresi, uzanma hızı ve kol boyu vardır, top bunların içindeyse çıkar. [görüş] [12](https://forums.ea.com/discussions/fc-26-general-discussion-en/let%E2%80%99s-all-be-honest-with-ourselves---ea-fc-26-is-terribly-bad-/12779632)
17. Penaltıda top yarım saniyede gelir; kalecinin yana uçuşu en az 0,6, üst köşe 1 saniye sürer. Yani köşeye giden sert penaltıyı kurtarmak için önceden karar gerekir. **Karar:** penaltıda kaleci vuruştan biraz önce taraf seçer. [ölçüm] [17](https://www.frontiersin.org/articles/10.3389/fspor.2020.00013/endNote) [18](https://link.springer.com/article/10.1007%2Fs12662-018-0506-3)
18. Motorda kaleci topla iki direk arasındaki açıortayda durur, savunması geride kaldıysa öne çıkıp açıyı kapatır. **Karar:** aynısı. [kod] [8](https://github.com/google-research/football)

## 5. Kurallar

19. Rematch'in (5'e 5) en çok övülen yanı duraksamaması: taç, aut, ofsayt yok. **Karar:** saha tel örgülü halı saha. Top bandlardan döner, oyun durmaz, ofsayt yok. [görüş] [19](https://www.espn.com/gaming/story/_/id/45545318/rematch-review-sloclap-soccer-simulation) [20](https://lordsofgaming.net/2025/06/rematch-review-a-football-star-in-the-making/)
20. Aynı oyunda hiç faul olmaması arkadan dalmayı bedava yapar. **Karar:** topa değmeden adama kayan faul yapar: serbest vuruş, ceza alanında penaltı. Ayakta müdahale faul olmaz. [bizim]
21. Futsal'da takım 5 kişidir, duran top 4 saniyede kullanılır, uzatılmış penaltı 10 metreden atılır. **Karar:** 5'e 5, duran topta 4 saniye. Saha (44×26 m) ve kale (4×2,2 m) ölçüsü bizim; resmî futsal ölçüsü değil. [ölçüm] [21](https://inside.fifa.com/en/news/a-crash-course-in-futsal-rules) [22](https://www.uefa.com/futsaleuro/news/02a1-1fb24e8f7cf0-770f187e1dd7-1000--football-vs-futsal-the-key-differences)
22. Beraberlikte bir buçuk dakikalık altın gol, yine olmazsa penaltılar. [bizim]

## 6. Kumanda ve gecikme

23. Telefonda şikâyetlerin başı kumanda: çubuk donuyor, parmak kayınca oyuncu koşmaya devam ediyor, çubuk düğmeden geç işlendiği için pas eski yöne gidiyor. **Karar:** çubuk parmağın değdiği yerde açılır, pasın yönü düğmeye basılan andaki çubuktan okunup birlikte yollanır, parmak kalkınca sıfırlanır. [görüş] [23](https://forums.ea.com/discussions/fc-mobile-technical-issues-en/lag-difference-between-buttons-and-joystick/12439367) [24](https://forums.ea.com/discussions/fc-mobile-bug-reports-en/fc-mobile-persistent-control-and-input-responsiveness-issues/13786624)
24. PES 5'in övülen yanlarından biri "düğme gecikmesi yok". **Karar:** pas basınca çıkar, güç beklenmez; şutta basılı tutma süresi güçtür. Top gelmeden basılan düğme akılda tutulur, gelişine vurulur. [görüş] [1](https://evoweb.uk/threads/why-are-pes-5-6-so-highly-regarded.98169/)
25. Mario Strikers'ın övgüsü sıkı kumanda, eleştirisi karmaşıklık. **Karar:** dört düğme, hepsi bu. Savunmada aynı yerdeki düğmeler savunma işine döner. [görüş] [25](https://www.inverse.com/gaming/mario-strikers-battle-league-review) [26](https://www.nintendolife.com/reviews/nintendo-switch/mario-strikers-battle-league)
26. Rematch'in en büyük eleştirisi ağ: gecikme ve zıplayan top. Topa aynı anda birçok kişi dokunduğu için tek doğru olmalı. **Karar:** maçı odayı kuran telefon yürütür; öteki telefonlar kendi oyuncusunu bekletmeden oynatıp doğru sonuca yumuşakça yaklaştırır. [görüş] [20](https://lordsofgaming.net/2025/06/rematch-review-a-football-star-in-the-making/) [27](https://gamedeveloper.com/game-platforms/how-i-rocket-league-i-s-netcode-stacks-up-against-other-online-games)

## 7. Yapay zekâ

27. "Takım arkadaşım aptal" ve "herkes topa koşuyor" ortak şikâyet. **Karar:** topa yalnız bir kişi basar, biri destekler, ötekiler adam ve pas yolu kapatır; hücumda herkes pas alabileceği boşluğu arar. [görüş] [28](https://www.technopat.net/sosyal/konu/fc26-hakkinda-ne-dusunuyorsunuz.3999117/)
28. Maçın gizlice ayarlandığı şüphesi güveni öldürüyor (kanıtlanmış değil ama çok yaygın). **Karar:** gizli zorluk ayarı yok. Bilgisayarın seviyesi yalnız tepki süresini, hızını, isabetini, baskısını ve kalecinin uzanışını değiştirir, skora göre değişmez. [görüş] [29](https://forums.ea.com/discussions/fc-27-general-discussion-en/gameplay-and-player-ratings-are-becoming-more-and-more-absurd/13740771)

## 8. Görüntü

29. Yandan ve yüksekten bakan kamera hem pas yollarını hem maç yayını hissini verir; fazla yakın kamera boş arkadaşı gizler. **Karar:** yan tribün kamerası, top ile saha merkezi arasında gezer, top kaleye yaklaşınca biraz yaklaşır. [görüş] [30](https://parsnip-accordion-eg3f.squarespace.com/blog/2019/7/19/the-advantage-of-an-elevated-view)
30. Kalabalık seyirci tek tek çizilmez, aynı biçim tek komutta çoğaltılır (instancing) ve ekran kartında oynatılır. [ölçüm] [31](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch02.html) [32](https://android-developers.googleblog.com/2015/05/game-performance-geometry-instancing.html?hl=de)
31. Yürüyüşte iki ayak aynı anda yerdedir, koşuda ikisinin de havada olduğu an vardır; hız adım boyu çarpı adım sıklığıdır. **Karar:** koşu gerçek insan kaydından gelir (Carnegie Mellon arşivi), adımın ilerleyişi zamana değil alınan yola bağlıdır. Ayak bu yüzden kaymaz. [ölçüm] [33](https://runevision.com/thesis/rune_skovbo_johansen_thesis.pdf) [34](https://github.com/una-dinosauria/cmu-mocap)
32. Vuruşta güç kalçadan dize, dizden ayağa akar. **Karar:** vuruş hareketi de aynı arşivin futbol kaydından. [ölçüm] [7](https://jssm.org/jssm-06-154.xml-abst)

## 9. Ses ve atmosfer

33. Spor oyunlarında seyirci tek döngü değildir: uğultu, heyecan ve patlama ayrı katmanlardır. Tehlike arttıkça yükselen bir "beklenti" ayarı vardır, gol patlaması ondan sonra gelince etkili olur. **Karar:** top kaleye yaklaştıkça yükselen uğultu, kaçan şutta "ooo", golde patlama. [ölçüm] [35](https://www.ea.com/en-us/news/engineering-game-day-sounds-behind-ea-sports) [36](https://www.sportsvideo.org/2021/10/28/svg-sit-down-ea-sports-audio-director-eric-paul-talks-sound-for-nhl-22/)
34. Aynı ses üst üste binerse yapaylık hemen fark edilir. **Karar:** her vuruş hızına göre ayrı üretilir. [bizim]
35. Gol anı maçın ödülüdür: kısa yavaşlama, seyirci, sevinç, tekrar gösterimi. Ama tekrar atlanabilmeli. [bizim]

## 10. Değiştirmeyeceğimiz ilkeler

- Gerçek kulüp, oyuncu, forma ve logo yok.
- Gizli avantaj yok: kurallar iki takıma da aynı işler.
- Önce top, sonra kumanda, sonra yapay zekâ, en son süs.
