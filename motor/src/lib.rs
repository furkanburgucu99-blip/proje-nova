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
    fn over(&self) -> Option<P6> {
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

const H1: usize = 300; const H2: usize = 250; const H3: usize = 200;
struct Net { n: usize, w1: Vec<f32>, b1: Vec<f32>, w2: Vec<f32>, b2: Vec<f32>, w3: Vec<f32>, b3: Vec<f32>, w4: Vec<f32>, b4: Vec<f32>, relu: bool }

#[inline(always)]
fn axpy<const N: usize>(y: &mut [f32; N], w: &[f32], x: f32) {
    let w: &[f32; N] = w.try_into().unwrap();
    for i in 0..N { y[i] += w[i] * x }
}
#[inline(always)]
fn layer<const N: usize, const M: usize>(x: &[f32; N], w: &[f32], b: &[f32]) -> [f32; M] {
    let mut y: [f32; M] = b.try_into().unwrap();
    let mut hold = [(0usize, 0f32); 4]; let mut k = 0;
    for j in 0..N {
        if x[j] == 0.0 { continue }
        hold[k] = (j, x[j]); k += 1;
        if k == 4 {
            k = 0;
            let c: [&[f32; M]; 4] = core::array::from_fn(|q| w[hold[q].0 * M..][..M].try_into().unwrap());
            for i in 0..M { y[i] += c[0][i] * hold[0].1 + c[1][i] * hold[1].1 + c[2][i] * hold[2].1 + c[3][i] * hold[3].1 }
        }
    }
    for &(j, v) in &hold[..k] { axpy::<M>(&mut y, &w[j * M..][..M], v) }
    y
}
impl Net {
    fn act<const N: usize>(&self, y: &mut [f32; N]) {
        if self.relu { for v in y.iter_mut() { *v = v.max(0.0) } } else { for v in y.iter_mut() { *v = (*v * (1.0 / 6.0) + 0.5).max(0.0).min(1.0) } }
    }
    fn run(&self, x: &[(usize, f32)]) -> P6 {
        let mut a: [f32; H1] = self.b1[..].try_into().unwrap();
        for &(j, v) in x { axpy::<H1>(&mut a, &self.w1[j * H1..][..H1], v) }
        self.act(&mut a);
        let mut b: [f32; H2] = layer(&a, &self.w2, &self.b2); self.act(&mut b);
        let mut c: [f32; H3] = layer(&b, &self.w3, &self.b3); self.act(&mut c);
        let mut o: P6 = layer(&c, &self.w4, &self.b4);
        let m = o.iter().cloned().fold(f32::MIN, f32::max); let mut s = 0.0;
        for v in o.iter_mut() { *v = (*v - m).exp(); s += *v }
        for v in o.iter_mut() { *v /= s }
        o
    }
}

const CACHE: usize = 1 << 15;
pub struct Engine { contact: Net, race: Net, cache: Vec<([i8; 26], P6)>, pub evals: u64 }

impl Engine {
    pub fn new() -> Engine {
        let mut at = 0;
        let mut read = |n: usize| -> Vec<f32> {
            let s = f32::from_le_bytes(RAW[at..at + 4].try_into().unwrap()); at += 4;
            let v = RAW[at..at + 2 * n].chunks_exact(2).map(|c| i16::from_le_bytes([c[0], c[1]]) as f32 * s).collect();
            at += (2 * n + 3) & !3; v
        };
        let mut net = |n: usize, relu: bool| Net { n, w1: read(n * H1), b1: read(H1), w2: read(H1 * H2), b2: read(H2), w3: read(H2 * H3), b3: read(H3), w4: read(H3 * 6), b4: read(6), relu };
        let contact = net(202, false); let race = net(186, true);
        Engine { contact, race, cache: vec![([99; 26], [0.0; 6]); CACHE], evals: 0 }
    }
    /// Zar atmak üzere olan oyuncunun gözünden olasılıklar
    pub fn net(&mut self, s: &Pos) -> P6 {
        if let Some(r) = s.over() { return r }
        let mut h = 0xcbf29ce484222325u64;
        for v in s.p { h = (h ^ v as u8 as u64).wrapping_mul(0x100000001b3) }
        let slot = ((h >> 20) as usize) & (CACHE - 1);
        if self.cache[slot].0 == s.p { return self.cache[slot].1 }
        self.evals += 1;
        let mine = s.p.iter().rposition(|&v| v > 0).unwrap_or(0); let his = s.p.iter().position(|&v| v < 0).unwrap_or(25);
        let mut x = [(0usize, 0f32); 64]; let mut n = 0;
        let mut put = |i: usize, v: f32| { if v != 0.0 { x[n] = (i, v); n += 1 } };
        put(0, s.x as f32); put(1, s.o as f32);
        let mut td = |base: usize, c: i8| match c { i8::MIN..=0 => {} 1 => put(base, 1.0), 2 => put(base + 1, 1.0), _ => { put(base + 2, 1.0); put(base + 3, c as f32 - 3.0) } };
        let r = if mine > his {
            td(2, s.p[25]); for i in 1..25 { td(6 + (i - 1) * 4, s.p[i]) } for i in 0..25 { td(102 + i * 4, -s.p[i]) }
            debug_assert!(self.contact.n == 202);
            self.contact.run(&x[..n])
        } else {
            for i in 1..24 { td(2 + (i - 1) * 4, s.p[i]) } for i in 2..25 { td(94 + (i - 2) * 4, -s.p[i]) }
            self.race.run(&x[..n])
        };
        let mut r = r;
        if s.o > 0 { r[0] += r[1] + r[2]; r[1] = 0.0; r[2] = 0.0 } // taş toplamış oyuncu mars olamaz
        if s.x > 0 { r[3] += r[4] + r[5]; r[4] = 0.0; r[5] = 0.0 }
        self.cache[slot] = (s.p, r); r
    }
    /// En iyi son konum (oynayanın gözünden) ve oynayan için olasılıklar
    fn reply(&mut self, s: &Pos, a: u8, b: u8, w: Worth, buf: &mut Vec<Pos>) -> Pos {
        plays(s, a, b, buf);
        if buf.len() == 1 { return buf[0] }
        let mut best = (f32::MIN, buf[0]);
        for q in buf.iter() { let v = w.of(&turn(&self.net(&q.flip()))); if v > best.0 { best = (v, *q) } }
        best.1
    }
    /// depth kez zar ileri bakarak, zar atacak oyuncunun olasılıkları
    pub fn eval(&mut self, s: &Pos, depth: u32, w: Worth) -> P6 {
        if depth == 0 { return self.net(s) }
        if let Some(r) = s.over() { return r }
        let mut t = [0.0f32; 6]; let mut buf = Vec::with_capacity(64);
        for a in 1..=6u8 { for b in a..=6 {
            let k = if a == b { 1.0 } else { 2.0 } / 36.0;
            let q = self.reply(s, a, b, w, &mut buf);
            let r = turn(&self.eval(&q.flip(), depth - 1, w.flip()));
            for i in 0..6 { t[i] += k * r[i] }
        } }
        t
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
