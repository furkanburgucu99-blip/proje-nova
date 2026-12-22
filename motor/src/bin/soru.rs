// Soru bankası adayları: cevabı net, uzun denemeyle doğrulanmış konumlar. soru AĞ TOHUM SANİYE KONU_BAŞINA
// satır (denetim ile aynı biçim): konum zar1 zar2 en_iyi_yanlış fark 0 deneme konu | aday:değer:hata:6 olasılık ...
use motor::*; use std::{collections::HashMap, time::Instant};
fn topic(s: &Pos, l: &[Cand], rolls: u32) -> &'static str {
    let m = s.p.iter().rposition(|&v| v > 0).unwrap_or(0); let h = 25 - s.p.iter().position(|&v| v < 0).unwrap_or(25);
    if m + h <= 25 { return if m <= 6 { "toplama" } else { "yaris" } }
    if s.p[25] > 0 { return "giris" } if m <= 6 { return "temasli" } if rolls <= 5 { return "acilis" }
    if l.iter().any(|c| c.q.p[0] < s.p[0]) { return "kirma" }
    if (19..25).any(|r| s.p[r] > 0) { "arka" } else { "kapi" }
}
fn main() {
    let a: Vec<String> = std::env::args().collect(); let mut e = Engine::load(&std::fs::read(&a[1]).unwrap());
    let mut x: u64 = a[2].parse::<u64>().unwrap().wrapping_mul(0x9E3779B97F4A7C15) | 1; let lim: f64 = a[3].parse().unwrap(); let quota: u32 = a[4].parse().unwrap(); let t0 = Instant::now();
    let mut r = |n: u64| { x ^= x << 13; x ^= x >> 7; x ^= x << 17; (x >> 20) % n };
    let w = Worth { win2: 2.0365, lose2: 2.0365 }; let start = Pos::new([0,-2,0,0,0,0,5,0,3,0,0,0,-5,5,0,0,0,-3,0,-5,0,0,0,0,2,0]);
    let show = |q: &Pos| q.p.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(","); let mut s = start; let mut rolls = 1; let mut have: HashMap<&str, u32> = HashMap::new(); let mut last = 0;
    while t0.elapsed().as_secs_f64() < lim {
        let (d1, d2) = (r(6) as u8 + 1, r(6) as u8 + 1); if rolls == 1 && d1 == d2 { continue }
        let l = e.rank(&s, d1, d2, 0, 5, w, None); let k = topic(&s, &l, rolls); let full = have.get(k).cloned().unwrap_or(0) >= quota;
        if !full && l.len() > 3 && s.x < 12 && rolls > last + 3 && l[0].v - l[l.len() - 1].v > 0.08 && r(3) == 0 {
            let c = e.rank(&s, d1, d2, 2, 5, w, None);
            if c[0].v - c[1].v >= 0.035 && c[0].v.abs() < 1.2 && c[0].depth == c[1].depth {
                let m: Vec<(Pos, f64, f64, [f64; 6])> = c.iter().filter(|q| q.depth == c[0].depth && c[0].v - q.v < 0.35).take(4).map(|c| {
                    let (mut v, mut z, mut p) = (0f64, 0f64, [0f64; 6]); let n = 216; for j in 0..n { let t = turn(&e.trial(&c.q.flip(), j, 7, 9, w)); let u = w.of(&t) as f64; v += u; z += u * u; for i in 0..6 { p[i] += t[i] as f64 / n as f64 } }
                    let n = n as f64; (c.q, v / n, ((z / n - v / n * v / n).max(0.) / n).sqrt(), p) }).collect();
                let second = m[1..].iter().map(|v| v.1).fold(f64::MIN, f64::max); let se = m.iter().map(|v| v.2).fold(0., f64::max);
                if m.len() > 1 && m[0].1 - second > 0.03 && m[0].1 - second > 4.0 * 1.42 * se {
                    let wrong = l.iter().find(|q| q.q != m[0].0).unwrap().q; // ilk bakışta en çekici yanlış
                    println!("{} {d1} {d2} {} {:.4} 0 216 {k} | {}", show(&s), show(&wrong), m[0].1 - second, m.iter().map(|v| format!("{}:{:.4}:{:.4}:{}", show(&v.0), v.1, v.2, v.3.map(|p| format!("{p:.4}")).join(";"))).collect::<Vec<_>>().join(" "));
                    *have.entry(k).or_default() += 1; last = rolls;
                }
            }
        }
        let mut k = 0; if l.len() > 1 && r(4) == 0 && l[0].v - l[1].v < 0.08 { k = 1 } let q = l[k].q; if q.x == 15 { s = start; rolls = 1; last = 0 } else { s = q.flip(); rolls += 1 }
    }
    eprintln!("{have:?}");
}
