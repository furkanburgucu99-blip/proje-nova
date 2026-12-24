// İki ağın maçı: mac <ağ A|-> <ağ B|-> <tablo> <açılış sayısı> <hamle başına ms> <tohum>. Her açılış renk değişerek iki kez oynanır.
use dama::{ag::*, ara::*, tablo::*, tahta::*};
fn now() -> f64 { std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs_f64() * 1000. }
fn rnd(x: &mut u64) -> u64 { *x ^= *x << 13; *x ^= *x >> 7; *x ^= *x << 17; *x >> 11 }
fn main() {
    let a: Vec<String> = std::env::args().collect(); let n: usize = a[4].parse().unwrap(); let ms: f64 = a[5].parse().unwrap(); let seed: u64 = a[6].parse().unwrap(); let mut h = vec![];
    for th in 0..4u64 { let a = a.clone(); h.push(std::thread::spawn(move || {
        let mut s: Vec<Search> = [&a[1], &a[2]].iter().map(|f| { let mut s = Search::new(if *f == "-" { None } else { Net::load(&std::fs::read(f).unwrap()) }, 18); s.tb = Table::load(&std::fs::read(&a[3]).unwrap()); s }).collect(); for i in 0..2 { if let Some(z) = a.get(7 + i) { for (j, v) in z.split(',').enumerate() { if let Ok(v) = v.parse() { s[i].z[j] = v; } } } } let mut x = (seed * 104729 + th + 1).wrapping_mul(0x9E3779B97F4A7C15) | 1; let mut r = [0usize; 3]; let mut dep = [(0i64, 0i64, 0u64); 2];
        for _ in 0..n / 4 {
            let mut p0; let mut l = List::new(); loop { p0 = Pos::start(); for _ in 0..8 { p0.moves(&mut l); let m = l.a[rnd(&mut x) as usize % l.n]; p0 = p0.apply(m); } s[0].max = 30000; s[0].clock = None; let v = s[0].think(&p0, &[], 40, 1, None); if !v.is_empty() && v[0].v.abs() < 120 { break; } }
            for w in 0..2 { // w: A'nın rengi
                let mut p = p0; let mut past: Vec<u64> = vec![]; for q in s.iter_mut() { q.clear(); q.max = u64::MAX; }
                let res = loop {
                    p.moves(&mut l); if l.n == 0 { break 1 - p.t as i32 * 2 - 0 == -1 && w == 0 || p.t == 0 && w == 1; } // sıradaki kaybetti: A siyahsa beyazın kaybı A'nın kazancı
                    if l.a[0].hit == 0 && p.lone() || p.n >= 100 || past.iter().filter(|k| **k == p.key).count() >= 2 { r[1] += 1; r[2] = r[2].wrapping_sub(1); break false; }
                    let who = if p.t == w { 0 } else { 1 }; let m = if l.n == 1 { l.a[0] } else { s[who].clock = Some((now, now() + ms)); let v = s[who].think(&p, &past, 60, 1, None); dep[who].0 += v[0].d as i64; dep[who].1 += 1; dep[who].2 += s[who].nodes; v[0].m };
                    past.push(p.key); p = p.apply(m); if p.n == 0 { past.clear(); }
                }; if res { r[0] += 1 } else { r[2] = r[2].wrapping_add(1) }
            }
        } (r, dep) })); }
    let mut r = [0; 3]; let mut d = [(0, 0, 0u64); 2]; for x in h { let (q, e) = x.join().unwrap(); for i in 0..3 { r[i] += q[i]; } for i in 0..2 { d[i].0 += e[i].0; d[i].1 += e[i].1; d[i].2 += e[i].2; } }
    let t = (r[0] + r[1] + r[2]) as f64; let s = (r[0] as f64 + r[1] as f64 / 2.) / t; let elo = |s: f64| -400. * (1. / s.clamp(0.001, 0.999) - 1.).log10(); let se = ((r[0] as f64 * (1. - s).powi(2) + r[1] as f64 * (0.5 - s).powi(2) + r[2] as f64 * s * s) / t / t).sqrt();
    println!("A: {} galibiyet, {} berabere, {} yenilgi = %{:.1}, elo {:+.0} [{:+.0} {:+.0}] · derinlik {:.1}/{:.1} · bin düğüm/hamle {}/{}", r[0], r[1], r[2], 100. * s, elo(s), elo(s - 1.96 * se), elo(s + 1.96 * se), d[0].0 as f64 / d[0].1 as f64, d[1].0 as f64 / d[1].1 as f64, d[0].2 / d[0].1 as u64 / 1000, d[1].2 / d[1].1 as u64 / 1000);
}
