// Kendi kendine oyunlardan konum üretir ve her derinliğin seçimini yazar (GNU Backgammon ile karşılaştırmak için).
use motor::*; use std::time::Instant;
fn main() {
    let a: Vec<String> = std::env::args().collect(); let n: usize = a[1].parse().unwrap(); let mut x: u64 = a[2].parse::<u64>().unwrap() * 7919 + 12345;
    let mut die = || { x ^= x << 13; x ^= x >> 7; x ^= x << 17; ((x >> 24) % 6 + 1) as u8 };
    let w = Worth { win2: 2.0, lose2: 2.0 }; let mut e = Engine::new();
    let start = Pos::new([0,-2,0,0,0,0,5,0,3,0,0,0,-5,5,0,0,0,-3,0,-5,0,0,0,0,2,0]);
    let mut s = start; let mut t = [0f64; 3]; let mut k = 0;
    let show = |q: &Pos| q.p.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(",");
    while k < n {
        let (d1, d2) = (die(), die()); let l0 = e.rank(&s, d1, d2, 0, 5, w, None);
        if l0.len() > 1 && die() < 3 {
            print!("{} {} {}", show(&s), d1, d2);
            for d in 0..3 { let q = Instant::now(); let l = e.rank(&s, d1, d2, d, 5, w, None); t[d as usize] += q.elapsed().as_secs_f64(); print!(" {} {:.5}", show(&l[0].q), l[0].v) }
            println!(" {}", l0.iter().take(6).map(|c| show(&c.q)).collect::<Vec<_>>().join(" ")); k += 1;
        }
        let q = l0[0].q; s = if q.x == 15 { start } else { q.flip() };
    }
    eprintln!("ms per decision, depth 0/1/2: {:.2} {:.1} {:.0} evals {}", t[0] / n as f64 * 1e3, t[1] / n as f64 * 1e3, t[2] / n as f64 * 1e3, e.evals);
}
