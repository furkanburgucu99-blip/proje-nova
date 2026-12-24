// Üç taşlı (ikiye bir) bütün konumların kesin sonucu. Değer: 0 berabere, +n sıradaki n yarım hamlede kazanır, −n kaybeder.
use crate::tahta::*;
pub struct Table { pub v: Vec<i8> } // [sıra][iki taşlı tarafın türleri 0..4][tek taşın türü][a][b][c], iki taraf beyaza çevrilmiş
pub const SIZE: usize = 2 * 4 * 2 * 64 * 64 * 64;
#[inline] fn at(t: usize, k: usize, x: usize, a: usize, b: usize, c: usize) -> usize { ((((t * 4 + k) * 2 + x) * 64 + a) * 64 + b) * 64 + c }
fn index(p: &Pos) -> Option<usize> {
    let (n, m) = (p.side(0).count_ones(), p.side(1).count_ones()); if n + m != 3 || n == 0 || m == 0 { return None; }
    let s = if n == 2 { 0 } else { 1 }; let fl = if s == 0 { 0 } else { 56 }; let mut l = [(0u8, false); 2]; for (i, q) in bits(p.side(s)).enumerate() { l[i] = (q ^ fl, p.k[s] >> q & 1 != 0); } if l[0].0 > l[1].0 { l.swap(0, 1); }
    let c = p.side(1 - s).trailing_zeros() as u8; Some(at((p.t != s) as usize, l[0].1 as usize * 2 + l[1].1 as usize, (p.k[1 - s] >> c & 1) as usize, l[0].0 as usize, l[1].0 as usize, (c ^ fl) as usize))
}
fn pos(i: usize) -> Option<Pos> {
    let (c, b, a, x, k, t) = (i & 63, i >> 6 & 63, i >> 12 & 63, i >> 18 & 1, i >> 19 & 3, i >> 21); if a >= b || a == c || b == c { return None; }
    let (mut m, mut d) = ([0u64; 2], [0u64; 2]); for (q, king, s) in [(a, k & 2 != 0, 0), (b, k & 1 != 0, 0), (c, x != 0, 1)] { if king { d[s] |= 1 << q } else { m[s] |= 1 << q } }
    if m[0] & LAST[0] != 0 || m[1] & LAST[1] != 0 { return None; } Some(Pos::new(m, d, t, 0))
}
impl Table {
    pub fn get(&self, p: &Pos) -> Option<i8> { index(p).map(|i| self.v[i]) }
    pub fn load(b: &[u8]) -> Option<Table> { (b.len() == SIZE).then(|| Table { v: b.iter().map(|x| *x as i8).collect() }) }
    // Geriye doğru çözüm: n. turda tam n yarım hamlelik sonuçlar kesinleşir
    pub fn build() -> Table {
        let mut v = vec![0i8; SIZE]; let all: Vec<(usize, Pos)> = (0..SIZE).filter_map(|i| pos(i).map(|p| (i, p))).collect(); let mut l = List::new();
        // alış bir ya da iki taş götürür: sonuç bilinen küçük konumlara düşer
        let small = |q: &Pos, v: &Vec<i8>| -> i32 { if q.side(q.t) == 0 { return -1; } if q.count() == 3 { return v[index(q).unwrap()] as i32; } let mut l = List::new(); let cap = q.moves(&mut l); if l.n == 0 { -1 } else if cap { 2 } else { 0 } };
        for n in 1..127i32 {
            let mut set = vec![];
            for (i, p) in &all {
                if v[*i] != 0 { continue; } p.moves(&mut l); if l.n == 0 { if n == 1 { set.push((*i, -1i8)); } continue; }
                // -1: hemen kaybetti sayılır; değerler 1 fazlasıyla saklanır
                let (mut win, mut lose) = (false, 0); for m in l.iter() { let r = small(&p.apply(*m), &v); if r < 0 && -r < n + 1 { win = true; break; } if r > 0 { lose = lose.max(r); } else { lose = 999; } }
                if win { set.push((*i, (n + 1) as i8)); } else if lose < 999 && lose + 1 <= n + 1 { set.push((*i, -((lose + 1) as i8))); }
            }
            if set.is_empty() && n > 3 { break; } for (i, x) in set { v[i] = x; }
        }
        Table { v }
    }
}
