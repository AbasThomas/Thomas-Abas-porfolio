"""Draws the country the letter flies over: five scenes, three depths each, as SVG cut paper.
Run: python3 tools/paper/land.py   ->  public/sky/land/<scene>-<far|mid|near>.svg"""
import math, random
from pathlib import Path
OUT = Path(__file__).resolve().parents[2] / 'public/sky/land'
OUT.mkdir(parents=True, exist_ok=True)
W, H = 2400, 420

def ridge(seed, base, amp, step=200, rough=0):
    r = random.Random(seed)
    pts = [(x, base + r.uniform(-amp, amp)) for x in range(-step, W + step * 2, step)]
    d = f'M{pts[0][0]} {pts[0][1]:.0f}'
    for i in range(1, len(pts) - 1):
        (x, y), (nx, ny) = pts[i], pts[i + 1]
        d += f'Q{x} {y:.0f} {(x + nx) / 2:.0f} {(y + ny) / 2:.0f}'
    def at(x):
        i = max(1, min(len(pts) - 2, round((x + step) / step)))
        a = ((pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2)
        c = ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
        t = max(0, min(1, (x - a[0]) / (c[0] - a[0])))
        return (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * pts[i][1] + t * t * c[1]
    return d + f'L{W + step} {H}L{-step} {H}Z', at

def paper(d, fill, edge):
    """A sheet with its cut edge catching the light."""
    return f'<path d="{d}" fill="{edge}" transform="translate(0 -3)"/><path d="{d}" fill="{fill}"/>'

def save(name, body):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{body}</svg>'
    (OUT / f'{name}.svg').write_text(s); print(name, len(s))

def tree(x, y, s, a, b):
    return f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})"><path d="M-2 4V-20H2V4Z" fill="{b}"/><ellipse cy="-34" rx="17" ry="22" fill="{a}"/><path d="M0 -56A17 22 0 0 1 0 -12Z" fill="{b}" opacity=".35"/></g>'
def house(x, y, s, wall, side, roof, lit=None):
    w = f'<path d="M34 -20h7v9h-7zM48 -20h7v9h-7z" fill="{lit or side}" opacity="{1 if lit else .0}"/>'
    return f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})"><path d="M0 6V-24L13 -40L26 -24V6Z" fill="{wall}"/><path d="M26 6V-24H64V6Z" fill="{side}"/><path d="M13 -44H53L68 -23H28Z" fill="{roof}"/><path d="M13 -44L28 -23L25 -21L13 -38L-1 -22L-4 -24Z" fill="{roof}" opacity=".75"/><path d="M9 6V-10H17V6Z" fill="{roof}" opacity=".6"/>{w}</g>'

# ---------------------------------------------------------------- 1. a town in the morning
r = random.Random(4)
d, at = ridge(1, 250, 34, 260); save('town-far', paper(d, '#d3e6c2', '#e3f0d3'))
d, at = ridge(2, 304, 24, 230)
b = ''.join(tree(x, at(x), r.uniform(.55, .85), '#a9cd9c', '#8fb988') for x in (60, 100, 470, 520, 900, 1310, 1350, 1390, 1810, 2160, 2210))
roofs = ['#d9a38a', '#c98f78', '#8fbccb', '#d9a38a']
b += ''.join(house(x, at(x + 30) + 3, r.uniform(.8, 1.05), '#fbfaee', '#e6ead3', roofs[i % 4]) for i, x in enumerate((180, 258, 330, 640, 720, 1060, 1130, 1215, 1560, 1640, 1940, 2020)))
# the post office, with a clock and a flag
x, y = 800, at(830) + 4
b += f'<g transform="translate({x} {y:.0f})"><path d="M0 4V-34H92V4Z" fill="#e6ead3"/><path d="M-5 -34H97L88 -48H4Z" fill="#c98f78"/><path d="M32 4V-78H60V4Z" fill="#fbfaee"/><path d="M28 -78H64L46 -100Z" fill="#c98f78"/><circle cx="46" cy="-62" r="8" fill="#8fbccb"/><path d="M46 -67V-62H50" stroke="#fbfaee" stroke-width="1.8" fill="none"/><path d="M46 -100V-126" stroke="#8fb988" stroke-width="2"/><path d="M46 -126L68 -119L46 -112Z" fill="#6fa27a"/><path d="M10 -22h12v14h-12zM70 -22h12v14h-12z" fill="#fbfaee"/><path d="M40 4V-16A6 6 0 0 1 52 -16V4Z" fill="#6fa27a"/></g>'
save('town-mid', b + paper(d, '#bddab0', '#cfe6c1'))
d, at = ridge(3, 360, 18, 300)
b = ''.join(tree(x, at(x) + 4, r.uniform(1, 1.5), '#8fbf8b', '#74a878') for x in (30, 84, 420, 1010, 1070, 1500, 1560, 1980, 2300, 2350))
save('town-near', b + paper(d, '#a5cc9b', '#bbdcae'))

# ---------------------------------------------------------------- 2. the sea, under the projects
def sea(y, amp, lam):
    d = f'M-{lam} {y}'
    n = W // lam + 3
    for i in range(n): d += f'q{lam / 2:.0f} {amp * 2} {lam} 0'
    return d + f'V{H}H-{lam}Z'
d, at = ridge(7, 300, 16, 320)
isl = 'M260 330C330 262 400 248 470 268S600 310 660 330ZM1500 330C1600 240 1700 214 1790 246S1960 300 2040 330Z'
far = paper(isl, '#a3cbd8', '#b9dae3') + ''.join(tree(x, y, .55, '#94c0ce', '#86b4c4') for x, y in ((420, 262), (446, 264), (1690, 232), (1716, 230), (1746, 236)))
save('sea-far', far + f'<path d="M0 326H{W}V{H}H0Z" fill="#9cc8d8"/><path d="M0 326H{W}V329H0Z" fill="#c3e0e8"/>' + ''.join(f'<path d="M{x} {y}h{w}" stroke="#bfdde6" stroke-width="2.5" stroke-linecap="round"/>' for x, y, w in [(r.randint(0, W), r.randint(338, 380), r.randint(30, 90)) for _ in range(34)]))
def boat(x, y, s, flip=1): return f'<g transform="translate({x} {y}) scale({s * flip} {s})"><path d="M-34 0H36L26 16H-24Z" fill="#fbfaee"/><path d="M-34 0H36L33 5H-31Z" fill="#c98f78"/><path d="M0 -4V-78L34 -10Z" fill="#fdfdf6"/><path d="M-4 -4V-62L-28 -10Z" fill="#dfeef0"/><path d="M-2 0V-82" stroke="#5f97ab" stroke-width="2.4"/></g>'
light = '<g transform="translate(1120 352)"><path d="M-90 30C-60 -6 -30 -14 0 -16S70 -4 100 30Z" fill="#7fae9f"/><path d="M-13 -12L-8 -104H8L13 -12Z" fill="#fbfaee"/><path d="M-11.500 -40L-10 -66H10L11.500 -40ZM-8.600 -92L-8 -104H8L8.600 -92Z" fill="#d08a70"/><path d="M-13 -104H13V-109H-13Z" fill="#5f97ab"/><path d="M-7 -109V-124H7V-109Z" fill="#ffefb8"/><path d="M-10 -124H10L0 -136Z" fill="#d08a70"/></g>'
save('sea-mid', boat(560, 340, .8) + boat(1840, 338, .62, -1) + light + paper(sea(352, 7, 86), '#86bacf', '#a9d2df'))
save('sea-near', boat(330, 366, 1.15) + boat(2080, 368, 1, -1) + paper(sea(382, 9, 120), '#79b2c9', '#a0cddc') + f'<path d="{sea(404, 8, 104)}" fill="#6ca8c1"/>')

# ---------------------------------------------------------------- 3. mountains, in the rain
def peaks(seed, base, lo, hi, step):
    q = random.Random(seed); pts = [(-60, base)]; x = -40; caps = []
    while x < W + 200:
        h = q.uniform(lo, hi); top = (x + step * .5 + q.uniform(-30, 30), base - h)
        pts += [top]; nx = x + step * q.uniform(.85, 1.2); v = (nx, base - q.uniform(0, lo * .35))
        a = pts[-2]
        caps.append((a, top, v, h)); pts.append(v); x = nx
    return 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + f'V{H}H-60Z', caps
def shade(caps, c, o): return ''.join(f'<path d="M{t[0]:.0f} {t[1]:.0f}L{v[0]:.0f} {v[1]:.0f}L{t[0] + (v[0] - t[0]) * .22:.0f} {v[1] + 30:.0f}L{t[0] + 9:.0f} {t[1] + h * .5:.0f}Z" fill="{c}" opacity="{o}"/>' for a, t, v, h in caps)
d, c = peaks(12, 340, 110, 200, 300); save('hills-far', paper(d, '#a7b8b3', '#b9c7c1') + shade(c, '#96a9a4', .8))
d, c = peaks(23, 372, 80, 150, 250); save('hills-mid', paper(d, '#97aba6', '#abbcb6') + shade(c, '#879c97', .8))
d, at = ridge(9, 366, 16, 240)
def pine(x, y, s, f): return f'<path transform="translate({x:.0f} {y:.0f}) scale({s:.2f})" fill="{f}" d="M-3 6V-10H3V6ZM-20 -8Q0 -14 20 -8L0 -40ZM-15 -28Q0 -33 15 -28L0 -58ZM-10 -46Q0 -50 10 -46L0 -74Z"/>'
save('hills-near', ''.join(pine(x, at(x) + 4, r.uniform(.6, 1.15), '#7f958f') for x in [r.randint(0, W) for _ in range(46)]) + paper(d, '#879d97', '#9db0aa'))

# ---------------------------------------------------------------- 4. palms on the lagoon, at dusk
def palm(x, y, s, f, lean=8):
    out = f'<path d="M-3.500 6Q{lean * .3} -40 {lean} -92L{lean + 4} -92Q{lean * .3 + 5} -40 4 6Z" fill="{f}"/>'
    for a, l in ((-168, 46), (-140, 44), (-112, 34), (-68, 34), (-40, 44), (-12, 46), (14, 34), (166, 34)):
        ex, ey = lean + 2 + math.cos(math.radians(a)) * l, -92 + math.sin(math.radians(a)) * l * .62 + 16
        cx, cy = lean + 2 + math.cos(math.radians(a)) * l * .55, -92 + math.sin(math.radians(a)) * l * .95 - 7
        out += f'<path d="M{lean + 2} -93Q{cx:.0f} {cy:.0f} {ex:.0f} {ey:.0f}Q{cx:.0f} {cy + 11:.0f} {lean + 2} -89Z" fill="{f}"/>'
    return f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})">{out}</g>'
def hut(x, y, s, wall, roof): return f'<g transform="translate({x} {y}) scale({s})"><path d="M6 0V26M22 0V28M44 0V28M60 0V26" stroke="{roof}" stroke-width="3"/><path d="M2 2V-22H64V2Z" fill="{wall}"/><path d="M-8 -18L14 -46H52L74 -18Z" fill="{roof}"/><path d="M26 2V-14H38V2Z" fill="{roof}"/><path d="M-6 2H72V6H-6Z" fill="{roof}"/></g>'
d, at = ridge(15, 296, 16, 340)
save('dusk-far', ''.join(palm(x, at(x), r.uniform(.4, .6), '#dfae96', r.choice((-8, 8))) for x in (90, 130, 160, 610, 650, 1180, 1220, 1250, 1290, 1760, 2100, 2140)) + paper(d, '#e6b9a0', '#f0cbb5') + f'<path d="M0 334H{W}V{H}H0Z" fill="#efc7ae"/>' + ''.join(f'<path d="M{x} {y}h{w}" stroke="#f8dcc8" stroke-width="2.5" stroke-linecap="round"/>' for x, y, w in [(r.randint(0, W), r.randint(342, 384), r.randint(40, 130)) for _ in range(40)]))
canoe = lambda x, y, s: f'<g transform="translate({x} {y}) scale({s})"><path d="M-52 -6Q0 14 56 -8Q40 14 0 14T-52 -6Z" fill="#b87560"/><path d="M4 2Q0 -14 6 -26Q14 -14 14 2Z" fill="#b87560"/><circle cx="7" cy="-32" r="6" fill="#b87560"/><path d="M-10 -34L34 16" stroke="#b87560" stroke-width="2.6"/></g>'
b = ''.join(hut(x, 342, s, '#dca187', '#c5836b') for x, s in ((240, .8), (330, .95), (430, .75), (1420, .9), (1520, .8), (2060, .85)))
save('dusk-mid', b + ''.join(palm(x, 356, s, '#cf9279', l) for x, s, l in ((190, .8, -9), (520, .95, 10), (1360, .9, -10), (1620, .8, 9), (2170, .9, 9))) + paper('M110 372Q300 340 560 356T760 380H110ZM1290 380Q1420 342 1660 356T1860 380ZM1980 380Q2080 344 2260 360T2400 380Z', '#d59a80', '#e6b198') + canoe(990, 372, .95))
d, at = ridge(17, 376, 13, 280)
save('dusk-near', ''.join(palm(x, at(x) + 5, s, '#bf7c64', l) for x, s, l in ((70, 1.45, 12), (130, 1.15, -10), (840, 1.3, -12), (1750, 1.5, 11), (1820, 1.2, -9), (2330, 1.35, -11))) + paper(d, '#cb8d73', '#dea68d'))

# ---------------------------------------------------------------- 5. the city, with its lights on
def city(seed, y, lo, hi, wmin, wmax, fill, edge, glow, chance, gap=(0, 14)):
    q = random.Random(seed); x = -20; o = ''
    while x < W + 20:
        w, h = q.randint(wmin, wmax), q.randint(lo, hi) * (.55 if q.random() < .35 else 1); t = y - h
        o += f'<path d="M{x} {H}V{t:.0f}H{x + w}V{H}Z" fill="{fill}"/><path d="M{x} {t:.0f}h{w}v3h-{w}z" fill="{edge}"/>'
        k = q.random()
        if k < .16: o += f'<path d="M{x + w * .5:.0f} {t:.0f}V{t - 26:.0f}" stroke="{fill}" stroke-width="3"/><circle cx="{x + w * .5:.0f}" cy="{t - 27:.0f}" r="2.600" fill="#e08a6c"/>'
        elif k < .3: o += f'<path d="M{x + 6} {t:.0f}V{t - 12:.0f}H{x + w * .55:.0f}V{t:.0f}Z" fill="{fill}"/>'
        elif k < .4: o += f'<path d="M{x} {t:.0f}L{x + w} {t - 16:.0f}V{t:.0f}Z" fill="{fill}"/>'
        p = ''
        for wx in range(x + 8, x + w - 9, 12):
            for wy in range(int(t) + 11, y + 40, 15):
                if q.random() < chance: p += f'M{wx} {wy}h5v7h-5z'
        if p: o += f'<path d="{p}" fill="{glow}" opacity="{q.uniform(.55, 1):.2f}"/>'
        x += w + q.randint(*gap)
    return o
save('city-far', city(31, 330, 70, 175, 46, 88, '#2c5367', '#36617a', '#8fb0a4', .12))
# a long bridge with lamps
br = f'<path d="M0 352H{W}V360H0Z" fill="#1d4152"/>' + ''.join(f'<path d="M{x} 360V{H}h9V360Z" fill="#1d4152"/>' for x in range(20, W, 92)) + ''.join(f'<path d="M{x} 352V326" stroke="#1d4152" stroke-width="2.6"/><circle cx="{x}" cy="324" r="9" fill="#ffd88f" opacity=".2"/><circle cx="{x}" cy="324" r="3" fill="#ffe2a6"/>' for x in range(66, W, 92))
save('city-mid', city(47, 372, 60, 150, 54, 100, '#22485b', '#2c566b', '#ffd88f', .17, (0, 110)) + br)
rf = f'<path d="M0 384H{W}V{H}H0Z" fill="#17394a"/>' + ''.join(f'<path d="M{x} {y}h{w}" stroke="#ffd88f" stroke-opacity="{o:.2f}" stroke-width="2.4" stroke-linecap="round"/>' for x, y, w, o in [(r.randint(0, W), r.randint(391, 414), r.randint(8, 46), r.uniform(.12, .5)) for _ in range(80)])
save('city-near', rf + f'<path d="M0 384H{W}V387H0Z" fill="#2a5468"/>' + canoe(620, 392, .7).replace('#b87560', '#0f2c3a') + canoe(1710, 394, .8).replace('#b87560', '#0f2c3a'))

# ---------------------------------------------------------------- the grain of the sky itself
from PIL import Image
q = random.Random(2); im = Image.new('RGBA', (140, 140))
im.putdata([((255, 255, 255) if (v := q.gauss(0, 1)) > 0 else (20, 50, 50)) + (min(26, int(abs(v) * 8)),) for _ in range(140 * 140)])
im.save(OUT.parent / 'grain.png', optimize=True)
