// gerçek oyunda: botun hareketi başlatılır, oyunun atış hesabı (G.shoot) yeni el yerini vuruyor mu
const { chromium } = require('playwright'); (async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }), er = [];
p.on('pageerror', e => er.push(e.message));
await p.addInitScript(() => { window.TEST = 1; localStorage.setItem('nova-saha', JSON.stringify({ harita: 0, boy: 1, ders: 99, ipucu: 9 })); });
await p.goto('http://localhost:8123/saha.html'); await p.waitForFunction('window.SAHA && SAHA.view.map === 0', null, { timeout: 90000 }); await p.click('#basla'); await p.waitForFunction(() => SAHA.phase == 'mac' && SAHA.match.t > .5, null, { timeout: 90000 }); await p.waitForTimeout(1500);
for (const k of ['at', 'bicak']) console.log(k, await p.evaluate(k => new Promise(ok => { const id = [...SAHA.match.men.values()].find(m => m.bot).id, m = SAHA.men.get(id), G = SAHA.G; let n = 0;
  SAHA.view.atti(id, k);
  const bak = () => { const v = SAHA.view.men.get(id); if (v.hare && v.hare.t > .1) { const s = m.s, yeni = G.bones(s), eski = G.bones({ ...s, hare: undefined }), el = yeni.avuc[1];
      const o = [el[0] + yeni.r[0] * 3, el[1], el[2] + yeni.r[2] * 3], d = [-yeni.r[0], 0, -yeni.r[2]];
      return ok({ hesapta: s.hare && s.hare.k, t: +v.hare.t.toFixed(2), elKaymasi_cm: Math.round(100 * Math.hypot(...el.map((x, i) => x - eski.avuc[1][i]))), vurulan: G.strike(o, d, s, 9)?.part || 'boş' }); }
    if (++n > 200) return ok('hareket başlamadı'); requestAnimationFrame(bak); }; requestAnimationFrame(bak); }), k));
console.log('hata', er.slice(0, 3)); await b.close(); })();
