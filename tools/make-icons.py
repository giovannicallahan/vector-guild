#!/usr/bin/env python3
"""Draws the MathCosmos logo, a ringed planet marked with a pi, everywhere it is used, from one set of shapes:
game/icons/logo.svg (in the game), game/icons/*.png (install icons) and the Android launcher and splash drawables.
No network, no fonts. Run: python3 tools/make-icons.py   (needs Pillow), then node tools/build-sw.js.
Coordinates are Android's 108 x 108 icon canvas; everything important stays inside the middle circle of radius 36."""
import math, os
from PIL import Image, ImageDraw

INDIGO, AMBER, ORANGE, LIME, IVORY = '#1B1440', '#FFBD55', '#FF7D4D', '#D4F36A', '#FAF8E8'
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
C, R, TILT, PI = 54, 23, math.radians(-20), math.pi


def circle(x, y, r, n=72):
    return [(x + r * math.cos(2 * PI * k / n), y + r * math.sin(2 * PI * k / n)) for k in range(n)]


def band(x, y, rx, ry, w, rot, a0, a1, thin=1.0, n=48):
    """A thick arc of an ellipse, turned by rot. thin < 1 makes it narrower at the top and bottom, as a ring looks."""
    c, s, sides = math.cos(rot), math.sin(rot), ([], [])
    for k in range(n + 1):
        a = a0 + (a1 - a0) * k / n
        for side, d in zip(sides, (w / 2, -w / 2)):
            px, py = (rx + d) * math.cos(a), (ry + d * thin) * math.sin(a)
            side.append((x + px * c - py * s, y + px * s + py * c))
    return sides[0] + sides[1][::-1]


def star(x, y, big, small):
    return [(x + (small if k % 2 else big) * math.sin(PI * k / 4), y - (small if k % 2 else big) * math.cos(PI * k / 4)) for k in range(8)]


def shade(x, y, r, depth=.62, n=40):
    """The shadowed edge of the planet, towards the lower right."""
    out = [(x + r * math.cos(a), y + r * math.sin(a)) for a in (math.radians(-45 + 180 * k / n) for k in range(n + 1))]
    for k in range(n + 1):
        a = math.radians(135 - 180 * k / n); u = r * math.cos(a - PI / 4) * depth; v = r * math.sin(a - PI / 4)
        out.append((x + (u - v) / 2 ** .5, y + (u + v) / 2 ** .5))
    return out


def pi_glyph(x, y):
    """Three overlapping parts: the bar with its curl, the left leg, the right leg with its foot."""
    top, t = y - 12, 5.2
    bar = band(x - 8.5, top + 7.6, 5, 5, t, 0, PI, 1.5 * PI, n=16)[:17] + [(x + 14, top), (x + 14, top + t), (x - 8.5, top + t)]
    bar += [(x - 8.5 + 2.4 * math.cos(a), top + 7.6 + 2.4 * math.sin(a)) for a in (1.5 * PI - .5 * PI * k / 12 for k in range(13))]
    left = [(x - 6.4, top + 3), (x - 1.2, top + 3)] + [(x - 1.2 - 2.6 * (k / 12) ** 2, top + 3 + 20.5 * k / 12) for k in range(13)] + [(x - 9.2, top + 23.5)]
    left += [(x - 6.4 - 2.8 * (1 - k / 12) ** 2, top + 23.5 - 20.5 * k / 12) for k in range(13)]
    right = [(x + 4, top + 3), (x + 9.2, top + 3), (x + 9.2, top + 16)] + [(x + 12 - 2.8 * math.cos(a), top + 16 + 2.8 * math.sin(a)) for a in (.5 * PI * k / 10 for k in range(11))]
    right += [(x + 13.6, top + 23.4)] + [(x + 11.4 + 7.4 * math.cos(a), top + 16 + 7.5 * math.sin(a)) for a in (.5 * PI + .5 * PI * k / 14 for k in range(15))]
    return [bar, left, right]


def ring(a0, a1):
    return band(C, C + 4, 34, 11, 4.8, TILT, a0, a1, .62)


STARS = [star(27, 30, 4, 1.3), star(80, 78, 3.2, 1.1)]
PIS = [[(C + 1 + (x - C) * .84, C - 3.5 + (y - C) * .84) for x, y in part] for part in pi_glyph(C, C)]
MARK = [(ring(PI, 2 * PI), LIME), (circle(C, C, R), AMBER), (shade(C, C, R), ORANGE), (ring(0, PI), LIME)] + [(p, INDIGO) for p in PIS] + [(s, IVORY) for s in STARS]


def outside(a):
    """The middle of the ring at angle a is clear of the planet (used by the one-colour icon)."""
    px, py = 34 * math.cos(a), 11 * math.sin(a)
    return math.hypot(px * math.cos(TILT) - py * math.sin(TILT), px * math.sin(TILT) + py * math.cos(TILT) + 4) > R + 2.5


left_end = next(PI + k / 200 for k in range(400) if not outside(PI + k / 200))
right_end = next(2 * PI - k / 200 for k in range(400) if not outside(2 * PI - k / 200))
MONO = [band(C, C, R, R, 2.6, 0, 0, 2 * PI, n=72), ring(0, PI), ring(PI, left_end), ring(right_end, 2 * PI)] + PIS + STARS


def path(points):
    f = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
    return 'M' + ' L'.join(f(x) + ',' + f(y) for x, y in points) + ' Z'


def write(name, text):
    with open(os.path.join(ROOT, name), 'w') as out:
        out.write(text)
    print('wrote ' + name)


def png(name, size, zoom):
    n = size * 4; im = Image.new('RGB', (n, n), INDIGO); d = ImageDraw.Draw(im); k = n / 108 * zoom
    for points, colour in MARK:
        d.polygon([((x - C) * k + n / 2, (y - C) * k + n / 2) for x, y in points], fill=colour)
    im.resize((size, size), Image.LANCZOS).save(os.path.join(ROOT, 'game/icons', name), optimize=True)
    print('wrote game/icons/' + name)


def vector(shapes):
    head = '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n'
    return head + ''.join('<path android:pathData="%s" android:fillColor="%s"/>\n' % (path(p), c) for p, c in shapes) + '</vector>\n'


if __name__ == '__main__':
    for name, size, zoom in (('icon-192.png', 192, 1.36), ('icon-512.png', 512, 1.36), ('icon-maskable-512.png', 512, 1.08), ('icon-180.png', 180, 1.3)):
        png(name, size, zoom)
    write('game/icons/logo.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="17 17 74 74">' + ''.join('<path d="%s" fill="%s"/>' % (path(p), c) for p, c in MARK) + '</svg>\n')
    res = 'app/src/main/res/drawable/vector_guild_'
    write(res + 'foreground.xml', vector(MARK))
    write(res + 'monochrome.xml', vector([(p, '#FFFFFFFF') for p in MONO]))
    write(res + 'background.xml', '<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle"><solid android:color="' + INDIGO + '"/></shape>\n')
    old = 'app/src/main/res/mipmap-anydpi/ic_launcher'  # Android 7 and older: the whole icon in one drawing
    write(old + '.xml', vector([([(0, 0), (108, 0), (108, 108), (0, 108)], INDIGO)] + MARK))
    write(old + '_round.xml', vector([(circle(C, C, 54), INDIGO)] + MARK))
