// Ağ eğitimi (Adam, 4 iş parçacığı): egit <çıktı ağ> <tur> <sonuç payı> <veri...>
use dama::{ag::*, tahta::*};
const BATCH: usize = 16384;
struct R { b: [u64; 4], t: u8, r: u8, v: i16 }
#[derive(Clone)]
struct P { w: Vec<f32>, b: Vec<f32>, o: Vec<f32>, c: Vec<f32> }
impl P { fn zero() -> P { P { w: vec![0.; 256 * H], b: vec![0.; H], o: vec![0.; B * 2 * H], c: vec![0.; B] } } fn all(&mut self) -> [&mut Vec<f32>; 4] { [&mut self.w, &mut self.b, &mut self.o, &mut self.c] } }
fn sig(x: f32) -> f32 { 1. / (1. + (-x).exp()) }
fn flip(mut x: u64) -> u64 { x = x >> 1 & 0x5555555555555555 | (x & 0x5555555555555555) << 1; x = x >> 2 & 0x3333333333333333 | (x & 0x3333333333333333) << 2; x >> 4 & 0x0F0F0F0F0F0F0F0F | (x & 0x0F0F0F0F0F0F0F0F) << 4 }
fn run(p: &P, l: &[(usize, bool)], d: &[R], lam: f32, g: Option<&mut P>) -> f64 {
    let mut g = g; let mut e = 0f64;
    for &(i, mir) in l {
        let r = &d[i]; let b = if mir { r.b.map(flip) } else { r.b }; let t = r.t as usize; let mut f = [[0usize; 32]; 2]; let mut n = 0; for (j, x) in b.iter().enumerate() { for q in bits(*x) { for v in 0..2 { f[v][n] = feat(if v == 0 { t } else { 1 - t }, j & 1, j > 1, q); } n += 1; } }
        let mut a = [[0f32; H]; 2]; for v in 0..2 { a[v].copy_from_slice(&p.b); for &x in &f[v][..n] { let w = &p.w[x * H..(x + 1) * H]; for h in 0..H { a[v][h] += w[h]; } } }
        let k = (n - 1) / 4; let o = &p.o[k * 2 * H..(k + 1) * 2 * H]; let mut y = p.c[k]; for v in 0..2 { for h in 0..H { let c = a[v][h].clamp(0., 1.); y += c * c * o[v * H + h]; } }
        let z = sig(y); let t = (1. - lam) * sig(r.v as f32 / SCALE as f32) + lam * r.r as f32 / 2.; let er = z - t; e += (er * er) as f64;
        if let Some(g) = g.as_deref_mut() { let q = er * z * (1. - z); g.c[k] += q; for v in 0..2 { let mut s = [0f32; H]; { let go = &mut g.o[k * 2 * H + v * H..k * 2 * H + (v + 1) * H]; for h in 0..H { let c = a[v][h].clamp(0., 1.); go[h] += q * c * c; s[h] = if a[v][h] > 0. && a[v][h] < 1. { 2. * q * c * o[v * H + h] } else { 0. }; } } for h in 0..H { g.b[h] += s[h]; } for &x in &f[v][..n] { let w = &mut g.w[x * H..(x + 1) * H]; for h in 0..H { w[h] += s[h]; } } } }
    } e
}
fn main() {
    let a: Vec<String> = std::env::args().collect(); let ep: usize = a[2].parse().unwrap(); let lam: f32 = a[3].parse().unwrap(); let mut d = vec![];
    for f in &a[4..] { let b = std::fs::read(f).unwrap(); for r in b.chunks_exact(36) { let u = |i: usize| u64::from_le_bytes(r[i * 8..i * 8 + 8].try_into().unwrap()); let v = i16::from_le_bytes([r[34], r[35]]); let x = R { b: [u(0), u(1), u(2), u(3)], t: r[32], r: r[33], v }; if x.b.iter().any(|x| *x != 0) { d.push(x); } } }
    let val = d.len() / 50; let mut x = 88172645463325252u64; let mut rnd = move || { x ^= x << 13; x ^= x >> 7; x ^= x << 17; x >> 11 }; println!("{} konum", d.len());
    let mut p = P::zero(); for w in p.w.iter_mut() { *w = (rnd() % 20001) as f32 / 10000. * 0.1 - 0.1; } for w in p.b.iter_mut() { *w = 0.2; } for w in p.o.iter_mut() { *w = (rnd() % 20001) as f32 / 10000. * 0.1 - 0.1; }
    let (mut m, mut v) = (P::zero(), P::zero()); let mut step = 0; let mut idx: Vec<usize> = (val..d.len()).collect(); let total = ep * (idx.len() / BATCH); let vl: Vec<(usize, bool)> = (0..val).map(|i| (i, false)).collect();
    for e in 0..ep {
        for i in (1..idx.len()).rev() { let j = rnd() as usize % (i + 1); idx.swap(i, j); } let mut sum = 0.; let mut cnt = 0;
        for b in idx.chunks_exact(BATCH) {
            let l: Vec<(usize, bool)> = b.iter().map(|i| (*i, rnd() & 1 != 0)).collect(); let gs: Vec<(P, f64)> = std::thread::scope(|s| l.chunks(BATCH / 4).map(|c| { let (p, d) = (&p, &d); s.spawn(move || { let mut g = P::zero(); let e = run(p, c, d, lam, Some(&mut g)); (g, e) }) }).collect::<Vec<_>>().into_iter().map(|h| h.join().unwrap()).collect());
            step += 1; let lr = 0.5 * 2e-3 * (1. + (std::f32::consts::PI * step as f32 / total as f32).cos()) + 1e-6; let (c1, c2) = (1. - 0.9f32.powi(step as i32), 1. - 0.999f32.powi(step as i32)); let mut gs = gs; for g in &gs { sum += g.1; } cnt += BATCH;
            let (first, rest) = gs.split_at_mut(1); for o in rest { for (x, y) in first[0].0.all().into_iter().zip(o.0.all()) { for (a, b) in x.iter_mut().zip(y.iter()) { *a += *b; } } }
            for (k, (((pw, gw), mw), vw)) in p.all().into_iter().zip(first[0].0.all()).zip(m.all()).zip(v.all()).enumerate() { let lim = match k { 2 => 1.98f32 * 1., 0 => 1.98, _ => 1e9 }; for i in 0..pw.len() { let g = gw[i] / BATCH as f32; mw[i] = 0.9 * mw[i] + 0.1 * g; vw[i] = 0.999 * vw[i] + 0.001 * g * g; pw[i] = (pw[i] - lr * (mw[i] / c1) / ((vw[i] / c2).sqrt() + 1e-8)).clamp(-lim, lim); } }
        }
        println!("tur {} eğitim {:.6} deneme {:.6}", e + 1, sum / cnt as f64, run(&p, &vl, &d, lam, None) / val as f64);
    }
    let mut o: Vec<u8> = vec![]; let mut q = |l: &[f32], s: f32| for x in l { o.extend_from_slice(&((x * s).round() as i16).to_le_bytes()); }; q(&p.w, QA as f32); q(&p.b, QA as f32); q(&p.o, QB as f32); for x in &p.c { o.extend_from_slice(&((x * (QA * QB) as f32).round() as i32).to_le_bytes()); } std::fs::write(&a[1], o).unwrap();
}
