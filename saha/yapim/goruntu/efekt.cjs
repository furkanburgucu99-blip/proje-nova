// Efekt yeri denetimi (birinci şahıs). Depo kökünde `python3 -m http.server 8123`, sonra: node saha/yapim/goruntu/efekt.cjs
// boyda/yanda: namlu alevinin noktasının namlu ucundan uzaklığı; kovan: kovanın çıktığı noktanın silah yüzeyine uzaklığı (cm). Sınır: 1,5 / 1,5 / 3.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('HATA', e.message));if (process.env.AYRINTI) p.on('console', m => console.log(m.text()));
  await p.goto('http://localhost:8123/saha/yapim/goruntu/efekt.html'); await p.waitForFunction('window.out', null, { timeout: 150000 });
  console.log('silah  boyda  yanda  kovan  (pencere namlu ucundan cm / silah boyu cm)');
  for (const [w, x] of Object.entries(await p.evaluate('out'))) console.log(String(w).padStart(4), String(x.boyda).padStart(6), String(x.yanda).padStart(6), String(x.kovan).padStart(6), '  ', x.pencereZ, '/', x.boy);
  await b.close();
})().catch(e => { console.log('X', e.message); process.exit(1); });
