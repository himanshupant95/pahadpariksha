import pathlib
import json, glob, re, html, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from render import FONTCSS, to_pdf, footer
D = str(pathlib.Path(__file__).resolve().parents[2] / 'src/data') + '/'
CH = [('itihas','इतिहास, रियासतें और आंदोलन'),('bhugol','भूगोल, नदियाँ, वन और पर्यावरण'),('janganana','जनगणना, ज़िले और जनसंख्या'),('sanskriti','संस्कृति, जनजातियाँ, साहित्य और पर्यटन'),('rajvyavastha','राजव्यवस्था और प्रशासन'),('arth','अर्थव्यवस्था, योजनाएँ और संस्थान'),('hindi','सामान्य हिंदी')]
T = {}
for g, tags in dict(
 itihas='इतिहास राष्ट्रीय_आंदोलन टिहरी_रियासत परमार_वंश प्राचीन_इतिहास राज्य_गठन राज्य_आंदोलन सामाजिक_आंदोलन आंदोलन चंद_वंश प्रागैतिहास ब्रिटिश_शासन कत्यूरी_वंश व्यक्तित्व',
 bhugol='भूगोल नदी झील वन वन्यजीव पर्यावरण कृषि आपदा दर्रे भौगोलिक_स्वरूप हिमनद पर्वत बाँध जलविद्युत सीमा भू-माप पशुचारण',
 janganana='जनगणना जनसंख्या ज़िले',
 sanskriti='संस्कृति जनजाति मंदिर मेले साहित्य लोकनृत्य पुस्तकें चित्रकला त्योहार हस्तशिल्प पत्रकारिता धार्मिक_स्थल यात्रा वाद्य लोकगीत आभूषण बोलियाँ लोक_देवता भाषा सिनेमा पर्यटन खेल सम्मान पुरस्कार',
 rajvyavastha='राजव्यवस्था प्रशासन पंचायती_राज विधानसभा राज्य_प्रतीक उच्च_न्यायालय चुनाव राज्यपाल नगर_निकाय मुख्यमंत्री राजनीतिक_दल क़ानून आयोग आरक्षण',
 arth='अर्थव्यवस्था उद्योग परियोजना योजनाएँ संस्थान सूचकांक राजकोष कर गरीबी शिक्षा परिवहन विविध').items():
    for t in tags.split(): T[t.replace('_',' ')] = g
DROP_T = {'करेंट अफेयर्स','समसामयिक'}
qs, seen, dropped = [], set(), 0
def add(q, src, year, g):
    global dropped
    if q.get('a') is None: dropped += 1; return
    k = re.sub(r'\W+','', q['q'] + ''.join(q['o']))
    if k in seen: return
    seen.add(k); qs.append(dict(q, _src=src, _y=year, _g=g))
for f in glob.glob(D+'pyq/*.json'):
    p = json.load(open(f)); y = int(re.search(r'20\d\d', p['examDate']).group())
    # paid book keeps papers with a final/amended key only (a provisional key can still change after objections)
    if p.get('official') is False or 'औपबंधिक' in p['keyType']: continue
    for q in p['questions']:
        if q['t'] in DROP_T: dropped += 1; continue
        if q['t'] not in T: print('UNMAPPED', q['t']); continue
        add(q, p['short'], y, T[q['t']])
a = json.load(open(D+'pyq-archive.json'))
for q in a['questions']:
    if q['g'] == 'samsamayik': dropped += 1; continue
    g = 'janganana' if q['t'] in ('जनगणना','जनसंख्या','ज़िले') else q['g']
    add(q, a['sources'].get(q['src'], 'Upper PCS प्रारंभिक 2025'), int(re.search(r'20\d\d', q['src']).group()), g)
h = json.load(open(D+'pyq-hindi.json'))
for q in h['questions']: add(q, 'पटवारी/लेखपाल 2022', 2023, 'hindi')
e = lambda s: html.escape(str(s))
L = 'ABCD'
def card(q, n):
    st = ''.join(f'<li><b>{e(str(a).strip().rstrip(".:"))}{"." if str(a).strip().rstrip(".:").isdigit() else ":"}</b> {e(b)}</li>' for a, b in q.get('st', []))
    m = q.get('m'); mt = ''
    if m:
        rows = ''.join(f'<tr><td>{e(x)}</td><td>{e(y)}</td></tr>' for x, y in zip(m['a'], m['b']))
        mt = f'<table class="mt"><tr><th>{e(m["h"][0])}</th><th>{e(m["h"][1])}</th></tr>{rows}</table>'
    opts = ''.join(f'<li><i>{L[i]}</i>{e(o)}</li>' for i, o in enumerate(q['o']))
    tail = f'<p class="tl">{e(q["tail"])}</p>' if q.get('tail') else ''
    return (f'<div class="q"><p class="qh"><span class="n">{n}</span><span class="sr">{e(q["_src"])}</span></p><p class="qt">{e(q["q"])}</p>'
            f'{"<ul class=st>"+st+"</ul>" if st else ""}{mt}{tail}<ol class="op">{opts}</ol>'
            f'<div class="an"><b>उत्तर: {L[q["a"]]}. {e(q["o"][q["a"]])}</b><span>{e(q["e"])}</span></div></div>')
body, counts, n = [], {}, 0
for g, name in CH:
    items = sorted([q for q in qs if q['_g'] == g], key=lambda q: (-q['_y'], q['_src'], q.get('n', 0)))
    counts[name] = len(items)
    cards = []
    for q in items: n += 1; cards.append(card(q, n))
    body.append(f'<section class="ch"><h2><span>{name}</span><small>{len(items)} प्रश्न</small></h2><div class="cols">{"".join(cards)}</div></section>')
papers = sorted({(q['_y'], q['_src']) for q in qs}, reverse=True)
toc = ''.join(f'<tr><td>{i+1}</td><td>{name}</td><td>{counts[name]}</td></tr>' for i, (g, name) in enumerate(CH))
srcs = ' · '.join(e(s) for y, s in papers)
CSS = FONTCSS + '''
@page{size:A4;margin:13mm 11mm 16mm}*{box-sizing:border-box}body{font-family:NS,NSD,sans-serif;font-size:9.3pt;line-height:1.45;color:#14201a;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cover{height:268mm;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(150deg,#0f3d24 0%,#14532d 45%,#1e3a8a 100%);color:#fff;border-radius:6mm;padding:16mm 14mm;break-after:page}
.cover .b{font-weight:700;color:#fde68a;letter-spacing:.3px;font-size:11pt}.cover h1{font-size:34pt;line-height:1.2;margin:10mm 0 4mm}.cover .s{font-size:13pt;color:#dbeafe;max-width:150mm}
.cover .stat{display:flex;gap:6mm;margin-top:10mm}.cover .stat div{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:4mm;padding:4mm 6mm}.cover .stat b{display:block;font-size:22pt}.cover .stat small{font-size:9pt;color:#e0e7ff}
.cover .in{background:rgba(0,0,0,.18);border-radius:4mm;padding:5mm 7mm;font-size:11pt}.cover .in p{margin:0 0 2mm;color:#fde68a}.cover .in ul{margin:0;padding:0;list-style:none}.cover .in li{display:flex;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.15);padding:1.5mm 0}.cover .in li span{font-weight:700}
.cover .ft{font-size:9.5pt;color:#c7d2fe}
.intro h2,.ch h2{font-size:14pt;color:#fff;background:#14532d;border-radius:2.5mm;padding:2mm 4mm;margin:0 0 4mm;display:flex;justify-content:space-between;align-items:center;break-after:avoid}.ch h2 small{font-size:9pt;font-weight:600;color:#bbf7d0}
.intro{break-after:page}.intro p,.intro li{font-size:10pt}.intro table{border-collapse:collapse;width:100%;margin:3mm 0 5mm}.intro td,.intro th{border:1px solid #d6e2da;padding:1.6mm 3mm;text-align:left}.intro th{background:#ecf5ef}
.box{border:1px solid #d6e2da;background:#f6faf7;border-radius:3mm;padding:3mm 4mm;margin:3mm 0}.src{font-size:8.6pt;color:#475569}
.ch{break-before:page}.cols{columns:2;column-gap:6mm;column-fill:auto}
.q{break-inside:avoid;border:1px solid #dfe7e2;border-radius:2.5mm;padding:2.4mm 3mm;margin:0 0 3mm;background:#fff}
.qh{display:flex;justify-content:space-between;margin:0 0 1mm;font-size:7.8pt}.qh .n{background:#14532d;color:#fff;border-radius:1.5mm;padding:0 1.8mm;font-weight:700}.qh .sr{color:#64748b}
.qt{margin:0 0 1.4mm;font-weight:600}.op{list-style:none;margin:0;padding:0}.op li{margin:0 0 .5mm;padding-left:5mm;text-indent:-5mm}.op i{font-style:normal;font-weight:700;color:#1e3a8a;display:inline-block;width:5mm;text-indent:0}
.st{margin:0 0 1.4mm;padding-left:0;list-style:none}.st li{margin:0 0 .6mm}.tl{margin:0 0 1mm;font-style:italic;color:#334155}
.mt{border-collapse:collapse;width:100%;margin:0 0 1.5mm;font-size:8.6pt}.mt td,.mt th{border:1px solid #d6e2da;padding:.6mm 1.6mm;text-align:left;vertical-align:top}.mt th{background:#ecf5ef}
.an{margin-top:1.5mm;background:#ecfdf3;border-left:2.5px solid #16a34a;border-radius:1.5mm;padding:1.4mm 2.4mm;font-size:8.6pt}.an b{display:block;color:#14532d}.an span{color:#1f2937}
'''
total = len(qs)
doc = f'''<!DOCTYPE html><html lang="hi"><meta charset="utf-8"><title>उत्तराखंड GK PYQ बैंक</title><style>{CSS}</style><body>
<div class="cover"><div><p class="b">पहाड़ परीक्षा · pahadpariksha.in</p><h1>उत्तराखंड GK<br>PYQ बैंक</h1><p class="s">UKPSC की असली परीक्षाओं के उत्तराखंड-संबंधी प्रश्न, विषयवार, उत्तर और व्याख्या सहित।</p>
<div class="stat"><div><b>{total}</b><small>हल प्रश्न</small></div><div><b>{len(papers)}</b><small>प्रश्नपत्र</small></div><div><b>2002–2026</b><small>परीक्षा वर्ष</small></div></div></div>
<div class="in"><p><b>अंदर क्या है</b></p><ul>{"".join(f"<li>{name} <span>{counts[name]}</span></li>" for g, name in CH)}</ul></div><p class="ft">RO/ARO · Upper/Lower PCS · UKSSSC समूह ग · पुलिस SI/कांस्टेबल · पटवारी/लेखपाल<br>संस्करण: दिसंबर 2026</p></div>
<div class="intro"><h2>इस बुक का उपयोग कैसे करें</h2>
<p>हर अध्याय में प्रश्न नई परीक्षा से पुरानी के क्रम में हैं। हर प्रश्न के ऊपर दाईं ओर लिखा है कि वह किस परीक्षा में आया।</p>
<ol><li><b>पहला दौर:</b> हरे उत्तर-बॉक्स को कागज़ से ढकें, प्रश्न हल करें, फिर मिलाएँ।</li><li><b>गलत प्रश्नों पर निशान लगाएँ</b> और व्याख्या पढ़ें। व्याख्या में वही तथ्य है जो दोबारा दूसरे रूप में पूछा जाता है।</li><li><b>तीन दिन बाद</b> केवल निशान वाले प्रश्न दोहराएँ। परीक्षा से पहले एक बार पूरा बैंक।</li></ol>
<table><tr><th>#</th><th>अध्याय</th><th>प्रश्न</th></tr>{toc}<tr><th></th><th>कुल</th><th>{total}</th></tr></table>
<div class="box"><b>उत्तरों के बारे में:</b> 2023 से 2026 के 9 प्रश्नपत्रों के उत्तर UKPSC की आधिकारिक (संशोधित या अंतिम) उत्तर कुंजियों के अनुसार हैं। बाकी पुराने प्रश्नपत्रों के उत्तर हमने मानक स्रोतों से जाँचे हैं। जहाँ आयोग का उत्तर किसी नए आँकड़े से अलग है, वहाँ व्याख्या में यह साफ़ लिखा है। आयोग द्वारा निरस्त प्रश्न और पुराने वर्षों के करेंट अफेयर्स प्रश्न इसमें शामिल नहीं हैं, क्योंकि उनके तथ्य अब बदल चुके हैं।</div>
<p class="src"><b>प्रश्नपत्र:</b> {srcs}</p>
<p class="src">यह PDF आपके निजी अध्ययन के लिए है। कृपया इसे आगे शेयर न करें। नए अपडेट और फ़्री टेस्ट: pahadpariksha.in · Telegram: t.me/pahadpariksha</p></div>
{"".join(body)}</body></html>'''
out = str(pathlib.Path(__file__).resolve().parents[2] / 'store-out') + '/Uttarakhand-GK-PYQ-Bank.pdf'
import os; os.makedirs(pathlib.Path(__file__).resolve().parents[2] / 'store-out', exist_ok=True)
to_pdf(doc, out); N = footer(out, 'pahadpariksha.in  |  Uttarakhand GK PYQ Bank')
print(total, 'qs', N, 'pages', dropped, 'dropped', counts, os.path.getsize(out)//1024, 'KB')
