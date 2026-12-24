#!/usr/bin/env python3
"""Exam page hero photos: python3 scripts/exam-hero/build.py <folder with si, constable, group-c, ro-aro .jpg/.png>
Writes public/images/exam-hero/<name>-<w>.webp (wide) and <name>-m.webp (phone crop around the people).
Photos: AI-generated in Canva (24 Dec 2026), fictional people, no emblems. Keep the caption in HeroPhoto.astro."""
import pathlib, sys
from PIL import Image
SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parents[2] / 'public/images/exam-hero'
CROP = {'si': (.42, 1.0), 'constable': (.44, 1.0), 'group-c': (.44, 1.0), 'ro-aro': (.50, 1.0)}  # phone: share of the width that holds the people
for n, (a, b) in CROP.items():
    f = next(p for p in SRC.iterdir() if p.stem == n); im = Image.open(f).convert('RGB'); w, h = im.size
    for W in (900, 1600):
        im.resize((W, round(W * h / w)), Image.LANCZOS).save(OUT / f'{n}-{W}.webp', quality=74, method=6)
    c = im.crop((round(a * w), 0, round(b * w), h)); c.resize((760, round(760 * c.height / c.width)), Image.LANCZOS).save(OUT / f'{n}-m.webp', quality=72, method=6)
    print(n, im.size, [(p.name, p.stat().st_size // 1024) for p in sorted(OUT.glob(n + '-*'))])
