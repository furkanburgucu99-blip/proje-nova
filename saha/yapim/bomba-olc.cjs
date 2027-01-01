// Bombanın sesini gerçek motorla baştan sona çizer ve ölçer: node bomba-olc.cjs <port> <çıktı klasörü> [senaryo]. Senaryolar: tam (kurma, geri sayım, patlama), imha, kapali (müzik kapalı), adim (yalnız rakip adımları), guc (1. sn kendi tüfeğim, 3. sn patlama 2 m, 8. sn patlama 20 m), uzak (dört aşamanın bipi 20, 36, 53 m'den; önce açık, sonra duvar arkası), geri (yalnız gerilim müziği; 0–12. sn yakında rakip adımı var, sonra yok)
const { chromium } = require('playwright'), fs = require('fs'); const [, , P, CIK, YAL] = process.argv; (async () => {
  const b = await chromium.launch(), an = fs.readFileSync(__dirname + '/../ana.js', 'utf8'), v = f => (an.match(new RegExp(f + '\\.js\\?v=(\\d+)')) || [])[1];
  await Promise.all(['tam', 'imha', 'kapali', 'adim', 'guc', 'uzak', 'geri'].filter(x => !YAL || YAL.split(',').includes(x)).map(async sen => {
    const p = await b.newPage(); p.on('pageerror', e => console.log('HATA', e.message)); await p.goto(`http://localhost:${P}/surum.json`);
    const r = await p.evaluate(async ([sen, vs, vk]) => {
      const SR = 32000, uz = { tam: 44, imha: 13, kapali: 44, adim: 12, guc: 12, uzak: 17, geri: 26 }[sen], O = window.OfflineAudioContext; let A; window.AudioContext = class extends O { constructor() { super(2, SR * uz, SR); A = this; } get state() { return 'running'; } resume() { return Promise.resolve(); } };
      const f0 = fetch; window.fetch = u => f0(('' + u).replace(/^saha/, '/saha')); const S = await import('/saha/ses.js?v=19' + vs), K = await import('/saha/kurma.js?v=10' + vk), { KS, BIPLER, asama } = K;
      S.volume(.8); S.wake(); S.music(sen === 'tam' || sen === 'imha' || sen === 'geri' ? .5 : 0); await S.load('/saha/ses.bin?v=3'); S.bombaYukle(); await new Promise(r => setTimeout(r, 2500)); S.ear([0, 1.6, 0], 0);
      let onceki = 0, bipN = -1, son = false, ad = 0, u10 = false; const B = [3, 0, -4], kur = sen === 'imha' ? -99 : 0, dt = 1 / 30, olay = [];
      const an = (t, l) => { for (const [s, f] of l) if (onceki < s && t >= s) f(); onceki = t; };
      const kare = t => {
        if (sen === 'guc') return an(t, [[1, () => S.shot(0)], [3, () => S.c4Patla([0, 0, -2])], [8, () => S.c4Patla([0, 0, -20])]]);
        if (sen === 'geri') { const l = t < 12 ? 13 - t : 26 - t; if (t < 12 && t >= ad) { S.step([0, 0, 17.5], 'zemin', 0, 0, 1); ad += .33; } S.gerilim(Math.max(.6, l), KS.bomba); return; }
        if (sen === 'uzak') return an(t, [0, 1].flatMap(w => [20, 36, 53].flatMap((m, i) => [0, 1, 2, 3].map(a => [.5 + w * 8 + i * 2.6 + a * .6, () => S.bip([0, 0, -m], !!w, 0, a)]))));
        if (sen === 'adim') { if (t >= ad) { S.step([Math.sin(t) * 4, 0, 6], 'zemin', 0, 0, 1); ad += .33; } onceki = t; return; }
        if (sen !== 'imha' && t < KS.kur) { S.is('kur', onceki, t, null); onceki = t; return; }
        const left = sen === 'imha' ? 14 - t : KS.bomba - (t - KS.kur); if (sen === 'imha' && t >= 1 && t < 8) S.is('imha', Math.max(0, onceki - 1), t - 1, null);
        if (sen !== 'imha' && onceki < KS.kur) { S.kuruldu(B, false); S.cue('kuruldu', .9); }
        const bitti = sen === 'imha' ? t >= 8 : left <= 0; if (bitti) { if (!son) { son = true; S.cihaz(null); S.gerilim(0); if (sen === 'imha') { S.imhaOldu(B, false); S.cue('tur', 1.1); } else { S.c4Patla(B); S.cue('tur', 2); } } onceki = t; return; }
        S.cihaz(B, left); S.gerilim(left, KS.bomba, sen === 'imha' && t > 1); if (left < 10 && !u10 && left > 8) { u10 = true; S.son10(); }
        const i = BIPLER.findIndex(x => x <= left + .1); if (i >= 0 && i > bipN) { bipN = i; olay.push(t + Math.max(0, left - BIPLER[i])); S.bip(B, false, Math.max(0, left - BIPLER[i]), asama(BIPLER[i]), K.basamak(BIPLER[i])); } else if (left < .92 && bipN < 1e3) { bipN = 1e3; S.bipSon(B, false); } onceki = t;
      };
      for (let t = dt; t < uz - .1; t += dt) { const q = Math.round(t * SR / 128) * 128 / SR; A.suspend(q).then(() => { kare(q); O.prototype.resume.call(A); }); }
      const o = await A.startRendering(), a = o.getChannelData(0), c = o.getChannelData(1), i16 = new Int16Array(a.length * 2); for (let i = 0; i < a.length; i++) { i16[i * 2] = Math.max(-1, Math.min(1, a[i])) * 32767; i16[i * 2 + 1] = Math.max(-1, Math.min(1, c[i])) * 32767; } const u8 = new Uint8Array(i16.buffer); let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return { s: btoa(s), n: u8.length, olay };
    }, [sen, v('ses'), v('kurma')]);
    const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + r.n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(128000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(r.n, 40); fs.writeFileSync(`${CIK}/${sen}.wav`, Buffer.concat([h, Buffer.from(r.s, 'base64')])); fs.writeFileSync(`${CIK}/${sen}.json`, JSON.stringify(r.olay)); console.log(sen, 'tamam');
  })); await b.close();
})().catch(e => { console.log(e.message.slice(0, 400)); process.exit(1); });
