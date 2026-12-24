// Değerlendirme ağı: 256 girdi (kendi eri, kendi daması, rakip eri, rakip daması x 64), iki bakış, tek çıktı.
use crate::tahta::*;
pub const H: usize = 128;
pub const B: usize = 8;
pub const QA: i32 = 255;
pub const QB: i32 = 64;
pub const SCALE: i32 = 400; // puan = 400 * logit
pub struct Net { pub w: Vec<[i16; H]>, pub b: [i16; H], pub o: [[i16; 2 * H]; B], pub c: [i32; B] }
#[derive(Clone, Copy)]
#[repr(align(16))]
pub struct Acc(pub [[i16; H]; 2]);
pub static FILE: &[u8] = include_bytes!("../agirlik.bin");
#[inline] pub fn feat(view: usize, side: usize, king: bool, q: u8) -> usize { let s = if view == 0 { q } else { q ^ 56 }; ((side != view) as usize * 2 + king as usize) * 64 + s as usize }
impl Net {
    pub fn load(f: &[u8]) -> Option<Net> {
        if f.len() != 2 * (256 * H + H + B * 2 * H) + 4 * B { return None; }
        let g = |i: usize| i16::from_le_bytes([f[2 * i], f[2 * i + 1]]); let mut n = Net { w: vec![[0; H]; 256], b: [0; H], o: [[0; 2 * H]; B], c: [0; B] }; let mut i = 0;
        for r in n.w.iter_mut() { for x in r.iter_mut() { *x = g(i); i += 1; } } for x in n.b.iter_mut() { *x = g(i); i += 1; } for r in n.o.iter_mut() { for x in r.iter_mut() { *x = g(i); i += 1; } }
        for (k, x) in n.c.iter_mut().enumerate() { let j = 2 * i + 4 * k; *x = i32::from_le_bytes([f[j], f[j + 1], f[j + 2], f[j + 3]]); } Some(n)
    }
    #[inline] fn add(a: &mut [i16; H], w: &[i16; H]) { for i in 0..H { a[i] = a[i].wrapping_add(w[i]); } }
    #[inline] fn sub(a: &mut [i16; H], w: &[i16; H]) { for i in 0..H { a[i] = a[i].wrapping_sub(w[i]); } }
    pub fn full(&self, p: &Pos) -> Acc { let mut a = Acc([self.b; 2]); for v in 0..2 { for s in 0..2 { for q in bits(p.m[s]) { Self::add(&mut a.0[v], &self.w[feat(v, s, false, q)]); } for q in bits(p.k[s]) { Self::add(&mut a.0[v], &self.w[feat(v, s, true, q)]); } } } a }
    pub fn next(&self, a: &Acc, p: &Pos, m: Move) -> Acc {
        let mut r = *a; let (t, o) = (p.t, 1 - p.t); let king = p.k[t] >> m.from & 1 != 0; let up = king || LAST[t] >> m.to & 1 != 0;
        for v in 0..2 { let x = &mut r.0[v]; Self::sub(x, &self.w[feat(v, t, king, m.from)]); Self::add(x, &self.w[feat(v, t, up, m.to)]); for q in bits(m.hit) { Self::sub(x, &self.w[feat(v, o, p.k[o] >> q & 1 != 0, q)]); } } r
    }
    pub fn out(&self, a: &Acc, p: &Pos) -> i32 {
        let b = ((p.count() as usize).max(1) - 1) / 4; let w = &self.o[b]; let mut s = 0i32;
        for (k, v) in [p.t, 1 - p.t].iter().enumerate() { let x = &a.0[*v]; let w = &w[k * H..(k + 1) * H]; for i in 0..H { let c = x[i].clamp(0, QA as i16); s += (c.wrapping_mul(w[i])) as i32 * c as i32; } }
        ((s / QA + self.c[b]) as i64 * SCALE as i64 / (QA * QB) as i64) as i32
    }
}
// Ağ eğitilmeden önceki basit değerlendirme (ilk nesil veriler bununla üretilir)
pub fn plain(p: &Pos) -> i32 {
    let f = |s: usize| { let (m, k) = (p.m[s], p.k[s]); let mut v = 100 * m.count_ones() as i32 + 330 * k.count_ones() as i32; for q in bits(m) { let r = if s == 0 { q >> 3 } else { 7 - (q >> 3) }; v += [0, 0, 2, 6, 12, 22, 40, 0][r as usize]; } v };
    let d = f(0) - f(1); let d = d + d * (32 - p.count() as i32) / 64; if p.t == 0 { d } else { -d }
}
