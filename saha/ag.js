// Saha: telefonlar arası bağlantı. Oyun sunucusu yoktur: telefonlar WebRTC ile doğrudan konuşur, herkese açık Nostr
// aktarıcıları yalnız tanışma için kullanılır. Doğrudan yol kurulamazsa oyun seyrek paketlerle aktarıcıdan yürür (yedek).
const N = window.NostrTools, RELAYS = window.RELAYS || ['wss://nos.lol', 'wss://relay.primal.net'], STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], KIND = 25051;
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', enc = new TextEncoder(), dec = new TextDecoder(), b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map(x => LET[x % 32]).join('');
export const newId = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');

// Aktarıcılar saati bir dakikadan çok kaymış cihazın mesajını atar. Saat, sitenin kendi yanıtındaki tarihle düzeltilir
let drift = 0; const clock = fetch('surum.json?' + newId(), { cache: 'no-store' }).then(r => { const d = Date.parse(r.headers.get('date')) - Date.now(); if (Math.abs(d) > 3000) drift = d; }).catch(() => {}), stamp = () => Math.floor((Date.now() + drift) / 1000);

export class Net {
  /** on: { open(id, kind), close(id), msg(id, m), state(text) } */
  constructor(code, id, host, on) { Object.assign(this, { code, id, host, on, peers: new Map(), dead: false, key: N.generateSecretKey(), seen: new Set(), hostId: null, tries: 0 }); this.start(); }
  async start() {
    // Kanal adı ve şifre koddan türetilir; tanışma mesajları (içinde ağ adresleri var) aktarıcılarda okunamaz
    const base = await crypto.subtle.importKey('raw', enc.encode(this.code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('nova-saha'), iterations: 120000 }, base, 384)); await Promise.race([clock, new Promise(r => setTimeout(r, 3000))]); if (this.dead) return;
    this.tag = 'nova-' + [...bits.slice(32)].map(x => x.toString(16).padStart(2, '0')).join(''); this.aes = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); if (this.dead) return;
    this.born = performance.now(); this.listen();
    // Telefon, arkaya alınan sayfanın bağlantısını sessizce keser (ör. link yollarken): dönünce baştan bağlan
    let hid = 0; this.wake = () => { if (document.hidden) hid = performance.now(); else if (!this.dead && performance.now() - hid > 1500) this.listen(); }; document.addEventListener('visibilitychange', this.wake);
    this.beat = setInterval(() => this.pulse(), 1000); this.on.state(this.host ? 'hazir' : 'araniyor'); if (!this.host) this.call({ k: 'gel' });
  }
  listen() { if (this.pool) try { this.sub.close(); this.pool.close(RELAYS); } catch {} this.pool = new N.SimplePool({ enablePing: true }); this.asked = performance.now(); this.sub = this.pool.subscribeMany(RELAYS, { kinds: [KIND], '#t': [this.tag], since: stamp() - 5 }, { onevent: e => this.heard(e) }); }
  /** Tanışma yolu açık mı: 'var', 'bekle' ya da uzun süredir kurulamadıysa 'yok' */
  watch() { const t = performance.now(), on = [...this.pool.listConnectionStatus().values()].some(Boolean); if (on) this.up = t; else if (t - this.asked > 6000) this.listen(); const w = on ? 'var' : t - (this.up || this.born) > 7000 ? 'yok' : 'bekle'; if (w !== this.way) { this.way = w; this.on.way && this.on.way(w); } }
  async call(m, to = '*') {
    if (!this.aes || this.dead) return; const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.aes, enc.encode(JSON.stringify({ ...m, f: this.id, to })))); if (this.dead) return;
    const ev = N.finalizeEvent({ kind: KIND, created_at: stamp(), tags: [['t', this.tag]], content: b64(iv) + '.' + b64(c) }, this.key); this.pool.publish(RELAYS, ev).forEach(p => p.catch(() => {}));
  }
  async heard(ev) {
    if (this.seen.has(ev.id)) return; this.seen.add(ev.id); if (this.seen.size > 4000) this.seen.clear(); let m; try { const [a, b] = ev.content.split('.'); m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(a) }, this.aes, un64(b)))); } catch { return; }
    if (this.dead || m.f === this.id || (m.to !== '*' && m.to !== this.id)) return; const p = this.peers.get(m.f);
    if (this.host) {
      if (m.k === 'gel') this.call({ k: 'burda' }, m.f);
      else if (m.k === 'teklif') this.answer(m);
      else if (m.k === 'yedek') { const q = p && p.open ? p : this.make(m.f); if (!q.open) this.fallback(q); this.call({ k: 'yedekok' }, m.f); }
    } else {
      if (m.k === 'burda' && !this.hostId) { this.hostId = m.f; this.offer(); }
      else if (m.k === 'cevap' && p && p.sid === m.sid && !p.set) { p.set = true; p.pc.setRemoteDescription(m.d).then(() => this.drain(p)).catch(() => {}); }
      else if (m.k === 'yedekok' && p && !p.open) this.fallback(p);
    }
    if (m.k === 'buz' && p && p.sid === m.sid) { p.ice.push(...m.l); if (p.pc && p.pc.remoteDescription) this.drain(p); }
    if (m.k === 'veri' && p && p.kind === 'yedek') { p.last = performance.now(); for (const x of m.l) this.got(p, x); }
  }
  drain(p) { for (const c of p.ice.splice(0)) p.pc.addIceCandidate(c).catch(() => {}); }
  make(id, sid = '') { const old = this.peers.get(id); if (old) this.shut(old); const p = { id, sid, open: false, kind: '', ice: [], out: [], box: [], born: performance.now(), last: performance.now(), rtt: 0 }; this.peers.set(id, p); return p; }
  wire(p) {
    const pc = p.pc = new RTCPeerConnection({ iceServers: STUN }); let l = [], t = 0; pc.onicecandidate = e => { if (!e.candidate) return; l.push(e.candidate.toJSON()); clearTimeout(t); t = setTimeout(() => { if (this.peers.get(p.id) === p) this.call({ k: 'buz', sid: p.sid, l: l.splice(0) }, p.id); }, 120); };
    pc.onconnectionstatechange = () => { if (this.peers.get(p.id) === p && pc.connectionState === 'failed') this.lost(p); };
    const ch = (name, o) => { const c = pc.createDataChannel(name, { negotiated: true, ...o }); c.onopen = () => { if (p.a.readyState === 'open' && p.b.readyState === 'open' && this.peers.get(p.id) === p && !p.open) { p.open = true; p.kind = 'dogrudan'; p.last = performance.now(); this.tries = 0; this.on.open(p.id, p.kind); } }; c.onmessage = e => { p.last = performance.now(); let m; try { m = JSON.parse(e.data); } catch { return; } this.got(p, m); }; c.onclose = () => { if (this.peers.get(p.id) === p && p.open) this.lost(p); }; return c; };
    p.a = ch('olay', { id: 1 }); p.b = ch('hal', { id: 2, ordered: false, maxRetransmits: 0 });
  }
  async offer() { if (this.dead || !this.hostId) return; const p = this.make(this.hostId, newId()); this.on.state('baglaniyor'); try { if (window.YEDEK) throw 0; this.wire(p); await p.pc.setLocalDescription(await p.pc.createOffer()); this.call({ k: 'teklif', sid: p.sid, d: p.pc.localDescription }, p.id); } catch { this.tries = 1; p.born -= 8000; } }
  async answer(m) { const old = this.peers.get(m.f); if (old && old.sid === m.sid) return; const p = this.make(m.f, m.sid); try { this.wire(p); await p.pc.setRemoteDescription(m.d); await p.pc.setLocalDescription(await p.pc.createAnswer()); this.call({ k: 'cevap', sid: p.sid, d: p.pc.localDescription }, p.id); this.drain(p); } catch {} }
  /** Doğrudan yolu sessizce bırakır: kapanan eski kanal, yeni açılan yedek yolu “koptu” saymasın */
  drop(p) { if (!p.pc) return; p.pc.onconnectionstatechange = p.pc.onicecandidate = null; for (const c of [p.a, p.b]) if (c) c.onopen = c.onclose = c.onmessage = null; try { p.pc.close(); } catch {} p.pc = null; }
  fallback(p) { this.drop(p); p.open = true; p.kind = 'yedek'; p.last = performance.now(); this.on.open(p.id, p.kind); }
  shut(p) { const was = p.open; p.open = false; this.peers.delete(p.id); this.drop(p); if (was && !this.dead) this.on.close(p.id); }
  lost(p) { this.shut(p); if (!this.host && !this.dead) { this.hostId = null; this.on.state('araniyor'); } }
  pulse() {
    this.watch(); const t = performance.now(); for (const p of [...this.peers.values()]) { if (p.open) { if (t - p.last > (p.kind === 'yedek' ? 15000 : 9000)) this.lost(p); else this.send(p.id, { k: 'ping', t }); } else if (!this.host && t - p.born > 8000) { if (++this.tries >= 1) { this.on.state('yedek'); this.call({ k: 'yedek' }, p.id); p.born = t - 4000; if (this.tries > 6) { this.tries = 0; this.lost(p); } } else this.offer(); } else if (this.host && t - p.born > 20000) this.shut(p); }
    if (!this.host && !this.hostId) this.call({ k: 'gel' });
  }
  got(p, m) { if (m.k === 'ping') this.send(p.id, { k: 'pong', t: m.t }); else if (m.k === 'pong') { const r = performance.now() - m.t; p.rtt = p.rtt ? p.rtt * .7 + r * .3 : r; } else if (p.open) this.on.msg(p.id, m); }
  /** fast: kaybolabilir (konum); değilse sıralı ve kesin */
  send(id, m, fast = false) {
    const p = this.peers.get(id); if (!p || !p.open) return;
    if (p.kind === 'yedek') { if (fast) p.fast = m; else p.box.push(m); if (!p.timer) p.timer = setTimeout(() => { p.timer = 0; const l = p.box.splice(0); if (p.fast) l.push(p.fast); p.fast = null; if (p.open) this.call({ k: 'veri', l }, p.id); }, 160); return; }
    const c = fast ? p.b : p.a; if (c.readyState !== 'open' || (fast && c.bufferedAmount > 6000)) return; try { c.send(JSON.stringify(m)); } catch {}
  }
  all(m, fast, but) { for (const p of this.peers.values()) if (p.id !== but) this.send(p.id, m, fast); }
  stop() { this.dead = true; document.removeEventListener('visibilitychange', this.wake); clearInterval(this.beat); for (const p of [...this.peers.values()]) this.shut(p); try { this.sub && this.sub.close(); this.pool && this.pool.close(RELAYS); } catch {} }
}
