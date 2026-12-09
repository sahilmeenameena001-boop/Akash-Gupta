"""Extract the identity from LOGO/AG1-3.pdf, three logo directions for the Chambers of Akash Gupta.

Usage (from the project root):  python -I scripts/extract-logo.py      (needs: pip install pymupdf)
Writes src/marks.js, public/logo/ag1-3.svg and public/favicon.svg:
  LOGOS.ag1  geometric A with a solid apex and an open G
  LOGOS.ag2  the looped A (its counters are cream in the PDF, so they become a mask)
  LOGOS.ag3  serif A and G with a column in the G (the one the site uses; see SITE.logo in content.mjs)
  NAME / CHAMBERS  the lettering, one path per letter
"""
import re
import sys
from pathlib import Path

import pymupdf

ROOT = Path(sys.argv[0]).resolve().parent.parent
def near(c, ref, tol=0.02):
    return c is not None and all(abs(a - b) < tol for a, b in zip(c, ref))


def inside(d, box):
    r = d['rect']
    return r.x0 >= box[0] and r.y0 >= box[1] and r.x1 <= box[2] and r.y1 <= box[3]


def fmt(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def to_path(draws, fx):
    out = []
    for d in draws:
        cur = None
        for it in d['items']:
            k = it[0]
            if k in ('l', 'c'):
                pts = [fx(x) for x in it[1:]]
                p1 = pts[0]
                if cur is None or abs(cur[0] - p1[0]) > 1e-3 or abs(cur[1] - p1[1]) > 1e-3:
                    if cur is not None:
                        out.append('Z')
                    out.append(f'M{fmt(p1[0])} {fmt(p1[1])}')
                if k == 'l':
                    out.append(f'L{fmt(pts[1][0])} {fmt(pts[1][1])}')
                else:
                    out.append('C' + ' '.join(f'{fmt(x)} {fmt(y)}' for x, y in pts[1:4]))
                cur = pts[-1]
            elif k == 're':
                r = it[1]
                a, b = fx((r.x0, r.y0)), fx((r.x1, r.y1))
                if cur is not None:
                    out.append('Z')
                out.append(f'M{fmt(a[0])} {fmt(a[1])}H{fmt(b[0])}V{fmt(b[1])}H{fmt(a[0])}')
                cur = None
            elif k == 'qu':
                q = it[1]
                pts = [fx((p.x, p.y)) for p in (q.ul, q.ur, q.lr, q.ll)]
                if cur is not None:
                    out.append('Z')
                out.append('M' + 'L'.join(f'{fmt(x)} {fmt(y)}' for x, y in pts))
                cur = None
        out.append('Z')
    return re.sub(r'Z+', 'Z', ''.join(out))


def same_winding(d, sign=1):
    """Make every subpath wind the same way so overlapping pieces fill solidly (nonzero rule)."""
    out = []
    for sub in re.findall(r'M[^M]*', d):
        sub = sub.rstrip('Z')
        start = [float(v) for v in re.match(r'M(-?[\d.]+) (-?[\d.]+)', sub).groups()]
        segs = []  # (kind, [points...]) where the last point is the segment end
        for k, body in re.findall(r'([LC])([^LC]*)', sub[len(re.match(r'M[^LC]*', sub).group(0)):]):
            nums = [float(v) for v in re.findall(r'-?\d*\.?\d+', body)]
            segs.append((k, [(nums[i], nums[i + 1]) for i in range(0, len(nums), 2)]))
        pts = [tuple(start)] + [s[1][-1] for s in segs]
        area = sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]))
        if area * sign < 0:  # reverse the subpath
            rev, cur = [], pts[-1]
            for i in range(len(segs) - 1, -1, -1):
                k, ps = segs[i]
                prev = pts[i]
                rev.append((k, (list(reversed(ps[:-1])) + [prev]) if k == 'C' else [prev]))
            start, segs = cur, rev
        out.append(f'M{fmt(start[0])} {fmt(start[1])}' + ''.join(k + ' '.join(f'{fmt(x)} {fmt(y)}' for x, y in ps) for k, ps in segs) + 'Z')
    return ''.join(out)


def bbox(draws):
    r = pymupdf.Rect(draws[0]['rect'])
    for d in draws[1:]:
        r |= d['rect']
    return r


def fit(draws, size=60, pad=3):
    b = bbox(draws)
    s = (size - 2 * pad) / max(b.width, b.height)
    ox = (size - b.width * s) / 2 - b.x0 * s
    oy = (size - b.height * s) / 2 - b.y0 * s
    return lambda p: (p[0] * s + ox, p[1] * s + oy)


def glyphs(draws):
    """Split a text drawing into letters: subpaths whose x-extents overlap form one glyph."""
    b = bbox(draws)
    d = to_path(draws, lambda p: (p[0] - b.x0, p[1] - b.y0))

    def ext(sub):
        xs = [float(n) for n in re.findall(r'-?\d*\.?\d+', sub)][0::2]
        return min(xs), max(xs)

    out = []
    for x0, x1, sub in sorted(((*ext('M' + s), 'M' + s) for s in d.split('M') if s), key=lambda t: t[0]):
        if out and x0 <= out[-1][1] + 0.3:
            out[-1] = (out[-1][0], max(out[-1][1], x1), out[-1][2] + sub)
        else:
            out.append((x0, x1, sub))
    return [g[2] for g in out], f'0 0 {fmt(b.width)} {fmt(b.height)}'



def load(name):
    return pymupdf.open(next((ROOT / 'LOGO').glob(f'{name}*.pdf')))[0].get_drawings()


NAVY = (0.1216, 0.1647, 0.2667)
BRASS = (0.6588, 0.5412, 0.3882)
CREAM = (0.9608, 0.9373, 0.8863)
pick = lambda D, col, pred=lambda d: True: [d for d in D if near(d.get('fill'), col) and pred(d)]
small = lambda d: d['rect'].width < 300

logos = {}
for key in ('AG1', 'AG2', 'AG3'):
    D = load(key)
    navy, cut = pick(D, NAVY), pick(D, CREAM, small)
    f = fit(navy, 100, 4)
    # Every navy piece winds the same way so overlapping strokes fill solidly. AG2's cream counters
    # are painted over overlapping navy shapes in the PDF, so they become an SVG mask instead.
    logos[key.lower()] = {'d': same_winding(to_path(navy, f)), 'cut': to_path(cut, f) if cut else ''}
A1 = load('AG1')
NAME, NAME_VB = glyphs([d for d in A1 if d.get('fill') == (0.0, 0.0, 0.0)])
CHAMB, CHAMB_VB = glyphs(pick(A1, BRASS))

arr = lambda xs: '[\n' + ''.join(f"  '{x}',\n" for x in xs) + ']'
body = ''.join(f"  {k}: {{ d: '{v['d']}', cut: '{v['cut']}' }},\n" for k, v in logos.items())
(ROOT / 'src' / 'marks.js').write_text(
    '// Generated by scripts/extract-logo.py from LOGO/AG1-3.pdf (three logo directions). Do not edit by hand.\n'
    '// Each mark is fitted to a 100x100 box; `cut` is the part knocked out of it (drawn as a mask).\n'
    f'export const LOGOS = {{\n{body}}};\n'
    f"export const NAME_VIEWBOX = '{NAME_VB}';\nexport const NAME = {arr(NAME)};\n"
    f"export const CHAMBERS_VIEWBOX = '{CHAMB_VB}';\nexport const CHAMBERS = {arr(CHAMB)};\n",
    encoding='utf-8',
)

out = ROOT / 'public' / 'logo'
out.mkdir(parents=True, exist_ok=True)


def svg(m, fill='#1f2a44'):
    if not m['cut']:
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{fill}" d="{m["d"]}"/></svg>\n'
    mask = f'<mask id="k"><rect width="100" height="100" fill="#fff"/><path fill="#000" d="{m["cut"]}"/></mask>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{mask}<path fill="{fill}" d="{m["d"]}" mask="url(#k)"/></svg>\n'


for k, m in logos.items():
    (out / f'{k}.svg').write_text(svg(m))
(ROOT / 'public' / 'favicon.svg').write_text(svg(logos['ag3']))
print({k: (len(v['d']), len(v['cut'])) for k, v in logos.items()}, 'name', len(NAME), 'chambers', len(CHAMB))
