// Arama: yinelemeli derinleşen alfa-beta (PVS), konum tablosu, zorunlu alışların sonuna kadar izlenmesi.
use crate::{ag::*, tablo::Table, tahta::*};
pub const WIN: i32 = 30000;
pub const MATE: i32 = 29000;
const PLY: usize = 128;

#[derive(Clone, Copy, Default)]
struct Slot { key: u32, tag: u16, v: i16, d: i8, f: u8, age: u8 }
pub struct Search {
    pub net: Option<Net>, pub tb: Option<Table>, tt: Vec<Slot>, age: u8, hist: Vec<[i32; 4096]>, kill: [[u16; 2]; PLY + 2], acc: Vec<Acc>, path: Vec<u64>, pub nodes: u64, pub max: u64, pub clock: Option<(fn() -> f64, f64)>, stop: bool, pub z: [i32; 8], red: [[i32; 64]; 32],
}
#[derive(Clone, Debug)]
pub struct Line { pub m: Move, pub v: i32, pub d: i32, pub pv: Vec<Move> }
impl Search {
    pub fn new(net: Option<Net>, bits: u32) -> Self {
        let mut red = [[0; 64]; 32]; for d in 1..32 { for m in 1..64 { red[d][m] = (0.4 + (d as f64).ln() * (m as f64).ln() / 2.2) as i32; } }
        Search { net, tb: None, tt: vec![Slot::default(); 1 << bits], age: 0, hist: vec![[0; 4096]; 2], kill: [[0; 2]; PLY + 2], acc: vec![Acc([[0; H]; 2]); PLY + 2], path: vec![], nodes: 0, max: u64::MAX, clock: None, stop: false, z: [1, 45, 15, 160, 5, 3, 22, 3], red }
    }
    pub fn clear(&mut self) { self.tt.fill(Slot::default()); for h in &mut self.hist { h.fill(0); } }
    fn eval(&self, p: &Pos, ply: usize) -> i32 { let v = match &self.net { Some(n) => n.out(&self.acc[ply], p), None => plain(p) }; (v * (200 - p.n as i32) / 200).clamp(-MATE + 1000, MATE - 1000) }
    pub fn still(&mut self, p: &Pos) -> i32 { if let Some(n) = &self.net { self.acc[0] = n.full(p); } self.eval(p, 0) }
    fn go(&mut self, p: &Pos, m: Move, ply: usize) -> Pos { let q = p.apply(m); if let Some(n) = &self.net { self.acc[ply + 1] = n.next(&self.acc[ply], p, m); } q }
    fn drawn(&self, p: &Pos) -> bool { if p.n >= 100 { return true; } let l = self.path.len(); let mut i = 2; while i <= p.n as usize && i <= l { if self.path[l - i] == p.key { return true; } i += 2; } false }
    // path: konumun kendisi hariç önceki konumlar
    fn node(&mut self, p: &Pos, mut a: i32, mut b: i32, mut d: i32, ply: usize, pv: &mut Vec<Move>) -> i32 {
        pv.clear(); let wide = b - a > 1;
        self.nodes += 1; if self.nodes & 2047 == 0 { if self.nodes >= self.max { self.stop = true; } else if let Some((now, end)) = self.clock { if now() >= end { self.stop = true; } } } if self.stop { return 0; }
        if p.side(p.t) == 0 { return -WIN + ply as i32; }
        if self.drawn(p) { return 0; }
        let mut l = List::new(); let cap = p.moves(&mut l); if l.n == 0 { return -WIN + ply as i32; }
        if !cap && p.lone() { return 0; }
        if ply >= PLY - 1 { return self.eval(p, ply); }
        a = a.max(-WIN + ply as i32); b = b.min(WIN - ply as i32 - 1); if a >= b { return a; }
        if let Some(t) = &self.tb { if p.count() <= 3 { if let Some(v) = t.get(p) { return if v == 0 { 0 } else if v > 0 { WIN - ply as i32 - (v as i32 - 1) } else { -WIN + ply as i32 - (v as i32 + 1) }; } } }
        // zorunlu tek cevap derinlik harcamaz; alış varken değerlendirme yapılmaz
        let danger = !cap && p.threat(1 - p.t);
        if cap && l.n == 1 && self.z[6] != 0 { d += 1; } if d <= 0 { if cap { d = 0; } else if danger && d > -self.z[0] { d = d.min(0); } else { return self.eval(p, ply); } }
        let i = (p.key as usize) & (self.tt.len() - 1); let k = (p.key >> 32) as u32; let s = self.tt[i]; let mut tag = 0;
        if s.f != 0 && s.key == k {
            tag = s.tag; let v = s.v as i32; let v = if v > MATE { v - ply as i32 } else if v < -MATE { v + ply as i32 } else { v };
            if s.d as i32 >= d && !wide && p.n < 80 && (s.f == 3 || s.f == 1 && v >= b || s.f == 2 && v <= a) { return v; }
        }
        let quiet = !cap && !danger; let ev = if quiet { self.eval(p, ply) } else { 0 };
        if quiet && !wide && a.abs() < MATE - 2000 {
            if d <= 5 && ev - self.z[1] * d - self.z[2] >= b { return ev; }
            if d <= 2 && ev + self.z[3] * d <= a { let v = self.node(p, a, b, 0, ply, pv); if v <= a { return v; } pv.clear(); }
        }
        if tag == 0 && d >= 6 { d -= 1; }
        let t = p.t; let mut sc = [0i32; 128];
        for (j, m) in l.iter().enumerate() {
            let g = m.tag(); let c = (m.from as usize) << 6 | m.to as usize;
            sc[j] = if g == tag { 1 << 30 } else if cap { 1000 * (m.hit & p.k[1 - t]).count_ones() as i32 + (LAST[t] >> m.to & 1) as i32 * 500 } else if p.m[t] >> m.from & 1 != 0 && LAST[t] >> m.to & 1 != 0 { 1 << 28 } else if g == self.kill[ply][0] { 1 << 27 } else if g == self.kill[ply][1] { 1 << 26 } else { self.hist[t][c] };
        }
        let mut best = -WIN; let mut bm = Move::default(); let old = a; let mut kid = Vec::new(); self.path.push(p.key); let mut tried = [0usize; 64]; let mut nt = 0;
        for j in 0..l.n {
            let mut x = j; for y in j + 1..l.n { if sc[y] > sc[x] { x = y; } } l.a.swap(j, x); sc.swap(j, x); let m = l.a[j]; let c = (m.from as usize) << 6 | m.to as usize;
            let prom = p.m[t] >> m.from & 1 != 0 && LAST[t] >> m.to & 1 != 0;
            if quiet && !wide && best > -MATE && !prom && d <= 4 && j as i32 > self.z[4] + self.z[5] * d * d { break; }
            let q = self.go(p, m, ply); let nd = d - 1; let mut v;
            if j == 0 { v = -self.node(&q, -b, -a, nd, ply + 1, &mut kid); }
            else {
                let mut r = 0; if d >= 3 && !cap && !prom && j >= 2 { r = self.red[(d as usize).min(31)][j.min(63)] * self.z[7] / 3; if wide { r -= 1; } if danger { r -= 1; } if q.threat(q.t) { r -= 1; } if q.threat(t) { r -= 1; } if sc[j] > 1 << 25 { r -= 1; } r = r.clamp(0, nd - 1); }
                v = -self.node(&q, -a - 1, -a, nd - r, ply + 1, &mut kid);
                if v > a && r > 0 { v = -self.node(&q, -a - 1, -a, nd, ply + 1, &mut kid); }
                if v > a && v < b { v = -self.node(&q, -b, -a, nd, ply + 1, &mut kid); }
            }
            if self.stop { self.path.pop(); return 0; }
            if v > best { best = v; bm = m; if v > a { a = v; pv.clear(); pv.push(m); pv.extend_from_slice(&kid); } }
            if a >= b {
                if !cap { let g = m.tag(); if self.kill[ply][0] != g { self.kill[ply][1] = self.kill[ply][0]; self.kill[ply][0] = g; } let e = (d * d).clamp(1, 400); let h = &mut self.hist[t]; h[c] += 32 * e - h[c] * e / 512; for &o in &tried[..nt] { h[o] -= 32 * e + h[o] * e / 512; } }
                break;
            }
            if nt < 64 { tried[nt] = c; nt += 1; }
        }
        self.path.pop(); let v = if best > MATE { best + ply as i32 } else if best < -MATE { best - ply as i32 } else { best };
        let s = &mut self.tt[i]; if s.key != k || s.age != self.age || d + 3 >= s.d as i32 || best >= b { *s = Slot { key: k, tag: if best > old || s.key != k { bm.tag() } else { s.tag }, v: v as i16, d: d.clamp(-5, 120) as i8, f: if best >= b { 1 } else if best > old { 3 } else { 2 }, age: self.age }; }
        best
    }
    // En iyi `count` hamle, tam puanlarıyla. only: yalnız bu hamle ölçülür.
    pub fn think(&mut self, p: &Pos, past: &[u64], depth: i32, count: usize, only: Option<Move>) -> Vec<Line> {
        let mut l = List::new(); p.moves(&mut l); if let Some(m) = only { l.a[0] = m; l.n = 1; }
        self.stop = false; self.nodes = 0; self.age = self.age.wrapping_add(1); self.kill = [[0; 2]; PLY + 2]; for h in &mut self.hist { for x in h.iter_mut() { *x /= 4; } }
        self.path = past.to_vec(); if let Some(n) = &self.net { self.acc[0] = n.full(p); }
        let mut r: Vec<Line> = l.iter().map(|m| Line { m: *m, v: -WIN, d: 0, pv: vec![*m] }).collect(); let mut done = r.clone(); let k = count.min(r.len()); if k == 0 { return r; }
        for d in 1..=depth {
            let mut lines: Vec<Line> = vec![]; // bu derinlikte kesinleşenler
            for i in 0..r.len() {
                let m = r[i].m; let q = self.go(p, m, 0); self.path.push(p.key); let mut pv = Vec::new();
                let floor = if lines.len() < k { -WIN } else { lines[k - 1].v }; let guess = r[i].v; let mut v;
                if lines.len() < k {
                    let mut w = 25; if d < 5 || guess.abs() > MATE - 2000 { w = 2 * WIN; }
                    loop { let (lo, hi) = ((guess - w).max(-WIN), (guess + w).min(WIN)); v = -self.node(&q, -hi, -lo, d - 1, 1, &mut pv); if self.stop || (v > lo || lo == -WIN) && (v < hi || hi == WIN) { break; } w *= 4; }
                } else { v = -self.node(&q, -floor - 1, -floor, d - 1, 1, &mut pv); if v > floor && !self.stop { v = -self.node(&q, -WIN, -floor, d - 1, 1, &mut pv); } }
                self.path.pop(); if self.stop { break; }
                if lines.len() < k || v > floor { pv.insert(0, m); let at = lines.iter().position(|x| x.v < v).unwrap_or(lines.len()); lines.insert(at, Line { m, v, d, pv }); if lines.len() > k { lines.truncate(k); } }
            }
            if self.stop { // yarım derinlik: yalnız ilk hamle bittiyse ve tek hat isteniyorsa kullanılır
                if k == 1 && !lines.is_empty() && lines[0].m != done[0].m { let x = lines.remove(0); done.retain(|y| y.m != x.m); done.insert(0, x); }
                break;
            }
            let rest: Vec<Line> = r.iter().filter(|x| !lines.iter().any(|y| y.m == x.m)).cloned().collect(); lines.extend(rest); r = lines; done = r.clone();
            if k == 1 && r[0].v.abs() > MATE && WIN - r[0].v.abs() <= d { break; }
            if r.len() == 1 && only.is_none() && d >= 8 { break; }
        }
        done
    }
}
