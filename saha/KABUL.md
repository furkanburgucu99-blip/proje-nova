# Kabul listesi: insan, kıyafet, silah, hareket

Amaç (kullanıcı): insana, kıyafete, silaha, harekete, mekaniğe, fiziğe, efekte ve yüze dair her şey olabildiğince hatasız ve gerçekçi.
Kural: bir satır ancak ölçülen sayısı sınırın altındaysa "geçti" sayılır.

| alan | madde | araç | durum |
|---|---|---|---|
| hareket | kol ve bacak uzamaz | hareket-denet.mjs | geçti (0 cm) |
| hareket | bel 70°'den çok burulmaz | hareket-denet.mjs | geçti (69,7°) |
| hareket | ayak kaymaz, yere batmaz | ayak.mjs, hareket-denet.mjs | geçti |
| hareket | eklem tek karede sıçramaz | hareket-denet.mjs | açık (gövde 12,4 cm 3 kare, ayak 23,5 cm 6 kare / 32.994) |
| hareket | diz 145°'den çok bükülmez | hareket-denet.mjs | açık (149°, 3 kare) |
| hareket | bilek insan sınırında (80°) | hareket-denet.mjs | açık: sağ 3.502, sol 845 kare (önce 7.023 ve 6.018); en çok pompalı sağ |
| ölüm | dirsek, diz, boyun sınırda; yere batmaz | olum-denet.mjs | geçti; kemik uzaması 7 cm açık |
| kıyafet | yen eldivenden taşmaz | goruntu/denet.cjs | geçti (108 duruşta 0) |
| kıyafet | bilekte boşluk yok | goruntu/denet.cjs | geçti (en çok 0,4 cm) |
| kıyafet | kol çökmez | goruntu/denet.cjs | en ince 4,1 cm, her silahta aynı |
| silah | gövdeye, kafaya, kola girmez | goruntu/denet.cjs | açık: gövde 5 kare (4,3 cm), kafa 4 kare (1,2 cm), kol 2 kare (2,7 cm) / 108 |
| silah | nişanda rakip görünür | goruntu/nisan.cjs | geçti (1° dairede %0) |
| kıyafet | el yeleğe ya da kafaya girmez | goruntu/denet.cjs | geçti (en çok 1,4 cm) |
| silah | namlu ateşi namlunun ucunda | goruntu/denet.cjs | geçti (0 cm) |
| kıyafet | yürürken ön kol yeleğe, bacak bacağa girmez (hareketin 8 anı) | `HAREKET=1 goruntu/denet.cjs` | bacak geçti (0 / 144); ön kol 1 kare 2,9 cm (bıçak, sağa) |
| yüz | kırpma sıklığı ve süresi, kapak sıçramaz, kaslar sınırda | yuz-denet.mjs | geçti (dakikada 10-27, 0,13 sn, sıçrama 0,30) ; ifadenin güzelliği gözle bakılır |
| efekt | namlu alevi namlu ucunda, kovan silahtan çıkar | goruntu/efekt.cjs | geçti (alev 0 cm boyda, en çok 2,9 cm yanda ve namlu yüzünün içinde; kovan 1,4 cm) |
| efekt | duman, mermi izi, kan, patlamanın görünüşü | yok | ölçülemez, gözle bakılır |
| fizik | mermi düşüşü, sekme, bomba, çarpışma | test.mjs (kısmen) | ayrıca taranmadı |
| başarım | telefonda kare hızı ve görünüş | kullanıcı cihazı | ölçülmedi |
