// Nişan görüşü denetimi. Depo kökünde `python3 -m http.server 8123`, sonra: node saha/yapim/goruntu/nisan.cjs
// Hedefin çevresindeki 1 derecelik daire (15 metrede 26 cm yarıçap) kapalıysa o silahla rakip görülmez.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('HATA', e.message));
  await p.goto('http://localhost:8123/saha/yapim/goruntu/nisan.html'); await p.waitForFunction('window.out', null, { timeout: 150000 });
  console.log('silah  kapalı %: 0,5°  1°  3° üst yarı  3° tümü');
  for (const [w, x] of Object.entries(await p.evaluate('out'))) console.log(String(w).padStart(4), String(x.yarim).padStart(15), String(x.bir).padStart(3), String(x.ust).padStart(9), String(x.uc).padStart(9));
  await b.close();
})().catch(e => { console.log('X', e.message); process.exit(1); });
