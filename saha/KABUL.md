# Kabul listesi: insan, kıyafet, silah, hareket

Amaç (kullanıcı): insana, kıyafete, silaha, harekete, mekaniğe, fiziğe, efekte ve yüze dair her şey olabildiğince hatasız ve gerçekçi.
Kural: bir satır ancak ölçülen sayısı sınırın altındaysa "geçti" sayılır.

| alan | madde | araç | durum |
|---|---|---|---|
| hareket | kol ve bacak uzamaz | hareket-denet.mjs | geçti (0 cm) |
| hareket | bel 70°'den çok burulmaz | hareket-denet.mjs | geçti (69,7°) |
| hareket | ayak kaymaz, yere batmaz | ayak.mjs, hareket-denet.mjs | geçti |
| hareket | eklem tek karede sıçramaz | hareket-denet.mjs | açık (gövde 15 cm 5 kare, ayak 24 cm 6 kare / 32.994) |
| hareket | diz 145°'den çok bükülmez | hareket-denet.mjs | açık (149°, 3 kare) |
| hareket | bilek insan sınırında | hareket-denet.mjs | açık (128°; pompalı, tabanca, Magnum) |
| ölüm | dirsek, diz, boyun sınırda; yere batmaz | olum-denet.mjs | geçti; kemik uzaması 7 cm açık |
| kıyafet | yen eldivenden taşmaz | goruntu/denet.cjs | açık (3,5 cm) |
| kıyafet | bilekte boşluk yok | goruntu/denet.cjs | açık (2,8 cm) |
| kıyafet | kol çökmez | goruntu/denet.cjs | en ince 4,1 cm, her silahta aynı |
| silah | gövdeye, kafaya, kola girmez | goruntu/denet.cjs | açık: gövde 7 kare (4,4 cm), kafa 5 kare (1,2 cm), kol 1 kare (2,2 cm) / 108 |
| silah | nişanda rakip görünür | goruntu/nisan.cjs | geçti (1° dairede %0) |
| silah | namlu ateşi namlunun ucunda | goruntu/denet.cjs | geçti (0 cm) |
| kıyafet | yürürken bacak, kol, yelek iç içe geçmez (ağ düzeyinde, hareket hâlinde) | yok | ölçülmedi |
| yüz | göz kırpma, bakış, ifade | yok | ölçülmedi |
| efekt | namlu alevi, duman, kovan, mermi izi, kan | yok | ölçülmedi |
| fizik | mermi düşüşü, sekme, bomba, çarpışma | test.mjs (kısmen) | ayrıca taranmadı |
| başarım | telefonda kare hızı ve görünüş | kullanıcı cihazı | ölçülmedi |
