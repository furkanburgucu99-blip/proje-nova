// Eğitim verisi: kendi kendine oyun. uret AĞ TOHUM SANİYE ÇIKTI [LAMBDA] | uret AĞ TOHUM 0 - check
// Etiket = konumun bir zar ileri bakılmış değeri + oyunun devamındaki konumlarda aynı bakışın ağa yaptığı düzeltmeler (λ ile azalarak).
// Zar şansı etikete girmez: her adımda yalnız (ileri bakılmış değer - ağın değeri) eklenir. Rastgele hamlede zincir kesilir.
use motor::*; use std::{io::Write, time::Instant, collections::HashMap};
#[link(name = "ob")] extern "C" { fn scipy_cblas_sgemm64_(o: i32, ta: i32, tb: i32, m: i64, n: i64, k: i64, al: f32, a: *const f32, lda: i64, b: *const f32, ldb: i64, be: f32, c: *mut f32, ldc: i64); }
fn batch(net: &Net, l: &[(usize, Pos)], out: &mut [P6]) {
    for l in l.chunks(256) {
        let m = net.h[0]; let mut a = vec![0f32; l.len() * m]; let mut x = [(0usize, 0f32); 64];
        for (r, (_, s)) in a.chunks_mut(m).zip(l) { r.copy_from_slice(&net.b[0]); let (_, n) = feats(s, &mut x); for &(j, v) in &x[..n] { for (y, w) in r.iter_mut().zip(&net.w[0][j * m..][..m]) { *y += w * v } } }
        for k in 1..4 { net.act(&mut a); let (n, m) = (net.h[k - 1], net.h[k]); let mut c = Vec::with_capacity(l.len() * m); for _ in l { c.extend_from_slice(&net.b[k]) }
            unsafe { scipy_cblas_sgemm64_(101, 111, 111, l.len() as i64, m as i64, n as i64, 1.0, a.as_ptr(), n as i64, net.w[k].as_ptr(), m as i64, 1.0, c.as_mut_ptr(), m as i64) } a = c }
        for (o, (i, s)) in a.chunks(6).zip(l) { let m = o.iter().cloned().fold(f32::MIN, f32::max); let mut r: P6 = std::array::from_fn(|i| (o[i] - m).exp()); let t: f32 = r.iter().sum(); for v in &mut r { *v /= t } out[*i] = fix(s, r) }
    }
}
/// Her konum için: zarların ortalaması, atılan zarın en iyi sonucu (oynayanın gözünden) ve o hamle
struct Look { mean: P6, got: P6, next: Pos }
fn ahead(e: &Engine, l: &[Pos], dice: &[(u8, u8)], w: Worth) -> Vec<Look> {
    let mut ids: HashMap<[i8; 26], u32> = HashMap::with_capacity(l.len() * 400); let mut all: Vec<Pos> = Vec::new(); let mut idx: Vec<Vec<u32>> = Vec::with_capacity(l.len() * 21); let mut buf = Vec::new();
    for s in l { for a in 1..=6u8 { for b in a..=6 { plays(s, a, b, &mut buf); idx.push(buf.iter().map(|q| { let f = q.flip(); *ids.entry(f.p).or_insert_with(|| { all.push(f); all.len() as u32 - 1 }) }).collect()) } } }
    let mut v = vec![[0f32; 6]; all.len()]; let (mut c, mut r) = (Vec::new(), Vec::new()); let mut x = [(0usize, 0f32); 64]; let mut hit = vec![false; all.len()];
    for (i, s) in all.iter().enumerate() { if let Some(o) = s.over() { v[i] = o } else if feats(s, &mut x).0 { c.push((i, *s)); hit[i] = true } else { r.push((i, *s)) } }
    batch(&e.race, &r, &mut v);
    if let Some(q) = &e.quick { // önce küçük ağ, sonra her zarın ilk adayları büyük ağ ile
        batch(q, &c, &mut v); let mut need = vec![false; all.len()];
        for l in idx.iter_mut() { let mut t: Vec<(f32, u32)> = l.iter().map(|&i| (w.of(&turn(&v[i as usize])), i)).collect(); t.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap()); let g = t[0].0 - GAP; t.truncate(PICK); t.retain(|x| x.0 > g); *l = t.iter().map(|x| x.1).collect(); for &i in l.iter() { need[i as usize] = hit[i as usize] } }
        c.retain(|x| need[x.0]);
    }
    batch(&e.contact, &c, &mut v);
    l.iter().zip(dice).enumerate().map(|(n, (_, d))| { let mut o = Look { mean: [0.0; 6], got: [0.0; 6], next: l[0] }; let mut z = n * 21;
        for a in 1..=6 { for b in a..=6 { let k = if a == b { 1.0 } else { 2.0 } / 36.0; let mut best = (f32::MIN, [0f32; 6], 0u32);
            for &i in &idx[z] { let q = turn(&v[i as usize]); let u = w.of(&q); if u > best.0 { best = (u, q, i) } } z += 1; for i in 0..6 { o.mean[i] += k * best.1[i] }
            if (a, b) == (d.0.min(d.1), d.0.max(d.1)) { o.got = best.1; o.next = all[best.2 as usize] } } } o }).collect()
}
struct Game { s: Pos, log: Vec<(Pos, P6, P6, bool)>, wild: bool }
fn main() {
    let a: Vec<String> = std::env::args().collect(); let mut e = Engine::load(&std::fs::read(&a[1]).unwrap());
    let mut x: u64 = a[2].parse::<u64>().unwrap().wrapping_mul(0x9E3779B97F4A7C15) | 1; let lim: f64 = a[3].parse().unwrap();
    let mut r = |n: u64| { x ^= x << 13; x ^= x >> 7; x ^= x << 17; (x >> 20) % n };
    let w = Worth { win2: 2.0, lose2: 2.0 }; let start = Pos::new([0,-2,0,0,0,0,5,0,3,0,0,0,-5,5,0,0,0,-3,0,-5,0,0,0,0,2,0]); let mut buf = Vec::new();
    if a[5] == "check" { // toplu hesap tekli hesapla aynı mı
        let l: Vec<Pos> = { let mut s = start; (0..40).map(|_| { plays(&s, r(6) as u8 + 1, r(6) as u8 + 1, &mut buf); s = buf[r(buf.len() as u64) as usize].flip(); s }).collect() };
        let o = ahead(&e, &l, &vec![(3, 1); 40], w); let d = l.iter().zip(&o).map(|(s, o)| (w.of(&e.eval(s, 1, w)) - w.of(&o.mean)).abs()).fold(0f32, f32::max); println!("max difference batch vs single {d}"); return }
    let lam: f32 = a[5].parse().unwrap(); let mut f = std::io::BufWriter::new(std::fs::File::create(&a[4]).unwrap()); let t = Instant::now(); let mut n = 0u64; let (mut dd, mut d2) = (0f64, 0f64);
    let mut g: Vec<Game> = (0..64).map(|i| Game { s: start, log: Vec::new(), wild: i % 3 == 0 }).collect();
    while t.elapsed().as_secs_f64() < lim {
        let dice: Vec<(u8, u8)> = g.iter().map(|_| (r(6) as u8 + 1, r(6) as u8 + 1)).collect(); let s: Vec<Pos> = g.iter().map(|g| g.s).collect();
        for ((g, d), k) in g.iter_mut().zip(&dice).zip(ahead(&e, &s, &dice, w)) {
            let mut next = k.next; let mut cut = false;
            if r(if g.wild { 4 } else { 10 }) == 0 { // keşif: sıradan bir oyuncunun oynayabileceği başka bir hamle
                plays(&g.s, d.0, d.1, &mut buf); let mut l: Vec<(f32, Pos)> = buf.iter().map(|q| (w.of(&turn(&e.net(&q.flip()))), q.flip())).collect(); l.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap());
                let top = if r(4) == 0 { 30 } else { 6 }; let q = l[r(l.len().min(top) as u64) as usize].1; if q.p != next.p { cut = true; next = q } }
            g.log.push((g.s, k.mean, k.got, cut)); g.s = next;
            if next.over().is_some() || g.log.len() > 400 {
                let mut add = [0f32; 6]; // sonraki konumlardan gelen düzeltme, o konumun oyuncusunun gözünden
                for i in (0..g.log.len()).rev() {
                    let (p, m, got, cut) = &g.log[i];
                    let mut c = [0f32; 6]; if !*cut && i + 1 < g.log.len() { let next = &g.log[i + 1]; let nv = turn(got); for j in 0..6 { c[j] = lam * (next.1[j] - nv[j] + add[j]) } c = turn(&c) }
                    let y: P6 = std::array::from_fn(|j| m[j] + c[j]); let z = w.of(&c) as f64; dd += z; d2 += z * z;
                    let b: Vec<u8> = p.p.iter().map(|&c| c as u8).chain([0, 0]).chain(y.iter().flat_map(|v| v.to_le_bytes())).collect(); f.write_all(&b).unwrap(); n += 1; add = c;
                }
                *g = Game { s: start, log: Vec::new(), wild: r(3) == 0 };
            }
        }
    }
    println!("{n} positions {:.0}/s, correction mean {:.4} sd {:.4}", n as f64 / t.elapsed().as_secs_f64(), dd / n as f64, (d2 / n as f64).sqrt());
}
