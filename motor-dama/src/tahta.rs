// Türk daması: konum, hamle üretimi. Kurallar kurallar.js ile birebir aynıdır (a1 = 0, h8 = 63, beyaz yukarı oynar).
pub const DEAD: u64 = 0x0101_0101_0101_0101; // a sütunu
pub const HILE: u64 = DEAD << 7;
pub const LAST: [u64; 2] = [0xFF << 56, 0xFF];

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Pos { pub m: [u64; 2], pub k: [u64; 2], pub t: usize, pub n: u16, pub key: u64 }
#[derive(Clone, Copy, PartialEq, Eq, Debug, Default)]
pub struct Move { pub from: u8, pub to: u8, pub hit: u64 }
impl Move { pub fn tag(&self) -> u16 { ((self.from as u16) << 6 | self.to as u16) ^ ((self.hit.wrapping_mul(0x9E37_79B9_7F4A_7C15) >> 60) as u16) << 12 } }

pub struct List { pub a: [Move; 128], pub n: usize }
impl List {
    pub fn new() -> Self { List { a: [Move::default(); 128], n: 0 } }
    #[inline] fn push(&mut self, m: Move) { if self.n < 128 { self.a[self.n] = m; self.n += 1; } }
    pub fn iter(&self) -> std::slice::Iter<'_, Move> { self.a[..self.n].iter() }
}

const fn mix(mut z: u64) -> u64 { z = z.wrapping_add(0x9E37_79B9_7F4A_7C15); z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9); z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB); z ^ (z >> 31) }
const fn table() -> [[u64; 64]; 4] { let mut t = [[0; 64]; 4]; let mut i = 0; while i < 256 { t[i / 64][i % 64] = mix(0x51ED_270B * (i as u64 + 1)); i += 1; } t }
pub static Z: [[u64; 64]; 4] = table(); // beyaz er, siyah er, beyaz dama, siyah dama
pub const ZT: u64 = mix(77);

#[inline] pub fn step(q: u8, d: usize) -> Option<u8> { match d { 0 => (q < 56).then(|| q + 8), 1 => (q & 7 != 7).then(|| q + 1), 2 => (q > 7).then(|| q - 8), _ => (q & 7 != 0).then(|| q - 1) } }

impl Pos {
    pub fn start() -> Pos { Pos::new([0xFFFF00, 0xFFFF << 40], [0, 0], 0, 0) }
    pub fn new(m: [u64; 2], k: [u64; 2], t: usize, n: u16) -> Pos { let mut p = Pos { m, k, t, n, key: 0 }; p.key = p.hash(); p }
    pub fn hash(&self) -> u64 { let mut h = if self.t == 1 { ZT } else { 0 }; for (i, b) in [self.m[0], self.m[1], self.k[0], self.k[1]].iter().enumerate() { for q in bits(*b) { h ^= Z[i][q as usize]; } } h }
    #[inline] pub fn side(&self, s: usize) -> u64 { self.m[s] | self.k[s] }
    #[inline] pub fn all(&self) -> u64 { self.side(0) | self.side(1) }
    pub fn count(&self) -> u32 { self.all().count_ones() }
    // s tarafının alabileceği taş var mı
    pub fn threat(&self, s: usize) -> bool {
        let (m, o, e) = (self.m[s], self.side(1 - s), !self.all());
        let f = if s == 0 { (m << 8 & o) << 8 & e } else { (m >> 8 & o) >> 8 & e };
        if f | ((m & !HILE) << 1 & o & !HILE) << 1 & e | ((m & !DEAD) >> 1 & o & !DEAD) >> 1 & e != 0 { return true; }
        let all = !e;
        bits(self.k[s]).any(|q| (0..4).any(|d| { let mut x = q; loop { match step(x, d) { None => return false, Some(y) => { x = y; if all >> y & 1 != 0 { return o >> y & 1 != 0 && step(y, d).map_or(false, |z| all >> z & 1 == 0); } } } } }))
    }
    pub fn moves(&self, l: &mut List) -> bool {
        l.n = 0; let t = self.t; if self.threat(t) { self.captures(l); return true; }
        let (m, e) = (self.m[t], !self.all());
        for q in bits(if t == 0 { m << 8 & e } else { m >> 8 & e }) { l.push(Move { from: if t == 0 { q - 8 } else { q + 8 }, to: q, hit: 0 }); }
        for q in bits((m & !HILE) << 1 & e) { l.push(Move { from: q - 1, to: q, hit: 0 }); }
        for q in bits((m & !DEAD) >> 1 & e) { l.push(Move { from: q + 1, to: q, hit: 0 }); }
        for q in bits(self.k[t]) { for d in 0..4 { let mut x = q; while let Some(y) = step(x, d) { if e >> y & 1 == 0 { break; } l.push(Move { from: q, to: y, hit: 0 }); x = y; } } }
        false
    }
    fn captures(&self, l: &mut List) {
        let t = self.t; let mut best = 1; // en çok alan yollar
        for q in bits(self.side(t)) { jump(q, q, self.k[t] >> q & 1 != 0, t, 4, self.all() & !(1 << q), self.side(1 - t), 0, &mut best, l); }
    }
    pub fn apply(&self, m: Move) -> Pos {
        let (t, o) = (self.t, 1 - self.t); let mut p = *self; let (f, g) = (1u64 << m.from, 1u64 << m.to); p.t = o; p.key ^= ZT;
        if m.hit != 0 { for q in bits(m.hit) { p.key ^= Z[if p.m[o] >> q & 1 != 0 { o } else { 2 + o }][q as usize]; } p.m[o] &= !m.hit; p.k[o] &= !m.hit; }
        if p.k[t] & f != 0 { p.k[t] = p.k[t] & !f | g; p.key ^= Z[2 + t][m.from as usize] ^ Z[2 + t][m.to as usize]; p.n = if m.hit != 0 { 0 } else { p.n + 1 }; }
        else {
            p.m[t] &= !f; p.key ^= Z[t][m.from as usize];
            if g & LAST[t] != 0 { p.k[t] |= g; p.key ^= Z[2 + t][m.to as usize]; } else { p.m[t] |= g; p.key ^= Z[t][m.to as usize]; }
            p.n = if m.hit != 0 || m.from >> 3 != m.to >> 3 { 0 } else { p.n + 1 };
        }
        p
    }
    pub fn lone(&self) -> bool { self.side(0).count_ones() == 1 && self.side(1).count_ones() == 1 }
    pub fn text(&self) -> String { (0..64).map(|q| if self.m[0] >> q & 1 != 0 { 'M' } else if self.m[1] >> q & 1 != 0 { 'm' } else if self.k[0] >> q & 1 != 0 { 'D' } else if self.k[1] >> q & 1 != 0 { 'd' } else { '.' }).collect() }
    pub fn parse(b: &[u8], t: usize, n: u16) -> Pos { let (mut m, mut k) = ([0; 2], [0; 2]); for q in 0..64 { match b[q] { b'M' => m[0] |= 1 << q, b'm' => m[1] |= 1 << q, b'D' => k[0] |= 1 << q, b'd' => k[1] |= 1 << q, _ => () } } Pos::new(m, k, t, n) }
}
#[allow(clippy::too_many_arguments)]
fn jump(from: u8, q: u8, king: bool, t: usize, dir: usize, all: u64, opp: u64, hit: u64, best: &mut u32, l: &mut List) {
    let mut more = false;
    for d in 0..4 {
        if dir < 4 && d == (dir + 2) % 4 || !king && d == (if t == 0 { 2 } else { 0 }) { continue; }
        let Some(mut v) = step(q, d) else { continue };
        if king { let mut open = true; while all >> v & 1 == 0 { match step(v, d) { Some(x) => v = x, None => { open = false; break; } } } if !open { continue; } }
        if opp >> v & 1 == 0 { continue; }
        let Some(mut z) = step(v, d) else { continue }; if all >> z & 1 != 0 { continue; }
        more = true; let c = 1u64 << v;
        loop { jump(from, z, king, t, d, all & !c, opp & !c, hit | c, best, l); if !king { break; } match step(z, d) { Some(x) if all >> x & 1 == 0 => z = x, _ => break } }
    }
    if !more && hit != 0 {
        let n = hit.count_ones(); if n > *best { *best = n; l.n = 0; }
        if n == *best { let m = Move { from, to: q, hit }; if !l.iter().any(|x| *x == m) { l.push(m); } }
    }
}
pub struct Bits(u64);
impl Iterator for Bits { type Item = u8; #[inline] fn next(&mut self) -> Option<u8> { if self.0 == 0 { None } else { let q = self.0.trailing_zeros() as u8; self.0 &= self.0 - 1; Some(q) } } }
#[inline] pub fn bits(b: u64) -> Bits { Bits(b) }
