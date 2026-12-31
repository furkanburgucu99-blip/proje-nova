// Saha: tuş atamaları. Varsayılanlar en çok oynanan nişancı oyunlarının ortak düzenidir (kaynaklar NOTLAR.md'de).
// Her işin iki yeri vardır; fare düğmeleri Mouse0..4, tekerlek WheelUp/WheelDown adıyla tutulur.
export const ACTS = [
  ['Hareket', [['ileri', 'İleri', 'KeyW', 'ArrowUp'], ['geri', 'Geri', 'KeyS', 'ArrowDown'], ['sol', 'Sola', 'KeyA', 'ArrowLeft'], ['sag', 'Sağa', 'KeyD', 'ArrowRight'], ['kos', 'Koş', 'ShiftLeft'], ['zipla', 'Zıpla', 'Space'], ['cok', 'Çömel (aç/kapat), koşarken kay', 'KeyC'], ['cokTut', 'Çömel (basılı tut)', 'KeyX']]],
  ['Çatışma', [['ates', 'Ateş', 'Mouse0'], ['nisan', 'Nişan al (bıçakta sapla)', 'Mouse2'], ['doldur', 'Doldur', 'KeyR'], ['bomba', 'Bombayı eline al (sol tık atar, sağ tık yakına bırakır)', 'KeyG', 'Digit4'], ['kullan', 'Bomba kur ya da imha et (basılı tut)', 'KeyE'], ['birak', 'Kurulacak bombayı takım arkadaşına bırak', 'KeyT'], ['isaret', 'Takıma yer işaretle', 'Mouse1', 'KeyZ']]],
  ['Silahlar', [['s0', 'Birinci silah', 'Digit1'], ['s1', 'İkinci silah', 'Digit2'], ['s2', 'Bıçak', 'Digit3', 'KeyV'], ['son', 'Son silaha dön', 'KeyQ'], ['sonraki', 'Sonraki silah', 'WheelDown'], ['onceki', 'Önceki silah', 'WheelUp'], ['incele', 'Silahı incele', 'KeyF']]],
  ['Diğer', [['tablo', 'Skor tablosu (basılı tut)', 'Tab'], ['menu', 'Duraklat', 'KeyM']]]
];
const LIST = ACTS.flatMap(g => g[1]), IDS = new Set(LIST.map(a => a[0])), held = new Set(); let map = {}, layout = null;
export const defaults = () => Object.fromEntries(LIST.map(([id, , a, b]) => [id, [a, b || '']]));
/** Kayıtlı atamaları yükler; tanınmayan ya da eksik olanlar varsayılana döner */
export function use(saved) { map = defaults(); if (saved && typeof saved === 'object') for (const k in saved) if (IDS.has(k) && Array.isArray(saved[k])) map[k] = [0, 1].map(i => typeof saved[k][i] === 'string' ? saved[k][i] : ''); for (const k in map) if (!(saved && saved[k])) map[k] = map[k].map(c => c && Object.keys(saved || {}).some(j => IDS.has(j) && Array.isArray(saved[j]) && saved[j].includes(c)) ? '' : c); held.clear(); return map; }
export const of = code => { for (const k in map) if (map[k].includes(code)) return k; return null; };
export const is = id => map[id].some(c => c && held.has(c));
export const down = code => held.add(code), up = code => held.delete(code), release = () => held.clear(), tutulan = () => [...held];
/** Atar; tuş başka bir işteyse oradan alınır ve o işin adı döner */
export function bind(id, slot, code) { let from = null; if (code) for (const k in map) map[k].forEach((c, i) => { if (c === code && !(k === id && i === slot)) { map[k][i] = ''; if (k !== id) from = LIST.find(a => a[0] === k)[1]; } }); map[id][slot] = code; held.clear(); return from; }
const NAME = { Space: 'Boşluk', ShiftLeft: 'Shift', ShiftRight: 'Sağ Shift', ControlLeft: 'Ctrl', ControlRight: 'Sağ Ctrl', AltLeft: 'Alt', AltRight: 'Alt Gr', Tab: 'Tab', CapsLock: 'Caps Lock', Enter: 'Enter', Backspace: 'Geri sil', ArrowUp: 'Yukarı ok', ArrowDown: 'Aşağı ok', ArrowLeft: 'Sol ok', ArrowRight: 'Sağ ok', Mouse0: 'Sol tık', Mouse1: 'Orta tık', Mouse2: 'Sağ tık', Mouse3: 'Yan tuş 1', Mouse4: 'Yan tuş 2', WheelUp: 'Tekerlek yukarı', WheelDown: 'Tekerlek aşağı', MetaLeft: 'Meta' };
export const label = code => !code ? '' : NAME[code] || (layout && layout.get(code) || code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Sayı ')).toLocaleUpperCase('tr');
/** İşin ekranda gösterilecek tuşu */
export const show = id => label(map[id][0] || map[id][1]);
/** Klavye düzeni biliniyorsa (Chrome, Edge) harfler kullanıcının klavyesindeki gibi yazılır */
export const learn = async () => { try { layout = await navigator.keyboard.getLayoutMap(); } catch {} };
/** Tam ekranda oyuna ayrılacak tuşlar: Ctrl ile birleşip sekme açan, kapatan, değiştiren her tuş, Windows tuşu ve Esc. Alt+Tab serbest kalsın diye Tab ancak Ctrl atanmışsa tutulur */
export const codes = () => ['Escape', 'MetaLeft', 'MetaRight', 'ControlLeft', 'ControlRight', 'ShiftLeft', 'Space', 'Minus', 'Equal', 'BracketLeft', 'BracketRight', 'Semicolon', 'Quote', 'Backquote', 'Backslash', 'Comma', 'Period', 'Slash', 'IntlBackslash', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => 'Key' + c), ...'0123456789'.split('').map(c => 'Digit' + c), ...(Object.values(map).flat().some(c => /^Control/.test(c)) ? ['Tab'] : [])];
/** Tarayıcının kendi kısayollarına karışabilen tuş */
export const risky = c => /^(Control|Alt|Meta)/.test(c);
