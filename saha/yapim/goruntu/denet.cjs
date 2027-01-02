// İç içe geçme denetimi: gözle aramak yerine askerin o karedeki gerçek üçgenlerini ölçer.
// Depo kökünde `python3 -m http.server 8123`, sonra: node saha/yapim/goruntu/denet.cjs [çıktı_klasörü] [--cek]
//   silah>govde / silah>kafa / silah>kol : silahın ne kadar içeri girdiği (cm)
//   eldiven>govde                        : elin yeleğe ya da kafaya girmesi
//   yen-tasar                            : kol yeninin bileği geçip elin dışına taşması
//   bilek-bosluk                         : eldivenle yen arasındaki açıklık
// --cek: sınırı aşan her sorunun en kötü örneklerine yakın çekim yapar, giren noktalar pembe işaretlenir.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const SEC = (process.env.SEC || '').split(',').filter(Boolean);   // SEC=w0_dur,w0_nisan yalnız bu kareler
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'poz/denet', CEK = process.argv.includes('--cek');
const SINIR = { 'namlu-ucu': 4, 'silah>govde': 2, 'silah>kafa': 1, 'silah>kol': 2, 'eldiven>govde': 2, 'yen-tasar': .7, 'bilek-bosluk': 1 };

const DURUM = [['dur', {}], ['nisan', { ads: 1 }], ['cok', { low: 1 }], ['kos', { v: [0, 0, -5], step: 1.3 }], ['geri', { v: [0, 0, 4], step: 2.2 }], ['sag', { v: [5, 0, 0], step: 1 }], ['sol', { v: [-5, 0, 0], step: 2.6 }],
  ['yukari', { pitch: .6 }], ['tepe', { pitch: 1.2 }], ['asagi', { pitch: -.6 }], ['dip', { pitch: -1.2 }], ['zipla', { hava: .25 }]];
const KARELER = [];
// HAREKET=1: yürüyüş döngüsünün sekiz anında kıyafetin kendi içine girmesi (ön kol yeleğe, bacak bacağa)
const HAREKET = !!process.env.HAREKET;
if (HAREKET) { DURUM.length = 0; for (const [ad, a] of [['yuru', { v: [0, 0, -2] }], ['kos', { v: [0, 0, -5] }], ['geri', { v: [0, 0, 3] }], ['sag', { v: [4, 0, 0] }], ['sol', { v: [-4, 0, 0] }], ['comyuru', { v: [0, 0, -1.5], low: 1 }]]) for (let i = 0; i < 8; i++) DURUM.push([ad + i, { ...a, step: i * Math.PI / 4 }]); Object.keys(SINIR).forEach(k => delete SINIR[k]); Object.assign(SINIR, { 'onkol>govde': 2, 'bacak>bacak': 2 }); }
for (const w of (HAREKET ? [0, 4, 5] : [0, 1, 2, 3, 7, 8, 4, 9, 5])) for (const [ad, a] of DURUM) if (!SEC.length || SEC.includes(`w${w}_${ad}`)) KARELER.push({ ad: `w${w}_${ad}`, a: { x: 0, yaw: 0, w, v: [0, 0, 0], ...a } });

// ---- sayfada çalışan ölçüm ----
function olc(ad) {
  const V = SAHA.view, m = V.men.get('olcu' + ad), B = m.body, Vec = B.mesh.position.constructor;
  const dunya = mesh => {
    const g = mesh.geometry, p = g.attributes.position, n = p.count, P = new Float32Array(n * 3), v = new Vec();
    mesh.updateWorldMatrix(true, false);
    for (let i = 0; i < n; i++) { mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    const I = g.index ? g.index.array : Uint32Array.from({ length: n }, (_, i) => i), T = [];
    for (let i = 0; i < I.length; i += 3) T.push([I[i], I[i + 1], I[i + 2]].map(k => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]));
    return T;
  };
  // gövde üçgenleri köşelerin ağır kemiğine göre ayrılır
  const govde = [], kafa = [], kol = [[], []], onkol = [[], []], bacak = [[], []], baldir = [[], []];
  {
    const g = B.mesh.geometry, b = g.attributes.skinIndex, wg = g.attributes.skinWeight, I = g.index.array, T = dunya(B.mesh);
    const kemikNo = i => { let j = 0, en = wg.getX(i); [wg.getY(i), wg.getZ(i), wg.getW(i)].forEach((x, k) => { if (x > en) { en = x; j = k + 1; } }); return [b.getX(i), b.getY(i), b.getZ(i), b.getW(i)][j]; };
    const sinif = i => { let j = 0, en = wg.getX(i); [wg.getY(i), wg.getZ(i), wg.getW(i)].forEach((x, k) => { if (x > en) { en = x; j = k + 1; } }); const k = [b.getX(i), b.getY(i), b.getZ(i), b.getW(i)][j]; return k <= 3 || k === 6 || k === 14 ? 'g' : k <= 5 ? 'k' : k >= 7 && k <= 9 ? 'L' : k >= 15 && k <= 17 ? 'R' : 'b'; };
    T.forEach((t, n) => { const s = [0, 1, 2].map(j => sinif(I[n * 3 + j])), c = s[0] === s[1] || s[0] === s[2] ? s[0] : s[1]; if (c === 'g') govde.push(t); else if (c === 'k') kafa.push(t); else if (c === 'L') kol[0].push(t); else if (c === 'R') kol[1].push(t);
      // ayrı listeler: ön kol ve bacaklar (kemik sırası: sol 6-13, sağ 14-21)
      const kk = [0, 1, 2].map(j => kemikNo(I[n * 3 + j])).sort((a, b) => a - b)[1]; if (kk === 8 || kk === 16) onkol[kk > 8 ? 1 : 0].push(t); for (const i of [0, 1]) { const o = i * 8; if (kk >= 10 + o && kk <= 13 + o) bacak[i].push(t); if (kk >= 11 + o && kk <= 13 + o) baldir[i].push(t); } });
  }
  const agac = o => { const l = []; o.traverse(x => { if (x.isMesh && x.visible && x.layers.mask & 1 && x.geometry.attributes.position) l.push(...dunya(x)); });   /* 0. katmanı kapalı ağ (eski basit silah) kameraya çizilmez: ölçülmez */ return l; };
  const silah = B.guns.find(x => x?.visible), S = silah ? agac(silah) : [], el = B.fists.map(f => f.visible ? dunya(f) : []);

  const cikar = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], boy = a => Math.hypot(a[0], a[1], a[2]);
  // üçgenleri en uzun kenar `ara` olana dek örnekler: büyük düz yüzeylerin ortası da yoklanır
  const ornek = (T, ara) => { const gor = new Set(), l = []; for (const [a, b, c] of T) { const n = Math.min(8, Math.max(1, Math.ceil(Math.max(boy(cikar(a, b)), boy(cikar(b, c)), boy(cikar(c, a))) / ara))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * i / n + (c[k] - a[k]) * j / n), an = p.map(x => Math.round(x / (ara / 2))).join(); if (!gor.has(an)) { gor.add(an); l.push(p); } } } return l; };
  const kutu = T => { const a = [9e9, 9e9, 9e9], b = [-9e9, -9e9, -9e9]; for (const t of T) for (const p of t) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } return [a, b]; };
  // sarım sayısı: ağ kapalı olmasa da "içeride mi" sorusunu yanıtlar. Üçgenler düz diziye bir kez açılır (hız)
  const duz = new Map(), ac = T => { let f = duz.get(T); if (!f) { f = new Float64Array(T.length * 9); T.forEach((t, i) => { for (let j = 0; j < 9; j++) f[i * 9 + j] = t[j / 3 | 0][j % 3]; }); duz.set(T, f); } return f; };
  const sarim = (p, T) => { const f = ac(T), x = p[0], y = p[1], z = p[2]; let top = 0; for (let i = 0; i < f.length; i += 9) {
    const ax = f[i] - x, ay = f[i + 1] - y, az = f[i + 2] - z, bx = f[i + 3] - x, by = f[i + 4] - y, bz = f[i + 5] - z, cx = f[i + 6] - x, cy = f[i + 7] - y, cz = f[i + 8] - z;
    const la = Math.sqrt(ax * ax + ay * ay + az * az), lb = Math.sqrt(bx * bx + by * by + bz * bz), lc = Math.sqrt(cx * cx + cy * cy + cz * cz);
    const pay = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
    top += 2 * Math.atan2(pay, la * lb * lc + (ax * bx + ay * by + az * bz) * lc + (bx * cx + by * cy + bz * cz) * la + (cx * ax + cy * ay + cz * az) * lb); } return top / (4 * Math.PI); };
  const uzak = (p, T) => { let en = 9; for (const [a, b, c] of T) { const ab = cikar(b, a), ac = cikar(c, a), ap = cikar(p, a); const d1 = nokta(ab, ap), d2 = nokta(ac, ap); let q; const bp = cikar(p, b), d3 = nokta(ab, bp), d4 = nokta(ac, bp), cp = cikar(p, c), d5 = nokta(ab, cp), d6 = nokta(ac, cp), vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
    if (d1 <= 0 && d2 <= 0) q = a; else if (d3 >= 0 && d4 <= d3) q = b; else if (d6 >= 0 && d5 <= d6) q = c; else if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; } else if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; } else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); q = [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; } else { const s = 1 / (va + vb + vc), v = vb * s, w = vc * s; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w]; }
    const d = boy(cikar(p, q)); if (d < en) en = d; } return en; };
  const icinde = (A, T) => { if (!A.length || !T.length) return { cm: 0, say: 0, p: [] }; const [a, b] = kutu(T); let cm = 0; const p = []; for (const q of A) { if (q.some((x, k) => x < a[k] || x > b[k]) || Math.abs(sarim(q, T)) < .5) continue; const d = uzak(q, T) * 100; if (d > .5) p.push(q); if (d > cm) cm = d; } return { cm: +cm.toFixed(1), say: p.length, p }; };

  if (window.OPT) {   // silahı (sağa, yukarı, ileri) kaydırınca gövdeye ve kafaya en çok kaç cm girer
    const b = SONB, T = govde.concat(kafa), A = ornek(S, .03), ekle = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k];
    return OPT.map(([r, u, f]) => icinde(A.map(p => ekle(ekle(ekle(p, b.gr, r), b.up, u), b.gaim, f)), T).cm);
  }
  const S1 = ornek(S, .02), E = el.map(t => ornek(t, .015)), sonuc = {};
  if (ad.match(/_(yuru|kos|geri|sag|sol|comyuru)\d$/)) { const O = onkol.map(t => ornek(t, .02)), K = baldir.map(t => ornek(t, .02));
    sonuc['onkol>govde'] = [0, 1].map(i => icinde(O[i], govde)).sort((a, b) => b.cm - a.cm)[0]; sonuc['bacak>bacak'] = [0, 1].map(i => icinde(K[i], bacak[1 - i])).sort((a, b) => b.cm - a.cm)[0]; return sonuc; }
  sonuc['silah>govde'] = icinde(S1, govde);
  sonuc['silah>kafa'] = icinde(S1, kafa);
  sonuc['silah>kol'] = [0, 1].map(i => icinde(S1, kol[i])).sort((a, b) => b.cm - a.cm)[0];
  sonuc['eldiven>govde'] = [0, 1].map(i => icinde(E[i], govde.concat(kafa))).sort((a, b) => b.cm - a.cm)[0];
  // bilek: yen ekseni boyunca eldivenin başladığı yerden ileride, eldivenin dışında kalan yen
  let tasar = { cm: 0, say: 0, p: [] }, bosluk = { cm: 0, say: 0, p: [] };
  const kemik = n => { const e = B.bone[n].matrixWorld.elements; return [e[12], e[13], e[14]]; };
  [['L', 0], ['R', 1]].forEach(([s, i]) => {
    if (!el[i].length) return; const k = kemik('on' + s), c = kemik('el' + s); if (!c.some(Boolean)) throw new Error('el kemiği sıfır noktasında: poz yazılmamış'); const u = cikar(c, k), L = boy(u); u.forEach((x, j) => u[j] = x / L);
    const boyunca = p => nokta(cikar(p, k), u), yaricap = p => { const d = cikar(p, k), t = nokta(d, u); return boy([d[0] - u[0] * t, d[1] - u[1] * t, d[2] - u[2] * t]); };
    const yakin = E[i].filter(p => yaricap(p) < .08 && boyunca(p) > L - .16 && boyunca(p) < L + .05); if (!yakin.length) { bosluk = { cm: 99, say: 1, p: [c] }; return; }
    if (window.PROFIL) { const h = (T, ad) => { const B = {}; for (const q of ornek(T, .006)) { const t = Math.round((boyunca(q) - L) * 100), r = yaricap(q) * 100; if (t < -14 || t > 4 || r > 9) continue; const x = B[t] ||= [99, 0]; x[0] = Math.min(x[0], r); x[1] = Math.max(x[1], r); } return ad + ' ' + Object.keys(B).sort((a, b) => a - b).map(t => `${t}:${B[t][0].toFixed(1)}-${B[t][1].toFixed(1)}`).join(' '); }; (window.PL ||= []).push(s + ' ' + h(el[i], 'eldiven'), s + ' ' + h(kol[i], 'yen')); }
    const bas = Math.min(...yakin.map(boyunca)), yen = ornek(kol[i].filter(t => t.some(p => boyunca(p) > L - .17)), .012), son = Math.max(...yen.map(boyunca));
    const acik = (bas - son) * 100; if (acik > bosluk.cm) bosluk = { cm: +acik.toFixed(1), say: 1, p: [c] };
    const [a, b] = kutu(el[i]);
    for (const p of yen) { if (boyunca(p) < L + .005 || yaricap(p) > .09) continue;   /* yen eldiven manşetinin üstüne gelir; kusur, bileği geçip avuca taşmasıdır */ if (!p.some((x, j) => x < a[j] || x > b[j]) && Math.abs(sarim(p, el[i])) >= .5) continue; const d = uzak(p, el[i]) * 100; if (d > .3) { tasar.p.push(p); tasar.say++; if (d > tasar.cm) tasar.cm = +d.toFixed(1); } }
  });
  sonuc['yen-tasar'] = tasar; sonuc['bilek-bosluk'] = bosluk;
  // kol inceliği: üst kol ve ön kol boyunca her kesitte eksenden yüzeye uzaklık sekiz dilimde ölçülür; en ince dilim (cm). yassılık: en ince / en kalın
  { let ince = 99, yassi = 100; for (const [s, i] of [['L', 0], ['R', 1]]) { const P = ornek(kol[i], .008), J = ['kol' + s, 'on' + s, 'el' + s].map(kemik);
      for (const [a, b, l] of [[J[0], J[1], [.35, .55, .75, 1]], [J[1], J[2], [.2, .4, .6]]]) { const u = cikar(b, a), L = boy(u), n = u.map(x => x / L), x = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], e1 = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]].map((v, _, q) => v / Math.hypot(...q)), e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
        for (const t of l) { const dil = Array(8).fill(0); for (const p of P) { const d = cikar(p, a), h = nokta(d, n); if (Math.abs(h - t * L) > .012) continue; const y = nokta(d, e1), z = nokta(d, e2), r = Math.hypot(y, z); if (r > .095) continue; const k = (Math.atan2(z, y) + Math.PI) / (Math.PI / 4) | 0; dil[k % 8] = Math.max(dil[k % 8], r); }
          const dolu = dil.filter(v => v > 0); if (dolu.length < 6) continue; ince = Math.min(ince, Math.min(...dolu) * 100); yassi = Math.min(yassi, 100 * Math.min(...dolu) / Math.max(...dolu)); } } }
    sonuc['kol-en-ince'] = { cm: +ince.toFixed(1), say: 0, p: [] }; sonuc['kol-yassilik%'] = { cm: Math.round(yassi), say: 0, p: [] }; }
  // namlu ateşi: atışın çıktığı nokta silahın ucunda mı
  { const w = B.guns.findIndex(x => x?.visible); let uz = 0; if (w >= 0 && w !== 5 && S.length) { const m = B.muzzle(w), g = SONB.gaim, uc = Math.max(...S.flat().map(p => nokta(p, g))); uz = Math.abs(nokta(m, g) - uc) * 100; } sonuc['namlu-ucu'] = { cm: +uz.toFixed(1), say: 0, p: [] }; }
  for (const s of Object.values(sonuc)) if (s.p.length) { s.orta = [0, 1, 2].map(k => s.p.reduce((t, p) => t + p[k], 0) / s.p.length); s.p = s.p.filter((_, i) => i % Math.ceil(s.p.length / 300) === 0); }
  return sonuc;
}

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 700 } });
  p.on('pageerror', e => console.log('HATA', e.message));
  await p.addInitScript(() => { window.TEST = 1; localStorage.setItem('nova-saha', JSON.stringify({ boy: 1, harita: 0, ders: 99, ipucu: 9, bot: 0, kalite: 'yuksek' })); });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/saha.html`); await p.waitForFunction('window.SAHA'); await p.click('#basla');
  await p.waitForFunction(() => SAHA.phase == 'mac' && SAHA.match.t > .5, null, { timeout: 60000 });
  await p.addStyleTag({ content: '#hud,#tus{display:none!important}' });
  await p.evaluate(() => {
    const V = SAHA.view, G = SAHA.G, R = V.r, r0 = R.render.bind(R), fo = V.forget.bind(V); V.forget = i => { if (!String(i).startsWith('olcu')) fo(i); }; V.level(0); window.KARE = null;
    R.render = (s, c) => {
      if (s === V.hand) return; if (s !== V.scene || !KARE) return r0(s, c);
      for (const [id, m] of V.men) if (id !== 'olcu' + KARE.ad) m.body.g.visible = false;
      const a = KARE.a, m = V.man('olcu' + KARE.ad, 0, { d: 0, b: 0, y: 2 }), q = G.fresh(0, 0, 0);
      Object.assign(q, { p: [14, 0, 10], yaw: a.yaw, low: a.low || 0, pitch: a.pitch || 0, step: a.step || 0, ground: !a.hava, hava: a.hava, ads: a.ads || 0, w: a.w, v: a.v });
      m.body.g.visible = true; m.body.sik(window.UZAK ? 99 : 1, true); const kemikler = window.SONB = G.bones(q); m.body.draw(kemikler, a.w);
      const K = KARE.kam || { p: [0, 1.6, -2], h: [0, 1.2, 0] }; c.position.set(14 + K.p[0], K.p[1], 10 + K.p[2]); c.lookAt(14 + K.h[0], K.h[1], 10 + K.h[2]); c.fov = K.f || 34; c.near = .05; c.updateProjectionMatrix(); c.updateMatrixWorld(); window.KAMERA = c;
      V.alan.visible = false; r0(s, c); V.alan.visible = true;
    };
    V.size(700, 700, 1);
  });
  const kare = async k => { await p.evaluate(k => { KARE = k; SAHA.view.level(0); }, k); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); };
  fs.mkdirSync(OUT, { recursive: true });
  const sonuc = [];
  await kare(KARELER[0]); await p.waitForTimeout(1500);
  if (process.env.OPT) {   // OPT=1: her silah için silahı en az kaydırıp girmeyi en aza indiren değeri arar
    const L = []; for (const r of [0, .02, .04, .06]) for (const u of [-.02, 0, .02, .04]) for (const f of [0, .02, .04, .06, .08]) L.push([r, u, f]);
    await p.evaluate(([L, u]) => { window.OPT = L; window.UZAK = u; }, [L, !process.env.YAKIN ? 1 : 0]);
    const silah = {}; for (const k of KARELER) { await kare(k); const d = await p.evaluate(olc, k.ad); const t = silah[process.env.GRUP ? k.ad.split('_')[1] : k.a.w] ||= L.map(() => 0); d.forEach((x, i) => t[i] = Math.max(t[i], x)); }
    for (const [w, t] of Object.entries(silah)) { const puan = i => Math.max(0, t[i] - 1.5) * 10 + Math.hypot(...L[i]) * 100; const i = L.map((_, i) => i).sort((a, b) => puan(a) - puan(b))[0]; console.log(`${process.env.GRUP ? 'duruş' : 'silah'} ${w}: kaydırmadan ${t[L.findIndex(x => !x[0] && !x[1] && !x[2])]} cm -> sağ ${L[i][0] * 100} yukarı ${L[i][1] * 100} ileri ${L[i][2] * 100} cm ile ${t[i]} cm`); }
    await b.close(); return;
  }
  if (process.env.PROFIL) await p.evaluate(() => { window.PROFIL = 1; });
  for (const k of KARELER) { await kare(k); const o = await p.evaluate(olc, k.ad); sonuc.push([k, o]); if (process.env.PROFIL) console.log(await p.evaluate(() => PL.splice(0).join('\n'))); console.log(`${sonuc.length}/${KARELER.length} ${k.ad} ` + Object.entries(o).map(([n, x]) => `${n}=${x.cm}`).join(' ')); }
  fs.writeFileSync(path.join(OUT, 'olcum.json'), JSON.stringify(sonuc.map(([k, s]) => [k.ad, Object.fromEntries(Object.entries(s).map(([n, x]) => [n, x.cm]))])));

  console.log('ölçüm            sorunlu kare  en kötü   (sınır)   en kötü kareler');
  for (const [tur, sinir] of Object.entries(SINIR)) {
    const l = sonuc.filter(([, s]) => s[tur].cm > sinir).sort((a, b) => b[1][tur].cm - a[1][tur].cm);
    console.log(tur.padEnd(16), String(l.length).padStart(4), '/', sonuc.length, ' ', String(l[0] ? l[0][1][tur].cm : 0).padStart(5), 'cm  ', `(${sinir})`.padEnd(7), l.slice(0, 5).map(([k, s]) => `${k.ad} ${s[tur].cm}`).join(', '));
    if (!CEK) continue;
    const gorulen = new Set();
    for (const [k, s] of l) {
      const silah = k.a.w; if (gorulen.has(silah) || gorulen.size >= 4) continue; gorulen.add(silah);
      const o = s[tur].orta, h = [o[0] - 14, o[1], o[2] - 10];
      let dx = h[0], dz = h[2] + .02; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      for (const [i, [px, py, pz]] of [[dx * .75, .15, dz * .75], [dz * .6 + dx * .35, .35, -dx * .6 + dz * .35]].entries()) {
        await kare({ ...k, kam: { p: [h[0] + px, h[1] + py, h[2] + pz], h, f: 34 } });
        const n = await p.evaluate(P => { const c = KAMERA, v = c.position.clone(); return P.map(q => { v.set(q[0], q[1], q[2]).project(c); return [(v.x + 1) * 350, (1 - v.y) * 350]; }); }, s[tur].p);
        const taban = path.join(OUT, `${tur.replace('>', '-')}_${k.ad}_${i}`); await p.screenshot({ path: taban + '.png' }); fs.writeFileSync(taban + '.json', JSON.stringify(n));
      }
    }
  }
  await b.close();
})().catch(e => { console.log('X', e.stack); process.exit(1); });
