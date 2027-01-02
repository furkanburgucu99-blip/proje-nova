// Yüz: biyo.js'i 60 karede 10 dakika çalıştırır; kırpma sıklığı ve süresi, kapak simetrisi, kas değerlerinin sınırı ve ani sıçrama.
// node saha/yapim/yuz-denet.mjs     İnsan aralığı: dakikada 10-30 kırpma, kırpma 0,1-0,4 sn.
const { Can, KANAL } = await import('../biyo.js');
const AD = ['sol kapak', 'sağ kapak', 'kısık', 'kaş çatma', 'kaş kaldırma', 'dudak sıkma', 'ağız germe', 'burun', 'dudak aralama', 'çene'];
const DURUM = { bekliyor: [0, 0, 0], yürüyor: [1.6, 0, 0], koşuyor: [5, 0, 0], nişanda: [0, 1, 0], 'ateş altında': [0, 0, 1] };
let kotu = 0;
for (const [ad, [hiz, nisan, ates]] of Object.entries(DURUM)) {
  let say = 0, kapali = 0, sure = 0, n = 0, asim = 0, sinir = 0, sic = Array(KANAL).fill(0), bakis = 0;
  for (let t0 = 1; t0 <= 4; t0++) {
    const c = new Can(t0), s = { v: [0, 0, -hiz], p: [0, 0, 0], ground: true, low: 0, slide: 0, ads: nisan, pitch: 0, yaw: 0 }; let onceki = null, ic = false;
    for (let k = 0; k < 150 * 60; k++) {
      if (ates && k % 90 === 0) c.irkil(.5);
      s.p[2] -= hiz / 60; c.adim(1 / 60, s); const y = Array.from(c.yuz); n++;
      const kapak = y[1];
      if (!ic && kapak > .8) { ic = true; say++; } if (ic) { if (kapak > .5) kapali++; else ic = false; }
      if (!nisan) asim = Math.max(asim, Math.abs(y[0] - y[1]));
      for (let i = 0; i < KANAL; i++) { if (y[i] < -.01 || y[i] > 1.1) sinir++; if (onceki) sic[i] = Math.max(sic[i], Math.abs(y[i] - onceki[i])); }
      bakis = Math.max(bakis, Math.abs(c.bakis[0]), Math.abs(c.bakis[1])); onceki = y;
    }
  }
  const dk = n / 60 / 60, en = sic.indexOf(Math.max(...sic));
  console.log(ad.padEnd(14), 'kırpma/dk', (say / dk).toFixed(0), '| kapalı sn', say ? (kapali / say / 60).toFixed(2) : '-', '| sol-sağ fark', asim.toFixed(2), '| sınır dışı', sinir, '| en büyük sıçrama', AD[en], sic[en].toFixed(2), '| bakış en çok (rad)', bakis.toFixed(2));
  if (sinir) kotu++;
}
process.exit(kotu ? 1 : 0);
