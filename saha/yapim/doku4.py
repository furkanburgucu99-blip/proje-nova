# Saha: Gar haritasının dokuları ve kış göğü. python doku4.py <çıktı klasörü>. Kar düz beyaz değildir: çukurları mavi, tepeleri sıcak.
import sys, pathlib
src = (pathlib.Path(__file__).parent / 'doku.py').read_text().split('# --- zemin')[0]; exec(src)
n = 1024; big = fbm(n, 2.1, 1, 14); mid = fbm(n, 1.9, 4, 90); g = fbm(n, 1.0, 40); h = .5 + .16 * big + .10 * mid + .012 * g
# rüzgârın yaptığı ince dalgalar
rip = fbm(n, 1.7, 6, 80, 2.6, .55); h += .05 * rip; t = S(.55 * big + .6 * mid + .3 * rip, -1.7, 1.7)
c = mix(np.ones((n, n, 3)) * hexc('c6d0dc'), hexc('eceeee'), t) * (1 + .010 * g)[..., None]; save('kar', c, nd.gaussian_filter(h, 1.1, mode='wrap'), np.clip(.86 + .05 * g - .06 * t, 0, 1), 5.5)
# vagon sacı: 1,2 m'de bir dikiş, perçin sırası, dipten yukarı kir. Renk kutudan gelir
n = 512; y, x = np.mgrid[0:n, 0:n].astype(float); fx = (x * 2 / n) % 1; d = np.minimum(fx, 1 - fx) * n / 2; g = fbm(n, 1.2, 8); big = fbm(n, 2, 1, 16); st = fbm(n, 1.5, 1, None, .22, 6); c = base(n, 'e9e8e4') * (1 + .012 * g + .035 * big - .03 * S(st, .4, 2.2))[..., None]; seam = 1 - S(d, 0, 2.4); c = mix(c, hexc('6d6b67'), seam * .55)
hh = .5 + .06 * big - seam * 1.1; ry = (y / 24) % 1 - .5; riv = np.hypot(np.abs(d - 9), ry * 24) < 2.6; hh[riv] += .9; c[riv] *= .95; save('vagon', c, nd.gaussian_filter(hh, .8, mode='wrap'), np.clip(.55 + .05 * g + .1 * S(st, .4, 2.2), 0, 1), 1.3)
# kış göğü: soluk mavi, alçak ince bulut, sisli ufuk
W, H = 2048, 640; v, u = np.mgrid[0:H, 0:W]; el = (1 - (v + .5) / H) ** 1.5 * np.pi / 2; az = (u + .5) / W * 2 * np.pi; d = np.stack([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)], -1); sun = np.array([-22, 28, 18.]); sun /= np.linalg.norm(sun); cs = (d @ sun).clip(0, 1); t = d[..., 1] ** .6
sky = mix(np.ones((H, W, 3)) * np.array([.80, .84, .88]), [.40, .55, .73], t); m = 1024; F1 = fbm(m, 1.7, 2); F2 = fbm(m, 1.6, 2, None, .45, 1.7); hz = 1 / (d[..., 1] + .16)
look = lambda F, k, ox, oy: nd.map_coordinates(F, [(d[..., 2] * hz * k + oy) % m, (d[..., 0] * hz * k + ox) % m], order=1, mode='grid-wrap')
a = look(F1, 70, 0, 0); o = sun[[0, 2]] * 9; a2 = look(F1, 70, *o); fade = S(el, .02, .28); q = S(a, -.7, 1.5) * fade * .8; lit = np.clip(.9 + (a - a2) * .16, .72, 1.05); sky = sky * (1 - q[..., None]) + (np.array([.90, .92, .95]) * lit[..., None]) * q[..., None]; ci = S(look(F2, 36, 200, 50), .2, 2.4) * fade * .35; sky = mix(sky, [.96, .97, .98], ci)
sky += (cs ** 14)[..., None] * np.array([.16, .13, .08]) + (cs ** 120)[..., None] * np.array([.25, .22, .16]) + (cs ** 1200)[..., None]; Image.fromarray((np.clip(sky, 0, 1) * 255).astype('u1')).save(f'{D}/gok3.webp', quality=82, method=6)
