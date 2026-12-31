// Saha: birinci şahıs atış efektleri: namlu alevi (ağız biçimine göre yapraklı), silahı ve eli aydınlatan ışık, pirinç kovan, ısınan namlunun dumanı
import * as T from './three.module.min.js';
const { random, PI, max, min, exp, sin, cos } = Math;
const SURE = .035;                                    // alevin ve ışığının ömrü (s)
const doku = (w, h, ciz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
/** Kesik kesik alev dili: sol uç namluda */
const dil = () => doku(256, 96, (g, w, h) => { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const u = random(), x = u * u * w * .8, r = (1 - x / w) * h * (.12 + random() * .22), y = h / 2 + (random() - .5) * h * .5 * sin(PI * min(1, x / w + .12)); const q = g.createRadialGradient(x, y, 0, x, y, r * 1.6); q.addColorStop(0, `rgba(255,${200 + random() * 55 | 0},${120 + 100 * (1 - u) | 0},.55)`); q.addColorStop(.5, 'rgba(255,130,30,.28)'); q.addColorStop(1, 'rgba(180,40,0,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * 2.6, r, 0, 0, 7); g.fill(); } });
/** Önden görünüş: n yapraklı yıldız (alev gizleyenin yarık sayısı) */
const yildiz = n => doku(128, 128, (g) => { g.translate(64, 64); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(0, 0, 0, 0, 0, 30); q.addColorStop(0, 'rgba(255,250,225,.9)'); q.addColorStop(1, 'rgba(255,140,30,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill();
  for (let i = 0; i < n; i++) { g.save(); g.rotate(i * 2 * PI / n + (random() - .5) * .2); const l = 44 + random() * 18, p = g.createLinearGradient(0, 0, l, 0); p.addColorStop(0, 'rgba(255,235,170,.95)'); p.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = p; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(l * .55, -5 - random() * 6, l, 0); g.quadraticCurveTo(l * .55, 5 + random() * 6, 0, 8); g.fill(); g.restore(); } });
// silah başına: alev boyu, eni, yaprak sayısı, ışık gücü
const ALEV = { 0: [.17, .075, 3, 1.5], 1: [.24, .15, 6, 2.6], 2: [.20, .17, 2, 2.6], 3: [.11, .065, 4, 1.1], 4: [.09, .06, 4, 1.1], 7: [.18, .1, 3, 1.8], 8: [.19, .09, 4, 1.7], 9: [.16, .11, 4, 2.0] };

export class Efekt {
  constructor(sahne, dumanDoku) {
    this.sahne = sahne; this.t = 9; this.isi = 0; this.sonraki = 0; this.w = 0;
    const mal = map => new T.MeshBasicMaterial({ map, color: new T.Color(2.4, 2.0, 1.6), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false });
    const duz = new T.PlaneGeometry(1, 1).rotateY(PI / 2).translate(0, 0, -.5);    // namludan ileriye (-z) uzanan yaprak
    this.alev = new T.Group(); this.yapraklar = [0, 1, 2].map(i => { const m = new T.Mesh(duz, mal(dil())); m.rotation.z = i * PI / 3; this.alev.add(m); return m; });
    this.onler = {}; this.on = new T.Mesh(new T.PlaneGeometry(1, 1), mal(yildiz(3))); this.alev.add(this.on); this.alev.visible = false; sahne.add(this.alev);
    this.cesit = Array.from({ length: 4 }, () => dil());
    // benzetimden üretilen kareler (yapim/duman.py): inene ya da inmezse elle çizilen dil ve duman kullanılır
    new T.TextureLoader().load('saha/doku/alev.webp?v=1', t => { t.colorSpace = T.SRGBColorSpace; this.cesit = [0, 1, 2, 3].map(i => { const c = t.clone(); c.repeat.set(1, .25); c.offset.set(0, .75 - i * .25); return c; }); this.yapraklar.forEach(m => { m.material.map = this.cesit[0]; }); });
    new T.TextureLoader().load('saha/doku/duman.webp?v=1', t => { t.colorSpace = T.SRGBColorSpace; for (const s of this.dumanlar) { const c = t.clone(); c.repeat.set(1 / 6, 1 / 6); c.offset.set(0, 5 / 6); s.material.map = c; s.userData.kare = c; } });
    const isima = doku(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,240,200,.95)'); q.addColorStop(.18, 'rgba(255,190,90,.45)'); q.addColorStop(.55, 'rgba(255,110,20,.12)'); q.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
    this.parilti = new T.Sprite(new T.SpriteMaterial({ map: isima, color: new T.Color(2, 1.7, 1.3), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); this.alev.add(this.parilti);
    const tane = new T.MeshBasicMaterial({ color: new T.Color(6, 3.2, 1.1), toneMapped: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), tg = new T.BoxGeometry(1, 1, 1);
    this.taneler = Array.from({ length: 40 }, () => { const m = new T.Mesh(tg, tane); m.visible = false; m.frustumCulled = false; m.userData = { v: new T.Vector3(), life: 0 }; sahne.add(m); return m; }); this.tn = 0;
    this.isik = new T.PointLight(0xffa850, 0, 1.6, 2); sahne.add(this.isik);
    const pirinc = new T.MeshStandardMaterial({ color: 0xd9bb74, metalness: .85, roughness: .3, emissive: 0x2b2008, envMapIntensity: 1.8 });
    const torna = l => new T.LatheGeometry(l.map(([x, y]) => new T.Vector2(x, y)), 14);
    // tüfek mermisi şişe boyunlu, tabanca mermisi düz, av fişeği plastik gövdeli pirinç dipli
    this.bicim = { tufek: torna([[0, -.5], [1.12, -.5], [1.12, -.42], [.86, -.39], [1, -.34], [.97, .26], [.72, .34], [.72, .5], [.58, .5]]), tabanca: torna([[0, -.5], [1.08, -.5], [1.08, -.4], [.9, -.36], [1, -.3], [1, .5], [.82, .5]]), dip: torna([[0, -.5], [1.1, -.5], [1.1, -.42], [1, -.4], [1, -.14], [0, -.14]]), govde: torna([[.98, -.14], [.98, .42], [.84, .5], [.5, .5]]), bakla: new T.TorusGeometry(1.15, .28, 6, 14).rotateX(PI / 2).scale(1, 4, 1) };
    const kirmizi = new T.MeshStandardMaterial({ color: 0x8e1c14, roughness: .55 }), bakla = new T.MeshStandardMaterial({ color: 0x33353a, metalness: .9, roughness: .45 }); this.malz = { pirinc, kirmizi, bakla };
    this.kovanlar = Array.from({ length: 24 }, () => { const m = new T.Mesh(this.bicim.tufek, pirinc); m.add(new T.Mesh(this.bicim.govde, kirmizi)); m.visible = false; m.userData = { v: new T.Vector3(), d: new T.Vector3(), life: 0 }; sahne.add(m); return m; }); this.kn = 0; this.bekleyen = [];
    this.dumanlar = Array.from({ length: 28 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: dumanDoku, color: 0xcfd2d6, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.userData = { life: 0, v: 0, x: 0 }; sahne.add(s); return s; }); this.dn = 0;
  }
  /** Kendi atışım: yer noktaları silahın yerel ekseninde, rig silahı taşıyan düğüm */
  ates(rig, w, agiz, pencere, nisan) {
    const a = ALEV[w]; if (!a) return; this.w = w; this.rig = rig; this.t = 0; this.isi = min(14, this.isi + 1); this.agiz = agiz;
    const k = (1 + random() * .6) * (1 - .45 * nisan); this.yapraklar.forEach(m => { m.scale.set(1, a[1] * k * (.8 + random() * .5), a[0] * k * (.8 + random() * .4)); }); this.on.material.map = this.onler[a[2]] ||= yildiz(a[2]); this.on.scale.setScalar(a[1] * 1.5 * k); this.alev.userData.don = random() * 2 * PI; this.guc = a[3] * (1 - .75 * nisan);
    this.yapraklar.forEach(m => { m.material.map = this.cesit[random() * 4 | 0]; }); this.parilti.scale.setScalar(a[1] * 5.5 * k); this.parilti.material.opacity = (.55 + random() * .35) * (1 - .6 * nisan);
    // yanan barut taneleri
    if (rig) { rig.updateWorldMatrix(true, false); const n = (w === 1 || w === 9 ? 9 : 4) * (nisan < .6 ? 1 : .4); for (let i = 0; i < n; i++) { const m = this.taneler[this.tn++ % this.taneler.length], u = m.userData; m.position.set(...agiz).applyMatrix4(rig.matrixWorld); u.v.set((random() - .5) * 2.4, (random() - .5) * 2.4, -(3 + random() * 8)).multiplyScalar(a[0] * 4).applyQuaternion(rig.quaternion); u.life = .03 + random() * .09; m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), u.v.clone().normalize()); m.scale.set(.0012, .0012, .012 + random() * .02); m.visible = true; } }
    // kovan: pompalı ve sürgülüde mekanizma açılınca çıkar; magnum kovanı silindirde tutar
    if (w !== 9) this.bekleyen.push({ t: w === 1 ? .34 : w === 2 ? .62 : .012, w, pencere }); if (w === 8) this.bekleyen.push({ t: .03, w, pencere, bakla: true });
    // barut gazı: namludan ileri fırlayıp yavaşlayan, sonra havada asılı kalıp dağılan bulutlar (nişanda görüşü kapatmaz)
    if (rig && nisan < .6) for (let i = 0; i < 3; i++) this.puf(new T.Vector3(...agiz).applyMatrix4(rig.matrixWorld), new T.Vector3((random() - .5) * .3, .06 + random() * .14, -(.6 + i * 1.1) * a[0] * 6).applyQuaternion(rig.quaternion), .025, .1 + i * .08, .3 + i * .16 + random() * .12, (i === 2 ? .2 : .42) * min(1.4, .5 + a[3] / 2.5) * (1 - nisan));
  }
  at(rig, w, pencere, bakla) {
    const m = this.kovanlar[this.kn++ % this.kovanlar.length], u = m.userData; rig.updateWorldMatrix(true, false); m.position.set(...pencere).applyMatrix4(rig.matrixWorld);
    u.v.set(2.6 + random() * .8, 1.3 + random() * .6, -.5 + random() * .9).applyQuaternion(rig.quaternion); u.d.set(random() * 30 - 15, random() * 30 - 15, random() * 40 - 20); u.life = .7; this.kovanTak(m, w, bakla);
    if (bakla) u.v.multiplyScalar(.55);
    // pencereden sızan ince duman
    if (!bakla && w !== 1) this.puf(m.position, new T.Vector3(.12 + random() * .1, .1, 0), .012, .06, .3, .07);
  }
  kovanTak(m, w, bakla) {
    const fisek = w === 1, kisa = w === 3 || w === 4, boy = bakla ? .006 : fisek ? .06 : kisa ? .019 : w === 9 ? .032 : w === 2 ? .067 : .045, r = fisek ? .0103 : kisa ? .0049 : w === 9 ? .0058 : w === 2 ? .006 : .0048;
    m.geometry = this.bicim[bakla ? 'bakla' : fisek ? 'dip' : kisa || w === 9 ? 'tabanca' : 'tufek']; m.material = bakla ? this.malz.bakla : this.malz.pirinc; m.children[0].visible = fisek; m.scale.set(r, boy, r); m.rotation.set(PI / 2, 0, random() * 6); m.visible = true;
  }
  /** Magnum: açılan silindirden boş kovanlar aşağı dökülür */
  dok(rig, yer, n) {
    rig.updateWorldMatrix(true, false);
    for (let i = 0; i < n; i++) { const m = this.kovanlar[this.kn++ % this.kovanlar.length], u = m.userData, a = i / n * 2 * PI; m.position.set(yer[0] - .05 + cos(a) * .012, yer[1] - .01 + sin(a) * .012, yer[2] + .02).applyMatrix4(rig.matrixWorld); u.v.set((random() - .5) * .25, -.1 - random() * .3, .15 + random() * .25).applyQuaternion(rig.quaternion); u.d.set(random() * 8 - 4, random() * 8 - 4, random() * 8 - 4); u.life = .9; this.kovanTak(m, 9); }
  }
  puf(yer, hiz, bas, son, omur, koyu) {
    const s = this.dumanlar[this.dn++ % this.dumanlar.length]; s.position.copy(yer); Object.assign(s.userData, { life: omur, omur, gaz: hiz, bas, son, g: koyu }); s.material.rotation = random() * 6; s.material.opacity = 0; s.visible = true;
  }
  adim(dt, rig) {
    this.t += dt; this.isi *= exp(-.55 * dt);
    const canli = this.rig && this.t < SURE; this.alev.visible = canli; this.isik.intensity = canli ? this.guc * (1 - this.t / SURE) : 0;
    if (canli) { rig.updateWorldMatrix(true, false); this.alev.position.set(...this.agiz).applyMatrix4(rig.matrixWorld); this.alev.quaternion.copy(rig.quaternion); this.alev.rotateZ(this.alev.userData.don); this.isik.position.copy(this.alev.position); this.isik.position.y += .03; }
    for (const q of this.bekleyen) if ((q.t -= dt) <= 0) this.at(rig, q.w, q.pencere, q.bakla); this.bekleyen = this.bekleyen.filter(q => q.t > 0);
    for (const m of this.kovanlar) { const u = m.userData; if (!m.visible) continue; if ((u.life -= dt) <= 0) { m.visible = false; continue; } u.v.y -= 9.8 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += u.d.x * dt; m.rotation.y += u.d.y * dt; m.rotation.z += u.d.z * dt; }
    for (const m of this.taneler) { const u = m.userData; if (!m.visible) continue; if ((u.life -= dt) <= 0) { m.visible = false; continue; } m.position.addScaledVector(u.v, dt); u.v.multiplyScalar(exp(-12 * dt)); u.v.y -= 4 * dt; }
    // uzun seriden sonra namludan ince duman yükselir
    if (this.rig && this.isi > 2.5 && this.t > .14 && (this.sonraki -= dt) <= 0) { this.sonraki = .09; const s = this.dumanlar[this.dn++ % this.dumanlar.length]; rig.updateWorldMatrix(true, false); s.position.set(...this.agiz).applyMatrix4(rig.matrixWorld); Object.assign(s.userData, { gaz: null, life: 1.6, omur: 1.6, v: .07 + random() * .05, x: (random() - .5) * .03, g: min(.2, this.isi * .018) }); s.material.rotation = random() * 6; s.visible = true; }
    for (const s of this.dumanlar) { const u = s.userData; if (!s.visible) continue; if ((u.life -= dt) <= 0) { s.visible = false; continue; }
      if (u.gaz) { const k = 1 - u.life / u.omur; s.position.addScaledVector(u.gaz, dt); u.gaz.multiplyScalar(exp(-7 * dt)); u.gaz.y += .16 * dt; s.scale.setScalar(u.bas + (u.son - u.bas) * (1 - (1 - k) * (1 - k))); s.material.rotation += dt * .7; s.material.opacity = u.g * (1 - k) * min(1, k * 8 + .4); this.kareSec(u.kare, k * 35); continue; }
      const k = 1 - u.life / u.omur; s.position.y += u.v * dt; s.position.x += (u.x + sin(k * 9) * .012) * dt; s.scale.setScalar(.018 + k * .09); s.material.opacity = u.g * sin(PI * min(1, k * 1.2)); this.kareSec(u.kare, 6 + k * 29); }
  }
  kareSec(c, i) { if (!c) return; i |= 0; c.offset.set(i % 6 / 6, (5 - (i / 6 | 0)) / 6); }
  /** Silah değişince kalan alev ve bekleyen kovan silinir */
  sil() { this.t = 9; this.isi = 0; this.bekleyen.length = 0; this.alev.visible = false; this.isik.intensity = 0; for (const x of [...this.kovanlar, ...this.dumanlar, ...this.taneler]) x.visible = false; }
}
