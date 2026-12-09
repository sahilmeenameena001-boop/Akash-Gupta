"""Enhance the library photographs into the site's "blue hour" grade.

Usage (from the project root):  python -I scripts/photos.py
Reads PHOTOS/library/*.jpg (Wikimedia Commons originals, see scripts/commons-credits.json) and writes
public/images/<name>.webp. Each photo is cropped, given a channel mix (a red filter darkens skies, as on
black-and-white film), levelled, given local "clarity" and fine sharpening, then mapped onto a duotone
that runs from deep navy shadows to warm cream highlights, with a little film grain.
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageOps

ROOT = Path(sys.argv[0]).resolve().parent.parent
SRC = ROOT / 'PHOTOS' / 'library'
OUT = ROOT / 'public' / 'images'
OUT.mkdir(parents=True, exist_ok=True)

# name: (crop box as fractions l, t, r, b), channel mix (r, g, b), output width, gamma (<1 lifts mids)
PLAN = {
    'sc-facade': ((0.0, 0.08, 1.0, 0.86), (0.55, 0.35, 0.10), 2400, 0.95),
    'sc-dome': ((0.30, 0.10, 0.98, 0.64), (0.60, 0.32, 0.08), 2000, 0.95),
    'sc-portico': ((0.0, 0.05, 1.0, 0.80), (0.45, 0.40, 0.15), 2000, 0.92),
    'justitia': ((0.12, 0.03, 0.88, 0.84), (0.35, 0.45, 0.20), 1500, 0.95),
    'justitia-close': ((0.0, 0.0, 1.0, 1.0), (0.35, 0.45, 0.20), 1300, 0.95),
    'books': ((0.0, 0.0, 1.0, 1.0), (0.45, 0.40, 0.15), 1600, 0.85),
    'books-2': ((0.0, 0.0, 1.0, 1.0), (0.45, 0.40, 0.15), 1400, 0.88),
    'constitution': ((0.03, 0.02, 0.97, 0.98), (0.30, 0.50, 0.20), 1500, 1.0),
}

# Duotone stops: deep navy -> logo navy -> slate blue -> mist -> cream.
STOPS = [(0.0, (14, 20, 34)), (0.28, (31, 42, 68)), (0.55, (78, 102, 128)), (0.8, (190, 196, 196)), (1.0, (247, 241, 230))]


def ramp(v):
    t = v / 255
    for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
        if t <= b:
            k = (t - a) / (b - a)
            return tuple(round(x + (y - x) * k) for x, y in zip(ca, cb))
    return STOPS[-1][1]


LUT = [ramp(v) for v in range(256)]
LUT_R, LUT_G, LUT_B = ([c[i] for c in LUT] for i in range(3))


def grade(name, box, mix, width, gamma):
    im = Image.open(SRC / f'{name}.jpg').convert('RGB')
    w, h = im.size
    im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    r, g, b = im.split()
    mixed = Image.merge('RGB', (r, g, b)).convert('L', (mix[0], mix[1], mix[2], 0))
    mixed = ImageOps.autocontrast(mixed, cutoff=(0.6, 0.4))
    # Clarity: a wide, gentle unsharp mask lifts local contrast; then a fine one for detail.
    mixed = mixed.filter(ImageFilter.UnsharpMask(radius=max(20, im.width // 60), percent=45, threshold=2))
    mixed = mixed.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=3))
    # Soft S-curve with a gamma for the midtones.
    curve = [round(255 * ((v / 255) ** gamma)) for v in range(256)]
    curve = [round(255 * (0.5 - 0.5 * __import__('math').cos(__import__('math').pi * (c / 255))) * 0.35 + c * 0.65) for c in curve]
    mixed = mixed.point(curve)
    # Gentle vignette.
    vig = Image.radial_gradient('L').resize(mixed.size).point(lambda v: 255 - int(max(0, v - 120) * 0.45))
    mixed = ImageChops.multiply(mixed, vig)
    # Film grain.
    noise = Image.effect_noise(mixed.size, 9).point(lambda v: v - 128 + 128)
    mixed = Image.blend(mixed, ImageChops.overlay(mixed, noise), 0.18)
    out = Image.merge('RGB', (mixed.point(LUT_R), mixed.point(LUT_G), mixed.point(LUT_B)))
    out.save(OUT / f'{name}.webp', 'WEBP', quality=78, method=6)
    print(name, out.size)


for n, args in PLAN.items():
    if (SRC / f'{n}.jpg').exists():
        grade(n, *args)


# ---------- The client's own photographs (PHOTOS/CLIENT PHOTO) ----------
# A gentler grade than the library: a neutral black-and-white mix (kind to skin), light clarity,
# no vignette, and a soft split tone (navy shadows, warm highlights) so they sit with the rest.
CLIENT = ROOT / 'PHOTOS' / 'CLIENT PHOTO'
CLIENT_PLAN = {
    # output name: (source file, crop box, width, gamma)
    'ag-portrait': ('file (1).png', (0.0, 0.0, 1.0, 1.0), 1080, 0.95),
    'ag-desk': ('file.png', (0.0, 0.0, 1.0, 1.0), 1080, 0.92),
    'ag-speaking': ('file (2).png', (0.0, 0.08, 1.0, 0.78), 1080, 0.95),
}
SOFT = [(0.0, (18, 24, 38)), (0.35, (58, 66, 84)), (0.7, (178, 178, 176)), (1.0, (250, 246, 238))]


def soft_ramp(v):
    t = v / 255
    for (a, ca), (b, cb) in zip(SOFT, SOFT[1:]):
        if t <= b:
            k = (t - a) / (b - a)
            return tuple(round(x + (y - x) * k) for x, y in zip(ca, cb))
    return SOFT[-1][1]


SLUT = [soft_ramp(v) for v in range(256)]


def grade_client(name, src, box, width, gamma):
    im = Image.open(CLIENT / src).convert('RGB')
    w, h = im.size
    im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    g = im.convert('L', (0.30, 0.59, 0.11, 0))
    g = ImageOps.autocontrast(g, cutoff=(0.3, 0.2))
    g = g.filter(ImageFilter.UnsharpMask(radius=max(16, im.width // 70), percent=25, threshold=3))
    g = g.filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=3))
    g = g.point([round(255 * ((v / 255) ** gamma)) for v in range(256)])
    noise = Image.effect_noise(g.size, 6)
    g = Image.blend(g, ImageChops.overlay(g, noise), 0.10)
    out = Image.merge('RGB', tuple(g.point([c[i] for c in SLUT]) for i in range(3)))
    out.save(OUT / f'{name}.webp', 'WEBP', quality=82, method=6)
    print(name, out.size)


for n, args in CLIENT_PLAN.items():
    if (CLIENT / args[0]).exists():
        grade_client(n, *args)
