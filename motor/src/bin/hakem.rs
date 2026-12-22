// Hakem: rastgele oyun konumlarında adayları oyun sonuna dek oynatarak (dış ölçüt) yöntemlerin kaybını ölçer.
// hakem HAKEM_AĞI ESKİ_AĞ TOHUM SANİYE   satır: yöntem başına kayıp
use motor::*; use std::time::Instant;
fn main() {
    let a: Vec<String> = std::env::args().collect(); let load = |p: &str| Engine::load(&std::fs::read(p).unwrap()); let mut e = load(&a[1]); let mut old = load(&a[2]);
    let mut x: u64 = a[3].parse::<u64>().unwrap().wrapping_mul(0x9E3779B97F4A7C15) | 1; let lim: f64 = a[4].parse().unwrap(); let t0 = Instant::now();
    let mut r = |n: u64| { x ^= x << 13; x ^= x >> 7; x ^= x << 17; (x >> 20) % n };
    let w = Worth { win2: 2.0, lose2: 2.0 }; let start = Pos::new([0,-2,0,0,0,0,5,0,3,0,0,0,-5,5,0,0,0,-3,0,-5,0,0,0,0,2,0]);
    let roll = |e: &mut Engine, q: &Pos, n: u32, seed: u32, plies: u32| { let (mut s, mut z) = (0f64, 0f64); for i in 0..n { let v = w.of(&turn(&e.trial(&q.flip(), i, seed, plies, w))) as f64; s += v; z += v * v } let m = s / n as f64; (m, ((z / n as f64 - m * m) / n as f64).sqrt()) };
    let mut s = start; let (mut n, mut sum) = (0u32, [0f64; 5]); let mut noise = 0f64; let mut diff = 0u32;
    while t0.elapsed().as_secs_f64() < lim {
        let (d1, d2) = (r(6) as u8 + 1, r(6) as u8 + 1); let l = e.rank(&s, d1, d2, 0, 5, w, None);
        if l.len() > 2 && r(8) == 0 {
            let l1 = e.rank(&s, d1, d2, 1, 5, w, None); let l2 = e.rank(&s, d1, d2, 2, 5, w, None); let o = old.rank(&s, d1, d2, 2, 5, w, None)[0].q;
            // derin kontrol: telefondaki gibi ilk üç aday, 9 yarı hamle
            let top: Vec<Pos> = l2.iter().filter(|c| c.depth == l2[0].depth && l2[0].v - c.v < 0.1).take(3).map(|c| c.q).collect();
            let deep = if top.len() < 2 { top[0] } else { let v: Vec<f64> = top.iter().map(|q| roll(&mut e, q, 360, 7, 9).0).collect(); top[(0..top.len()).max_by(|&i, &j| v[i].partial_cmp(&v[j]).unwrap()).unwrap()] };
            let picks = [o, l[0].q, l1[0].q, l2[0].q, deep]; let mut set: Vec<Pos> = Vec::new(); for q in picks { if !set.contains(&q) { set.push(q) } }
            n += 1;
            if set.len() > 1 { diff += 1; let v: Vec<(f64, f64)> = set.iter().map(|q| roll(&mut e, q, 216, 99, 0)).collect(); let best = v.iter().map(|v| v.0).fold(f64::MIN, f64::max); noise += v[0].1;
                for (k, q) in picks.iter().enumerate() { sum[k] += best - v[set.iter().position(|s| s == q).unwrap()].0 } }
        }
        let q = l[if r(10) == 0 { r(l.len().min(4) as u64) as usize } else { 0 }].q; s = if q.x == 15 { start } else { q.flip() };
    }
    println!("H {n} {diff} {} {:.4}", sum.map(|v| format!("{v:.5}")).join(" "), noise / diff.max(1) as f64);
}
