//! Tavla motoru: wildbg'nin (Carsten Wenderdel, MIT/Apache-2.0) eğitilmiş ağları üzerine
//! hamle üretimi, çok katlı arama ve tavla puanlaması (mars 2 puan, üç kat yok).
#![allow(static_mut_refs)]
pub const RAW: &[u8] = include_bytes!("../agirlik.bin");
pub type P6 = [f32; 6]; // kazanma: tek, mars, üç kat; kaybetme: tek, mars, üç kat

#[derive(Clone, Copy, PartialEq, Eq)]
pub struct Pos { pub p: [i8; 26], pub x: i8, pub o: i8 } // sıradaki oyuncunun gözünden; 25 kendi kırığı, 0 rakibin kırığı (eksi)

impl Pos {
    pub fn new(p: [i8; 26]) -> Pos {
        let (mut x, mut o) = (15, 15);
        for v in p { if v > 0 { x -= v } else { o += v } }
        Pos { p, x, o }
    }
    pub fn flip(&self) -> Pos {
        let mut q = [0i8; 26];
        for i in 0..26 { q[i] = -self.p[25 - i] }
        Pos { p: q, x: self.o, o: self.x }
    }
    pub fn over(&self) -> Option<P6> {
        let mut r = [0.0; 6];
        if self.x == 15 {
            r[if self.o > 0 { 0 } else if self.p[..7].iter().any(|&v| v < 0) { 2 } else { 1 }] = 1.0; Some(r)
        } else if self.o == 15 {
            r[if self.x > 0 { 3 } else if self.p[19..].iter().any(|&v| v > 0) { 5 } else { 4 }] = 1.0; Some(r)
        } else { None }
    }
}
pub fn turn(p: &P6) -> P6 { [p[3], p[4], p[5], p[0], p[1], p[2]] }

/// Puan değerleri: tek galibiyet +1, tek yenilgi -1; marsların değeri maç skoruna göre değişir.
#[derive(Clone, Copy)]
pub struct Worth { pub win2: f32, pub lose2: f32 }
impl Worth {
    pub fn of(&self, p: &P6) -> f32 { p[0] - p[3] + (p[1] + p[2]) * self.win2 - (p[4] + p[5]) * self.lose2 }
    fn flip(&self) -> Worth { Worth { win2: self.lose2, lose2: self.win2 } }
}

/// Üç gizli katmanlı ağ; katman boyları dosyadan gelir.
pub struct Net { pub h: [usize; 4], pub w: [Vec<f32>; 4], pub b: [Vec<f32>; 4], pub relu: bool }
const WIDE: usize = 640;

#[inline(always)]
fn fma(y: f32, a: f32, b: f32) -> f32 { if cfg!(target_feature = "fma") { a.mul_add(b, y) } else { y + a * b } }
#[inline(always)]
fn axpy(y: &mut [f32], w: &[f32], x: f32) { for (y, w) in y.iter_mut().zip(w) { *y = fma(*y, *w, x) } }
// Vektör türleri: tarayıcıda 4'lü, eğitim makinesinde 16'lı
#[cfg(target_arch = "wasm32")]
mod v { use core::arch::wasm32::*; pub const L: usize = 4; pub const K: usize = 8; pub type V = v128;
    #[inline(always)] pub unsafe fn ld(p: *const f32) -> V { v128_load(p as *const v128) } #[inline(always)] pub unsafe fn st(p: *mut f32, a: V) { v128_store(p as *mut v128, a) }
    #[inline(always)] pub unsafe fn all(x: f32) -> V { f32x4_splat(x) } #[inline(always)] pub unsafe fn fma(y: V, a: V, b: V) -> V { f32x4_add(y, f32x4_mul(a, b)) } }
#[cfg(target_arch = "x86_64")]
mod v { use core::arch::x86_64::*; pub const L: usize = 16; pub const K: usize = 8; pub type V = __m512;
    #[inline(always)] pub unsafe fn ld(p: *const f32) -> V { _mm512_loadu_ps(p) } #[inline(always)] pub unsafe fn st(p: *mut f32, a: V) { _mm512_storeu_ps(p, a) }
    #[inline(always)] pub unsafe fn all(x: f32) -> V { _mm512_set1_ps(x) } #[inline(always)] pub unsafe fn fma(y: V, a: V, b: V) -> V { _mm512_fmadd_ps(a, b, y) } }
/// y'nin K vektörlük dilimi yazmaçta tutulur, sıfır olmayan girdiler üzerinden bir kez geçilir
#[inline(always)]
unsafe fn block<const K: usize>(x: &[(u32, f32)], y: *mut f32, w: *const f32, b: *const f32, m: usize) {
    let mut s = [v::all(0.0); K]; for k in 0..K { s[k] = v::ld(b.add(k * v::L)) }
    for &(j, q) in x { let q = v::all(q); let w = w.add(j as usize * m); for k in 0..K { s[k] = v::fma(s[k], v::ld(w.add(k * v::L)), q) } }
    for k in 0..K { v::st(y.add(k * v::L), s[k]) }
}
fn layer(x: &[f32], y: &mut [f32], w: &[f32], b: &[f32]) {
    let m = y.len(); let mut o = 0; assert!(w.len() >= x.len() * m && b.len() >= m && x.len() <= WIDE);
    let mut l = [core::mem::MaybeUninit::<(u32, f32)>::uninit(); WIDE]; let mut n = 0;
    for (j, &v) in x.iter().enumerate() { l[n].write((j as u32, v)); n += (v != 0.0) as usize; } // dallanmasız: yalnız sıfır olmayanlar ilerler
    let x = unsafe { core::slice::from_raw_parts(l.as_ptr() as *const (u32, f32), n) };
    unsafe {
        while o + v::K * v::L <= m { block::<{ v::K }>(x, y.as_mut_ptr().add(o), w.as_ptr().add(o), b.as_ptr().add(o), m); o += v::K * v::L }
        while o + 4 * v::L <= m { block::<4>(x, y.as_mut_ptr().add(o), w.as_ptr().add(o), b.as_ptr().add(o), m); o += 4 * v::L }
        while o + 2 * v::L <= m { block::<2>(x, y.as_mut_ptr().add(o), w.as_ptr().add(o), b.as_ptr().add(o), m); o += 2 * v::L }
        while o + v::L <= m { block::<1>(x, y.as_mut_ptr().add(o), w.as_ptr().add(o), b.as_ptr().add(o), m); o += v::L }
    }
    while o < m { let mut s = b[o]; for &(j, v) in x { s += v * w[j as usize * m + o] } y[o] = s; o += 1 }
}
impl Net {
    pub fn act(&self, y: &mut [f32]) {
        if self.relu { for v in y.iter_mut() { *v = v.max(0.0) } } else { for v in y.iter_mut() { *v = (*v * (1.0 / 6.0) + 0.5).max(0.0).min(1.0) } }
    }
    fn first(&self, x: &[(usize, f32)], a: &mut [f32]) {
        a.copy_from_slice(&self.b[0]);
        for &(j, v) in x { axpy(a, &self.w[0][j * self.h[0]..][..self.h[0]], v) }
    }
    fn run(&self, x: &[(usize, f32)]) -> P6 { let mut a = [0f32; WIDE]; let a = &mut a[..self.h[0]]; self.first(x, a); self.tail(a) }
    fn tail(&self, a: &mut [f32]) -> P6 {
        let (mut b, mut c) = ([0f32; WIDE], [0f32; WIDE]); let (b, c) = (&mut b[..self.h[1]], &mut c[..self.h[2]]);
        self.act(a); layer(a, b, &self.w[1], &self.b[1]); self.act(b); layer(b, c, &self.w[2], &self.b[2]); self.act(c);
        let mut o = [0f32; 6]; layer(c, &mut o, &self.w[3], &self.b[3]);
        let m = o.iter().cloned().fold(f32::MIN, f32::max); let mut s = 0.0;
        for v in o.iter_mut() { *v = (*v - m).exp(); s += *v }
        for v in o.iter_mut() { *v /= s }
        o
    }
}

/// Ağ girdileri: (temas var mı, kaç girdi dolu)
pub fn feats(s: &Pos, x: &mut [(usize, f32); 64]) -> (bool, usize) {
    let mine = s.p.iter().rposition(|&v| v > 0).unwrap_or(0); let his = s.p.iter().position(|&v| v < 0).unwrap_or(25); let mut n = 0;
    let mut put = |i: usize, v: f32| { if v != 0.0 { x[n] = (i, v); n += 1 } };
    put(0, s.x as f32); put(1, s.o as f32);
    let mut td = |base: usize, c: i8| match c { i8::MIN..=0 => {} 1 => put(base, 1.0), 2 => put(base + 1, 1.0), _ => { put(base + 2, 1.0); put(base + 3, c as f32 - 3.0) } };
    if mine > his { td(2, s.p[25]); for i in 1..25 { td(6 + (i - 1) * 4, s.p[i]) } for i in 0..25 { td(102 + i * 4, -s.p[i]) } }
    else { for i in 1..24 { td(2 + (i - 1) * 4, s.p[i]) } for i in 2..25 { td(94 + (i - 2) * 4, -s.p[i]) } }
    (mine > his, n)
}
/// Taş toplamış oyuncu mars olamaz
pub fn fix(s: &Pos, mut r: P6) -> P6 {
    if s.o > 0 { r[0] += r[1] + r[2]; r[1] = 0.0; r[2] = 0.0 }
    if s.x > 0 { r[3] += r[4] + r[5]; r[4] = 0.0; r[5] = 0.0 }
    r
}
pub const PICK: usize = 3; pub const GAP: f32 = 0.12; // büyük ağa en çok kaç aday, en iyiden ne kadar geride
const CACHE: usize = if cfg!(target_arch = "wasm32") { 1 << 15 } else { 1 << 17 };
struct Base { hit: bool, x: [f32; 202], a: [f32; WIDE] }
/// contact ve race asıl ağlar; quick temaslı konumlarda hamleleri elemek için küçük ve hızlı ağ
pub struct Engine { pub contact: Net, pub race: Net, pub quick: Option<Net>, cache: Vec<([i8; 26], P6)>, fast: Vec<([i8; 26], P6)>, pub evals: u64 }
fn slot(s: &Pos) -> usize { let mut h = 0xcbf29ce484222325u64; for v in s.p { h = (h ^ v as u8 as u64).wrapping_mul(0x100000001b3) } ((h >> 20) as usize) & (CACHE - 1) }

impl Engine {
    pub fn new() -> Engine { Engine::load(RAW) }
    pub fn load(raw: &[u8]) -> Engine {
        let mut at = 0;
        let mut net = || {
            let mut d = [0usize; 5]; for v in d.iter_mut() { *v = u32::from_le_bytes(raw[at..at + 4].try_into().unwrap()) as usize; at += 4 }
            let mut read = |n: usize| -> Vec<f32> {
                let s = f32::from_le_bytes(raw[at..at + 4].try_into().unwrap()); at += 4;
                let v = raw[at..at + 2 * n].chunks_exact(2).map(|c| i16::from_le_bytes([c[0], c[1]]) as f32 * s).collect();
                at += (2 * n + 3) & !3; v
            };
            let h = [d[1], d[2], d[3], 6]; let n = [d[0], d[1], d[2], d[3]]; let mut w: [Vec<f32>; 4] = Default::default(); let mut b: [Vec<f32>; 4] = Default::default();
            for i in 0..4 { w[i] = read(n[i] * h[i]); b[i] = read(h[i]) }
            Net { h, w, b, relu: d[4] == 1 }
        };
        let contact = net(); let race = net(); let used: usize = [&contact, &race].iter().map(|n| 20 + n.w.iter().chain(&n.b).map(|v| 4 + ((2 * v.len() + 3) & !3)).sum::<usize>()).sum();
        let quick = if used < raw.len() { Some(net()) } else { None }; let empty = vec![([99; 26], [0.0; 6]); CACHE];
        Engine { contact, race, quick, cache: empty.clone(), fast: empty, evals: 0 }
    }
    /// Zar atmak üzere olan oyuncunun gözünden olasılıklar
    pub fn net(&mut self, s: &Pos) -> P6 {
        if let Some(r) = s.over() { return r }
        let slot = slot(s); if self.cache[slot].0 == s.p { return self.cache[slot].1 }
        self.evals += 1; let mut x = [(0usize, 0f32); 64]; let (hit, n) = feats(s, &mut x);
        let r = fix(s, if hit { self.contact.run(&x[..n]) } else { self.race.run(&x[..n]) });
        self.cache[slot] = (s.p, r); r
    }
    /// Küçük ağ: ilk katman base'den farkla hesaplanır (aynı konumdan çıkan hamleler çok benzer)
    fn near(&mut self, s: &Pos, base: &Base) -> P6 {
        if let Some(r) = s.over() { return r }
        let slot = slot(s); if self.fast[slot].0 == s.p { return self.fast[slot].1 }
        let mut x = [(0usize, 0f32); 64]; let (hit, n) = feats(s, &mut x);
        if !hit { return self.net(s) }
        let q = self.quick.as_ref().unwrap(); let m = q.h[0];
        let r = fix(s, if base.hit {
            let mut d = [0f32; 202]; for &(j, v) in &x[..n] { d[j] = v } for j in 0..202 { d[j] -= base.x[j] }
            let mut a = base.a; let a = &mut a[..m];
            for (j, v) in d.into_iter().enumerate() { if v != 0.0 { axpy(a, &q.w[0][j * m..][..m], v) } }
            q.tail(a)
        } else { q.run(&x[..n]) });
        self.fast[slot] = (s.p, r); r
    }
    fn base(&self, s: &Pos) -> Base {
        let f = s.flip(); let mut x = [(0usize, 0f32); 64]; let (hit, n) = feats(&f, &mut x); let mut b = Base { hit, x: [0.0; 202], a: [0.0; WIDE] };
        if let (true, Some(q)) = (hit, &self.quick) { for &(j, v) in &x[..n] { b.x[j] = v } q.first(&x[..n], &mut b.a[..q.h[0]]) }
        b
    }
    /// En iyi son konum (oynayanın gözünden) ve oynayan için olasılıklar
    fn reply(&mut self, s: &Pos, a: u8, b: u8, w: Worth, buf: &mut Vec<Pos>, base: &Base) -> Pos {
        plays(s, a, b, buf);
        if buf.len() == 1 { return buf[0] }
        let mut top = [(f32::MIN, 0usize); PICK]; let two = self.quick.is_some() && base.hit;
        for (i, q) in buf.iter().enumerate() {
            let f = q.flip(); let mut c = (w.of(&turn(&if two { self.near(&f, base) } else { self.net(&f) })), i);
            for t in top.iter_mut() { if c.0 > t.0 { std::mem::swap(t, &mut c) } }
        }
        if !two || top[1].0 < top[0].0 - GAP { return buf[top[0].1] }
        let mut best = (f32::MIN, 0);
        for t in top { if t.0 > top[0].0 - GAP { let v = w.of(&turn(&self.net(&buf[t.1].flip()))); if v > best.0 { best = (v, t.1) } } }
        buf[best.1]
    }
    /// depth kez zar ileri bakarak, zar atacak oyuncunun olasılıkları
    pub fn eval(&mut self, s: &Pos, depth: u32, w: Worth) -> P6 {
        if depth == 0 { return self.net(s) }
        if let Some(r) = s.over() { return r }
        let mut t = [0.0f32; 6]; let mut buf = Vec::with_capacity(64); let base = self.base(s);
        for a in 1..=6u8 { for b in a..=6 {
            let k = if a == b { 1.0 } else { 2.0 } / 36.0;
            let q = self.reply(s, a, b, w, &mut buf, &base);
            let r = turn(&self.eval(&q.flip(), depth - 1, w.flip()));
            for i in 0..6 { t[i] += k * r[i] }
        } }
        t
    }
    /// Bir deneme: s zar atacak oyuncunun gözünden. plies yarı hamle oynanır (0 = oyun sonuna dek), zar şansı düşülür.
    /// İlk iki zar denemelere eşit dağıtılır; aynı i aynı zarları verir, adaylar böylece aynı şansla karşılaştırılır.
    pub fn trial(&mut self, s: &Pos, i: u32, seed: u32, plies: u32, w: Worth) -> P6 {
        let mut x = (seed as u64 + 1).wrapping_mul(0x9E3779B97F4A7C15) ^ (i as u64 + 1).wrapping_mul(0xD1B54A32D192ED03);
        let mut die = || { x ^= x << 13; x ^= x >> 7; x ^= x << 17; ((x >> 24) % 36) as u32 }; for _ in 0..4 { die(); }
        let mut s = *s; let mut w = w; let mut luck = [0f32; 6]; let mut k = 0; let mut buf = Vec::with_capacity(64);
        let back = |mut r: P6, luck: &P6, k: u32| { if k % 2 == 1 { r = turn(&r) } for j in 0..6 { r[j] -= luck[j] } r };
        loop {
            if let Some(r) = s.over() { return back(r, &luck, k) }
            if plies > 0 && k == plies { let r = self.net(&s); return back(r, &luck, k) }
            let c = match k { 0 => i % 36, 1 => i / 36 % 36, _ => die() }; let (a, b) = ((c / 6 + 1) as u8, (c % 6 + 1) as u8);
            let base = self.base(&s); let mut mean = [0f32; 6]; let mut got = [0f32; 6]; let mut next = s;
            for m in 1..=6u8 { for n in m..=6 {
                let q = self.reply(&s, m, n, w, &mut buf, &base); let r = turn(&self.net(&q.flip())); let p = if m == n { 1.0 } else { 2.0 } / 36.0;
                for j in 0..6 { mean[j] += p * r[j] }
                if (m, n) == (a.min(b), a.max(b)) { got = r; next = q.flip() }
            } }
            let mut d = [0f32; 6]; for j in 0..6 { d[j] = got[j] - mean[j] } if k % 2 == 1 { d = turn(&d) }
            for j in 0..6 { luck[j] += d[j] }
            s = next; w = w.flip(); k += 1;
        }
    }
    /// Bütün hamleleri sırala: önce ağ, sonra umut verenler derin arama ile
    pub fn rank(&mut self, s: &Pos, a: u8, b: u8, depth: u32, keep: usize, w: Worth, must: Option<&Pos>) -> Vec<Cand> {
        let mut buf = Vec::new(); plays(s, a, b, &mut buf);
        let mut l: Vec<Cand> = buf.iter().map(|q| { let r = turn(&self.net(&q.flip())); Cand { q: *q, r, v: w.of(&r), depth: 0 } }).collect();
        let sort = |l: &mut Vec<Cand>| l.sort_by(|m, n| n.depth.cmp(&m.depth).then(n.v.partial_cmp(&m.v).unwrap()));
        sort(&mut l);
        if l.len() < 2 && must.is_none() { return l }
        for d in 1..=depth {
            let n = if d == 1 { (keep * 2).max(8) } else { keep }.min(l.len());
            let top = l[0].v; let slack = if d == 1 { 0.32 } else { 0.16 };
            for i in 0..l.len() {
                if l[i].depth + 1 != d { continue }
                if !((i < n && l[i].v > top - slack) || must == Some(&l[i].q)) { continue }
                let r = turn(&self.eval(&l[i].q.flip(), d, w.flip())); l[i].r = r; l[i].v = w.of(&r); l[i].depth = d;
            }
            sort(&mut l);
        }
        l
    }
}
#[derive(Clone, Copy)]
pub struct Cand { pub q: Pos, pub r: P6, pub v: f32, pub depth: u32 }

fn step(s: &Pos, from: usize, d: usize, high: usize) -> Option<Pos> {
    let mut q = *s;
    if from > d {
        let to = from - d;
        if s.p[to] < -1 { return None }
        if s.p[to] == -1 { q.p[to] = 1; q.p[0] -= 1 } else { q.p[to] += 1 }
    } else {
        if high > 6 || (from < d && from != high) { return None }
        q.x += 1;
    }
    q.p[from] -= 1; Some(q)
}
/// Kurallara uygun bütün farklı son konumlar: en çok zar, eşitse büyük zar.
pub fn plays(s: &Pos, a: u8, b: u8, out: &mut Vec<Pos>) {
    out.clear();
    let mut max = 0; let mut big = 0;
    fn go(s: &Pos, dice: &[usize], used: usize, from: usize, first: usize, max: &mut usize, big: &mut usize, out: &mut Vec<Pos>) {
        let mut any = false;
        if let Some(&d) = dice.first() {
            let high = s.p.iter().rposition(|&v| v > 0).unwrap_or(0);
            let (lo, hi) = if high == 25 { (25, 25) } else { (1, from.min(high)) };
            for r in (lo..=hi).rev() { if s.p[r] > 0 { if let Some(q) = step(s, r, d, high) {
                any = true;
                go(&q, &dice[1..], used + 1, if dice.len() > 1 && dice[1] == d { r } else { 25 }, if first > 0 { first } else { d }, max, big, out);
            } } }
        }
        if any || used < *max { return }
        if used > *max { *max = used; *big = first; out.clear() }
        if used == 1 { if first < *big { return } if first > *big { *big = first; out.clear() } }
        if !out.contains(s) { out.push(*s) }
    }
    let (a, b) = (a as usize, b as usize);
    if a == b { go(s, &[a; 4], 0, 25, 0, &mut max, &mut big, out) }
    else { go(s, &[a, b], 0, 25, 0, &mut max, &mut big, out); go(s, &[b, a], 0, 25, 0, &mut max, &mut big, out) }
}

// ---- Tarayıcı arayüzü: konumlar IN'e yazılır, sonuçlar OUT'tan okunur ----
static mut ENGINE: Option<Engine> = None;
static mut IN: [i8; 52] = [0; 52];       // [0..26] konum, [26..52] oynanan hamlenin sonucu
static mut OUT: [f32; 40 * 34] = [0.0; 40 * 34]; // aday başına: 26 hane, 6 olasılık, değer, derinlik
fn engine() -> &'static mut Engine { unsafe { ENGINE.get_or_insert_with(Engine::new) } }
fn input(k: usize) -> Pos { unsafe { Pos::new(IN[k * 26..][..26].try_into().unwrap()) } }
#[no_mangle] pub extern "C" fn girdi() -> *mut i8 { unsafe { IN.as_mut_ptr() } }
#[no_mangle] pub extern "C" fn cikti() -> *const f32 { unsafe { OUT.as_ptr() } }
#[no_mangle] pub extern "C" fn degerlendir(depth: u32, win2: f32, lose2: f32) -> f32 {
    let w = Worth { win2, lose2 }; let r = engine().eval(&input(0), depth, w);
    unsafe { OUT[..6].copy_from_slice(&r) } w.of(&r)
}
/// Derin kontrol: input(0) oynanan hamlenin sonucu (oynayanın gözünden). OUT: 6 olasılık toplamı, değer toplamı, değer kareleri toplamı
#[no_mangle] pub extern "C" fn dene(from: u32, count: u32, seed: u32, plies: u32, win2: f32, lose2: f32) {
    let w = Worth { win2, lose2 }; let s = input(0).flip(); let mut t = [0f32; 8];
    for i in from..from + count { let r = turn(&engine().trial(&s, i, seed, plies, w.flip())); let v = w.of(&r); for j in 0..6 { t[j] += r[j] } t[6] += v; t[7] += v * v }
    unsafe { OUT[..8].copy_from_slice(&t) }
}
#[no_mangle] pub extern "C" fn sirala(a: u32, b: u32, depth: u32, keep: u32, win2: f32, lose2: f32, must: u32) -> u32 {
    let m = input(1);
    let mut l = engine().rank(&input(0), a as u8, b as u8, depth, keep as usize, Worth { win2, lose2 }, if must > 0 { Some(&m) } else { None });
    if must > 0 { if let Some(i) = l.iter().position(|c| c.q == m) { if i > 39 { let c = l.remove(i); l.insert(39, c) } } }
    l.truncate(40);
    for (i, c) in l.iter().enumerate() { unsafe {
        for k in 0..26 { OUT[i * 34 + k] = c.q.p[k] as f32 }
        OUT[i * 34 + 26..i * 34 + 32].copy_from_slice(&c.r); OUT[i * 34 + 32] = c.v; OUT[i * 34 + 33] = c.depth as f32;
    } }
    l.len() as u32
}
