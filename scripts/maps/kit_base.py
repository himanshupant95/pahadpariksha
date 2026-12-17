"""Shared print helpers for kit.py and timeline.py: page frame, fonts, PDF and PNG export."""
import os, base64, subprocess, qrcode
from pypdf import PdfReader, PdfWriter
from mapkit import FONT_DIR
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
KIT = ROOT + '/public/maps/kit'
os.makedirs(KIT, exist_ok=True); os.makedirs('out/kit', exist_ok=True)
F = FONT_DIR; LAT = '/home/claude/maps/node_modules/@fontsource/noto-sans/files/'
CSS_F = ''.join(f"@font-face{{font-family:K;font-weight:{w};src:url(file://{F}noto-sans-devanagari-devanagari-{w}-normal.woff2)}}@font-face{{font-family:K;font-weight:{w};src:url(file://{LAT}noto-sans-latin-{w}-normal.woff2);unicode-range:U+0000-02FF,U+2000-22FF}}" for w in (400, 600, 700))
def qr(u):
    q = qrcode.QRCode(border=0, box_size=1); q.add_data(u); q.make(); m = q.get_matrix(); n = len(m)
    return f'<svg viewBox="0 0 {n} {n}" class="qr" shape-rendering="crispEdges"><path d="' + ''.join(f'M{x},{y}h1v1h-1z' for y, r in enumerate(m) for x, v in enumerate(r) if v) + '"/></svg>'
LOGO = base64.b64encode(open(ROOT + '/social/tools/logo-238.png', 'rb').read()).decode()
CRED = {'hi': 'सीमाएँ: जनगणना 2011 (DataMeet, CC BY 4.0)। नदियाँ: © OpenStreetMap contributors (ODbL)। मुफ़्त उपयोग, नाम के साथ (CC BY 4.0)।',
        'en': 'Boundaries: Census of India 2011 (DataMeet, CC BY 4.0). Rivers: © OpenStreetMap contributors (ODbL). Free to use with credit (CC BY 4.0).'}
def page(lang, title, sub, body, url, practice=False, size='A4'):
    nm = ('<div class="nm"><span>नाम</span><i></i><span>कक्षा</span><i class="s"></i><span>दिनांक</span><i class="s"></i></div>' if lang == 'hi' else '<div class="nm"><span>Name</span><i></i><span>Class</span><i class="s"></i><span>Date</span><i class="s"></i></div>') if practice else ''
    return f'''<section class="pg {size}"><header><img src="data:image/png;base64,{LOGO}"><div><h1>{title}</h1><p>{sub}</p></div></header>{nm}{body}
<footer>{qr('https://pahadpariksha.in' + url)}<div><b>{'पहाड़ परीक्षा' if lang == 'hi' else 'Pahad Pariksha'}</b> · pahadpariksha.in{url}<br>{CRED[lang]}</div></footer></section>'''
CSS = CSS_F + '''*{box-sizing:border-box}body{margin:0;font-family:K,sans-serif;color:#0f172a;-webkit-print-color-adjust:exact}svg text{font-family:K}
.pg{width:210mm;height:296.6mm;padding:9mm 10mm 8mm;display:flex;flex-direction:column;break-after:page;overflow:hidden;background:#fff}
header{display:flex;gap:4mm;align-items:center;border-bottom:.7mm solid #14532d;padding-bottom:2.5mm}header img{width:13mm;height:13mm;border-radius:2mm}h1{font-size:17pt;line-height:1.25;margin:0;color:#14532d}header p{margin:.5mm 0 0;font-size:9.6pt;color:#475569}
.nm{display:flex;gap:2mm;align-items:flex-end;font-size:9.6pt;margin:4mm 0 0}.nm i{flex:3;border-bottom:.25mm solid #64748b;height:5mm}.nm i.s{flex:1}
.map{margin:3mm 0 2mm}.map svg{display:block}.sm{width:76%;margin:2mm auto 1mm}
.ln{columns:2;column-gap:8mm;margin:0;padding:0;list-style:none;font-size:11pt}.ln li{display:flex;gap:2.5mm;align-items:flex-end;height:7.9mm;break-inside:avoid}.ln b{min-width:7mm;color:#14532d}.ln i{flex:1;border-bottom:.25mm solid #64748b}
table{border-collapse:collapse;width:100%;font-size:9pt}th,td{border-bottom:.2mm solid #cbd5e1;padding:.95mm 1.6mm;text-align:left}th{background:#14532d;color:#fff;font-size:8.8pt}td b{color:#14532d}.two{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.lg{display:flex;flex-wrap:wrap;gap:1.2mm 5mm;font-size:8.8pt;margin:0 0 2mm}.lg span::before{content:"";display:inline-block;width:8mm;height:1mm;margin:0 1.6mm .9mm 0;background:var(--c);vertical-align:middle}
.pr{display:flex;gap:2mm;margin:2.5mm 0 0}.pr div{flex:1;background:#eff6ff;border:.25mm solid #bfdbfe;border-radius:1.6mm;padding:1.4mm;text-align:center;font-size:8.4pt}.pr b{display:block;color:#1d4ed8;font-size:9.4pt}
footer{margin-top:auto;display:flex;gap:4mm;align-items:center;border-top:.25mm solid #cbd5e1;padding-top:2mm;font-size:7.6pt;color:#475569;line-height:1.5}footer b{color:#14532d}.qr{width:13mm;height:13mm;flex:none}
.A3{width:297mm;height:419.6mm;padding:13mm 14mm 11mm}.A3 h1{font-size:30pt}.A3 header p{font-size:13pt}.A3 header img{width:21mm;height:21mm}.A3 table{font-size:10.6pt}.A3 th{font-size:10.6pt}.A3 td,.A3 th{padding:1.5mm 1.8mm}.A3 .lg{font-size:12.4pt;gap:2mm 7mm}.A3 .pr{margin:4mm 0}.A3 .pr div{font-size:12pt;padding:2.2mm}.A3 .pr b{font-size:14pt}.A3 footer{font-size:10pt}.A3 .qr{width:20mm;height:20mm}.nt{margin-top:4mm}.nt i{display:block;border-bottom:.2mm solid #cbd5e1;height:8.2mm}'''
def chrome(args): subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=5000'] + args, check=True, capture_output=True)
def pdf(name, pages, size='A4', title='', extra=''):
    h = os.path.abspath(f'out/kit/{name}.html'); open(h, 'w').write(f'<!doctype html><meta charset="utf-8"><title>{title}</title><style>@page{{size:{size};margin:0}}{CSS}{extra}</style>{"".join(pages)}')
    chrome(['--no-pdf-header-footer', f'--print-to-pdf={KIT}/{name}.pdf', 'file://' + h])
    r = PdfReader(f'{KIT}/{name}.pdf'); w = PdfWriter(clone_from=r); w.add_metadata({'/Title': title, '/Author': 'Pahad Pariksha, pahadpariksha.in'}); w.write(f'{KIT}/{name}.pdf')
    print(name, len(r.pages), 'pages', os.path.getsize(f'{KIT}/{name}.pdf') // 1024, 'KB')
def png(name, pdfname, pageno, px):
    subprocess.run(['pdftoppm', '-png', '-r', '300' if px > 2400 else '220', '-f', str(pageno), '-l', str(pageno), '-singlefile', f'{KIT}/{pdfname}.pdf', f'out/kit/{name}'], check=True)

