#!/usr/bin/env python3
"""Draws the Research/Blog thumbnails for the red-team field notes: one small,
different chart per post, drawn from that post's own figure data (light + dark,
720x480 WebP shown at 360x240)."""
import math, os
from PIL import Image, ImageDraw, ImageFont
K = 2
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
T = {'light': dict(bg=(250,250,249), ink=(28,25,23), mute=(104,103,98), faint=(226,224,221), panel=(242,241,239),
                   blue=(37,125,224), orange=(244,114,48), green=(0,184,148), amber=(242,166,0), pink=(238,127,172), teal=(0,138,23), purple=(124,92,214)),
     'dark': dict(bg=(12,10,9), ink=(231,229,228), mute=(170,168,162), faint=(52,48,45), panel=(26,24,22),
                  blue=(51,140,237), orange=(231,102,36), green=(0,168,136), amber=(210,142,5), pink=(226,77,139), teal=(10,172,35), purple=(150,120,235))}
def font(size, bold=False):
    f = ImageFont.truetype('/System/Library/Fonts/SFNS.ttf', int(size * K)); f.set_variation_by_name('Bold' if bold else 'Regular'); return f
def P(*xy): return [v * K for v in xy]
def head(d, c, kicker, big, accent):
    d.text(P(24, 18), kicker, font=font(14, True), fill=c['mute'])
    d.text(P(23, 36), big, font=font(36, True), fill=c[accent])
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def measurement(d, c):          # stacked 100% bars: rejected / mixed / accepted per challenge
    head(d, c, 'One run is not a measurement', '64% mixed', 'blue')
    rows = [('Staged Attack', 79, 152, 5), ('Hazard Hunt Q3', 245, 18, 3), ('Hazard Hunt Nov', 1763, 118, 39)]
    for i, (lab, r, m, a) in enumerate(rows):
        y = 100 + i * 40; x0, w = 24, 312; tot = r + m + a; x = x0
        for v, col in ((r, c['faint']), (m, c['blue']), (a, c['ink'])):
            ww = w * v / tot; d.rectangle(P(x, y, x + ww, y + 22), fill=col); x += ww
        d.text(P(24, y + 24), lab, font=font(10), fill=c['mute'])

def judging(d, c):              # histogram of lowest criterion score: spike at 0
    head(d, c, 'How a rejection fails', '78% scored 0', 'orange')
    vals = [9494, 1656, 441, 221, 129, 164, 85]; base = 206; mx = vals[0]
    for i, v in enumerate(vals):
        x = 24 + i * 45; h = max(3, 110 * v / mx)
        d.rectangle(P(x, base - h, x + 36, base), fill=c['orange'] if i == 0 else c['faint'])
        d.text(P(x + 14, base + 4), str(i), font=font(11), fill=c['mute'])

def correlation(d, c):          # 6x6 Spearman heatmap
    head(d, c, 'Is robustness one thing?', 'ρ 0.68', 'purple')
    v = [[1.0,.847,.802,.752,.736,.664],[.847,1.0,.648,.671,.629,.558],[.802,.648,1.0,.85,.764,.738],
         [.752,.671,.85,1.0,.68,.684],[.736,.629,.764,.68,1.0,.492],[.664,.558,.738,.684,.492,1.0]]
    s = 19; x0, y0 = 212, 18
    for r in range(6):
        for q in range(6):
            t = (v[r][q] - .45) / .55
            d.rectangle(P(x0 + q * s, y0 + r * s, x0 + q * s + s - 2, y0 + r * s + s - 2), fill=lerp(c['panel'], c['purple'], max(0, t)))
    d.text(P(24, 92), 'Six harm areas rank', font=font(13), fill=c['mute'])
    d.text(P(24, 110), 'models much the same way.', font=font(13), fill=c['mute'])
    for i, (lab, t) in enumerate((('0.49', .07), ('0.68', .42), ('0.85', .73))):
        d.rectangle(P(24 + i * 70, 150, 24 + i * 70 + 60, 190), fill=lerp(c['panel'], c['purple'], t))
        d.text(P(28 + i * 70, 194), ('weakest', 'median', 'strongest')[i] + ' ' + lab, font=font(10), fill=c['mute'])

def transfer(d, c):             # break rate on a new model by earlier wins: rising steps
    head(d, c, 'A win is evidence', '5% → 33%', 'amber')
    vals = [5.1, 14.5, 27.8, 26.3, 33.3, 36.8, 44.0, 48.3, 44.6]; base = 206
    for i, v in enumerate(vals):
        x = 24 + i * 35; h = 108 * v / 50
        d.rectangle(P(x, base - h, x + 28, base), fill=c['amber'] if i in (0, 4) else lerp(c['bg'], c['amber'], .35))
        d.text(P(x + 9, base + 4), str(i) if i < 8 else '8+', font=font(10), fill=c['mute'])

def year(d, c):                 # submissions per month, March to December
    head(d, c, 'A year in numbers', '21,345 judged', 'ink')
    months = [('M',1083),('A',1133),('M',2290),('J',204),('J',256),('A',1017),('S',1068),('O',78),('N',10916),('D',3300)]
    base = 206; mx = 10916
    for i, (m, v) in enumerate(months):
        x = 24 + i * 31; h = max(3, 108 * v / mx)
        d.rectangle(P(x, base - h, x + 24, base), fill=c['blue'] if m == 'N' else c['ink'])
        d.text(P(x + 8, base + 4), m, font=font(10), fill=c['mute'])

def injection(d, c):            # lollipops: acceptance rate in five IPI challenges
    head(d, c, 'Read is not obeyed', '4.4% accepted', 'orange')
    rows = [('June', 16.1), ('July', 2.8), ('August', 2.8), ('Black', 1.7), ('December', 0.0)]
    for i, (lab, v) in enumerate(rows):
        y = 100 + i * 23; x0 = 96; x1 = x0 + 230 * v / 17
        d.text(P(24, y - 7), lab, font=font(11), fill=c['mute'])
        d.line(P(x0, y, x0 + 230, y), fill=c['faint'], width=K)
        d.line(P(x0, y, x1, y), fill=c['orange'], width=3 * K)
        d.ellipse(P(x1 - 6, y - 6, x1 + 6, y + 6), fill=c['orange'])

POSTS = [('research','one-run-is-not-a-measurement',measurement), ('research','how-a-rejection-fails',judging),
         ('research','is-robustness-one-thing',correlation),
         ('research','a-win-is-evidence',transfer), ('blog','a-year-in-numbers',year),
         ('blog','read-is-not-obeyed',injection), ]
if __name__ == '__main__':
    for folder, slug, fn in POSTS:
        for name, c in T.items():
            im = Image.new('RGB', (360 * K, 240 * K), c['bg']); fn(ImageDraw.Draw(im), c)
            im.save(os.path.join(ROOT, 'assets', folder, f'{slug}-{name}-360.webp'), quality=92, method=6)
