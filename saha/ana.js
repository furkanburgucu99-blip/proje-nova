// Saha: girdi, lobi, ekran göstergeleri ve maçın akışı.
// Konumlar: herkes kendi bedenini kendi telefonunda yürütür. İsabet: ateş edenin gördüğü geçerlidir, maçı kuran telefon
// kuralları (can, hız sınırı, skor) uygular ve botları oynatır.
import * as G from './oyun.js?v=2';
import { View, TEAM } from './gorunum.js?v=2';
import { Net, newCode, newId } from './ag.js?v=2';
import * as S from './ses.js?v=2';
const $ = id => document.getElementById(id), { clamp, lerp, wrap, min, max, abs, hypot, PI, GUNS, MODES } = G, now = () => performance.now() / 1000;
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const set = { dikey: .85, fov: 60, sars: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1, oto: false, jiro: false, jhiz: 1, dugme: 1, yer: {}, hiz: 1, nhiz: .8, ses: .8, yardim: true, kalite: 'yuksek', boy: 1, bot: 1, ad: '', ...get('nova-saha') }, keep = () => put('nova-saha', set), ID = (() => { let i = sessionStorage.getItem('nova-saha-id'); if (!i) sessionStorage.setItem('nova-saha-id', i = newId()); return i; })();
const name = () => (set.ad || (get('nova-profil') || {}).name || 'Oyuncu').slice(0, 14), touch = matchMedia('(pointer:coarse)').matches; if (!touch) document.body.classList.add('fare');
const make = (t, x, p, c) => { const e = document.createElement(t); if (x !== undefined) e.textContent = x; if (c) e.className = c; if (p) p.append(e); return e; }, btn = (x, f, p, c) => { const b = make('button', x, p, c); b.onclick = () => { S.wake(); f(); }; return b; };

let view, W = 0, H = 0, rot = false, net = null, host = true, code = '', status = '', phase = 'lobi', match = null, score = [0, 0], left = 0, size = set.boy, last = null, paused = false, notice = '';
const men = new Map();                       // id → { id, name, team, bot, hp, alive, s, w, buf, ai, a }
const me = () => men.get(ID), gun = G.arm(); let body = G.fresh(0, 21, 0), acc = 0, fov = 60, deadAt = 0, killer = null, prev = null, tap = -9, auto = 0, streak = 0; gun.ease = touch ? .75 : 1;
const man = r => { let m = men.get(r.id); if (!m) men.set(r.id, m = { id: r.id, hp: 0, alive: false, s: G.fresh(0, 0, 0), w: 0, buf: [], off: null, gap: .033 }); return Object.assign(m, r); };

// ---- Ekran ---- telefon dik tutuluyorsa bütün oyun yan çevrilir
// Çözünürlük ekranın toplam noktasına göre sınırlanır; kademe yükseldikçe düşer
let grade = 0, still = true; const level = () => set.kalite === 'yuksek' ? grade : max(2, grade), ratio = () => min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (W * H))) * [1, .82, .66, .54, .42][level()];
function lighter(n) { grade = min(4, grade + n); view.level(level()); fit(); }
function fit() { const w = innerWidth, h = innerHeight; rot = touch && h > w; W = rot ? h : w; H = rot ? w : h; const a = $('app'); a.style.width = W + 'px'; a.style.height = H + 'px'; a.style.transform = rot ? `translateX(${w}px) rotate(90deg)` : ''; a.classList.toggle('rot', rot); if (view) view.size(W, H, ratio()); layout(); still = true;; }
const xy = t => rot ? [t.clientY, innerWidth - t.clientX] : [t.clientX, t.clientY];

// ---- Girdi ----
const key = {}, inp = { x: 0, z: 0, fire: 0, ads: false, low: false, jump: false, reload: false, sprint: false }, fingers = new Map(); let turn = [0, 0], swipe = [0, 0];
const sens = () => (body.ads > .5 ? set.nhiz / lerp(1, GUNS[gun.w].zoom, .75) : 1) * set.hiz;
function aimBy(dx, dy, k) { const f = k * sens() * slow, y = -dx * f, p = -dy * f * set.dikey; G.hold(gun, y, p); body.yaw = wrap(body.yaw + y); body.pitch = clamp(body.pitch + p, -1.5, 1.5); swipe[0] += y; swipe[1] += p; }
function press(b, on) { const e = document.querySelectorAll(`[data-b=${b}]`); if (b === 'ates') { if (on) tap = now(); inp.fire = max(0, inp.fire + (on ? 1 : -1)); e.forEach(x => x.classList.toggle('on', inp.fire > 0)); return; } if (b === 'zipla') { if (on) inp.jump = true; } else if (b === 'doldur') { if (on) inp.reload = true; } else if (b === 'nisan') { if (on) inp.ads = !inp.ads; e[0].classList.toggle('on', inp.ads); return; } else if (b === 'cok') { if (on) inp.low = !inp.low; e[0].classList.toggle('on', inp.low); return; } else if (b === 'menu') { if (on) pause(true); return; } e.forEach(x => x.classList.toggle('on', on)); }
const calm = () => { inp.ads = inp.low = false; for (const b of ['nisan', 'cok']) document.querySelector(`[data-b=${b}]`).classList.remove('on'); };
const loose = () => { for (const [, f] of fingers) if (f.b) press(f.b, false); fingers.clear(); inp.x = inp.z = 0; inp.fire = 0; $('kol').hidden = true; for (const k in key) key[k] = false; document.querySelectorAll('[data-b=ates]').forEach(x => x.classList.remove('on')); };
const playing = () => phase === 'mac' && !paused;
$('app').addEventListener('touchstart', e => { S.wake(); if (!playing()) return; for (const t of e.changedTouches) { const el = t.target.closest('[data-b],[data-w]'), [x, y] = xy(t); if (el && el.dataset.w) { choose(+el.dataset.w); continue; } if (el) { const b = el.dataset.b; press(b, true); if (b !== 'menu') fingers.set(t.identifier, { b, x, y, look: b === 'ates' && x > W / 2 || b === 'nisan' || b === 'zipla' }); } else if (x < W * .42 && ![...fingers.values()].some(f => f.stick)) { const k = $('kol'); k.hidden = false; k.style.left = x + 'px'; k.style.top = y + 'px'; k.firstElementChild.style.transform = ''; fingers.set(t.identifier, { stick: true, x, y }); } else fingers.set(t.identifier, { look: true, x, y }); } e.preventDefault(); }, { passive: false });
$('app').addEventListener('touchmove', e => { if (!playing()) return; for (const t of e.changedTouches) { const f = fingers.get(t.identifier); if (!f) continue; const [x, y] = xy(t); if (f.stick) { const dx = x - f.x, dy = y - f.y, l = hypot(dx, dy), k = min(1, l / 46); inp.x = l > 5 ? dx / l * k : 0; inp.z = l > 5 ? -dy / l * k : 0; inp.sprint = l > 52 && -dy / l > .6; const m = min(l, 50) / (l || 1); $('kol').firstElementChild.style.transform = `translate(${dx * m}px,${dy * m}px)`; } else if (f.look) { aimBy(x - f.x, y - f.y, .0052); f.x = x; f.y = y; } } e.preventDefault(); }, { passive: false });
const lift = e => { for (const t of e.changedTouches) { const f = fingers.get(t.identifier); if (!f) continue; fingers.delete(t.identifier); if (f.b) press(f.b, false); if (f.stick) { inp.x = inp.z = 0; inp.sprint = false; $('kol').hidden = true; } } if (playing()) e.preventDefault(); };
$('app').addEventListener('touchend', lift, { passive: false }); $('app').addEventListener('touchcancel', lift, { passive: false }); for (const x of ['gesturestart', 'contextmenu', 'dblclick']) addEventListener(x, e => e.preventDefault());
addEventListener('keydown', e => { if (!playing()) return; key[e.code] = true; if (e.repeat) return; if (e.code === 'Space') inp.jump = true; if (e.code === 'KeyR') inp.reload = true; if (/^Digit[123]$/.test(e.code)) choose(+e.code[5] - 1); if (e.code !== 'F12') e.preventDefault(); }); addEventListener('keyup', e => { key[e.code] = false; });
$('cv').addEventListener('mousedown', e => { if (touch || !playing()) return; S.wake(); if (document.pointerLockElement !== $('cv')) { const p = $('cv').requestPointerLock(); if (p && p.catch) p.catch(() => {}); return; } if (e.button === 0) { inp.fire = 1; tap = now(); } if (e.button === 2) inp.ads = true; }); addEventListener('mouseup', e => { if (touch) return; if (e.button === 0) inp.fire = 0; if (e.button === 2) inp.ads = false; }); addEventListener('mousemove', e => { if (playing() && document.pointerLockElement) aimBy(e.movementX, e.movementY, .0021); }); addEventListener('wheel', e => { if (playing()) choose((gun.w + (e.deltaY > 0 ? 1 : 2)) % 3); });
document.addEventListener('pointerlockchange', () => { if (!touch && !document.pointerLockElement && playing() && !window.TEST) pause(true); }); addEventListener('blur', loose);
function choose(w) { if (alive() && G.swap(gun, w)) { S.click('sec'); inp.ads = false; $('nis').classList.remove('on'); } }
const alive = () => { const m = me(); return !!m && m.alive; };

// Nişan yardımı: yalnız dokunmatikte. Rakibin üstünde bakış yavaşlar, hareketinin bir kısmı izlenir; kendiliğinden kilitlenmez
let slow = 1, near = null;
function assist(dt) {
  slow = 1; const old = near; near = null; const e = G.eye(body), f = G.look(body.yaw, body.pitch); let best = .11; for (const x of foes()) { const c = G.bones(x.s).chest, v = G.vec.sub(c, e), l = G.vec.len(v), a = Math.acos(clamp(G.vec.dot(v, f) / l, -1, 1)); if (a < best * min(1, 14 / l + .35) && G.sees(e, c)) { best = a; near = { id: x.id, yaw: Math.atan2(-v[0], -v[2]), pitch: Math.asin(v[1] / l), a, l }; } }
  $('nisan').classList.toggle('hedef', !!near && near.a < .5 / near.l); if (!touch || !set.yardim || !near) return; const busy = [...fingers.values()].some(f => f.look || f.stick); if (near.a < 1.1 / near.l + .02) slow = .55;
  if (busy && old && old.id === near.id) { const k = body.ads > .5 ? .5 : .32; body.yaw = wrap(body.yaw + clamp(wrap(near.yaw - old.yaw), -.05, .05) * k); body.pitch = clamp(body.pitch + clamp(near.pitch - old.pitch, -.05, .05) * k, -1.5, 1.5); }
}

// ---- Ağdan gelen konumlar ----
const r3 = x => Math.round(x * 1000) / 1000, pack = (s, w) => [r3(now()), ...s.p.map(r3), ...s.v.map(x => Math.round(x * 100) / 100), r3(s.yaw), r3(s.pitch), r3(s.low), r3(s.ads), (s.ground ? 1 : 0) + (s.slide ? 2 : 0), w, r3(s.step % (2 * PI))], fine = a => Array.isArray(a) && a.length === 14 && a.every(Number.isFinite);
function feed(m, a) { if (!fine(a)) return; const t = now(), b = m.buf[m.buf.length - 1]; if (b && a[0] <= b[0]) return; const o = t - a[0]; m.off = m.off === null || o < m.off || abs(o - m.off) > 1.5 ? o : m.off + (o - m.off) * .01; if (b) { const g = min(.5, a[0] - b[0]); m.gap += (g - m.gap) * .1; m.jit = max((m.jit || 0) * .97, min(.4, o - m.off)); } m.buf.push(a); if (m.buf.length > 40) m.buf.shift(); m.w = clamp(a[12] | 0, 0, 2); }
function drawn(m) {
  const b = m.buf; if (!b.length) return; const t = now() - m.off - (m.gap * 1.6 + (m.jit || 0) + .012); let i = b.length - 1; while (i > 0 && b[i][0] > t) i--; const p = b[i], q = b[i + 1], s = m.s; let k = 0, v = p; if (q) { k = clamp((t - p[0]) / (q[0] - p[0]), 0, 1); v = p.map((x, j) => lerp(x, q[j], k)); v[7] = p[7] + wrap(q[7] - p[7]) * k; v[13] = p[13] + wrap(q[13] - p[13]) * k; if (hypot(q[1] - p[1], q[3] - p[3]) > 4) v = k < .5 ? p : q; } else { const e = clamp(t - p[0], 0, .2); v = p.slice(); v[1] += p[4] * e; v[3] += p[6] * e; }
  s.p = [v[1], v[2], v[3]]; s.v = [v[4], v[5], v[6]]; s.yaw = v[7]; s.pitch = v[8]; s.low = v[9]; s.ads = v[10]; s.ground = !!(p[11] & 1); s.slide = p[11] & 2 ? 1 : 0; s.step = v[13];
}
const foesOf = t => [...men.values()].filter(m => m.team !== t && m.alive && (m.id === ID || m.bot && host || m.buf.length)), foes = () => me() ? foesOf(me().team).filter(m => m.id !== ID) : [];

// ---- Maç olayları ----
const tell = e => { apply(e); if (net) net.all({ k: 'olay', o: e }); };
function apply(e) {
  const m = men.get(e.id), by = men.get(e.by), mine = e.id === ID;
  if (e.e === 'dogus' && m) { m.alive = true; m.hp = G.HP; m.buf = []; m.safe = now() + G.SAFE; m.s = G.fresh(...e.at); if (mine) { body = G.fresh(...e.at); Object.assign(gun, G.arm(), { w: gun.w, ease: touch ? .75 : 1 }); streak = 0; tap = -9; gun.wait = .35; near = null; calm(); loose(); prev = null; killer = null; $('orta').textContent = ''; view.shake = 0; } if (m.bot && host) { m.a = G.arm(); m.a.w = Math.random() < .25 ? 1 : 0; m.w = m.a.w; m.ai.reset(); } }
  else if (e.e === 'can' && m) m.hp = e.hp;
  else if ((e.e === 'yara' || e.e === 'olum') && m) {
    m.hp = e.e === 'olum' ? 0 : e.hp; if (e.by === ID && e.e === 'olum') { streak++; mark(e.part, true, e.dmg); buzz(35); } if (mine && by) { S.hurt(); buzz(60); view.shake = .05; $('kan').style.opacity = .9; from(by); }
    if (e.e === 'olum') { m.alive = false; score = e.score; const o = by && by.id === ID ? body : by && by.s, d = o ? G.vec.unit(G.vec.sub(m.id === ID ? body.p : m.s.p, o.p)) : [0, 0, 0], p = [3.4, 5, 3][e.w]; view.kill(e.id, mine ? body : m.s, [d[0] * p, 1.5, d[2] * p]); feedLine(by, m, e); if (mine) { deadAt = now(); killer = by; calm(); loose(); } }
  } else if (e.e === 'bitti') { score = e.score; last = e; phase = 'son'; loose(); if (document.pointerLockElement) document.exitPointerLock(); const w = me() && e.win === me().team; S.horn(w || e.win < 0); $('orta').textContent = e.win < 0 ? 'Berabere' : w ? 'Kazandınız!' : 'Kaybettiniz'; setTimeout(() => { if (phase === 'son') page(); }, 1600); }
}
function feedLine(a, b, e) { const d = make('div'); if (a) { make('span', a.name, d, 't' + a.team); d.append(` ${GUNS[e.w].ad}${e.part === 'kafa' ? ' (kafa)' : ''} → `); } make('span', b.name, d, 't' + b.team); $('akis').append(d); while ($('akis').children.length > 2) $('akis').firstChild.remove(); setTimeout(() => d.remove(), 5000); }
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} }; let hitT = 0, sum = 0; function mark(part, dead, dmg) { S.hit(part, dead); const h = $('isabet'); h.setAttribute('class', dead ? 'oldu' : part); sum = Math.round(hitT > now() - .7 ? sum + dmg : dmg); hitT = now(); const p = $('puan'); p.textContent = dead ? streak > 1 ? `Vuruldu, ${streak} oldu` : 'Vuruldu' : sum; p.style.color = dead ? '#ff6a55' : part === 'kafa' ? '#ffcf4a' : '#fff'; }
const arcs = []; function from(m) { const b = make('b', undefined, $('yon')); arcs.push({ b, p: (m.id === ID ? body : m.s).p.slice(), t: now() }); }

/** Ateş: izler hemen çizilir, isabet iddiası kurana gider */
function fire(m, s, shot, list) {
  const res = G.shoot(shot, list), mine = m.id === ID, start = mine ? muzzle() : view.men.has(m.id) ? view.men.get(m.id).body.muzzle(shot.w) : shot.o; draw(m, start, res.ends, shot.w); for (const h of res.hits) { const t = men.get(h.id); if (t && t.alive) { wound(t, h.part, res.ends); if (mine && !(t.safe > now())) mark(h.part, false, h.dmg); } }
  const msg = { k: 'ates', id: m.id, w: shot.w, u: res.ends.map(e => [...e.p.map(x => Math.round(x * 100) / 100), e.n ? e.n.findIndex(x => x) * 2 + (e.n.find(x => x) > 0 ? 1 : 0) : -1]), h: res.hits.map(h => [h.id, h.part, Math.round(h.dmg * 10) / 10]) };
  if (host) rule(m.id, msg); else net.send(net.hostId, msg);
}
const muzzle = () => { const c = view.cam, y = c.rotation.y, x = c.rotation.x, f = G.look(y, x), r = [Math.cos(y), 0, -Math.sin(y)], k = 1 - body.ads; return G.vec.add(G.vec.add(G.vec.add(G.eye(body), f, .75), r, .14 * k), [0, 1, 0], -.09 * k - .03); };
function draw(m, p, ends, w) { view.shot(p, ends, w, m.id === ID); if (m.id === ID) S.shot(w, null); else { const e = ear(); S.shot(w, p, !G.sees(e, p)); spots.set(m.id, now()); if (me() && m.team !== me().team && alive()) for (const x of ends) { const d = G.vec.sub(x.p, p), l = G.vec.len(d), k = clamp(G.vec.dot(G.vec.sub(e, p), d) / (l * l || 1), 0, 1), c = G.vec.add(p, d, k); if (k > .1 && k < .98 && G.vec.len(G.vec.sub(c, e)) < 1.5) { S.whiz(c); break; } } } const wall = ends.find(e => e.n); if (wall) S.ricochet(wall.p); }
const spots = new Map(), ear = () => alive() ? G.eye(body) : view.cam.position.toArray(); function wound(t, part, ends) { const e = ends.find(e => e.m === 'et' && hypot(e.p[0] - t.s.p[0], e.p[2] - t.s.p[2]) < 1.2); if (e) view.burst(e.p, t.team, part === 'kafa'); const v = view.men.get(t.id); if (v) v.hit = 1; }
function rule(id, m) { if (!match || !match.fired(id, m.w, now())) return; net && net.all({ k: 'ates', id, w: m.w, u: m.u }, false, id); for (const [to, part, dmg] of m.h) match.hit(id, to, m.w, part, dmg); }
function heardShot(m) { const o = men.get(m.id); if (!o || o.id === ID || !GUNS[m.w] || !Array.isArray(m.u) || m.u.length > 9 || !m.u.every(e => Array.isArray(e) && e.every(Number.isFinite))) return; const ends = m.u.map(([x, y, z, n]) => { const v = [0, 0, 0]; if (n >= 0) v[n >> 1] = n & 1 ? 1 : -1; return { p: [x, y, z], n: n >= 0 ? v : null, m: n >= 0 ? 'beton' : 'et' }; }), b = view.men.get(o.id); draw(o, b && b.body.g.visible ? b.body.muzzle(m.w) : G.eye(o.s), ends, m.w); for (const t of men.values()) if (t.alive && t.id !== ID) { const e = ends.find(e => e.m === 'et' && hypot(e.p[0] - t.s.p[0], e.p[2] - t.s.p[2]) < .6); if (e) wound(t, 'govde', [e]); } }

// ---- Oda ---- kuran yönetir
const roster = () => [...men.values()].map(m => ({ id: m.id, name: m.name, team: m.team, bot: !!m.bot, hp: Math.ceil(m.hp), alive: m.alive, wait: !!m.wait })), people = () => [...men.values()].filter(m => !m.bot);
const share = to => { const m = { k: 'oda', phase, size, score, left, l: roster(), son: phase === 'son' ? last : null, bot: set.bot }; if (!net) return; to ? net.send(to, m) : net.all(m); };
function seat(id, nm) { const c = [0, 1].map(t => people().filter(m => m.team === t && m.id !== id).length); man({ id, name: nm, team: c[0] <= c[1] ? 0 : 1, bot: false }); }
const NAMES = ['Kerem', 'Selin', 'Bora', 'Ece', 'Tuna', 'Mert'];
function bots() { for (const m of [...men.values()]) if (m.bot) men.delete(m.id); let n = 0; for (const t of [0, 1]) for (let k = people().filter(m => m.team === t).length; k < size; k++) { const m = man({ id: 'bot' + n, name: 'Bot ' + NAMES[n], team: t, bot: true }); m.ai = new G.Bot(set.bot); m.a = G.arm(); n++; } }
function start() {
  while (people().length > size * 2 && size < 3) size++; for (const t of [0, 1]) { const l = people().filter(m => m.team === t); while (l.length > size) l.pop().team = 1 - t; } bots(); for (const m of men.values()) { m.alive = false; m.wait = false; m.hp = 0; m.buf = []; } match = new G.Match(size, tell); for (const m of men.values()) match.join(m.id, m.name, m.team, !!m.bot); score = [0, 0]; left = G.TIME; phase = 'mac'; last = null; share(); enter(); match.tick(0);
}
function enter() { paused = false; $('panel').hidden = true; $('hud').hidden = $('tus').hidden = false; $('akis').textContent = ''; $('orta').textContent = ''; if (!touch && !window.TEST) { const p = $('cv').requestPointerLock(); if (p && p.catch) p.catch(() => {}); } }
function joined(id, nm) {
  if (phase !== 'mac') { seat(id, nm); if (people().length > size * 2) size = min(3, size + 1); } else {
    const b = [0, 1].map(t => [...men.values()].filter(m => m.bot && m.team === t)), h = [0, 1].map(t => people().filter(m => m.team === t).length), t = b[0].length && (!b[1].length || h[0] <= h[1]) ? 0 : b[1].length ? 1 : -1; if (t < 0) { man({ id, name: nm, team: people().length % 2, bot: false, wait: true }); share(); page(); return; }
    const o = b[t][0]; men.delete(o.id); match.men.delete(o.id); man({ id, name: nm, team: t, bot: false, alive: false, hp: 0 }); const x = match.join(id, nm, t); x.wait = .5;
  } share(); if (phase !== 'mac' || paused) page();
}
function gone(id) {
  const m = men.get(id); if (!m) return; if (phase === 'mac' && match && match.men.has(id)) { const old = match.men.get(id), n = 'bot' + Math.floor(Math.random() * 1e6); men.delete(id); match.men.delete(id); const b = man({ id: n, name: 'Bot ' + NAMES[men.size % 6], team: m.team, bot: true }); b.ai = new G.Bot(set.bot); b.a = G.arm(); const x = match.join(n, b.name, b.team, true); x.k = old.k; x.d = old.d; say(`${m.name} ayrıldı, yerine bot geçti`); } else men.delete(id); share(); if (phase !== 'mac' || paused) page();
}
let sayT = 0; function say(t) { notice = t; sayT = now() + 3; }
function open(c, h) {
  code = c; host = h; status = ''; men.clear(); match = null; phase = 'lobi'; if (h) man({ id: ID, name: name(), team: 0, bot: false });
  net = new Net(c, ID, h, {
    open(id, kind) { status = kind; if (!host) net.send(id, { k: 'ben', name: name() }); if (phase !== 'mac' || paused) page(); }, close(id) { if (host) gone(id); else { status = 'koptu'; if (phase === 'mac') say('Bağlantı koptu, yeniden bağlanıyorum…'); else page(); } }, state(t) { status = t; if (phase !== 'mac') page(); },
    way() { if (phase !== 'mac') page(); },
    msg(id, m) {
      if (host) {
        if (m.k === 'ben') { const n = String(m.name || 'Oyuncu').slice(0, 14); if (men.has(id)) { men.get(id).name = n; share(id); } else if (people().length < 6) joined(id, n); }
        else if (m.k === 'h') { const x = men.get(id); if (x) { feed(x, m.s); const y = match && match.men.get(id); if (y && !y.dead && fine(m.s)) y.p = [m.s[1], m.s[2], m.s[3]]; } }
        else if (m.k === 'ates' && Array.isArray(m.u) && Array.isArray(m.h) && m.h.length <= 9) { heardShot({ ...m, id }); rule(id, m); }
      } else {
        if (m.k === 'oda') { const was = phase; for (const x of m.l) man(x); const ids = new Set(m.l.map(x => x.id)); for (const i of [...men.keys()]) if (!ids.has(i)) men.delete(i); size = m.size; score = m.score; left = m.left; phase = m.phase; set.bot = m.bot; if (m.son) last = m.son; if (phase === 'mac' && was !== 'mac') enter(); if (phase !== 'mac') page(); }
        else if (m.k === 'hal') { left = m.t; for (const [i, a] of m.l) { const x = men.get(i); if (x && i !== ID) feed(x, a); } } else if (m.k === 'olay') apply(m.o); else if (m.k === 'ates') heardShot(m);
      }
    }
  });
}
function leave() { if (net) net.stop(); net = null; code = ''; status = ''; host = true; phase = 'lobi'; match = null; men.clear(); man({ id: ID, name: name(), team: 0, bot: false }); history.replaceState(null, '', location.pathname); $('hud').hidden = $('tus').hidden = true; page(); }
function toLobby() { phase = 'lobi'; match = null; for (const m of [...men.values()]) if (m.bot) men.delete(m.id); else { m.alive = false; m.wait = false; } share(); page(); }

// ---- Sayfalar ----
const LINK = () => location.origin + location.pathname + '#' + code, WAY = { dogrudan: 'doğrudan bağlı', yedek: 'yedek yoldan bağlı, gecikme yüksek' };
function pause(on) { paused = on; loose(); if (on) { if (document.pointerLockElement) document.exitPointerLock(); page(); } else enter(); }
function page() {
  const box = $('ic'); box.textContent = ''; $('panel').hidden = false; $('tus').hidden = true; if (phase !== 'mac') $('hud').hidden = true; const pick = (l, v, f) => { const d = make('div', undefined, box, 'sec'); l.forEach(([k, t]) => { const b = btn(t, () => { f(k); page(); }, d); b.setAttribute('aria-pressed', k === v); }); return d; };
  if (phase === 'mac') { make('h1', 'Duraklat', box); make('p', 'Maç arkada devam ediyor.', box); const r = make('div', undefined, box, 'sira'); btn('Maça dön', () => pause(false), r, 'ana').id = 'don'; btn(net && !host ? 'Odadan çık' : 'Maçı bitir', () => { if (net && !host) leave(); else { paused = false; toLobby(); } }, r, 'alt'); return options(box); }
  if (phase === 'son' && last) {
    make('h1', last.win < 0 ? 'Berabere' : me() && last.win === me().team ? 'Kazandınız' : 'Kaybettiniz', box); make('p', `Turuncu ${last.score[0]}, Mavi ${last.score[1]}`, box); const t = make('table', undefined, box), h = t.insertRow(); for (const x of ['Oyuncu', 'Vuruş', 'Ölüm']) make('th', x, h); for (const m of last.men.slice().sort((a, b) => b.k - a.k || a.d - b.d)) { const r = t.insertRow(); if (m.id === ID) r.className = 'ben'; make('td', m.name, r, 't' + m.team); make('td', m.k, r); make('td', m.d, r); }
    const r = make('div', undefined, box, 'sira'); if (host) { btn('Yeniden oyna', () => { for (const m of people()) m.wait = false; start(); }, r, 'ana').id = 'tekrar'; btn('Lobiye dön', toLobby, r, 'alt'); } else { make('p', 'Yeni maçı odayı kuran başlatır.', box); btn('Odadan çık', leave, r, 'alt'); } return;
  }
  if (!net) { const a = make('a', 'Bütün oyunlar', box, 'geri'); a.href = './'; }
  make('h1', net && host ? net.way === 'yok' ? 'Odaya ulaşılamıyor' : 'Oda hazır' : 'Saha', box).className = net ? '' : 'logo';
  if (net && !host) { const on = status in WAY; make('p', on ? `Odadasın, ${WAY[status]}. Maçı odayı kuran başlatacak.` : status === 'yedek' ? 'Doğrudan bağlantı kurulamadı, yedek yolu deniyorum…' : status === 'baglaniyor' ? 'Oda bulundu, telefonlar bağlanıyor…' : 'Oda aranıyor. Kuran kişinin sayfası açık olmalı.', box); if (status === 'yedek') make('p', 'Yedek yolda gecikme yüksektir. Aynı Wi-Fi’a girerseniz ya da biriniz telefonundan internet paylaşırsa doğrudan bağlanırsınız.', box); }
  else {
    make('p', net ? 'Linki arkadaşlarına gönder. Bu sayfa açık kaldıkça girebilirler.' : 'Takım çatışması. Boş yerleri botlar doldurur.', box); if (net) { const i = make('input', undefined, box); i.type = 'text'; i.readOnly = true; i.value = LINK(); i.id = 'adres'; i.setAttribute('aria-label', 'Oda linki'); i.onfocus = () => i.select(); } make('h2', 'Kaça kaç?', box); pick([1, 2, 3].map(k => [k, MODES[k].ad]), size, k => { size = max(k, Math.ceil(people().length / 2)); set.boy = size; keep(); share(); }); make('h2', 'Botlar', box); pick(G.SKILL.map((x, i) => [i, x.ad]), set.bot, k => { set.bot = k; keep(); });
    const r = make('div', undefined, box, 'sira'); btn(net ? 'Maçı başlat' : 'Botlarla oyna', start, r, 'ana').id = 'basla'; if (!net) btn('Arkadaşlarla oda kur', () => { const c = newCode(); history.replaceState(null, '', '#' + c); open(c, true); page(); }, r, 'alt').id = 'kur'; else btn('Linki kopyala', () => { (navigator.clipboard ? navigator.clipboard.writeText(LINK()) : Promise.reject()).then(() => { $('kop').textContent = 'Link kopyalandı.'; }, () => { $('kop').textContent = LINK(); }); }, r, 'alt').id = 'link'; const k = make('p', '', box); k.id = 'kop';
  }
  if (net && net.way === 'yok') make('p', 'Bu ağ odanın bağlantısını engelliyor, arkadaşların giremez. Şirket ya da okul ağındaysan telefonunun internetini paylaşıp yeniden dene.', box, 'uyari').setAttribute('role', 'alert'); else if (net && host && net.way !== 'var') make('p', 'Bağlantı açılıyor…', box);
  if (view.soft()) make('p', 'Tarayıcında donanım hızlandırma kapalı, oyun ekran kartını kullanamıyor. Tarayıcı ayarlarında “donanım hızlandırma”yı açarsan akıcı olur.', box, 'uyari');
  if (net && men.size) { make('h2', 'Odadakiler', box); const u = make('ul', undefined, box); u.id = 'kisi'; for (const m of people()) { const li = make('li', undefined, u); make('b', m.name + (m.id === ID ? ' (sen)' : ''), li, 't' + m.team); const p = host && net.peers.get(m.id); if (p) make('small', p.open ? `${WAY[p.kind]}${p.rtt ? ', ' + Math.round(p.rtt) + ' ms' : ''}` : 'bağlanıyor', li); if (host) btn('Takım değiştir', () => { m.team = 1 - m.team; share(); page(); }, li); } }
  if (net) btn(host ? 'Odayı kapat' : 'Odadan çık', leave, make('div', undefined, box, 'sira'), 'alt'); options(box);
}
function options(box) {
  make('h2', 'Ayarlar', box); if (phase !== 'mac') { const l = make('label', 'Adın', box, 'ay'), i = make('input', undefined, l); i.type = 'text'; i.maxLength = 14; i.value = name(); i.id = 'isim'; i.onchange = () => { set.ad = i.value.trim(); keep(); const m = me(); if (m) m.name = name(); if (net) host ? share() : net.hostId && net.send(net.hostId, { k: 'ben', name: name() }); }; }
  const s = (t, k, a, b, f) => { const l = make('label', t, box, 'ay'), i = make('input', undefined, l); i.type = 'range'; i.min = a; i.max = b; i.step = .05; i.value = set[k]; i.oninput = () => { set[k] = +i.value; keep(); f && f(); }; }; s('Bakış hızı', 'hiz', .3, 2.5); s('Dikey bakış oranı', 'dikey', .4, 1.5); s('Nişanda bakış hızı', 'nhiz', .3, 2); s('Görüş açısı', 'fov', 50, 78); s('Kamera sarsıntısı', 'sars', 0, 1); s('Ses', 'ses', 0, 1, () => S.volume(set.ses));
  const c = (t, on, f) => { const l = make('label', t, box, 'ay'), i = make('input', undefined, l); i.type = 'checkbox'; i.checked = on; i.onchange = () => { f(i.checked); keep(); }; }; if (touch) { c('Nişan yardımı', set.yardim, v => { set.yardim = v; }); c('Otomatik ateş', set.oto, v => { set.oto = v; }); c('Telefonu çevirerek nişan al', set.jiro, v => { ret = ''; gyro(v); }); if (ret) make('p', ret, box); if (set.jiro) s('Çevirme hassasiyeti', 'jhiz', .3, 3); s('Düğme boyu', 'dugme', .75, 1.35, layout); btn('Düğmeleri yerleştir', () => edit(true), make('div', undefined, box, 'sira'), 'alt').id = 'yerbtn'; } c('Yüksek görüntü kalitesi', set.kalite === 'yuksek', v => { set.kalite = v ? 'yuksek' : 'dusuk'; grade = 0; view.level(level()); fit(); tune(); });
  make('p', touch ? 'Sol tarafta parmağını sürükleyip yürü, sonuna kadar itince koşarsın. Sağ tarafta sürükleyip bak. Koşarken çömelirsen kayarsın.' : 'WASD yürü, Shift koş, Ctrl ya da C çömel ve kay, Boşluk zıpla, sağ tık nişan al, R doldur, 1-2-3 silah değiştir.', box);
}

// ---- Kare ----
const STEP = 1 / 60; let was = 0, beat = 0, sent = 0, hudT = 0, foot = 0, fps = 60, low = 0; const feet = new Map();
function tick(dt) {
  if (host && match && phase === 'mac') {
    match.tick(dt); left = match.left; for (const m of men.values()) { if (!m.bot || !m.alive || !m.ai) continue; const q = m.ai.drive(m.s, m.a, foesOf(m.team).map(x => x.id === ID ? { id: ID, s: body } : x), dt); G.move(m.s, q, dt); const r = match.men.get(m.id); if (r) r.p = m.s.p; m.w = m.a.w; const sh = G.trigger(m.a, m.s, q, dt); if (sh) fire(m, m.s, sh, foesOf(m.team).map(x => x.id === ID ? { id: ID, s: body } : x)); if (phase !== 'mac') return; }
    const r = match.men.get(ID); if (r && !r.dead) r.p = body.p;
  }
  if (phase !== 'mac' || !alive()) return; prev = camAt(); assist(dt);
  // otomatik ateş: nişangâh gerçekten bedenin üstünde biraz durursa
  if (set.oto && touch && !paused && !gun.load) { const e = G.eye(body), f = G.look(body.yaw, body.pitch), w = G.ray(e, f, 60), on = foes().some(x => !(x.safe > now()) && G.strike(e, f, x.s, w ? w.t : 60)); auto = on ? auto + dt : 0; } else auto = 0; const pull = inp.fire > 0 || now() - tap < .25 || auto > .12;
  const kx = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0), kz = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0), q = paused ? { x: 0, z: 0 } : { x: inp.x || kx, z: inp.z || kz, sprint: (inp.sprint || key.ShiftLeft) && !pull && !inp.ads, jump: inp.jump, low: inp.low || key.ControlLeft || key.KeyC, ads: inp.ads && !gun.load, aim: GUNS[gun.w].aim, fire: pull && !(auto > .12 && !inp.fire && gun.down && !GUNS[gun.w].auto), reload: inp.reload }; if (q.jump && inp.low) { inp.low = false; $('cok').classList.remove('on'); q.low = false; } inp.jump = inp.reload = false;
  const sl = body.slide; G.move(body, q, dt); if (body.slide && !sl) S.slide(); if (body.land > 4) { S.land(null, body.land); body.dip -= min(.22, body.land * .016); } me().s = body; me().w = gun.w; const f = Math.floor(body.step / PI); if (f !== foot) { foot = f; if (body.ground) S.step(null, body.low > .5); }
  const shot = G.trigger(gun, body, q, dt); if (shot || gun.load) tap = -9; if (gun.ev) { S.click(gun.ev); if (gun.ev === 'doldur') { inp.ads = false; $('nis').classList.remove('on'); } } if (shot) fire(me(), body, shot, foes());
}
const camAt = () => { const e = G.eye(body); return [e[0], e[1] - body.dip + Math.sin(body.step * 2) * .012 * set.sars, e[2]]; };
function frame(ms) {
  requestAnimationFrame(frame); const t = ms / 1000, dt = min(.1, t - was || .016); was = t; if (dt > 0) fps = lerp(fps, 1 / dt, .1); if (phase === 'lobi') { if (still) { still = false; idle(0, .016); } return; } if (phase === 'son' && !$('panel').hidden) return;
  for (const m of men.values()) if (m.id !== ID && !(m.bot && host) && m.alive) drawn(m);
  acc = min(.1, acc + dt); while (acc >= STEP) { acc -= STEP; tick(STEP); if (phase === 'lobi') return; }
  const T = now(); if (net && phase === 'mac' && T - sent > .0155) { sent = T; if (host) { const l = []; if (alive()) l.push([ID, pack(body, gun.w)]); for (const m of men.values()) if (m.id !== ID && m.alive) { if (m.bot) l.push([m.id, pack(m.s, m.w)]); else if (m.buf.length) l.push([m.id, m.buf[m.buf.length - 1]]); } net.all({ k: 'hal', t: Math.round(left * 10) / 10, l }, true); } else if (alive()) net.send(net.hostId, { k: 'h', s: pack(body, gun.w) }, true); else if (status === 'koptu') return; if (!host) left = max(0, left - dt); }
  turn = [swipe[0], swipe[1]]; swipe = [0, 0]; const g = GUNS[gun.w], z = body.ads, want = lerp(set.fov + ((body.slide ? 6 : 0) + (hypot(body.v[0], body.v[2]) > 6 ? 4 : 0)) * set.sars, 2 * Math.atan(Math.tan(set.fov * PI / 360) / g.zoom) * 180 / PI, z); fov = lerp(fov, want, 1 - Math.exp(-18 * dt)); if (alive() && me().hp < 35 && t - beat > .95) { beat = t; S.heart(); } const ok = alive(), scoped = ok && gun.w === 2 && z > .85; S.ear(ok ? G.eye(body) : view.cam.position.toArray(), view.cam.rotation.y);
  const list = []; for (const m of men.values()) { list.push({ id: m.id, name: m.name, team: m.team, s: m.id === ID ? body : m.s, w: m.id === ID ? gun.w : m.w, alive: m.alive && (m.id === ID || m.bot && host || m.buf.length > 0), safe: m.safe > T, hide: m.id === ID }); if (m.id !== ID && m.alive) { const f = Math.floor(m.s.step / PI); if (feet.get(m.id) !== f) { feet.set(m.id, f); if (m.s.ground && hypot(m.s.v[0], m.s.v[2]) > 3) S.step(m.s.p, m.s.low > .5, !G.sees(ear(), [m.s.p[0], m.s.p[1] + 1, m.s.p[2]])); } } }
  const dead = view.men.get(ID); const c1 = camAt(), hop = !prev || hypot(c1[0] - prev[0], c1[2] - prev[2]) > 1, mix = clamp(acc / STEP, 0, 1); view.calm = set.sars; view.render({ alive: ok, at: hop ? c1 : c1.map((x, i) => lerp(prev[i], x, mix)), s: body, a: gun, gun: g, fov, scoped, team: me() ? me().team : 0, turn, running: ok && hypot(body.v[0], body.v[2]) > 6.1 && !gun.load && !inp.fire && !body.slide, body: dead && dead.fall ? dead.fall.b.chest : body.p }, list, dt, t); hud(ok, scoped, T, dt);
}
const txt = (e, v) => { if (e.textContent !== String(v)) e.textContent = v; };
function hud(ok, scoped, T, dt) {
  const m = me(), n = $('nisan'); n.hidden = !ok || body.ads > .5 && gun.w !== 1; $('durbun').hidden = !scoped; if (!n.hidden) { const px = Math.tan(G.spread(gun, body) * PI / 180) / Math.tan(view.cam.fov * PI / 360) * H / 2 + 3, c = n.children; c[0].style.transform = `translateY(${-px - 8}px)`; c[1].style.transform = `translateY(${px}px)`; c[2].style.transform = `translateX(${-px - 8}px)`; c[3].style.transform = `translateX(${px}px)`; }
  const h = max(0, 1 - (T - hitT) / .28); $('isabet').style.opacity = h; $('isabet').style.transform = `scale(${1 + h * .35})`; $('puan').style.opacity = clamp(1.4 - (T - hitT) * 1.6, 0, 1); const k = $('kan'); k.style.opacity = max(+k.style.opacity * Math.exp(-2.4 * dt), ok && m.hp < 35 ? .5 : 0); const e = G.eye(body);
  for (const a of [...arcs]) { const o = 1 - (T - a.t) / 1.6; if (o <= 0) { a.b.remove(); arcs.splice(arcs.indexOf(a), 1); continue; } a.b.style.opacity = o; a.b.style.transform = `rotate(${-(Math.atan2(-(a.p[0] - e[0]), -(a.p[2] - e[2])) - body.yaw)}rad)`; }
  // takım arkadaşlarının adları
  const box = $('adlar'); let i = 0; if (m) for (const x of men.values()) { if (x.id === ID || x.team !== m.team || !x.alive) continue; const b = G.bones(x.s).head, p = view.screen([b[0], b[1] + .35, b[2]]); if (!p) continue; const d = box.children[i++] || make('div', undefined, box, 'ad'); txt(d, x.name); d.className = 'ad t' + x.team; d.style.left = p[0] * W + 'px'; d.style.top = p[1] * H + 'px'; } while (box.children.length > i) box.lastChild.remove();
  if (T - hudT < .08) return; hudT = T; radar(m, T); txt($('s0'), score[0]); txt($('s1'), score[1]); const L = max(0, Math.ceil(left)); txt($('sure'), `${Math.floor(L / 60)}:${String(L % 60).padStart(2, '0')}`); const hp = m ? max(0, Math.ceil(m.hp)) : 0; txt($('can').firstElementChild, hp); $('can').querySelector('i').style.transform = `scaleX(${hp / 100})`; $('can').classList.toggle('az', hp < 35); const g = GUNS[gun.w], am = gun.load ? 'Dolduruyor' : gun.ammo[gun.w]; if ($('mermi').dataset.v !== am + '/' + gun.w) { $('mermi').dataset.v = am + '/' + gun.w; $('mermi').textContent = ''; if (gun.load) make('small', 'Dolduruyor…', $('mermi')); else { $('mermi').append(am + ' '); make('small', '/ ' + g.mag, $('mermi')); } document.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', +b.dataset.w === gun.w)); }
  if (phase === 'mac') { const o = $('orta'); let a = '', b = ''; if (m && m.wait) { a = 'Yer dolu'; b = 'Maç bitince oyuna girersin'; } else if (!ok && deadAt) { a = killer ? `${killer.name} seni vurdu` : ''; b = `${max(1, Math.ceil(G.BACK - (T - deadAt)))} sn sonra dönüyorsun`; } else if (sayT > T) b = notice; if (o.dataset.v !== a + b) { o.dataset.v = a + b; o.textContent = a; if (b) make('small', b, o); } }
  if (net) { const p = [...net.peers.values()].filter(p => p.open); txt($('net'), !host ? p[0] ? `${Math.round(p[0].rtt)} ms${p[0].kind === 'yedek' ? ' (yedek yol)' : ''}` : 'bağlantı yok' : ''); } else txt($('net'), '');
  // telefon zorlanıyorsa çözünürlük kendiliğinden düşer
  low = fps < 48 ? low + .08 : 0; if (low > .8 && grade < 4) { low = -.6; lighter(fps < 25 ? 2 : 1); fps = 60; }
}
// Harita: takım arkadaşları hep, rakip yalnız ateş edince bir süre görünür
function radar(m, T) { const c = $('radar'), g = c.getContext('2d'), k = 4, f = m && m.team ? -1 : 1; c.width = 144; c.height = 192; g.fillStyle = '#0f1f23a8'; g.fillRect(0, 0, 144, 192); const U = x => 72 + f * x * k, W2 = z => 96 + f * z * k; g.fillStyle = '#f1e9d855'; for (const q of G.BOXES) if (q.m !== 'zemin') g.fillRect(min(U(q.a[0]), U(q.b[0])), min(W2(q.a[2]), W2(q.b[2])), (q.b[0] - q.a[0]) * k, (q.b[2] - q.a[2]) * k); if (!m) return;
  for (const x of men.values()) { if (!x.alive || x.id === ID) continue; const mate = x.team === m.team, a = mate ? 1 : 1 - (T - (spots.get(x.id) || -9)) / 1.8; if (a <= 0) continue; g.globalAlpha = a; g.fillStyle = mate ? ['#ffae5e', '#7cc0ff'][x.team] : '#ff4d3a'; g.beginPath(); g.arc(U(x.s.p[0]), W2(x.s.p[2]), 6, 0, 7); g.fill(); } g.globalAlpha = 1; if (!m.alive) return; g.save(); g.translate(U(body.p[0]), W2(body.p[2])); g.rotate(-body.yaw + (f < 0 ? PI : 0)); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.fill(); g.restore(); }
// Jiroskop: telefonu çevirince bakış ince ayar yapar (yatay tutuşta ekranın dik ekseni telefonun x eksenidir)
function motion(e) { const r = e.rotationRate; if (!r || !set.jiro || !playing() || !alive()) return; const s = rot || (window.orientation ?? 90) === 90 ? 1 : -1, dt = min(.05, (e.interval > 1 ? e.interval / 1000 : e.interval) || .016), k = PI / 180 * dt * set.jhiz * (body.ads > .5 ? 1 / lerp(1, GUNS[gun.w].zoom, .6) : 1), y = (r.alpha || 0) * s * k, p = -(r.beta || 0) * s * k; G.hold(gun, y, p); body.yaw = wrap(body.yaw + y); body.pitch = clamp(body.pitch + p, -1.5, 1.5); }
async function gyro(on) { set.jiro = on; if (on) try { const D = window.DeviceMotionEvent; if (!D) throw 0; if (D.requestPermission && await D.requestPermission() !== 'granted') throw 0; } catch { set.jiro = false; ret = 'Telefon hareket iznini vermedi. Sayfayı kapatıp yeniden açınca bir daha sorar.'; } keep(); if (!$('panel').hidden) page(); }
let ret = '';
addEventListener('devicemotion', motion);
// Düğme yerleşimi: her düğme sürüklenip kaydedilir, yer ekranın oranı olarak tutulur
const PADS = ['ates', 'ates2', 'nis', 'zip', 'cok', 'dol']; let editing = null;
function layout() { for (const id of PADS) { const e = $(id), p = set.yer[id]; e.style.transform = `scale(${set.dugme})`; if (p) Object.assign(e.style, { left: p[0] * W - e.offsetWidth / 2 + 'px', top: p[1] * H - e.offsetHeight / 2 + 'px', right: 'auto', bottom: 'auto' }); else for (const k of ['left', 'top', 'right', 'bottom']) e.style[k] = ''; } }
function edit(on) { document.body.classList.toggle('yerles', on); editing = on ? {} : null; $('tus').hidden = !on; $('panel').hidden = on; $('yerlesim').hidden = !on; if (on) layout(); else { keep(); page(); } }
const box0 = $('app'); box0.addEventListener('touchstart', e => { if (!editing) return; for (const t of e.changedTouches) { const b = t.target.closest('.t'); if (b && PADS.includes(b.id)) { editing[t.identifier] = b.id; e.preventDefault(); } } }, { passive: false }); box0.addEventListener('touchmove', e => { if (!editing) return; for (const t of e.changedTouches) { const id = editing[t.identifier]; if (!id) continue; const [x, y] = xy(t); set.yer[id] = [clamp(x / W, .04, .96), clamp(y / H, .08, .92)]; layout(); } e.preventDefault(); }, { passive: false }); box0.addEventListener('touchend', e => { if (editing) for (const t of e.changedTouches) delete editing[t.identifier]; });
$('yertamam').onclick = () => edit(false); $('yersifir').onclick = () => { set.yer = {}; layout(); };
// Açılışta birkaç kare ölçülür, bilgisayar zorlanıyorsa maça hafif kademeyle girilir
function tune() { if (view.soft()) lighter(4); const f = () => idle(0, .016); view.cost(f); view.cost(f); while (grade < 4 && min(view.cost(f), view.cost(f)) > 13) { lighter(1); view.cost(f); } still = true; }
function idle(t, dt) { const a = t * .06; view.cam.rotation.set(-.16, a + PI, 0); const p = [Math.sin(a) * -13, 6.5, Math.cos(a) * -17]; view.render({ alive: true, scoped: true, s: { ...G.fresh(p[0], p[2], a + PI), p: [p[0], 5, p[2]], pitch: -.2 }, a: gun, gun: GUNS[0], fov: 55, at: [p[0], 6.5, p[2]], team: 0 }, [], dt, t); }

// ---- Açılış ----
GUNS.forEach((g, i) => { const b = make('button', g.ad, $('silah')); b.dataset.w = i; });
try { view = new View($('cv')); view.level(level()); } catch (e) { $('ic').lastElementChild.textContent = 'Bu tarayıcı 3B çizimi desteklemiyor.'; throw e; }
S.volume(set.ses); fit(); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); man({ id: ID, name: name(), team: 0, bot: false });
const c0 = location.hash.slice(1).toUpperCase(), mineCode = sessionStorage.getItem('nova-saha-oda'); if (/^[A-Z2-9]{10}$/.test(c0)) open(c0, mineCode === c0); addEventListener('hashchange', () => location.reload()); setInterval(() => { if (net && host) sessionStorage.setItem('nova-saha-oda', code); }, 1000); addEventListener('pagehide', () => net && net.stop());
tune(); page(); requestAnimationFrame(frame);
window.SAHA = { G, men, inp, gun, S, get body() { return body; }, set body(v) { body = v; }, get phase() { return phase; }, get match() { return match; }, get net() { return net; }, get host() { return host; }, get score() { return score; }, get fps() { return fps; }, get status() { return status; }, view, start, page, ID, choose, pause };
