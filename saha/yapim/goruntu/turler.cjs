const { chromium } = require('playwright'); (async () => { const tur = process.argv[2], b = await chromium.launch(), p = await b.newPage({ viewport: { width: 480, height: 270 } }), er = new Set();
p.on('pageerror', e => er.add(e.message)); p.on('console', m => m.type() === 'error' && !/favicon|ERR_|relay|WebSocket/.test(m.text()) && er.add(m.text().slice(0, 200)));
await p.addInitScript(t => { window.TEST = 1; localStorage.setItem('nova-saha', JSON.stringify({ tur: t, boy: 3, ders: 99, ipucu: 9, kalite: 'yuksek' })); }, tur);
await p.goto('http://localhost:8123/saha.html'); await p.waitForFunction('window.SAHA'); await p.click('#basla'); await p.waitForFunction(() => SAHA.phase == 'mac' && SAHA.match.t > .5, null, { timeout: 60000 });
let atis = 0; const gor = new Set();
for (let i = 0; i < 24; i++) { await p.evaluate(i => { const w = [0, 2, 4, 0][i % 4]; SAHA.gun.w = w; if (i % 5 === 4) SAHA.gun.ammo[w] = 2; SAHA.inp.fire = i % 3 ? 1 : 0; SAHA.inp.ads = i % 4 === 1; }, i); await p.waitForTimeout(1500); const d = await p.evaluate(() => [SAHA.phase, SAHA.gun.w, SAHA.view.efekt.kovanlar.filter(m => m.visible).length]); atis += d[2]; gor.add(d[0]); }
console.log(tur, er.size ? [...er].slice(0, 5) : 'hata 0', 'evre', [...gor].join(), 'görülen kovan', atis); await b.close(); })().catch(e => { console.log(process.argv[2], 'X', e.message.slice(0, 300)); process.exit(1); });
