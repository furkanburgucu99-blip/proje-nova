// Derbi: tuş atamaları. Her işin üç yeri vardır; varsayılanda sağ el JKLI, sol el ZXCV ya da boşluk kullanabilir.
export const ACTS = [['yukari', 'Yukarı', 'KeyW', 'ArrowUp'], ['asagi', 'Aşağı', 'KeyS', 'ArrowDown'], ['sol', 'Sola', 'KeyA', 'ArrowLeft'], ['sag', 'Sağa', 'KeyD', 'ArrowRight'], ['kos', 'Koş', 'ShiftLeft', 'ShiftRight'], ['pas', 'Pas / oyuncu değiştir', 'KeyJ', 'KeyZ'], ['sut', 'Şut / top kap', 'KeyK', 'KeyX', 'Space'], ['ara', 'Ara pas / baskı', 'KeyL', 'KeyC'], ['orta', 'Orta, aşırtma / karşıla', 'KeyU', 'KeyB'], ['calim', 'Çalım / kay', 'KeyI', 'KeyV'], ['menu', 'Duraklat', 'KeyP']];
const IDS = ACTS.map(a => a[0]), held = new Set(); let map = {}, layout = null;
export const defaults = () => Object.fromEntries(ACTS.map(([id, , ...k]) => [id, [0, 1, 2].map(i => k[i] || '')]));
/** Kayıtlı atamaları yükler; tanınmayan, eksik ya da iki işe birden verilmiş olanlar atılır */
export function use(s) { map = defaults(); const ok = s && typeof s === 'object' && IDS.every(k => k === 'orta' || Array.isArray(s[k])); if (ok && !Array.isArray(s.orta)) { const dolu = new Set(IDS.flatMap(k => s[k] || [])); s = { ...s, orta: map.orta.filter(c => c && !dolu.has(c)) }; } if (ok) { const gor = new Set(); for (const k of IDS) map[k] = [0, 1, 2].map(i => { const c = s[k][i]; if (typeof c !== 'string' || !/^[A-Za-z0-9]{1,20}$/.test(c) || c === 'Escape' || gor.has(c)) return ''; gor.add(c); return c; }); } held.clear(); return map; }
export const of = c => IDS.find(k => map[k].includes(c)) || null, is = id => map[id].some(c => c && held.has(c)), down = c => held.add(c), up = c => held.delete(c), release = () => held.clear(), all = () => map;
/** Atar; tuş başka işteyse oradan alınır ve o işin adı döner */
export function bind(id, i, c) { let from = null; if (c) for (const k of IDS) map[k].forEach((x, j) => { if (x === c && !(k === id && j === i)) { map[k][j] = ''; if (k !== id) from = ACTS.find(a => a[0] === k)[1]; } }); map[id][i] = c; held.clear(); return from; }
const NAME = { Space: 'Boşluk', ShiftLeft: 'Shift', ShiftRight: 'Sağ Shift', ControlLeft: 'Ctrl', ControlRight: 'Sağ Ctrl', AltLeft: 'Alt', AltRight: 'Alt Gr', ArrowUp: 'Yukarı ok', ArrowDown: 'Aşağı ok', ArrowLeft: 'Sol ok', ArrowRight: 'Sağ ok', Enter: 'Enter', Backspace: 'Geri sil', Tab: 'Tab', CapsLock: 'Caps Lock' };
export const label = c => !c ? '' : NAME[c] || (layout && layout.get(c) || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Sayı ')).toLocaleUpperCase('tr'), show = id => label(map[id].find(Boolean) || '');
export const learn = async () => { try { layout = await navigator.keyboard.getLayoutMap(); } catch {} };
/** Tarayıcının kısayollarına karışabilen tuş */
export const risky = c => /^(Control|Alt|Meta)/.test(c);
