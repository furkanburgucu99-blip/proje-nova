# Derbi eleştiri listesi

Önem: **kritik**, **yüksek**, **orta**, **düşük**. Sonuç sütununa yalnız ölçülen yazılır. Puanı oyunu yapan değil, kodu ve oyunu ayrıca inceleyen bağımsız bir eleştirmen verdi.

## 1. tur: 5,3 / 10

Oynanış 5, vuruş 6, bot 4, kaleci 5, karakter 5, saha ve seyirci 5, animasyon 5, ses 6 (yalnız koddan), arayüz 6, ilk deneyim 4, çevrim içi 7, erişilebilirlik 4, teknik 7. Aşağıdaki düzeltmelerden sonra yeniden puanlanmadı.

| # | Önem | Sorun | Kabul ölçütü | Sonuç |
|---|---|---|---|---|
| 1 | kritik | Botlar duran adama basmıyor | Orta'da ortanca ≤ 3 sn, hepsi ≤ 8 sn | düzeldi: Orta ortanca 1, en uzun 6 sn; Zor en uzun 2 sn. Kolay'da bilerek geç: en uzun 18 sn |
| 2 | yüksek | Penaltıda köşe seçen, yönsüz vurandan kötü | Köşe %70–85, yönsüz en az 15 puan altta | düzeldi: köşe %69–71, yönsüz %48–52 |
| 3 | yüksek | Zor kolay: tek numara hep kazandırıyor | Kusursuz basan betik ≤ %50 kazanır | büyük ölçüde: düz koşu 5/8, topa sürekli basma 4/8. Ortadan durmadan şut atan betik hâlâ hep kazanıyor (maçta 65 şut); aynı betik 0,25 sn tepkiyle 12 maçın 12'sini kaybediyor |
| 4 | yüksek | Uzak şut orta mesafeden iyi | Uzaklaştıkça düşer, > 20 m < %2 | düzeldi: < 8 m %44, 8–12 %9, 12–16 %3, 16–20 %4, > 20 m %0,5 |
| 5 | yüksek | Santrada 5,3 sn kumanda ölü, yazı yok | 0,3 sn içinde yazı | düzeldi: yazı 0,1 sn, kumanda 0,35 sn |
| 6 | yüksek | Kendi futbolcun zamanın %26'sında ekran dışında | Dışarıdayken her karede ok | düzeldi: adınla ok. Rastgele koşan denemede dışarıda kalma %5, en uzun 2,9 sn |
| 7 | orta | Klavye odağı her tıklamada kayboluyor | Aynı düğmede kalır | düzeldi |
| 8 | orta | Seyirci yüzleri boynuzlu maske gibi | Saç ve yüz ayrı | düzeldi |
| 9 | orta | Formada omuz yırtığı, kalçada leke, şort numarası çizginin üstünde | Yakın planda görünmez | düzeldi |
| 10 | orta | Sevinçte kamera direğin arkasında, “Gol” yazısı yüzü örtüyor | Kamera telin içinde, yazı altta | düzeldi |
| 11 | orta | Tekrarda yakın taraf boş, çim bandın dışına taşıyor | Boşluk yok | düzeldi: yakın tribün yalnız tekrar ve sevinçte çizilir |
| 12 | yüksek | Misafir adını yazarken sayfa yenileniyor | Yazı bölünmez | düzeldi |
| 13 | yüksek | Kuran çıkınca 7,5 sn bekleme | Düzgün çıkışta ≤ 1,5 sn, ani kopmada ≤ 4 sn | düzgün çıkış 0,7–1,1 sn. Ani kopma 5,9 sn: bilerek; 3 sn'lik internet kesintisi maçı devretmesin |
| 14 | yüksek | Yeşil-körde iki forma karışıyor | 15 çiftte forma ya da şort ayrılır | düzeldi: her çiftte forma ya da şort farkı en az 0,18 (OKLab) |
| 15 | yüksek | Dokunmatik düğmeler hücum alanını örtüyor, ikisi üst üste | Araları ≥ 6 px | düzeldi: ≥ 9,9 px, daha saydam, kamera düğmelere pay bırakır |
| 16 | orta | Tek kişilik maç arka sekmede sürüyor | Durur | düzeldi |
| 17 | yüksek | Kayarak müdahale bedava | Cezası var ve yazılı | düzeldi: beşinci faulden sonra her faul penaltı; dördüncüde uyarı çıkar |
| 18 | düşük | İngilizcede faul duyurusu “Fouls” | “Foul!” | düzeldi |
| 19 | orta | “Maçı bitir” tek dokunuşta | İki adım | düzeldi |
| 20 | orta | Misafir takım seçemiyor | Tek dokunuş | düzeldi |
| 21 | orta | iPhone'da zorluk ve ayarlar kaydırınca görünüyor | 750×342'de görünür | düzeldi: 750×342 ve 667×375 |

Eleştirmenin listesinde olmayan, düzeltirken çıkanlar: yavaş tepkili acemi vekili Kolay'da 12 maçın 1'ini kazanıyordu, şimdi 24 maçın 16'sını (`yapim/acemi.mjs`). İnsanın bot arkadaşları seçilen seviyeyle birlikte kötüleşiyordu, artık hep aynı. Kaleci uçarken beden ters yana gidiyordu.
