// Saha: telefonlar arası bağlantı. Oyun sunucusu yoktur: telefonlar WebRTC ile doğrudan konuşur, herkese açık Nostr
// aktarıcıları yalnız tanışma için kullanılır. Doğrudan yol kurulamazsa oyun seyrek paketlerle aktarıcıdan yürür (yedek).
const N = window.NostrTools, RELAYS = window.RELAYS || ['wss://nos.lol', 'wss://relay.primal.net', 'wss://relay.damus.io'], SURUM = 15, STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], KIND = 25051;
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', enc = new TextEncoder(), dec = new TextDecoder(), b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map(x => LET[x % 32]).join('');
export const newId = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');

// Aktarıcılar saati bir dakikadan çok kaymış cihazın mesajını atar. Saat, sitenin kendi yanıtındaki tarihle düzeltilir
let drift = 0; const clock = fetch('surum.json?' + newId(), { cache: 'no-store' }).then(r => { const d = Date.parse(r.headers.get('date')) - Date.now(); if (Math.abs(d) > 3000) drift = d; }).catch(() => {}), stamp = () => Math.floor((Date.now() + drift) / 1000);

export class Net {
  /** on: { open(id, kind), close(id), msg(id, m), state(text), way(t), kind(id, k): yol değişti, old(): karşı taraf eski sürümde,
      hal(id, u): konum paketi (ikili), host(giden): kuran gitti, oda sana geçti, guest(): başka bir kuran var, misafir oldun } */
  constructor(code, id, host, on) { Object.assign(this, { code, id, host, on, peers: new Map(), dead: false, key: N.generateSecretKey(), seen: new Set(), hostId: null, tries: 0, others: new Map(), lone: 0, ever: false, busy: false, hurry: false, q: [], fast: new Map(), told: 0 }); this.start(); }
  async start() {
    // Kanal adı ve şifre koddan türetilir; tanışma mesajları (içinde ağ adresleri var) aktarıcılarda okunamaz
    const base = await crypto.subtle.importKey('raw', enc.encode(this.code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('nova-saha'), iterations: 120000 }, base, 384)); await Promise.race([clock, new Promise(r => setTimeout(r, 3000))]); if (this.dead) return;
    this.tag = 'nova-' + [...bits.slice(32)].map(x => x.toString(16).padStart(2, '0')).join(''); this.aes = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); if (this.dead) return;
    this.born = performance.now(); this.listen();
    // Telefon, arkaya alınan sayfanın bağlantısını sessizce keser (ör. link yollarken): dönünce baştan bağlan
    let hid = 0; this.wake = () => { if (document.hidden) hid = performance.now(); else if (!this.dead && performance.now() - hid > 1500) this.listen(); }; document.addEventListener('visibilitychange', this.wake);
    this.beat = setInterval(() => this.pulse(), 500); this.on.state(this.host ? 'hazir' : 'araniyor'); if (!this.host) this.call({ k: 'gel' });
  }
  listen() { if (this.pool) try { this.sub.close(); this.pool.close(RELAYS); } catch {} this.pool = new N.SimplePool({ enablePing: true }); this.asked = performance.now(); this.sub = this.pool.subscribeMany(RELAYS, { kinds: [KIND], '#t': [this.tag], since: stamp() - 5 }, { onevent: e => this.heard(e) }); }
  /** Tanışma yolu açık mı: 'var', 'bekle' ya da uzun süredir kurulamadıysa 'yok' */
  watch() { const t = performance.now(), on = [...this.pool.listConnectionStatus().values()].some(Boolean); if (on) this.up = t; else if (t - this.asked > 6000) this.listen(); const w = on ? 'var' : t - (this.up || this.born) > 7000 ? 'yok' : 'bekle'; if (w !== this.way) { this.way = w; this.on.way && this.on.way(w); } }
  async call(m, to = '*') {
    if (!this.aes || this.dead) return; const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.aes, enc.encode(JSON.stringify({ ...m, f: this.id, to, v: SURUM })))); if (this.dead) return;
    const ev = N.finalizeEvent({ kind: KIND, created_at: stamp(), tags: [['t', this.tag]], content: b64(iv) + '.' + b64(c) }, this.key); this.pool.publish(m.k === 'veri' ? RELAYS.slice(0, 2) : RELAYS, ev).forEach(p => p.catch(() => {}));
  }
  /** Sayfa kapanırken şifrelemeye vakit kalmaz: veda mesajı önceden hazır durur */
  async veda() { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.aes, enc.encode(JSON.stringify({ k: 'git', f: this.id, to: '*', v: SURUM })))); this.son = N.finalizeEvent({ kind: KIND, created_at: stamp(), tags: [['t', this.tag]], content: b64(iv) + '.' + b64(c) }, this.key); }
  async heard(ev) {
    if (this.seen.has(ev.id)) return; this.seen.add(ev.id); if (this.seen.size > 4000) this.seen.clear(); let m; try { const [a, b] = ev.content.split('.'); m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(a) }, this.aes, un64(b)))); } catch { return; }
    if (this.dead || m.f === this.id || (m.to !== '*' && m.to !== this.id)) return; if (m.v !== SURUM) { if (!this.stale) { this.stale = true; this.on.old && this.on.old(); } return; } const p = this.peers.get(m.f);
    if (m.k === 'ev') { if (this.host) this.rival(m); else if (!this.hostId) { this.hostId = m.f; this.offer(); } return; } if (m.k === 'gel') this.others.set(m.f, performance.now()); if (m.k === 'git') { if (p && p.open) this.got(p, m); return; }
    if (this.host) {
      if (m.k === 'gel') this.call({ k: 'burda' }, m.f);
      else if (m.k === 'teklif') this.answer(m);
      else if (m.k === 'yedek') { const q = p && p.open ? p : this.make(m.f); if (!q.open) this.fallback(q); this.call({ k: 'yedekok' }, m.f); }
    } else {
      if (m.k === 'burda' && !this.hostId) { this.hostId = m.f; this.offer(); }
      else if (m.k === 'cevap' && p && p.sid === m.sid && !p.set) { p.set = true; p.pc.setRemoteDescription(m.d).then(() => this.drain(p)).catch(() => {}); }
      else if (m.k === 'yedekok' && p && !p.open) this.fallback(p);
    }
    if (p && p.alt && p.alt.sid === m.sid && m.k === 'cevap' && !p.alt.set) { const L = p.alt; L.set = true; L.pc.setRemoteDescription(m.d).then(() => this.drain(L)).catch(() => {}); }
    if (m.k === 'buz' && p) for (const L of [p, p.alt]) if (L && L.sid === m.sid) { L.ice.push(...m.l); if (L.pc && L.pc.remoteDescription) this.drain(L); }
    if (m.k === 'veri' && p && p.open) { if (p.kind === 'yedek') p.last = performance.now(); for (const [x, but, only] of m.l) if (but !== this.id && (!only || only === this.id)) this.got(p, x); }
  }
  drain(p) { for (const c of p.ice.splice(0)) p.pc.addIceCandidate(c).catch(() => {}); }
  make(id, sid = '') { const old = this.peers.get(id); if (old) this.shut(old); const p = { id, sid, open: false, kind: '', ice: [], born: performance.now(), last: performance.now(), rtt: 0, no: 0, al: 0, ek: [], bek: new Map() }; this.peers.set(id, p); return p; }
  /** L: asıl bağlantı (p) ya da yedekteyken arkada denenen doğrudan yol (p.alt) */
  wire(p, L = p) {
    const mine = () => this.peers.get(p.id) === p && (L === p || p.alt === L), pc = L.pc = new RTCPeerConnection({ iceServers: STUN }); let l = [], t = 0; pc.onicecandidate = e => { if (!e.candidate) return; l.push(e.candidate.toJSON()); clearTimeout(t); t = setTimeout(() => { if (mine()) this.call({ k: 'buz', sid: L.sid, l: l.splice(0) }, p.id); }, 120); };
    pc.onconnectionstatechange = () => { if (pc.connectionState !== 'failed' || !mine()) return; if (L === p) this.lost(p); else { this.drop(L); p.alt = null; } };
    const ch = (name, o) => { const c = pc.createDataChannel(name, { negotiated: true, ...o }); c.onopen = () => { if (L.a.readyState !== 'open' || L.b.readyState !== 'open' || !mine()) return; if (L !== p) return this.rise(p, L); if (!p.open) { p.open = true; p.kind = 'dogrudan'; p.last = performance.now(); this.tries = 0; this.joined(p); } }; c.binaryType = 'arraybuffer'; c.onmessage = e => { if (this.dead || this.peers.get(p.id) !== p) return; p.last = performance.now(); if (typeof e.data !== 'string') { if (p.open) this.on.hal(p.id, new Uint8Array(e.data)); return; } let m; try { m = JSON.parse(e.data); } catch { return; } Array.isArray(m) ? this.kesin(p, m) : this.got(p, m); }; c.onclose = () => { if (this.peers.get(p.id) === p && p.open && p.pc === pc) this.lost(p); }; return c; };
    L.a = ch('olay', { id: 1 }); L.b = ch('hal', { id: 2, ordered: false, maxRetransmits: 0 });
  }
  /** Kesin mesajlar numaralıdır: iki kanaldan hangisi önce gelirse o işlenir, sıra bozulmaz, aynı mesaj iki kez işlenmez */
  kesin(p, [n, m]) { if (!(n > p.al) || p.bek.has(n) || n > p.al + 5000) return; p.bek.set(n, m); this.isle(p); }
  isle(p) { while (p.open && p.bek.has(p.al + 1)) { const x = p.bek.get(++p.al); p.bek.delete(p.al); this.got(p, x); if (this.peers.get(p.id) !== p) return; } }
  /** Aynı kopya hızlı kanaldan da gider: kaybolan paketin yeniden gönderilmesi beklenmez */
  cift(p, s) { const g = () => { try { if (p.kind === 'dogrudan' && p.b.readyState === 'open' && p.b.bufferedAmount < 6000) p.b.send(s); } catch {} }; if (s.length > 1000) return; g(); setTimeout(g, 35); }
  joined(p) { this.ever = true; this.on.open(p.id, p.kind); this.isle(p); }
  /** Yeni doğrudan yola geçiş (yedekten ya da susan eski yoldan): oyun kesilmez, karşıya vardığı bilinmeyen mesajlar yinelenir */
  rise(p, L) { p.alt = null; this.flush(); const o = p.kind === 'dogrudan' && { pc: p.pc, a: p.a, b: p.b }; if (o) { p.pc.onconnectionstatechange = null; setTimeout(() => this.drop(o), 2500); } Object.assign(p, { pc: L.pc, a: L.a, b: L.b, sid: L.sid, kind: 'dogrudan', last: performance.now(), rtt: 0 }); for (const [n, m] of p.ek) try { p.a.send(JSON.stringify([n, m])); } catch {} this.on.kind && this.on.kind(p.id, p.kind); }
  async climb(p) { if (window.YEDEK) return; const L = p.alt = { sid: newId(), ice: [], t: performance.now() }; try { this.wire(p, L); await L.pc.setLocalDescription(await L.pc.createOffer()); if (p.alt === L) this.call({ k: 'teklif', up: 1, sid: L.sid, d: L.pc.localDescription }, p.id); } catch { if (p.alt === L) { this.drop(L); p.alt = null; } } }
  /** Aynı odada iki kuran: maçı olan, sonra kalabalık olan, sonra kimliği küçük olan kalır */
  rival(m) { if (!this.on.guest) return; const n = [...this.peers.values()].filter(p => p.open).length, d = (m.m - (this.busy ? 1 : 0)) || (m.n - n) || (m.f < this.id ? 1 : -1); if (d < 0) { this.told = 0; return; } this.host = false; this.lone = 0; this.on.guest(); for (const p of [...this.peers.values()]) this.shut(p); this.hostId = m.f; this.offer(); }
  /** Kuran yok olduysa oda, bekleyenlerden kimliği en küçük olana geçer */
  inherit(t) { if (!this.on.host || this.way !== 'var' || document.hidden) { this.lone = 0; return; } this.lone ||= t; const first = ![...this.others].some(([id, x]) => t - x < 4000 && id < this.id); if (t - this.lone < (performance.now() - (this.bye || -1e9) < 9000 ? 500 : this.ever ? this.busy ? 1500 : 3000 : this.hurry ? 4000 : 10000) * (first ? 1 : 3)) return; this.host = true; this.lone = 0; this.tries = 0; for (const p of [...this.peers.values()]) this.shut(p); this.on.host(this.gone); }
  async offer() { if (this.dead || !this.hostId) return; const p = this.make(this.hostId, newId()); this.on.state('baglaniyor'); try { if (window.YEDEK) throw 0; this.wire(p); await p.pc.setLocalDescription(await p.pc.createOffer()); this.call({ k: 'teklif', sid: p.sid, d: p.pc.localDescription }, p.id); } catch { this.tries = 1; p.born -= 3500; } }
  async answer(m) { const old = this.peers.get(m.f); if (old && (old.sid === m.sid || old.alt && old.alt.sid === m.sid)) return;
    if (m.up) { if (!old || !old.open) return; if (old.alt) this.drop(old.alt); const L = old.alt = { sid: m.sid, ice: [], t: performance.now() }; try { this.wire(old, L); await L.pc.setRemoteDescription(m.d); await L.pc.setLocalDescription(await L.pc.createAnswer()); this.call({ k: 'cevap', sid: L.sid, d: L.pc.localDescription }, old.id); this.drain(L); } catch {} return; }
    const p = this.make(m.f, m.sid); try { this.wire(p); await p.pc.setRemoteDescription(m.d); await p.pc.setLocalDescription(await p.pc.createAnswer()); this.call({ k: 'cevap', sid: p.sid, d: p.pc.localDescription }, p.id); this.drain(p); } catch {} }
  /** Doğrudan yolu sessizce bırakır: kapanan eski kanal, yeni açılan yedek yolu “koptu” saymasın */
  drop(p) { if (!p.pc) return; p.pc.onconnectionstatechange = p.pc.onicecandidate = null; for (const c of [p.a, p.b]) if (c) c.onopen = c.onclose = c.onmessage = null; try { p.pc.close(); } catch {} p.pc = null; }
  fallback(p) { this.drop(p); p.open = true; p.kind = 'yedek'; p.last = p.up = performance.now(); this.joined(p); }
  shut(p) { const was = p.open; p.open = false; this.peers.delete(p.id); this.drop(p); if (p.alt) { this.drop(p.alt); p.alt = null; } if (was && !this.dead) this.on.close(p.id); }
  lost(p) { this.shut(p); if (!this.host && !this.dead) { this.gone = p.id; this.hostId = null; this.on.state('araniyor'); } }
  pulse() {
    this.tik = !this.tik; this.watch(); const t = performance.now(); for (const p of [...this.peers.values()]) { if (p.open) { if (t - p.last > (p.kind === 'yedek' ? 15000 : this.busy ? 4200 : 9000)) this.lost(p); else { if (this.tik || p.kind !== 'yedek') this.send(p.id, { k: 'ping', t, al: p.al }, true); if (!this.host && p.kind === 'dogrudan') { const sus = t - p.last > (this.busy ? 1200 : 3500) || p.pc.connectionState === 'disconnected'; if (sus && (!p.alt || t - p.alt.t > 3000)) { if (p.alt) this.drop(p.alt); this.climb(p); } else if (!sus && p.alt && t - p.alt.t > 1500) { this.drop(p.alt); p.alt = null; } } } if (p.alt && t - p.alt.t > 12000) { this.drop(p.alt); p.alt = null; } if (!this.host && p.kind === 'yedek' && !p.alt && t - p.up > 1500) { p.up = t + 18500; this.climb(p); } } else if (!this.host && t - p.born > 3500) { if (++this.tries >= 1) { this.on.state('yedek'); this.call({ k: 'yedek' }, p.id); p.born = t - 500; if (this.tries > 6) { this.tries = 0; this.lost(p); } } else this.offer(); } else if (this.host && t - p.born > 20000) this.shut(p); }
    if (this.host) { if (t - this.told > 4000) { this.told = t; this.call({ k: 'ev', n: [...this.peers.values()].filter(p => p.open).length, m: this.busy ? 1 : 0 }); this.veda(); } } else if (!this.hostId) { if (this.tik) this.call({ k: 'gel' }); this.inherit(t); } else this.lone = 0;
  }
  got(p, m) { if (m.k === 'git') { if (!p.open) return; this.bye = performance.now(); this.lost(p); if (!this.host) this.call({ k: 'gel' }); } else if (m.k === 'ping') { if (m.al) p.ek = p.ek.filter(x => x[0] > m.al); this.send(p.id, { k: 'pong', t: m.t }, true); } else if (m.k === 'ikili') { if (p.open) this.on.hal(p.id, un64(m.d)); } else if (m.k === 'pong') { const r = performance.now() - m.t; p.rtt = p.rtt ? p.rtt * .7 + r * .3 : r; } else if (p.open) this.on.msg(p.id, m); }
  /** fast: kaybolabilir (konum); değilse sıralı ve kesin */
  send(id, m, fast = false) {
    const p = this.peers.get(id); if (!p || !p.open) return;
    if (p.kind === 'yedek') return this.post(m, fast && m.k !== 'ping' && m.k !== 'pong', 0, id);
    const ham = m instanceof Uint8Array; try { if (fast) { if (p.b.readyState === 'open' && p.b.bufferedAmount < 3000) p.b.send(ham ? m : JSON.stringify(m)); return; } const x = [++p.no, m], s = JSON.stringify(x); p.ek.push(x); if (p.ek.length > 200) p.ek.shift(); if (p.a.readyState === 'open') p.a.send(s); this.cift(p, s); } catch {}
  }
  all(m, fast, but) { let y = false; for (const p of this.peers.values()) if (p.open) p.kind === 'yedek' ? y = true : p.id !== but && this.send(p.id, m, fast); if (y) this.post(m, fast, but || 0, 0); }
  /** Yedek yol: herkese giden tek paket, sırası bozulmadan; konumun yalnız en yenisi gider */
  post(m, fast, but, only) { if (m instanceof Uint8Array) m = { k: 'ikili', d: b64(m) }; fast ? this.fast.set(only, [m, but, only]) : this.q.push([m, but, only]); if (!this.timer) this.timer = setTimeout(() => this.flush(), 100); }
  flush() { clearTimeout(this.timer); this.timer = 0; const l = [...this.q.splice(0), ...this.fast.values()]; this.fast.clear(); if (l.length && !this.dead) this.call({ k: 'veri', l }, this.host ? '*' : this.hostId || '*'); }
  /** kapanis: sayfa kapanıyor; kanalı biz kapatmayız ki veda yola çıkabilsin */
  stop(kapanis) { if (this.dead) return; for (const p of this.peers.values()) if (p.open && p.kind === 'dogrudan') for (const c of [p.a, p.b]) try { c.send('{"k":"git"}'); } catch {} if (this.host && this.son) try { this.pool.publish(RELAYS, this.son).forEach(p => p.catch(() => {})); } catch {} this.dead = true; clearTimeout(this.timer); document.removeEventListener('visibilitychange', this.wake); clearInterval(this.beat); const kapat = () => { for (const p of [...this.peers.values()]) this.shut(p); try { this.sub && this.sub.close(); this.pool && this.pool.close(RELAYS); } catch {} }; setTimeout(kapat, kapanis ? 1500 : 250); }
}
