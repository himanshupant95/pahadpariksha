#!/usr/bin/env python3
"""Printable Uttarakhand GK question-answer PDF from the verified chapter quizzes.
Writes public/pdf/uttarakhand-gk.pdf and src/data/gk-pdf.json (counts for the page). Needs google-chrome, pypdf, reportlab."""
import html, io, json, pathlib, re, subprocess, tempfile
ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / 'scripts/fonts'
src = (ROOT / 'scripts/exam-mocks-build.py').read_text()
SEC = eval(src[src.index('SEC = {') + 6: src.index('\nDROP')])
NAMES = dict(itihas='इतिहास', bhugol='भूगोल', jile='13 ज़िले', sanskriti='संस्कृति, जनजातियाँ और व्यक्तित्व', rajvyavastha='राजव्यवस्था और प्रशासन', arth='अर्थव्यवस्था, योजनाएँ और वर्ष 2025-26')
# questions that only make sense with their options are left out
SKIP = re.compile(r'कथन|युग्म|सुमेलित|विचार कीजिए|निम्न|इनमें|नहीं है|नहीं था|शामिल नहीं|में से कौन|क्रम|2024-25 में उत्तराखंड का GSDP|^(?:रिपोर्ट|बजट) में|सही है|सही हैं|ग़लत|गलत|इस पेज|इस अध्याय')
ASKIP = re.compile(r'केवल|दोनों|सभी|उपर्युक्त|उपरोक्त')
e = lambda s: html.escape(re.sub(r"[‘’“”\"']", '', s).replace('; ', ', '))
seen, body, counts, n = set(), [], {}, 0
for s, files in SEC.items():
    if s == 'hindi': continue
    rows = []
    for f in files:
        d = json.loads((ROOT / f'src/data/quizzes/{f}.json').read_text()); d = d if isinstance(d, list) else d['questions']
        for x in d:
            a = x['options'][x['answer']]; q = re.sub(r'^सर्वेक्षण (के अनुसार|में)', r'आर्थिक सर्वेक्षण 2025-26 \1', x['q'])
            k = re.sub(r'\W+', '', q)
            if SKIP.search(q) or ASKIP.search(a) or len(q) > 150 or len(a) > 90 or k in seen or q.rstrip().endswith((':', '...')): continue
            seen.add(k); n += 1; rows.append(f'<li value="{n}"><span>{e(q)}</span> <b>{e(a)}</b></li>')
    counts[NAMES[s]] = len(rows); body.append(f'<section><h2>{NAMES[s]}<small>{len(rows)} प्रश्न</small></h2><ol>{"".join(rows)}</ol></section>')
css = f'''@font-face{{font-family:NSD;src:url("file://{F}/NotoSansDevanagari-Regular.ttf")}}@font-face{{font-family:NSD;src:url("file://{F}/NotoSansDevanagari-Bold.ttf");font-weight:700}}
@font-face{{font-family:NS;src:url("file://{F}/NotoSans-Regular.ttf")}}@font-face{{font-family:NS;src:url("file://{F}/NotoSans-Bold.ttf");font-weight:700}}
@page{{size:A4;margin:14mm 13mm 17mm}}*{{box-sizing:border-box}}body{{font-family:NS,NSD,sans-serif;font-size:10pt;line-height:1.5;color:#14201a;margin:0;-webkit-print-color-adjust:exact}}
header{{background:linear-gradient(120deg,#14532d,#1e3a8a);color:#fff;border-radius:12px;padding:9mm 9mm 8mm;margin-bottom:6mm}}header p{{margin:0}}h1{{font-size:26pt;line-height:1.25;margin:1mm 0 2mm}}.m{{color:#fde68a;font-weight:700}}
.how{{border:1px solid #dfe7e2;border-radius:8px;padding:3mm 4mm;margin:0 0 5mm;color:#334155;font-size:9.4pt}}
h2{{font-size:14pt;color:#fff;background:#14532d;border-radius:8px;padding:1.6mm 4mm;margin:5mm 0 3mm;display:flex;justify-content:space-between;align-items:center;break-after:avoid}}h2 small{{font-size:9pt}}
ol{{columns:2;column-gap:8mm;margin:0;padding-left:8mm}}li{{break-inside:avoid;margin:0 0 1.7mm}}li::marker{{color:#5b6b62;font-size:8.4pt}}li b{{display:block;color:#14532d}}'''
doc = f'''<!DOCTYPE html><html lang="hi"><meta charset="utf-8"><title>उत्तराखंड GK</title><style>{css}</style><header><p class="m">पहाड़ परीक्षा, pahadpariksha.in</p><h1>उत्तराखंड सामान्य ज्ञान: {n} प्रश्न और उत्तर</h1><p>UKSSSC, UKPSC, पुलिस और राज्य की सभी परीक्षाओं के लिए। दिसंबर 2026 तक अपडेट।</p></header>
<p class="how"><b>कैसे दोहराएँ:</b> हरा उत्तर ढककर प्रश्न पढ़िए, उत्तर बोलिए और फिर मिलाइए। पूरी व्याख्या और स्रोत वेबसाइट के अध्यायों में हैं। तैयारी जाँचने के लिए फ़्री टेस्ट: pahadpariksha.in/mock-test</p>{"".join(body)}</html>'''
out = ROOT / 'public/pdf/uttarakhand-gk.pdf'
with tempfile.TemporaryDirectory() as td:
    p = pathlib.Path(td) / 'a.html'; p.write_text(doc)
    subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--no-pdf-header-footer', f'--print-to-pdf={out}', p.as_uri()], check=True, capture_output=True)
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
r, w = PdfReader(str(out)), PdfWriter(); N = len(r.pages)
for i, pg in enumerate(r.pages):
    W = float(pg.mediabox.width); b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(W, float(pg.mediabox.height)))
    c.setFont('Helvetica', 7.5); c.setFillColorRGB(.36, .42, .38); c.drawString(37, 20, 'pahadpariksha.in  |  Uttarakhand GK'); c.drawRightString(W - 37, 20, f'{i + 1} / {N}'); c.save(); b.seek(0)
    pg.merge_page(PdfReader(b).pages[0]); w.add_page(pg)
w.add_metadata({'/Title': 'Uttarakhand GK in Hindi (Question and Answer) - pahadpariksha.in', '/Author': 'pahadpariksha.in'})
w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
for pg in w.pages: pg.compress_content_streams()
w.write(str(out))
(ROOT / 'src/data/gk-pdf.json').write_text(json.dumps(dict(total=n, pages=N, kb=out.stat().st_size // 1024, sections=counts), ensure_ascii=False, indent=1))
print(n, 'questions', N, 'pages', out.stat().st_size, counts)
