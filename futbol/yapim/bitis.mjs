// Maç sonu: her seviyede kazanınca da kaybedince de bitişten sonra 10 sn hatasız yürür mü. node bitis.mjs [maç]
const O = await import('../oyun.js'); const N = +process.argv[2] || 20; let kotu = 0;
for (const lv of [0, 1, 2, 3]) { let hata = 0; const w = [0, 0, 0]; for (let k = 0; k < N; k++) { const m = new O.Match({ level: lv, half: 60 }); m.join('a', 0, 'A'); m.kickoff(0); let n = 0; while (m.phase !== 'bitti' && n++ < 40000) { m.step(1 / 60); if (m.phase === 'tekrar') m.pt = 9; } w[m.win < 0 ? 2 : m.win]++; try { for (let i = 0; i < 600; i++) m.step(1 / 60); O.snap(m); } catch (e) { hata++; } } kotu += hata; console.log(hata ? '✗' : '✓', O.LEVEL[lv].ad, 'G/M/B', w.join('/'), 'çöken', hata); }
process.exit(kotu ? 1 : 0);
