# Kabul listesi: insan, kıyafet, silah, hareket

Amaç (kullanıcı): insana, kıyafete, silaha, harekete, mekaniğe, fiziğe, efekte ve yüze dair her şey olabildiğince hatasız ve gerçekçi.
Kural: bir satır ancak ölçülen sayısı sınırın altındaysa "geçti" sayılır.

| alan | madde | araç | durum |
|---|---|---|---|
| hareket | kol ve bacak uzamaz | hareket-denet.mjs | geçti (0 cm) |
| hareket | bel 70°'den çok burulmaz | hareket-denet.mjs | geçti (69,7°) |
| hareket | ayak kaymaz, yere batmaz | ayak.mjs, hareket-denet.mjs | geçti |
| hareket | eklem tek karede sıçramaz | hareket-denet.mjs | geçti (32.994 karede sınır üstü 0) |
| hareket | diz 145°'den çok bükülmez | hareket-denet.mjs | geçti (en çok 142,9°) |
| hareket | bilek insan sınırında (80°) | hareket-denet.mjs | geçti (sağ en çok 79,7°, sol 76,4°; el silahtan ayrılınca eldiven ön kolla döner, o kareler ona göre ölçülür) |
| ölüm | dirsek, diz, boyun sınırda; yere batmaz | olum-denet.mjs | geçti (288 düşüş; kemik uzaması en çok 2,7 cm; hepsi yattı, titreyen 0) |
| kıyafet | yen eldivenden taşmaz | goruntu/denet.cjs | geçti (108 duruşta 0) |
| kıyafet | bilekte boşluk yok | goruntu/denet.cjs | geçti (en çok 0,4 cm) |
| kıyafet | kol çökmez | goruntu/denet.cjs | en ince 4,1 cm, her silahta aynı |
| silah | gövdeye, kafaya, kola girmez | goruntu/denet.cjs | açık: 108 duruşta gövde 1 kare (pompalı sola yürüyüş, 2,6 cm, sınır 2), kafa 1 kare (1,1 cm, sınır 1), kol 0 |
| silah | nişanda rakip görünür | goruntu/nisan.cjs | geçti (1° dairede %0) |
| kıyafet | el yeleğe ya da kafaya girmez | goruntu/denet.cjs | geçti (en çok 1,4 cm) |
| silah | namlu ateşi namlunun ucunda | goruntu/denet.cjs | geçti (0 cm) |
| kıyafet | yürürken ön kol yeleğe, bacak bacağa girmez (hareketin 8 anı) | `HAREKET=1 goruntu/denet.cjs` | geçti (144 karede 0) |
| yüz | kırpma sıklığı ve süresi, kapak sıçramaz, kaslar sınırda | yuz-denet.mjs | geçti (dakikada 10-27, 0,13 sn, sıçrama 0,30) ; ifadenin güzelliği gözle bakılır |
| efekt | namlu alevi namlu ucunda, kovan silahtan çıkar | goruntu/efekt.cjs | geçti (alev 0 cm boyda, en çok 2,9 cm yanda ve namlu yüzünün içinde; kovan 1,4 cm) |
| efekt | duman, mermi izi, kan, patlamanın görünüşü | yok | ölçülemez, gözle bakılır |
| fizik | mermi düşüşü, sekme, bomba, çarpışma | test.mjs (kısmen) | ayrıca taranmadı |
| başarım | telefonda kare hızı ve görünüş | kullanıcı cihazı | ölçülmedi |
