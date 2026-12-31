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
    this.isik = new T.PointLight(0xffa850, 0, 1.6, 2); sahne.add(this.isik);
    const pirinc = new T.MeshStandardMaterial({ color: 0xa88f5c, metalness: 1, roughness: .34 });
    const kovan = new T.LatheGeometry([[0, -.5], [1.12, -.5], [1.12, -.42], [.86, -.39], [1, -.34], [.97, .26], [.72, .34], [.72, .5], [.58, .5]].map(([x, y]) => new T.Vector2(x, y)), 14); this.kovanlar = Array.from({ length: 10 }, () => { const m = new T.Mesh(kovan, pirinc); m.visible = false; m.userData = { v: new T.Vector3(), d: new T.Vector3(), life: 0 }; sahne.add(m); return m; }); this.kn = 0; this.bekleyen = [];
    this.dumanlar = Array.from({ length: 12 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: dumanDoku, color: 0xcfd2d6, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.userData = { life: 0, v: 0, x: 0 }; sahne.add(s); return s; }); this.dn = 0;
  }
  /** Kendi atışım: yer noktaları silahın yerel ekseninde, rig silahı taşıyan düğüm */
  ates(rig, w, agiz, pencere, nisan) {
    const a = ALEV[w]; if (!a) return; this.w = w; this.rig = rig; this.t = 0; this.isi = min(14, this.isi + 1); this.agiz = agiz;
    const k = (.75 + random() * .5) * (1 - .45 * nisan); this.yapraklar.forEach(m => { m.scale.set(1, a[1] * k * (.8 + random() * .5), a[0] * k * (.8 + random() * .4)); }); this.on.material.map = this.onler[a[2]] ||= yildiz(a[2]); this.on.scale.setScalar(a[1] * 1.5 * k); this.alev.userData.don = random() * 2 * PI; this.guc = a[3] * (1 - .75 * nisan);
    // kovan: pompalı ve sürgülüde mekanizma açılınca çıkar
    this.bekleyen.push({ t: w === 1 ? .34 : w === 2 ? .62 : .012, w, pencere });
    // barut gazı: namludan ileri fırlayıp yavaşlayan iki ince bulut (nişanda görüşü kapatmaz)
    if (rig && nisan < .6) for (let i = 0; i < 2; i++) { const s = this.dumanlar[this.dn++ % this.dumanlar.length]; rig.updateWorldMatrix(true, false); s.position.set(...agiz).applyMatrix4(rig.matrixWorld); const v = new T.Vector3((random() - .5) * .25, .05 + random() * .12, -(1.1 + i * 1.3) * a[0] * 5).applyQuaternion(rig.quaternion); Object.assign(s.userData, { life: .38 + i * .14, omur: .38 + i * .14, gaz: v, g: .22 * a[3] / 2 * (1 - nisan) }); s.material.rotation = random() * 6; s.material.opacity = 0; s.visible = true; }
  }
  at(rig, w, pencere) {
    const m = this.kovanlar[this.kn++ % this.kovanlar.length], u = m.userData; rig.updateWorldMatrix(true, false); m.position.set(...pencere).applyMatrix4(rig.matrixWorld);
    u.v.set(2.6 + random() * .8, 1.3 + random() * .6, -.5 + random() * .9).applyQuaternion(rig.quaternion); u.d.set(random() * 30 - 15, random() * 30 - 15, random() * 40 - 20); u.life = .6; const boy = w === 4 ? .019 : w === 2 ? .067 : .045, r = w === 4 ? .0049 : w === 2 ? .006 : .0048; m.scale.set(r, boy, r); m.rotation.set(PI / 2, 0, random() * 6); m.visible = true;
  }
  adim(dt, rig) {
    this.t += dt; this.isi *= exp(-.55 * dt);
    const canli = this.rig && this.t < SURE; this.alev.visible = canli; this.isik.intensity = canli ? this.guc * (1 - this.t / SURE) : 0;
    if (canli) { rig.updateWorldMatrix(true, false); this.alev.position.set(...this.agiz).applyMatrix4(rig.matrixWorld); this.alev.quaternion.copy(rig.quaternion); this.alev.rotateZ(this.alev.userData.don); this.isik.position.copy(this.alev.position); this.isik.position.y += .03; }
    for (const q of this.bekleyen) if ((q.t -= dt) <= 0) this.at(rig, q.w, q.pencere); this.bekleyen = this.bekleyen.filter(q => q.t > 0);
    for (const m of this.kovanlar) { const u = m.userData; if (!m.visible) continue; if ((u.life -= dt) <= 0) { m.visible = false; continue; } u.v.y -= 9.8 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += u.d.x * dt; m.rotation.y += u.d.y * dt; m.rotation.z += u.d.z * dt; }
    // uzun seriden sonra namludan ince duman yükselir
    if (this.rig && this.isi > 2.5 && this.t > .14 && (this.sonraki -= dt) <= 0) { this.sonraki = .09; const s = this.dumanlar[this.dn++ % this.dumanlar.length]; rig.updateWorldMatrix(true, false); s.position.set(...this.agiz).applyMatrix4(rig.matrixWorld); Object.assign(s.userData, { gaz: null, life: 1.1, v: .07 + random() * .05, x: (random() - .5) * .03, g: min(.2, this.isi * .018) }); s.material.rotation = random() * 6; s.visible = true; }
    for (const s of this.dumanlar) { const u = s.userData; if (!s.visible) continue; if ((u.life -= dt) <= 0) { s.visible = false; continue; }
      if (u.gaz) { const k = 1 - u.life / u.omur; s.position.addScaledVector(u.gaz, dt); u.gaz.multiplyScalar(exp(-7 * dt)); s.scale.setScalar(.03 + k * .16); s.material.opacity = u.g * (1 - k) * min(1, k * 8 + .4); continue; }
      const k = 1 - u.life / 1.1; s.position.y += u.v * dt; s.position.x += (u.x + sin(k * 9) * .012) * dt; s.scale.setScalar(.018 + k * .09); s.material.opacity = u.g * sin(PI * min(1, k * 1.2)); }
  }
  /** Silah değişince kalan alev ve bekleyen kovan silinir */
  sil() { this.t = 9; this.isi = 0; this.bekleyen.length = 0; this.alev.visible = false; this.isik.intensity = 0; for (const x of [...this.kovanlar, ...this.dumanlar]) x.visible = false; }
}
