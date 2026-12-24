// Eğitim verisi: uret <çıktı> <ağ|-> <tablo> <oyun> <düğüm> <tohum>  (4 iş parçacığı)
use dama::{ag::*, ara::*, tablo::*, tahta::*};
use std::{io::Write, sync::{Arc, Mutex}};
pub fn rnd(x: &mut u64) -> u64 { *x ^= *x << 13; *x ^= *x >> 7; *x ^= *x << 17; *x >> 11 }
fn main() {
    let a: Vec<String> = std::env::args().collect(); let games: usize = a[4].parse().unwrap(); let nodes: u64 = a[5].parse().unwrap(); let seed: u64 = a[6].parse().unwrap();
    let f = Arc::new(Mutex::new(std::io::BufWriter::new(std::fs::File::create(&a[1]).unwrap()))); let mut h = vec![];
    for th in 0..4u64 { let (a, f) = (a.clone(), f.clone()); h.push(std::thread::spawn(move || {
        let mut s = Search::new(if a[2] == "-" { None } else { Net::load(&std::fs::read(&a[2]).unwrap()) }, 18); s.tb = Table::load(&std::fs::read(&a[3]).unwrap()); let mut x = (seed * 7919 + th + 1).wrapping_mul(0x9E3779B97F4A7C15) | 1; let mut stat = [0usize; 4];
        for _ in 0..games / 4 {
            let mut p = Pos::start(); let mut past = vec![]; let mut l = List::new(); let k = 6 + rnd(&mut x) % 9; let mut dead = false;
            for _ in 0..k { p.moves(&mut l); if l.n == 0 { dead = true; break; } let m = l.a[rnd(&mut x) as usize % l.n]; past.push(p.key); p = p.apply(m); if p.n == 0 { past.clear(); } }
            if dead { continue; } s.max = nodes; let v = s.think(&p, &past, 60, 1, None); if v.is_empty() || v[0].v.abs() > 350 { continue; }
            let mut rec: Vec<(Pos, i32)> = vec![]; let mut sure = 0; let res; let mut ply = 0;
            loop {
                p.moves(&mut l); if l.n == 0 { res = 2 * p.t as i32 - 1; break; } let cap = l.a[0].hit != 0;
                if !cap && p.lone() || p.n >= 100 || ply > 320 || past.iter().filter(|k| **k == p.key).count() >= 2 { res = 0; break; }
                if p.count() == 3 { let t = s.tb.as_ref().unwrap().get(&p).unwrap() as i32; res = t.signum() * (1 - 2 * p.t as i32); break; }
                let m; let v; if l.n == 1 { m = l.a[0]; v = None; } else { let r = s.think(&p, &past, 60, 1, None); m = r[0].m; v = Some(r[0].v); }
                if let Some(v) = v { if !cap { rec.push((p, v)); } if v.abs() > 2200 { sure += 1; if sure > 5 || v.abs() > MATE { res = v.signum() * (1 - 2 * p.t as i32); break; } } else { sure = 0; } }
                // ara sıra rastgele hamle: çeşitlilik
                let m = if ply < 30 && rnd(&mut x) % 40 == 0 { l.a[rnd(&mut x) as usize % l.n] } else { m };
                past.push(p.key); p = p.apply(m); if p.n == 0 { past.clear(); } ply += 1;
            }
            stat[(res + 1) as usize] += 1; stat[3] += rec.len(); let mut o = Vec::with_capacity(rec.len() * 36);
            for (p, v) in rec { for b in [p.m[0], p.m[1], p.k[0], p.k[1]] { o.extend_from_slice(&b.to_le_bytes()); } o.push(p.t as u8); o.push((res * (1 - 2 * p.t as i32) + 1) as u8); o.extend_from_slice(&(v.clamp(-30000, 30000) as i16).to_le_bytes()); }
            f.lock().unwrap().write_all(&o).unwrap();
        } stat })); }
    let mut t = [0; 4]; for x in h { let s = x.join().unwrap(); for i in 0..4 { t[i] += s[i]; } } println!("siyah {} berabere {} beyaz {} · {} konum", t[0], t[1], t[2], t[3]);
}
