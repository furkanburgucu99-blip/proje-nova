// Çizilen beden ile kuralların uyuşması: vuruş anında ayak topa, kurtarışta el topa ne kadar uzak? Bot maçında ölçülür.
// Kullanım: node futbol/yapim/temas.mjs [maç] [seviye]
import { readFileSync } from 'fs';
globalThis.fetch = async u => ({ arrayBuffer: async () => { const b = readFileSync(new URL('../../' + u.split('?')[0], import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } });
const kok = new URL('../', import.meta.url), G = await import(kok + 'oyun.js'), src = readFileSync(new URL('oyuncu.js', kok), 'utf8').match(/oyuncu\.bin\S*/); void src;
const O = await import(kok + 'oyuncu.js'), T = await import(kok + '../saha/three.module.min.js'); await O.load('futbol/oyuncu.bin');
const mat = new T.MeshBasicMaterial(), N = +process.argv[2] || 3, lv = +(process.argv[3] ?? 1), R = {}, v = new T.Vector3(), say = (k, x) => (R[k] ||= []).push(x);
const yer = (a, l) => { let m = 9; for (const b of l) { a.at(b, v); m = Math.min(m, G.hypot(v.x - B.x, v.y - B.y, v.z - B.z)); } return m; }; let B;
for (let n = 0; n < N; n++) {
  const A = Array.from({ length: 10 }, () => { const a = new O.Adam(null, true); a.mesh.material = mat; return a; }), ev = []; const m = new G.Match({ level: lv, half: 60, tell: e => ev.push(e) }); let t = 0;
  while (m.phase !== 'bitti' && t < 400) {
    const once = { ...m.ball }; m.step(); t += 1 / 60; const f = { b: m.ball }; m.p.forEach((p, i) => { const s = G.hypot(p.vx, p.vz), go = s > .3 ? G.wrap(G.atan2(p.vx, p.vz) - p.yaw) : 0, bd = G.hypot(f.b.x - p.x, f.b.z - p.z); A[i].draw({ sahip: m.own === i && !p.hold, x: p.x, z: p.z, yaw: p.yaw, v: s, yon: G.abs(go) < .35 ? 0 : go, iz: p.a, t: p.at, kol: p.kol, yuk: p.yuk, tarz: i % 4, hazir: p.gk && !p.hold ? G.clamp((22 - bd) / 12, 0, 1) : 0, top: p.hold, vur: p.vur, lean: 0, roll: 0, b: O.uzan && process.argv[4] !== 'yok' ? m.ball : null, u: O.uzan && O.uzan(p, m.ball, m.own === i) }, 1 / 60, t); });
    for (const e of ev.splice(0)) { if (e.p === undefined) continue; B = { ...once, x: once.x + once.vx / 90, z: once.z + once.vz / 90 }; const a = A[e.p]; a.g.updateMatrixWorld(true); const p = m.p[e.p];
      if (e.e === 'vur') { if (p.a === 'at') say('elle atış', yer(a, ['elL', 'elR'])); else if (p.a === 'kafa') say('kafa alın', (() => { a.bones[O.kemikNo('bas')].localToWorld(v.set(0, .13, .1)); return G.hypot(v.x - B.x, v.y - B.y, v.z - B.z); })()); else say(e.sut ? 'şut ayak' : 'pas ayak', yer(a, ['ayakL', 'ayakR', 'parmakL', 'parmakR'])); }
      else if (e.e === 'dokun') say('dokunuş ayak', yer(a, ['ayakL', 'ayakR', 'parmakL', 'parmakR'])); else if (e.e === 'mudahale') say(p.a === 'kay' ? 'kayma ayak' : 'müdahale ayak', yer(a, ['ayakL', 'ayakR', 'parmakL', 'parmakR'])); else if (e.e === 'kurtar' || e.e === 'tut') say('kaleci ' + e.e + ' ' + (p.a || 'ayakta') + (p.rush ? ' ileri' : '') + (O.uzan ? '' : ''), yer(a, ['elL', 'elR', 'ayakL', 'ayakR', 'bas', 'gogus', 'kavalL', 'kavalR', 'onL', 'onR', 'kolL', 'kolR', 'bel', 'butL', 'butR'])); if (process.argv[5] && /kurtar|tut/.test(e.e)) console.log(e.e, p.a, p.at.toFixed(2), 'yan', (B.z - p.z).toFixed(2), 'on', (B.x - p.x).toFixed(2), 'y', B.y.toFixed(2), 'dz', p.dz, 'kol', p.kol, 'yuk', p.yuk.toFixed(2));
    }
  }
}
for (const k in R) { const l = R[k].sort((a, b) => a - b), q = x => l[(l.length - 1) * x | 0].toFixed(2); console.log(k.padEnd(24), String(l.length).padStart(4), 'ortanca', q(.5), '%90', q(.9), 'en çok', q(1)); }
