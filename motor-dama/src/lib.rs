pub mod ag;
pub mod ara;
pub mod tablo;
pub mod tahta;

#[cfg(target_arch = "wasm32")]
mod kapi {
    // Tarayıcı kapısı. girdi: konum (64 kare + sıra), ardından son alıştan beri geçilen konumlar (65'er bayt).
    use crate::{ag::*, ara::*, tablo::*, tahta::*};
    #[link(wasm_import_module = "env")]
    extern "C" { fn simdi() -> f64; }
    fn now() -> f64 { unsafe { simdi() } }
    static mut IN: [u8; 65 * 128] = [0; 65 * 128];
    static mut OUT: [i32; 8192] = [0; 8192];
    static mut S: Option<Search> = None;
    #[allow(static_mut_refs)]
    fn s() -> &'static mut Search { unsafe { S.get_or_insert_with(|| Search::new(Net::load(FILE), 19)) } }
    #[no_mangle] pub extern "C" fn girdi() -> *mut u8 { &raw mut IN as *mut u8 }
    #[no_mangle] pub extern "C" fn cikti() -> *const i32 { &raw const OUT as *const i32 }
    #[no_mangle] pub extern "C" fn yer(n: usize) -> *mut u8 { let mut v = vec![0u8; n]; let p = v.as_mut_ptr(); std::mem::forget(v); p }
    #[no_mangle] pub unsafe extern "C" fn tablo(p: *const u8, n: usize) -> i32 { s().tb = Table::load(std::slice::from_raw_parts(p, n)); s().tb.is_some() as i32 }
    #[no_mangle] pub extern "C" fn temizle() { s().clear(); }
    // Sonuç: hamle sayısı, sonra her hamle için [puan, derinlik, hat uzunluğu, (nereden, nereye, alınan alt, alınan üst)...]
    #[no_mangle] #[allow(static_mut_refs)] pub unsafe extern "C" fn ara(n: u32, past: usize, depth: i32, ms: f64, nodes: f64, count: usize, only: i32) -> i32 {
        let rd = |i: usize, n: u16| { let b = &IN[i * 65..i * 65 + 65]; Pos::parse(b, (b[64] - b'0') as usize, n) }; let p = rd(0, n as u16); let past: Vec<u64> = (1..=past.min(127)).map(|i| rd(i, 0).key).collect();
        let e = s(); e.max = if nodes > 0. { nodes as u64 } else { u64::MAX }; e.clock = if ms > 0. { Some((now, now() + ms)) } else { None };
        let mut l = List::new(); p.moves(&mut l); let only = if only >= 0 && (only as usize) < l.n { Some(l.a[only as usize]) } else { None };
        let r = e.think(&p, &past, depth, count, only); let mut i = 0; let mut k = 0; let mut put = |x: i32| { if i < 8192 { OUT[i] = x; i += 1; } };
        for x in r.iter().take(count.max(1)) { k += 1; put(x.v); put(x.d); let pv = &x.pv[..x.pv.len().min(24)]; put(pv.len() as i32); for m in pv { put(m.from as i32); put(m.to as i32); put(m.hit as u32 as i32); put((m.hit >> 32) as i32); } } k
    }
    // Hamle listesindeki sıra: "yalnız bu hamle" aramaları için
    #[no_mangle] #[allow(static_mut_refs)] pub unsafe extern "C" fn sira(from: u32, to: u32, lo: u32, hi: u32) -> i32 { let p = Pos::parse(&IN[..65], (IN[64] - b'0') as usize, 0); let mut l = List::new(); p.moves(&mut l); let h = (hi as u64) << 32 | lo as u64; let r = l.iter().position(|m| m.from as u32 == from && m.to as u32 == to && m.hit == h).map_or(-1, |x| x as i32); r }
    #[no_mangle] pub extern "C" fn dugum() -> f64 { s().nodes as f64 }
}
