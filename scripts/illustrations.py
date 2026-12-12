"""
Generates the two original illustrations as SVG (deterministic, no dependencies).
  assets/img/illus/rooftop.svg  - Nairobi rooftop at dusk (contact banner)
  assets/img/illus/desk.svg     - evening desk by the window (about section)
Run: python3 scripts/illustrations.py
"""
import random, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'illus')
os.makedirs(OUT, exist_ok=True)

SKY = [(0, '#121734'), (.28, '#252a58'), (.52, '#5a4470'), (.7, '#b7697a'), (.84, '#ec9a66'), (1, '#f8cf8a')]

def stops(lst):
    return ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in lst)

def cloud(cx, cy, s, rng, gid):
    """A soft cumulus: overlapping puffs, lit warm from below."""
    puffs = []
    for i in range(9):
        dx = (i - 4) * 34 * s + rng.uniform(-10, 10) * s
        r = (46 + rng.uniform(0, 40) - abs(i - 4) * 7) * s
        dy = -r * .45 + rng.uniform(-6, 6) * s
        puffs.append(f'<circle cx="{cx+dx:.1f}" cy="{cy+dy:.1f}" r="{r:.1f}"/>')
    base = f'<ellipse cx="{cx:.1f}" cy="{cy+8*s:.1f}" rx="{170*s:.1f}" ry="{26*s:.1f}"/>'
    return f'<g fill="url(#{gid})" filter="url(#soft)">{"".join(puffs)}{base}</g>'

def skyline(rng, y0, w, h_min, h_max, color, win_color, win_p, x_from=0, kicc_x=None, scale=1.0):
    g = [f'<g fill="{color}">']
    wins = []
    x = x_from
    while x < w:
        bw = rng.uniform(34, 90) * scale
        bh = rng.uniform(h_min, h_max)
        if kicc_x and abs(x - kicc_x) < 120 * scale:
            x += bw
            continue
        g.append(f'<rect x="{x:.1f}" y="{y0-bh:.1f}" width="{bw:.1f}" height="{bh+400:.1f}"/>')
        if rng.random() < .25:  # rooftop antenna / water tank
            g.append(f'<rect x="{x+bw*.4:.1f}" y="{y0-bh-14*scale:.1f}" width="{3*scale:.1f}" height="{14*scale:.1f}"/>')
        cols, rows = int(bw // (11 * scale)), int(bh // (15 * scale))
        for cx in range(cols):
            for ry in range(rows):
                if rng.random() < win_p:
                    wins.append(f'<rect x="{x+5*scale+cx*11*scale:.1f}" y="{y0-bh+8*scale+ry*15*scale:.1f}" width="{4.5*scale:.1f}" height="{6*scale:.1f}"/>')
        x += bw + rng.uniform(0, 6)
    if kicc_x:
        k = scale
        # KICC: round tower with a flared saucer top and a spire
        g.append(f'<path d="M{kicc_x-34*k} {y0} L{kicc_x-30*k} {y0-300*k} L{kicc_x+30*k} {y0-300*k} L{kicc_x+34*k} {y0} Z"/>')
        g.append(f'<path d="M{kicc_x-62*k} {y0-300*k} Q{kicc_x} {y0-336*k} {kicc_x+62*k} {y0-300*k} L{kicc_x+40*k} {y0-290*k} L{kicc_x-40*k} {y0-290*k} Z"/>')
        g.append(f'<rect x="{kicc_x-2*k}" y="{y0-372*k}" width="{4*k}" height="{50*k}"/>')
        for ry in range(18):
            wins.append(f'<rect x="{kicc_x-26*k}" y="{y0-282*k+ry*15*k}" width="{52*k}" height="{3.4*k}" opacity="{.5+rng.random()*.5:.2f}"/>')
        # base podium (conference hall)
        g.append(f'<path d="M{kicc_x-150*k} {y0} L{kicc_x-120*k} {y0-60*k} L{kicc_x+120*k} {y0-60*k} L{kicc_x+150*k} {y0} Z"/>')
    g.append('</g>')
    g.append(f'<g fill="{win_color}">{"".join(wins)}</g>')
    return ''.join(g)

def acacia(x, y, s, color):
    return (f'<g fill="{color}" transform="translate({x} {y}) scale({s})">'
            '<path d="M-4 0 L-2 -70 L-28 -110 L-24 -112 L0 -80 L18 -118 L22 -116 L4 -70 L6 0Z"/>'
            '<path d="M-120 -112 C-110 -140 -40 -150 0 -146 C50 -152 118 -138 126 -112 C90 -100 -80 -98 -120 -112Z"/>'
            '<path d="M-70 -130 C-60 -152 -10 -160 20 -156 C60 -160 90 -148 92 -132Z"/></g>')

def stars(rng, n, w, h, cls=True):
    out = []
    for i in range(n):
        r = rng.choice([.8, 1, 1.2, 1.6, 2.2])
        op = rng.uniform(.4, 1)
        c = ' class="tw"' if cls and rng.random() < .3 else ''
        out.append(f'<circle{c} cx="{rng.uniform(0,w):.1f}" cy="{rng.uniform(0,h):.1f}" r="{r}" opacity="{op:.2f}" style="animation-delay:{rng.uniform(0,4):.1f}s"/>')
    return f'<g fill="#fff6e0">{"".join(out)}</g>'

DEFS = f'''<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">{stops(SKY)}</linearGradient>
<linearGradient id="cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3f78"/><stop offset=".55" stop-color="#9a6a8e"/><stop offset="1" stop-color="#f4b27e"/></linearGradient>
<linearGradient id="cl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f62"/><stop offset="1" stop-color="#c47f86"/></linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b979" stop-opacity="0"/><stop offset=".6" stop-color="#f3a874" stop-opacity=".45"/><stop offset="1" stop-color="#f3a874" stop-opacity="0"/></linearGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffb46b" stop-opacity="0"/></radialGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfe4ff" stop-opacity=".85"/><stop offset=".4" stop-color="#9fbfff" stop-opacity=".3"/><stop offset="1" stop-color="#9fbfff" stop-opacity="0"/></radialGradient>
<radialGradient id="bulb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe6b0"/><stop offset=".35" stop-color="#ffc46e" stop-opacity=".7"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffd38a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>
</defs>
<style>.tw{{animation:tw 4s ease-in-out infinite}}@keyframes tw{{50%{{opacity:.15}}}}@media (prefers-reduced-motion:reduce){{.tw{{animation:none}}}}</style>'''

def person_back(x, y, s, body='#0d0f1f'):
    """Seated figure seen from behind: rounded afro, shoulders, polo collar."""
    return (f'<g transform="translate({x} {y}) scale({s})" fill="{body}">'
            '<path d="M-46 0 C-50 -40 -40 -70 -28 -78 L28 -78 C40 -70 50 -40 46 0Z"/>'   # torso
            '<path d="M-14 -80 L14 -80 L12 -90 L-12 -90Z"/>'                            # neck
            '<circle cx="0" cy="-112" r="27"/>'                                          # head / afro
            '<circle cx="-15" cy="-124" r="15"/><circle cx="15" cy="-124" r="15"/><circle cx="0" cy="-132" r="16"/>'
            '<path d="M-22 -80 L0 -70 L22 -80" fill="none" stroke="#1f2340" stroke-width="2"/>'  # collar line
            '</g>')

def rooftop():
    rng = random.Random(7)
    W, H = 1600, 800
    p = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration: a developer working on a laptop on a Nairobi rooftop at dusk, with the KICC tower on the skyline">', DEFS]
    p.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    p.append(stars(rng, 140, W, 300))
    p.append(f'<circle cx="1180" cy="560" r="260" fill="url(#sun)"/>')
    p.append(cloud(1180, 250, 1.35, rng, 'cl'))
    p.append(cloud(1440, 180, .9, rng, 'cl2'))
    p.append(cloud(860, 330, .75, rng, 'cl'))
    p.append(cloud(380, 150, .7, rng, 'cl2'))
    # far skyline
    p.append(skyline(rng, 600, W, 40, 170, '#4a3f6c', '#ffcf8a', .12, scale=.8))
    p.append(f'<rect y="470" width="{W}" height="200" fill="url(#haze)"/>')
    # mid skyline with KICC
    p.append(skyline(rng, 650, W, 60, 230, '#2a2649', '#ffc571', .22, kicc_x=1010, scale=1))
    # acacia band
    p.append(f'<rect y="640" width="{W}" height="200" fill="#1b1a34"/>')
    for x, s in [(120, .9), (330, 1.1), (560, .7), (1250, 1.0), (1480, .85), (760, .6)]:
        p.append(acacia(x, 660, s, '#1b1a34'))
    # rooftop parapet
    p.append(f'<path d="M0 690 L{W} 700 L{W} {H} L0 {H}Z" fill="#100f22"/>')
    p.append(f'<rect y="684" width="760" height="16" fill="#17162e"/>')
    # string lights
    p.append('<path d="M-10 70 Q 200 160 420 90 Q 600 40 780 120" fill="none" stroke="#0a0a18" stroke-width="2"/>')
    for t in range(14):
        u = t / 13
        if u < .55:
            v = u / .55; x = -10 + 430 * v; y = (1 - v) ** 2 * 70 + 2 * (1 - v) * v * 160 + v * v * 90
        else:
            v = (u - .55) / .45; x = 420 + 360 * v; y = (1 - v) ** 2 * 90 + 2 * (1 - v) * v * 40 + v * v * 120
        p.append(f'<circle cx="{x:.0f}" cy="{y+10:.0f}" r="22" fill="url(#bulb)"/><circle cx="{x:.0f}" cy="{y+10:.0f}" r="4" fill="#ffe8b8"/>')
    # plants
    for x, s in [(60, 1.2), (690, .9)]:
        p.append(f'<g transform="translate({x} 690) scale({s})" fill="#0b0b1a"><path d="M-26 0 L-20 -40 L20 -40 L26 0Z"/>'
                 '<path d="M0 -40 C-40 -80 -60 -120 -50 -150 C-30 -110 -10 -90 0 -40Z"/><path d="M0 -40 C30 -90 60 -110 70 -140 C60 -100 30 -70 0 -40Z"/>'
                 '<path d="M0 -40 C-6 -100 6 -140 12 -170 C14 -120 8 -80 0 -40Z"/></g>')
    # laptop glow + person
    p.append('<ellipse cx="300" cy="610" rx="150" ry="110" fill="url(#glow)"/>')
    p.append(person_back(250, 690, 1.15))
    p.append('<path d="M300 640 L372 610 L376 650 L306 676Z" fill="#cfe0ff" opacity=".9"/><path d="M300 676 L376 650 L392 660 L312 690Z" fill="#1d2140"/>')
    p.append('</svg>')
    return ''.join(p)

def desk():
    rng = random.Random(11)
    W, H = 1000, 1250
    p = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration: a developer at a desk by an open window in the evening, Nairobi skyline outside">', DEFS]
    # room wall
    p.append(f'<rect width="{W}" height="{H}" fill="#1a1c33"/>')
    # window (sky + skyline inside a clip)
    p.append('<clipPath id="win"><rect x="140" y="130" width="720" height="640" rx="6"/></clipPath><g clip-path="url(#win)">')
    p.append('<rect x="140" y="130" width="720" height="640" fill="url(#sky)"/>')
    p.append(f'<g transform="translate(140 130)">{stars(rng, 60, 720, 220)}</g>')
    p.append('<circle cx="620" cy="640" r="230" fill="url(#sun)"/>')
    p.append(cloud(600, 330, 1.0, rng, 'cl'))
    p.append(cloud(300, 250, .7, rng, 'cl2'))
    p.append(skyline(rng, 700, 900, 30, 120, '#4a3f6c', '#ffcf8a', .1, x_from=120, scale=.6))
    p.append('<rect x="140" y="600" width="720" height="140" fill="url(#haze)"/>')
    p.append(skyline(rng, 740, 900, 50, 170, '#2a2649', '#ffc571', .2, x_from=120, kicc_x=640, scale=.72))
    for x, s in [(230, .7), (430, .55), (800, .65)]:
        p.append(acacia(x, 760, s, '#1b1a34'))
    p.append('</g>')
    # window frame + curtain
    p.append('<rect x="132" y="122" width="736" height="656" rx="8" fill="none" stroke="#2b2c4a" stroke-width="16"/>')
    p.append('<path d="M500 122 L500 778" stroke="#2b2c4a" stroke-width="10"/>')
    p.append('<path d="M60 90 C110 300 90 600 130 820 L40 820 L30 90Z" fill="#2a2440"/><path d="M80 90 C120 300 110 560 140 820" stroke="#3a3256" stroke-width="6" fill="none"/>')
    # lamp light
    # desk
    p.append(f'<rect x="0" y="880" width="{W}" height="40" fill="#3b2a24"/><rect x="0" y="920" width="{W}" height="400" fill="#211a1f"/>')
    p.append('<rect x="0" y="876" width="1000" height="6" fill="#5a4034"/>')
    # books + plant + mug on desk
    p.append('<g><rect x="690" y="836" width="160" height="22" rx="2" fill="#6c8a6a"/><rect x="700" y="814" width="140" height="22" rx="2" fill="#c98f5a"/><rect x="712" y="796" width="120" height="18" rx="2" fill="#3c4a74"/></g>')
    p.append('<g transform="translate(900 880)"><path d="M-30 0 L-24 -50 L24 -50 L30 0Z" fill="#b5694a"/>'
             '<path d="M0 -50 C-50 -100 -70 -160 -56 -200 C-30 -150 -10 -110 0 -50Z" fill="#567a55"/><path d="M0 -50 C40 -110 70 -140 84 -180 C70 -120 40 -90 0 -50Z" fill="#6b8f62"/><path d="M0 -50 C-6 -120 8 -170 16 -210 C18 -150 10 -100 0 -50Z" fill="#7aa06e"/></g>')
    p.append('<g transform="translate(170 880)"><rect x="-26" y="-60" width="52" height="60" rx="6" fill="#e9dfc8"/><path d="M26 -46 C46 -46 46 -16 26 -16" stroke="#e9dfc8" stroke-width="8" fill="none"/>'
             '<path d="M-8 -74 C-18 -94 2 -104 -6 -124 M8 -74 C-2 -94 18 -104 10 -124" stroke="#fff3da" stroke-width="3" fill="none" opacity=".5"/></g>')
    # desk lamp with a soft warm pool of light
    p.append('<ellipse cx="770" cy="880" rx="260" ry="90" fill="url(#bulb)" opacity=".55"/>')
    p.append('<circle cx="745" cy="700" r="190" fill="url(#bulb)" opacity=".35"/>')
    p.append('<g fill="#2b2a44"><rect x="790" y="872" width="70" height="10" rx="4"/><path d="M822 872 L812 760 L818 758 L830 872Z"/><path d="M812 762 L748 700 L754 694 L818 756Z"/></g>')
    p.append('<path d="M700 690 L770 676 L780 712 L716 730Z" fill="#3a3756"/><ellipse cx="748" cy="722" rx="34" ry="8" fill="#ffe1a6"/>')
    # laptop glow + person from behind
    p.append('<ellipse cx="500" cy="760" rx="260" ry="200" fill="url(#glow)"/>')
    p.append('<path d="M380 860 L610 860 L590 700 L400 700Z" fill="#cfe0ff" opacity=".85"/><path d="M360 860 L630 860 L650 878 L340 878Z" fill="#2a2d4d"/>')
    p.append(person_back(500, 1270, 2.9, body='#0c0d1c'))
    p.append('</svg>')
    return ''.join(p)

for name, fn in [('rooftop.svg', rooftop), ('desk.svg', desk)]:
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(fn())
    print('wrote', name, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')
