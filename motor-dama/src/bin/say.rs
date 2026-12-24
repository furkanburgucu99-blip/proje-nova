// Hamle üretimi denetimi: stdin'den "tahta sıra" okur, hamleleri yazar
use dama::tahta::*;
use std::io::*;
fn main() { let mut s = String::new(); stdin().read_to_string(&mut s).unwrap(); let mut out = String::new(); for x in s.lines() { let p = Pos::parse(x.as_bytes(), (x.as_bytes()[64] - b'0') as usize, 0); let mut l = List::new(); p.moves(&mut l); let mut v: Vec<String> = l.iter().map(|m| { let q = p.apply(*m); assert_eq!(q.key, q.hash()); format!("{}-{}-{}", m.from, m.to, q.text()) }).collect(); v.sort(); v.dedup(); out += &v.join(" "); out += "\n"; } print!("{out}"); }
