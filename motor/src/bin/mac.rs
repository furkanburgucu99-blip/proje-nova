// GNU Backgammon'a karşı para oyunu (küpsüz, 1/2/3 puan), zar şansı çıkarılmış. mac AĞ TOHUM SANİYE DERİNLİK ADAY GNUKAT
// AĞ2 verilirse GNU yerine iki ağ birbirine karşı: mac AĞ TOHUM SANİYE DERİNLİK ADAY AĞ2 DERİNLİK2
use motor::*; use std::io::*; use std::process::*; use std::time::Instant;
fn main() {
    let a: Vec<String> = std::env::args().collect(); let load = |p: &str| Engine::load(&std::fs::read(p).unwrap()); let mut e = load(&a[1]); let mut lk = load(&a[1]);
    let mut x: u64 = a[2].parse::<u64>().unwrap().wrapping_mul(0x9E3779B97F4A7C15) | 1; let lim: f64 = a[3].parse().unwrap(); let depth: u32 = a[4].parse().unwrap(); let keep: usize = a[5].parse().unwrap();
    let mut die = || { x ^= x << 13; x ^= x >> 7; x ^= x << 17; ((x >> 24) % 6 + 1) as u8 };
    let w = Worth { win2: 2.0, lose2: 2.0 }; let start = Pos::new([0,-2,0,0,0,0,5,0,3,0,0,0,-5,5,0,0,0,-3,0,-5,0,0,0,0,2,0]);
    let ply = a[6].parse::<u32>(); let mut other = if ply.is_err() { Some((load(&a[6]), a[7].parse::<u32>().unwrap())) } else { None };
    let base = format!("{}/tavla{}", std::env::temp_dir().display(), std::process::id()); let (pi, po) = (format!("{base}i"), format!("{base}o"));
    let mut pipe = None; let mut child = None;
    if other.is_none() {
        for p in [&pi, &po] { Command::new("mkfifo").arg(p).status().unwrap(); }
        child = Some(Command::new("/usr/games/gnubg").args(["-t", "-q", "-p", "egitim/gnu.py"]).env("FI", &pi).env("FO", &po).env("PLY", &a[6]).stdout(Stdio::null()).stderr(Stdio::null()).spawn().unwrap());
        let i = std::fs::File::create(&pi).unwrap(); let o = BufReader::new(std::fs::File::open(&po).unwrap()); pipe = Some((i, o));
    }
    let t = Instant::now(); let (mut n, mut raw, mut sum, mut sq) = (0f64, 0f64, 0f64, 0f64); let mut tm = [0f64; 2]; let mut mv = [0u32; 2]; let mut buf = Vec::new();
    while t.elapsed().as_secs_f64() < lim {
        let mut s = start; let mut us = n as u64 % 2 == 0; let mut luck = 0f64; let mut first = true;
        let res = loop {
            let (d1, d2) = loop { let d = (die(), die()); if !first || d.0 != d.1 { break d } };
            // şans: atılan zarın en iyi sonucu eksi bütün zarların ortalaması
            let mut mean = 0f64; let mut got = 0f64; let mut tot = 0f64;
            for i in 1..=6u8 { for j in i..=6 { if first && i == j { continue } let k = if i == j { 1.0 } else { 2.0 }; plays(&s, i, j, &mut buf);
                let v = buf.iter().map(|q| w.of(&turn(&lk.net(&q.flip())))).fold(f32::MIN, f32::max) as f64; mean += k * v; tot += k; if (i, j) == (d1.min(d2), d1.max(d2)) { got = v } } }
            luck += (got - mean / tot) * if us { 1.0 } else { -1.0 }; first = false;
            let q0 = Instant::now(); plays(&s, d1, d2, &mut buf);
            let q = if buf.len() == 1 { buf[0] } else if us { e.rank(&s, d1, d2, depth, keep, w, None)[0].q }
                else if let Some((o, d)) = &mut other { o.rank(&s, d1, d2, *d, keep, w, None)[0].q }
                else { let (i, o) = pipe.as_mut().unwrap(); writeln!(i, "{} {} {}", s.p.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(","), d1, d2).unwrap();
                    let mut l = String::new(); o.read_line(&mut l).unwrap(); let v: Vec<i8> = l.trim().split(',').map(|v| v.parse().unwrap()).collect(); let q = Pos::new(v.try_into().unwrap()); assert!(buf.contains(&q), "illegal {l}"); q };
            tm[!us as usize] += q0.elapsed().as_secs_f64(); mv[!us as usize] += 1;
            if q.x == 15 { let v = if q.o > 0 { 1.0 } else if q.p[19..].iter().any(|&v| v < 0) || q.p[0] < 0 { 2.0 } else { 2.0 }; break if us { v } else { -v } }
            s = q.flip(); us = !us;
        };
        n += 1.0; raw += res; let v = res - luck; sum += v; sq += v * v;
    }
    println!("N {n} {sum} {sq} {raw} ms {:.0} {:.0}", tm[0] / mv[0] as f64 * 1e3, tm[1] / mv[1] as f64 * 1e3);
    drop(pipe); if let Some(mut c) = child { let _ = c.wait(); let _ = std::fs::remove_file(pi); let _ = std::fs::remove_file(po); }
}
