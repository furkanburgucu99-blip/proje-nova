# Devir notu (1 Ocak 2027)

Yeni oturuma: önce bunu, sonra `saha/KARARLAR.md` dosyasının son bölümlerini ve `saha/NOTLAR.md` 10. bölümü oku.

## Durum

- **Yayında:** koşu, eller, yana koşu, düşüş, nişan açısında gövde ve dirsek, bıçağın kına gidişi (`a46f94d` içeriği, bağlantı sürümü 23). Saha: https://furkanburgucu99-blip.github.io/proje-nova/saha.html
- Gönderilmemiş ya da kaydedilmemiş kod yok.
- Yayın öncesi: 120 test geçti, ayak kayması %0, dört tür hatasız.
- Kullanıcı bilgisayarda bakacak; geri bildirim bekleniyor. Ayrıntı `saha/KARARLAR.md` son bölümlerde.

## Son yapılan: asker hareketleri

- Klipler `saha/klip.js` (Quaternius Universal Animation Library 1-2, CC0); `python3 -I saha/yapim/klip.py ual1.glb ual2.glb > klip.js` ile üretilir. Paketler opengameart.org'dan indirildi.
- `saha/hareket.js` klipleri oyun ölçülerine çevirir, duruş `saha/oyun.js` içindeki `bones()`.
- Tüfek tutuş açıları CMU 080_03 ve 079_96 kayıtlarından. İsabet bölgesi `shape()` buna oturtuldu.
- Ölüm: belirgin önden vuruşta klip, diğerlerinde fizik (`gorunum.js`, `Fall`).

## Açık konular

- **Gerçek telefonda kare hızı ve görünüş denenmedi.** Yayından sonra kullanıcıdan geri bildirim bekleniyor. Hedef 120 FPS.
- Tüfek tutan kollar nişana göre hesaplanıyor. Bedava ve ticari kullanıma açık tüfekli asker kaydı bulunamadı; ücretli paket para harcamak demek, sorulmadan alınmaz.
- Önerilen ama denenmemiş yol: kullanıcı kendi videosunu çeker, hareket videodan çıkarılır.
- Pakette tüfek şarjör klibi ve öne/yana ölüm klibi yok.
- İsabet uyumu canlı öncesine göre çok az geride: görünüp vurulamayan %6,0 (önce 5,5), boş olup vurulan %9,8 (önce 9,2).
- TURN ya da kendi sunucu para ister; yapılmadı.

## Çalışma kuralları

- **Ölçmeden hüküm yok (kullanıcı kuralı, her zaman):** görünüş ve hareket kusurları ekran görüntüsüne bakarak değil, 3B hesap ve kodla test edilir (`saha/yapim/goruntu/denet.cjs`, `test.mjs`, `ayak.mjs`). Rapora yalnız ölçülen sayı yazılır; ölçülmeyen şeye "ölçülmedi" denir.

- Kullanıcıyla Türkçe, sade dil.
- Yayınlamak (`main`'e göndermek) yalnız kullanıcı isteyince. Para harcama, veri silme, oyunun ana fikrini değiştirme için de sor.
- Önce yedek/commit, sonra onay beklemeden ilerle. Ölçmeden "çalışıyor" deme; kanıtsız olana "varsayım" de; kararları `KARARLAR.md`'ye yaz.
- Sorulmadan yapma: ekranı açık tutma, ana ekran simgesi, satranç saati, Saha'yı ortak lobiye alma.
- Depoya şirket adı, logosu, kişisel bilgi ve antrenman anahtarı girmez. Yalnız ticari kullanıma açık (CC0, CC BY) kaynak; CC BY adı "Emeği geçenler"de.

## Yayın sırası

1. Değişen her Saha dosyasının `?v=` numarasını, onu çağıran dosyalarda artır (`saha/yapim` betikleri dahil). Zincirleme olur.
2. `node saha/yapim/test.mjs` ve `node saha/yapim/ayak.mjs`.
3. `origin/main` bu dalın atası mı bak; değilse birleştir, üzerine yazma.
4. Dört oyun türünü oynat, dala gönder, `git push origin HEAD:main`.
5. Canlı dosyaların özetini yereldekiyle karşılaştır, `canli4.cjs` çalıştır.

## Görüntü ve oyun denetimi (`saha/yapim/goruntu/`)

Depo kökünde `python3 -m http.server 8123`, sonra `NODE_PATH=/opt/node22/lib/node_modules`:

- `node turler.cjs takim|kur|bolge|yaris`
- `node isabet.cjs` (bomba atarken ve bıçakta el isabeti)
- `D=klasor/ node har.cjs 0 14,10 1500 360 kareler.json` (poz dizisi; `poz/klasor/` önceden olmalı)
- `node canli4.cjs` (canlı adres)

İsabet uyumu: `saha/yapim/mekanik/maske.cjs`, sonra aynı klasörde `oturt.mjs`.
