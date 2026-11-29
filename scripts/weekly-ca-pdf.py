#!/usr/bin/env python3
"""Build the detailed weekly National & International CA PDF from src/data/national-ca/<slug>.json.

Usage: python3 scripts/weekly-ca-pdf.py 2026-11-29
Writes public/pdf/weekly-ca-<slug>.pdf (HTML -> headless Chrome print).
"""
import html, json, pathlib, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / 'scripts' / 'fonts'
CAT_ORDER = ['राजव्यवस्था व शासन', 'अर्थव्यवस्था', 'सरकारी योजनाएँ व पहल', 'रिपोर्ट व सूचकांक', 'अंतरराष्ट्रीय संबंध व संगठन',
             'पर्यावरण व पारिस्थितिकी', 'विज्ञान, प्रौद्योगिकी, अंतरिक्ष व रक्षा', 'पुरस्कार व सम्मान', 'नियुक्तियाँ', 'खेल',
             'कला, संस्कृति व फ़िल्म', 'महत्वपूर्ण दिवस']
MON = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']
e = html.escape


def hd(s):
    y, m, d = s.split('-')
    return f'{int(d)} {MON[int(m) - 1]} {y}'


def build(slug):
    data = json.loads((ROOT / 'src/data/national-ca' / f'{slug}.json').read_text())
    wk, items, quiz = data['week'], data['items'], data['quiz']
    cats = CAT_ORDER + sorted({i['cat'] for i in items} - set(CAT_ORDER))
    groups = [(c, [i for i in items if i['cat'] == c]) for c in cats]
    groups = [(c, l) for c, l in groups if l]
    n_off = sum(1 for i in items if i['tag'] == '✅')
    n_uk = sum(1 for i in items if i.get('uk'))

    toc = ''.join(f'<li><span>{e(c)}</span><b>{len(l)}</b></li>' for c, l in groups)
    body, num = [], 0
    for c, l in groups:
        body.append(f'<h2 class="cat">{e(c)}</h2>')
        for i in l:
            num += 1
            pts = ''.join(f'<li>{e(p)}</li>' for p in i['pts'])
            st = ''.join(f'<li>{e(s)}</li>' for s in i.get('static', []))
            src = ' · '.join(e(t) for t, _ in i['src'])
            body.append(f'''<article class="item">
  <div class="meta"><span class="no">{num:02d}</span><span>{hd(i['date'])}</span><span>{e(i['region'])}</span>
  <span class="tag">{'✅ सत्यापित' if i['tag'] == '✅' else '☑️ पुष्ट'}</span>{'<span class="ukb">🏔️ उत्तराखण्ड कनेक्शन</span>' if i.get('uk') else ''}</div>
  <h3>{e(i['h'])}</h3>
  <ul class="pts">{pts}</ul>
  {f'<div class="box st"><b>स्थैतिक जोड़</b><ul>{st}</ul></div>' if st else ''}
  <div class="box ex"><b>परीक्षा दृष्टि:</b> {e(i['exam'])}</div>
  <p class="src">स्रोत: {src}</p>
</article>''')

    rows = ''.join(f'<tr><td>{k + 1}</td><td>{e(i["h"])}</td><td>{hd(i["date"])}</td></tr>'
                   for k, i in enumerate([i for _, l in groups for i in l]))
    L = 'कखगघ'
    qs = ''.join(f'<li class="q"><p>{e(q["q"])}</p><ol class="opt">'
                 + ''.join(f'<li><b>({L[k]})</b> {e(o)}</li>' for k, o in enumerate(q['options'])) + '</ol></li>' for q in quiz)
    keys = ''.join(f'<li><b>{n + 1}. ({L[q["answer"]]}) {e(q["options"][q["answer"]])}</b> — {e(q["explain"])}</li>' for n, q in enumerate(quiz))
    grid = ''.join(f'<span>{n + 1}–({L[q["answer"]]})</span>' for n, q in enumerate(quiz))

    return f'''<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>साप्ताहिक करेंट अफेयर्स {e(wk['label'])}</title>
<style>
@font-face {{ font-family: NSD; src: url("file://{FONTS}/NotoSansDevanagari-Regular.ttf"); font-weight: 400; }}
@font-face {{ font-family: NSD; src: url("file://{FONTS}/NotoSansDevanagari-SemiBold.ttf"); font-weight: 600; }}
@font-face {{ font-family: NSD; src: url("file://{FONTS}/NotoSansDevanagari-Bold.ttf"); font-weight: 700; }}
@font-face {{ font-family: NS; src: url("file://{FONTS}/NotoSans-Regular.ttf"); font-weight: 400; }}
@font-face {{ font-family: NS; src: url("file://{FONTS}/NotoSans-Bold.ttf"); font-weight: 700; }}
@page {{ size: A4; margin: 15mm 14mm 17mm; }}
:root {{ --g: #14532d; --g2: #166534; --gs: #ecfdf3; --am: #fff7e6; --line: #d8e3dc; --mut: #5b6b62; }}
* {{ box-sizing: border-box; }}
body {{ font-family: NS, NSD, sans-serif; font-size: 10.6pt; line-height: 1.6; color: #17211b; margin: 0; }}
.cover {{ height: 255mm; display: flex; flex-direction: column; page-break-after: always; }}
.band {{ background: linear-gradient(135deg, #14532d, #1f7a45); color: #fff; border-radius: 14px; padding: 16mm 12mm 12mm; }}
.band .brand {{ font-weight: 700; letter-spacing: .5px; opacity: .9; font-size: 11pt; }}
.band h1 {{ font-size: 25pt; line-height: 1.3; margin: 6mm 0 3mm; }}
.band .wk {{ font-size: 15pt; font-weight: 600; }}
.stats {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; margin: 8mm 0 6mm; }}
.stats div {{ border: 1px solid var(--line); border-radius: 10px; padding: 4mm; text-align: center; background: var(--gs); }}
.stats b {{ display: block; font-size: 18pt; color: var(--g); }}
.stats span {{ font-size: 9pt; color: var(--mut); }}
.toc h2 {{ font-size: 13pt; color: var(--g); margin: 0 0 2mm; }}
.toc ul {{ list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 8mm; }}
.toc li {{ display: flex; justify-content: space-between; border-bottom: 1px dotted var(--line); padding: 1.4mm 0; break-inside: avoid; }}
.how {{ margin-top: auto; font-size: 9.2pt; color: var(--mut); border-top: 1px solid var(--line); padding-top: 3mm; }}
h2.cat {{ background: var(--g); color: #fff; font-size: 12.5pt; padding: 2mm 4mm; border-radius: 6px; margin: 6mm 0 3mm; break-after: avoid; }}
.item {{ border: 1px solid var(--line); border-radius: 9px; padding: 3.5mm 4.5mm; margin: 0 0 4mm; }}
.item h3, .item .meta {{ break-after: avoid; }} .box, .pts li {{ break-inside: avoid; }}
.meta {{ display: flex; flex-wrap: wrap; gap: 3mm; font-size: 8.5pt; color: var(--mut); align-items: center; }}
.meta .no {{ background: var(--g2); color: #fff; border-radius: 4px; padding: 0 2mm; font-weight: 700; }}
.meta .ukb {{ color: var(--g2); font-weight: 600; }}
.item h3 {{ font-size: 11.6pt; line-height: 1.45; margin: 1.5mm 0 1.5mm; color: #0f2e1b; }}
.pts {{ margin: 0 0 2mm; padding-left: 5mm; }}
.pts li {{ margin: .6mm 0; }}
.box {{ border-radius: 6px; padding: 2mm 3.5mm; margin: 2mm 0; font-size: 10pt; }}
.box ul {{ margin: .5mm 0 0; padding-left: 5mm; }}
.st {{ background: var(--gs); border-left: 3px solid var(--g2); }}
.ex {{ background: var(--am); border-left: 3px solid #d97706; }}
.src {{ font-size: 8.3pt; color: var(--mut); margin: 1.5mm 0 0; }}
.sec {{ page-break-before: always; }}
.sec h2 {{ font-size: 14pt; color: var(--g); border-bottom: 2px solid var(--g2); padding-bottom: 1.5mm; }}
table {{ width: 100%; border-collapse: collapse; font-size: 9.4pt; }}
th, td {{ border: 1px solid var(--line); padding: 1.6mm 2.4mm; vertical-align: top; text-align: left; }}
th {{ background: var(--gs); }}
tr {{ break-inside: avoid; }}
td:first-child {{ width: 8mm; text-align: center; }} td:last-child {{ width: 30mm; white-space: nowrap; }}
ol.qs {{ padding-left: 6mm; }}
.q {{ break-inside: avoid; margin-bottom: 3mm; }}
.q p {{ margin: 0 0 1mm; font-weight: 600; }}
.opt {{ list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: .5mm 6mm; }}
.grid {{ display: grid; grid-template-columns: repeat(10, 1fr); gap: 1.5mm; margin: 2mm 0 4mm; }}
.grid span {{ border: 1px solid var(--line); border-radius: 4px; text-align: center; font-weight: 700; padding: 1mm 0; background: var(--gs); }}
.keys {{ list-style: none; padding: 0; }}
.keys li {{ margin: 0 0 2mm; break-inside: avoid; font-size: 9.8pt; }}
.end {{ margin-top: 6mm; font-size: 9pt; color: var(--mut); border-top: 1px solid var(--line); padding-top: 3mm; }}
</style></head><body>
<section class="cover">
  <div class="band"><div class="brand">pahadpariksha.in · पहाड़ परीक्षा</div>
    <h1>साप्ताहिक राष्ट्रीय एवं अंतरराष्ट्रीय करेंट अफेयर्स</h1>
    <div class="wk">{e(wk['label'])}</div>
    <p style="margin:4mm 0 0;opacity:.92">UKPSC · UKSSSC · अन्य राज्य व केंद्रीय प्रतियोगी परीक्षाओं हेतु — विस्तृत बिंदु, स्थैतिक जोड़ और परीक्षा दृष्टि</p></div>
  <div class="stats"><div><b>{len(items)}</b><span>विस्तृत बिंदु</span></div><div><b>{n_off}</b><span>✅ सत्यापित</span></div>
    <div><b>{n_uk}</b><span>🏔️ उत्तराखण्ड कनेक्शन</span></div><div><b>{len(quiz)}</b><span>अभ्यास प्रश्न</span></div></div>
  <div class="toc"><h2>विषय-सूची</h2><ul>{toc}<li><span>एक पंक्ति में सार</span><b>✓</b></li><li><span>अभ्यास प्रश्नोत्तरी + उत्तर-कुंजी</span><b>{len(quiz)}</b></li></ul></div>
  <div class="how"><b>कैसे पढ़ें:</b> हर बिंदु में पहले घटना के मुख्य तथ्य, फिर हरे बॉक्स में संबंधित स्थैतिक सामान्य ज्ञान और नारंगी बॉक्स में परीक्षा दृष्टि दी गई है।
  ✅ सत्यापित = आधिकारिक/प्राथमिक स्रोत से मिलाया गया · ☑️ पुष्ट = विश्वसनीय स्रोत से पुष्ट वार्षिक/स्थैतिक तथ्य। प्रश्नोत्तरी स्व-निर्मित है, पिछले वर्षों के प्रश्न (PYQ) नहीं।
  पूरी ऑनलाइन सामग्री व स्रोत लिंक: pahadpariksha.in/current-affairs/national/</div>
</section>
{''.join(body)}
<section class="sec"><h2>एक पंक्ति में सार (त्वरित पुनरावृत्ति)</h2>
<table><thead><tr><th>#</th><th>तथ्य</th><th>तिथि</th></tr></thead><tbody>{rows}</tbody></table></section>
<section class="sec"><h2>साप्ताहिक अभ्यास प्रश्नोत्तरी ({len(quiz)} प्रश्न)</h2>
<p style="color:var(--mut);font-size:9.4pt;margin-top:0">पहले स्वयं हल करें, फिर अगले पृष्ठ पर उत्तर-कुंजी देखें।</p><ol class="qs">{qs}</ol></section>
<section class="sec"><h2>उत्तर-कुंजी व व्याख्या</h2><div class="grid">{grid}</div><ol class="keys">{keys}</ol>
<div class="end">© pahadpariksha.in — यह संकलन PIB, केंद्रीय मंत्रालयों, RBI, आकाशवाणी और अंतरराष्ट्रीय संस्थाओं की विज्ञप्तियों तथा विश्वसनीय समाचार स्रोतों पर आधारित है। हर बिंदु का स्रोत लिंक वेबसाइट पर उपलब्ध है। कोई त्रुटि दिखे तो pahadpariksha.in/contact/ पर बताएँ।</div></section>
</body></html>'''


def data_label(slug):
    w = json.loads((ROOT / 'src/data/national-ca' / f'{slug}.json').read_text())['week']
    a, b = w['from'].split('-'), w['to'].split('-')
    en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return f"{int(a[2])}–{int(b[2])} {en[int(b[1]) - 1]} {b[0]}"


def stamp(path, label):
    """Add a Latin-only footer with page numbers to every page except the cover."""
    import io
    from pypdf import PdfReader, PdfWriter
    from reportlab.pdfgen import canvas
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    pdfmetrics.registerFont(TTFont('NS', str(FONTS / 'NotoSans-Regular.ttf')))
    r = PdfReader(str(path)); w = PdfWriter(); n = len(r.pages)
    for i, pg in enumerate(r.pages):
        if i:
            W, H = float(pg.mediabox.width), float(pg.mediabox.height)
            buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(W, H)); c.setFont('NS', 7.5); c.setFillColorRGB(.36, .42, .38)
            c.setStrokeColorRGB(.85, .89, .86); c.line(40, 30, W - 40, 30)
            c.drawString(40, 19, f'pahadpariksha.in  ·  Weekly National & International Current Affairs  ·  {label}')
            c.drawRightString(W - 40, 19, f'{i + 1} / {n}'); c.save(); buf.seek(0)
            pg.merge_page(PdfReader(buf).pages[0])
        w.add_page(pg)
    w.add_metadata({'/Title': f'Weekly National & International Current Affairs {label} — pahadpariksha.in', '/Author': 'pahadpariksha.in'})
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    for pg in w.pages: pg.compress_content_streams()
    with open(path, 'wb') as f: w.write(f)


def main():
    slug = sys.argv[1]
    out = ROOT / 'public/pdf' / f'weekly-ca-{slug}.pdf'
    with tempfile.TemporaryDirectory() as td:
        page = pathlib.Path(td) / 'w.html'
        page.write_text(build(slug))
        subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files',
                        '--no-pdf-header-footer', f'--print-to-pdf={out}', page.as_uri()], check=True, capture_output=True)
    stamp(out, data_label(slug))
    print(out, out.stat().st_size)


if __name__ == '__main__':
    main()
