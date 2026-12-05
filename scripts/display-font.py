#!/usr/bin/env python3
"""Build public/fonts/anek-display.woff2: Anek Devanagari (OFL) as one static instance (wght 700, wdth 82),
cut down to exactly the glyphs needed for the .dsp text on the built home page (+ digits, Hindi month names).

Devanagari conjuncts are built in steps (क + ् → half form, half form + ट → ligature), so the glyph list comes from
shaping every string with HarfBuzz and recording the buffer after every lookup (intermediate glyphs included).
The script then reshapes each string with the subset and fails if any glyph or position differs from the full font.

Run after `npm run build` whenever .dsp text on the home page changes, then build again:
    python3 scripts/display-font.py
Needs: pip install fonttools brotli uharfbuzz ; npm (fetches @fontsource-variable/anek-devanagari to a temp dir)."""
import glob, html, io, os, re, subprocess, sys, tempfile
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['dist/index.html', 'dist/current-affairs/index.html', 'dist/gk/index.html', 'dist/pyq/index.html'] + sorted(
    os.path.relpath(f, root) for d in ('gk', 'gk/districts', 'history', 'geography', 'polity', 'exams/uksssc-snatak-star-2026', 'exams/lower-pcs-2026', 'pyq') for f in glob.glob(os.path.join(root, 'dist', d, '*', 'index.html')))  # every page that uses .dsp headings
texts = []
for rel in PAGES:
    page = open(os.path.join(root, rel), encoding='utf-8').read()
    page = re.sub(r'<span class="en-only[^"]*"[^>]*>(?:[^<]|<span[^>]*>[^<]*</span>)*</span>', '', page)  # English stand-ins use the body font
    texts += [html.unescape(re.sub(r'<[^>]+>', '', t)) for _, t in re.findall(r'<(\w+)[^>]*class="[^"]*\bdsp\b[^"]*"[^>]*>(.*?)</\1>', page, re.S)]
texts = list(dict.fromkeys(texts))
strings = texts + 'सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर आज 0123456789 , . : + -'.split()

tmp = tempfile.mkdtemp()
subprocess.run(['npm', 'pack', '@fontsource-variable/anek-devanagari', '--silent'], cwd=tmp, check=True, capture_output=True)
subprocess.run('tar xzf *.tgz', shell=True, cwd=tmp, check=True)
src = glob.glob(os.path.join(tmp, 'package/files/*-devanagari-standard-normal.woff2'))[0]
full = instancer.instantiateVariableFont(TTFont(src), {'wght': 700, 'wdth': 82})
b = io.BytesIO(); full.flavor = None; full.save(b); full_bytes = b.getvalue()
order = full.getGlyphOrder()

def shape(font_bytes, s, seen=None):
    font = hb.Font(hb.Face(font_bytes)); buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); buf.language = 'hi'
    if seen is not None:
        def on_msg(_m):
            if buf.content_type == hb.BufferContentType.GLYPHS:
                seen.update(i.codepoint for i in buf.glyph_infos)
            return True
        buf.set_message_func(on_msg)
    hb.shape(font, buf, {})
    return [i.codepoint for i in buf.glyph_infos], [(p.x_advance, p.x_offset, p.y_offset) for p in buf.glyph_positions]

keep, ref = set(), {}
for s in strings:
    seen = set(); gids, pos = shape(full_bytes, s, seen)
    keep |= seen | set(gids); ref[s] = ([order[g] for g in gids], pos)

o = subset.Options(); o.layout_features = ['*']; o.hinting = False; o.name_IDs = ['*']; o.notdef_outline = True
o.layout_closure = False; o.glyph_names = True
sub = subset.Subsetter(o); sub.populate(glyphs=[order[g] for g in keep]); sub.subset(full)
b = io.BytesIO(); full.save(b); sub_bytes = b.getvalue(); sub_order = full.getGlyphOrder()

bad = []
for s in strings:
    gids, pos = shape(sub_bytes, s)
    if ([sub_order[g] for g in gids], pos) != ref[s]: bad.append(s)
if bad:
    sys.exit('subset shapes differently from the full font for: ' + ', '.join(bad))

out = os.path.join(root, 'public/fonts/anek-display.woff2'); full.flavor = 'woff2'; full.save(out)
print(f'{len(texts)} .dsp strings, {len(sub_order)} glyphs, shaping verified -> {out} ({os.path.getsize(out)} bytes)')
