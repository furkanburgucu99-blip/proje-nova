// Analiz denetimi: insan gibi hata yapan bir oyuncunun hamlelerini uygulamadaki yolla değerlendirir. denetim AĞ TOHUM KAÇ
// satır: konum zar1 zar2 oynanan ilkkayıp sonkayıp deneme | aday:değer ... (ilk aday öneri)
use motor::*;
fn main() {
    let a: Vec<String> = std::env::args().collect(); let mut e = Engine::load(&std::fs::read(&a[1]).unwrap());
    let mut x: u64 = a[2].parse::<u64>().unwrap().wrapping_mul(0x9E3779B97F4A7C15) | 1; let count: u32 = a[3].parse().unwrap();
    let mut r = |n: u64| { x ^= x << 13; x ^= x >> 7; x ^= x << 17; (x >> 20) % n };
    let w = Worth { win2: 2.0, lose2: 2.0 }; let start = Pos::new([0,-2,0,0,0,0,5,0,3,0,0,0,-5,5,0,0,0,-3,0,-5,0,0,0,0,2,0]);
    let show = |q: &Pos| q.p.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(","); let mut s = start; let mut n = 0;
    while n < count {
        let (d1, d2) = (r(6) as u8 + 1, r(6) as u8 + 1); let l = e.rank(&s, d1, d2, 0, 5, w, None);
        // oyuncu: çoğu zaman iyi hamle, arada makul görünen kötü hamle
        let z: Vec<f64> = l.iter().map(|c| ((c.v - l[0].v) as f64 / 0.05).exp()).collect(); let t: f64 = z.iter().sum(); let mut u = r(1 << 30) as f64 / (1u64 << 30) as f64 * t; let mut k = 0; while k + 1 < l.len() && u > z[k] { u -= z[k]; k += 1 }
        let q = l[k].q;
        if l.len() > 2 && l[0].v - l[l.len() - 1].v > 0.02 && r(5) == 0 {
            let mut c = e.rank(&s, d1, d2, 2, 5, w, Some(&q)); let first = c[0].v - c.iter().find(|c| c.q == q).unwrap().v; let mut loss = first; let mut tries = 0;
            if first >= 0.02 && first <= 0.6 { // index.html içindeki Deep.check ile aynı
                let dep = c[0].depth; let top = c[0].v; let mut m: Vec<(Pos, f64, f64, u32, f64, f64)> = c.iter().filter(|c| c.depth == dep && top - c.v < 0.1).take(3).filter(|c| c.q != q).map(|c| (c.q, 0., 0., 0, 0., 0.)).collect(); m.push((q, 0., 0., 0, 0., 0.));
                let mine = m.len() - 1; let mut live: Vec<usize> = (0..m.len()).collect();
                while live.len() > 1 && m[live[0]].3 < 648 {
                    for &i in &live { let f = m[i].0.flip(); for j in m[i].3..m[i].3 + 36 { let v = w.of(&turn(&e.trial(&f, j, 7, 9, w))) as f64; m[i].1 += v; m[i].2 += v * v } m[i].3 += 36; let n = m[i].3 as f64; m[i].4 = m[i].1 / n; m[i].5 = ((m[i].2 / n - m[i].4 * m[i].4).max(0.) / n).sqrt() }
                    if m[live[0]].3 < 144 { continue }
                    let b = *live.iter().max_by(|&&i, &&j| m[i].4.partial_cmp(&m[j].4).unwrap()).unwrap(); let sure = |i: usize| m[b].4 - m[i].4 > 3.3 * m[b].5.hypot(m[i].5);
                    if live.iter().all(|&i| i == b || sure(i)) && m[b].5 < 0.008 { break }
                    live = live.iter().cloned().filter(|&i| i == b || i == mine || !sure(i)).collect();
                }
                tries = m.iter().map(|v| v.3).max().unwrap();
                for v in &m { let k = c.iter_mut().find(|c| c.q == v.0).unwrap(); k.v = v.4 as f32; k.depth = 9 }
                c.sort_by(|a, b| b.depth.cmp(&a.depth).then(b.v.partial_cmp(&a.v).unwrap())); loss = c[0].v - c.iter().find(|c| c.q == q).unwrap().v;
            }
            println!("{} {d1} {d2} {} {first:.4} {:.4} {tries} | {}", show(&s), show(&q), loss.max(0.), c.iter().take(5).map(|c| format!("{}:{:.4}", show(&c.q), c.v)).collect::<Vec<_>>().join(" ")); n += 1;
        }
        s = if q.x == 15 { start } else { q.flip() };
    }
}
