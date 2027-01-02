// Saha'nın bedeni: her askerin nabzı, soluğu, adrenalini, kanı, teri, göz bebeği ve yüz kasları. Oyundaki olaylar tetikler, ayar düğmesi yoktur.
// Denklemler cekirdek/src/biological_nervous_system.rs ile aynı: x' = (hedef - x) / tau, adım başına kesin çözüm; 30 ve 240 karede aynı sonuç çıkar.
// Yalnız görüntü ve kendi sesin: nişana, hıza, hasara ve isabet bölgesine dokunmaz. Ağdan ek veri istemez; herkes gördüğü olaydan hesaplar.
const { min, max, exp, sin, abs, hypot, log10, tanh, PI, floor } = Math, kis = (x, a = 0, b = 1) => min(b, max(a, x)), yak = (d, tau) => 1 - exp(-d / tau), yum = (a, b, x) => { const v = kis((x - a) / (b - a)); return v * v * (3 - 2 * v); };
export const DINLENME = 62, KANAL = 10;   // kanallar: 0 sol kapak, 1 sağ kapak, 2 kısık, 3 kaş çatma, 4 kaş kaldırma, 5 dudak sıkma, 6 ağız germe, 7 burun, 8 dudak aralama, 9 çene (0,2 radyan)
// Modelin duruşunda gömülü olan hafif kısık bakış: donustur.mjs'teki IFADE
const TABAN = [.25, .25, .5, .3, 0, 0, 0, 0, 0, 0], HZ = [8.13, 9.37, 10.61, 11.87];
/** Işıkta göz bebeği çapı, mm (Moon ve Spencer 1944). L: cd/m² */
export const bebekCapi = L => 4.9 - 3 * tanh(.4 * log10(max(1e-4, L) / 3.183));
export class Can {
  constructor(tohum = 1) { this.z = (tohum * 2654435761 >>> 0) || 1; this.yuz = new Float32Array(KANAL); this.bakis = [0, 0]; this.titre = [0, 0]; this.dogus(); }
  zar() { let z = this.z; z ^= z << 13; z ^= z >>> 17; z ^= z << 5; this.z = z >>> 0; return this.z / 4294967296; }
  dogus() { Object.assign(this, { t: this.zar() * 90, nabiz: DINLENME + this.zar() * 8, adr: 0, plazma: 0, tehdit: 0, vo2: .05, laktat: 1, kan: 5, faz: this.zar(), solHiz: 13, hacim: .5, kalp: 0, bebek: 3.5, kizar: 0, solgun: 0, ter: 0, soluk: 0, yuk: 0, kamas: 0, aciT: -9, aciK: 0, irkT: -9, irkK: 0, atesT: -9, kirpT: -9, kirpS: 0, bakS: 0, hedef: [0, 0], once: null, olum: -1, tut: 0, dol: 0, irk: 0, aci: 0, atim: 0 }); this.kirpS = this.t + this.zar() * 4; }
  // ---- olaylar ----
  /** Vuruldu. k: 0-1 */
  vurul(k) { this.aciT = this.t; this.aciK = max(.55, kis(k)); this.tehdit = 1; }
  /** Yakın patlama ya da üstünden geçen mermi: irkilme refleksi */
  irkil(k) { if (k > .12) { if (this.t - this.irkT > .25 || k > this.irkK) { this.irkT = this.t; this.irkK = kis(k); } this.tehdit = max(this.tehdit, kis(.35 + k)); } }
  ates() { this.atesT = this.t; this.tehdit = max(this.tehdit, .55); }
  /** Bomba atma, bıçak: kısa ve sert güç */
  zorla(k) { this.yuk = max(this.yuk, k); }
  parla(k) { this.kamas = max(this.kamas, k); }
  // ---- zaman ----
  /** s: oyunun oyuncu durumu, hp: 0-100, isik: bakılan yerin parlaklığı (cd/m²) */
  adim(dt, s, hp = 100, alive = true, isik = 120) {
    if (alive && this.olum >= 0) this.dogus(); if (!(dt > 0)) return; dt = min(dt, .25); this.t += dt; const t = this.t, d = dt;
    const v = hypot(s.v[0], s.v[2]), o = this.once, y = s.p[1]; if (alive) { if (o) { const vy = (y - o.y) / d; if (o.g && !s.ground && vy > .8) this.zorla(.75); if (!o.g && s.ground) this.zorla(kis(-o.vy / 9)); if (abs(s.low - o.low) > .02) this.zorla(.32); if (s.slide > 0) this.zorla(.5); this.once = { y, vy: s.ground ? 0 : vy, g: s.ground, low: s.low }; } else this.once = { y, vy: 0, g: s.ground, low: s.low }; }
    this.yuk *= exp(-d / .28); this.kamas *= exp(-d / 1.1);
    const olu = !alive; if (olu) this.olum = max(0, this.olum) + d; else this.olum = -1; const efor = olu ? 0 : kis(v * v / 26 * (1 + .35 * s.low) + .05 + this.yuk * .5, 0, 1.3), nisan = olu ? 0 : s.ads || 0;
    // kan: kalan cana göre; canı 1 kalan kişi kanının %30'unu yitirmiş sayılır (varsayım)
    const kayipH = olu ? .42 : .3 * (1 - kis(hp / 100)); this.kan += (5 * (1 - kayipH) - this.kan) * yak(d, 1.6); const kayip = 1 - this.kan / 5;
    this.tehdit = max(0, this.tehdit - d * .12); if (olu) this.tehdit = 0; this.vo2 += (min(1, efor) - this.vo2) * yak(d, 30); this.adr += (this.tehdit - this.adr) * yak(d, this.tehdit > this.adr ? .6 : 12); this.plazma += (this.adr - this.plazma) * yak(d, this.adr > this.plazma ? 20 : 215); const uy = kis(this.adr * .7 + this.plazma * .5), vo = this.vo2;
    this.laktat = kis(this.laktat + max(0, efor - .6) * .12 * d + (1 - this.laktat) * yak(d, 1558), .5, 22); const yor = kis((this.laktat - 1) * .09);
    const nh = olu ? 0 : kis(DINLENME + vo * 122 + uy * 58 * (1 - vo * .55) + max(0, kayip - .08) * 190 + yor * 6, 55, 205); this.nabiz += (nh - this.nabiz) * yak(d, nh > this.nabiz ? 5 : olu ? 2 : 32); this.kalp += this.nabiz / 60 * d; this.atim = this.kalp >= 1 ? 1 : 0; this.kalp -= floor(this.kalp);
    // soluk: alma kısa, verme uzun. Dürbünden bakarken duran kişi soluğunu tutar; nefes nefeseyse tutamaz
    this.solHiz += (kis(13 + vo * 30 + uy * 9 + yor * 8, 8, 60) - this.solHiz) * yak(d, 4); this.hacim += (.5 + vo * 1.9 - this.hacim) * yak(d, 6); this.tut += ((nisan > .8 && v < .6 ? kis(1.6 - vo * 3) : 0) - this.tut) * yak(d, .35); const f0 = this.faz; if (!olu) this.faz += this.solHiz / 60 * d * (1 - .85 * this.tut); this.al = this.faz >= 1; this.ver = f0 < .42 && this.faz >= .42; this.faz -= floor(this.faz);
    const f = this.faz, dalga = f < .42 ? yum(0, .42, f) : 1 - yum(.42, .92, f); this.dalga = dalga; const sh = olu ? 0 : dalga * (.22 + this.hacim * .32) * (1 - .6 * this.tut) + this.yuk * .25; this.soluk += (sh - this.soluk) * yak(d, olu ? .8 : .04);
    // göz bebeği: ışık + uyarı; daralma hızlı, açılma yavaş; ölünce açılıp kalır
    const bh = olu ? 6.4 : kis(bebekCapi(this.kamas > .2 ? 2e4 : isik) + uy * 1.1, 1.8, 8); this.bebek += (bh - this.bebek) * yak(d, olu ? 1.6 : bh < this.bebek ? .25 : .9);
    this.kizar += (kis(vo * .95 - uy * .15 - kayip * 1.5) - this.kizar) * yak(d, olu ? 6 : 25); this.solgun += (kis(uy * .32 * (1 - vo) + kayip * 2.2) - this.solgun) * yak(d, 5); const th = kis(vo * 1.05 + uy * .28 - .12); this.ter += (th - this.ter) * yak(d, th > this.ter ? 70 : 300);
    const gn = .00055 * (1 + uy * 3.2 + yor * 2.4 + kayip * 3) * .7; for (let e = 0; e < 2; e++) { let q = 0; for (let j = 0; j < 4; j++) q += sin(2 * PI * (t * HZ[j] + e * .382 + j * .755)); this.titre[e] = q * gn; }
    // bakış: sakkadlar; şarjöre bakar, tehdit sıklaştırır, nişanda sabitlenir
    const dolum = !olu && s.dol ? 1 : 0; this.dol += (dolum - this.dol) * yak(d, dolum ? .07 : .12); if (!olu && t > this.bakS) { const g = nisan > .5 ? .07 : .2; this.hedef = [(this.zar() - .5) * g * 2, (this.zar() - .5) * g]; this.bakS = t + (.35 + 1.35 * this.zar()) * (1 - .5 * uy) * (1 + nisan); if (this.zar() < .18) this.kirpS = min(this.kirpS, t); } const bx = olu ? this.bakis[0] : this.hedef[0] * (1 - this.dol) + .16 * this.dol, by = olu ? .05 : this.hedef[1] * (1 - this.dol) - .36 * this.dol; this.bakis[0] += (bx - this.bakis[0]) * yak(d, .014); this.bakis[1] += (by - this.bakis[1]) * yak(d, olu ? .4 : .014);
    if (!olu && t > this.kirpS) { if (t - this.kirpT > .3) this.kirpT = t; this.kirpS = t + (1.6 + 4.2 * this.zar()) * (1 + 1.5 * nisan) * (this.kamas > .1 ? .15 : 1); }
    // refleksler: irkilmede göz 35 ms sonra kapanmaya başlar; acı 60 ms'de yüze vurur, saniyede söner
    const ti = t - this.irkT, irk = this.irk = olu ? 0 : max(this.irkK * yum(.035, .085, ti) * (1 - yum(.17, .42, ti)), (this.irk || 0) - dt * 4), ta = t - this.aciT, aci = this.aci = olu ? 0 : this.aciK * yum(0, .06, ta) * exp(-max(0, ta - .22) / .55), tk = t - this.kirpT, kp = tk < .085 ? yum(0, .085, tk) : 1 - yum(.1, .27, tk), ol = olu ? yum(.1, .8, this.olum) : 0, yuk = this.yuk, geri = t - this.atesT < .09 ? 1 : 0;
    const asagi = kis(-this.bakis[1] * 1.3, 0, .42), kap = max(kp * (olu ? 0 : 1), asagi, irk, aci * .72, ol * .55, kis(this.kamas * 1.6), yuk * .35), K = this.yuz;
    K[0] = max(kap, .55 * nisan) * 1.05; K[1] = kap * 1.05; K[2] = max(.18 + .3 * uy + .4 * nisan, irk, aci, .7 * yuk, .3 * geri) * (1 - ol); K[3] = max(.12 + .4 * uy + .4 * nisan, .9 * aci, .8 * irk, .8 * yuk) * (1 - ol); K[4] = kis(kayip * 1.6 - .12, 0, .6) * (1 - .5 * nisan) * (1 - ol);
    K[5] = max(.3 * uy * (1 - vo) + .25 * nisan, .5 * this.dol, .9 * yuk, .35 * geri) * (1 - aci) * (1 - ol); K[6] = max(aci, .55 * irk, .3 * uy * vo, .45 * yuk) * (1 - ol); K[7] = kis(.2 * uy + .9 * vo * dalga + .5 * aci); const agiz = kis(vo * 1.7 - .22) * (1 - .8 * this.tut) * (1 - yuk); K[8] = max(agiz * (.24 + .22 * dalga), .6 * aci, .38 * ol); K[9] = max(agiz * (.12 + .26 * dalga), .3 * aci, .5 * ol);
  }
  /** Yüz ağına yazılacak kas değerleri */
  kaslar(a) { for (let i = 0; i < KANAL; i++) a[i] = this.yuz[i] - TABAN[i]; a[2] *= 1 - .75 * kis(this.yuz[1]); }
}
