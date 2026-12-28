#!/usr/bin/env python3
"""Hand-designed monthly Uttarakhand current-affairs magazine PDF.

Usage: python3 scripts/monthly-ca-pdf.py 2026-11
Reads  src/data/digest.json (points of that month) and src/data/ca-practice/<month>.json (practice questions).
Writes public/pdf/uttarakhand-ca-<month>.pdf  (HTML -> headless Chrome print, then page-number footer).
"""
import base64, html, io, json, pathlib, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / 'scripts' / 'fonts'
import re
def e(t):
    # reading-text rule: no semicolons, no quote marks around ordinary words, no slashes between words
    t = str(t).replace('; ', ', ').replace(';', ',')
    t = re.sub(r"[\u2018\u2019\u201c\u201d\"']", '', t)
    t = re.sub(r'(?<=\S) / (?=\S)', ', ', t)
    return html.escape(t)
MON = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']
EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
# points left out of the print edition (duplicate, promotional, or conflicting with official lists)
SKIP = {'2026-11': ['कार्तिक महादीपम उत्सव का ऐलान किया गया', 'Onyxx', 'विजय प्रसाद डिमरी']}
# "numbers at a glance" box, per month. A month without an entry prints no box (never another month's numbers).
NUMS = {
    '2026-01': [
        ('52.07', 'निर्यात तैयारी सूचकांक 2024 में अंक, अपनी श्रेणी में पहला'), ('10 वर्ष', 'उपनल कर्मियों के लिए पहले चरण की सेवा अवधि'),
        ('100 किलोटन', '2030 तक हरित हाइड्रोजन की वार्षिक क्षमता का लक्ष्य'), ('30 वर्ष', 'गौचर और चिन्यालीसौड़ हवाई पट्टियों का पट्टा'),
        ('1,354.14 एकड़', 'प्राग फ़ार्म की भूमि, ऊधम सिंह नगर'), ('24वाँ', 'लोक सेवा आयोग का वार्षिक प्रतिवेदन'),
        ('अनुच्छेद 213', 'जिसके अधीन संहिता संशोधन अध्यादेश आया'), ('131', 'वर्ष 2026 के पद्म पुरस्कार'),
        ('23 अप्रैल', 'बदरीनाथ के कपाट खुलने की घोषित तिथि'),
    ],
    '2026-02': [
        ('1.141%', 'केंद्रीय करों में राज्य का हिस्सा (पहले 1.118%)'), ('41%', 'विभाज्य पूल में राज्यों का कुल हिस्सा'),
        ('6.03 करोड़', 'वर्ष 2025 में आए पर्यटक और तीर्थयात्री'), ('22', 'एंटी नारकोटिक्स टास्क फ़ोर्स के नए पद'),
        ('₹18,000', 'वन विभाग के 589 दैनिक श्रमिकों का न्यूनतम वेतन'), ('94', 'ईएसआई चिकित्सा सेवा के पद'),
        ('7वाँ', 'भारत-जापान अभ्यास धर्म गार्जियन का संस्करण'), ('11', 'नगर निगम, जहाँ पर्यावरण अभियंता रखे जाएँगे'),
        ('22 अप्रैल', 'केदारनाथ के कपाट खुलने की घोषित तिथि'),
    ],
    '2026-03': [
        ('₹1,11,703.21 करोड़', 'बजट 2026-27'), ('₹3,81,889 करोड़', 'सकल राज्य घरेलू उत्पाद 2025-26'),
        ('₹2,73,921', 'प्रति व्यक्ति आय 2025-26'), ('7.23%', 'स्थिर मूल्यों पर वृद्धि दर'),
        ('6.92%', 'बहुआयामी गरीबी (2021-22 में 9.7%)'), ('52.5', 'राजकोषीय स्वास्थ्य सूचकांक में अंक, दूसरा स्थान'),
        ('12', 'बजट सत्र में पारित विधेयक'), ('5', 'नए मंत्री, 20 मार्च को शपथ'),
        ('2026 से 2031', 'छठे राज्य वित्त आयोग की अवधि'),
    ],
    '2026-11': [
        ('6.92%', 'बहुआयामी गरीबी 2024-25 (2021-22 में 9.7%)'), ('₹2,73,921', 'प्रति व्यक्ति आय (अग्रिम अनुमान)'),
        ('₹13,000 करोड़+', 'राज्य का निर्यात, 2025-26'), ('659.5 हे.', 'उ.प्र. से मिलने वाली भूमि (हरिद्वार 615)'),
        ('16वाँ', 'राष्ट्रपति पुलिस ध्वज पाने वाला राज्य'), ('5.23 लाख', 'बैणी-भुली योजना की लाभार्थी महिलाएँ'),
        ('525', 'हाइड्रो-मौसमी सेंसर राज्य में'), ('79% / 97%', 'ऋषिकेश-कर्णप्रयाग रेल: कुल प्रगति / सुरंग'),
        ('₹5,022 करोड़', 'जमरानी बाँध की संशोधित लागत'), ('39 लाख', 'कार्तिक पूर्णिमा पर हरिद्वार में स्नान'),
        ('₹10,000', 'आशा कार्यकर्ता का नया मासिक मानदेय'), ('28 नवंबर', 'राज्य आपदा प्रबंधन दिवस (पहली बार 2026)'),
    ],
}
# category -> (display name, colour, short code shown in the badge)
CATS = {
    'योजना/नीति': ('योजनाएँ और नीतियाँ', '#4338ca', 'यो'),
    'परियोजना/अवसंरचना': ('परियोजनाएँ और अवसंरचना', '#b45309', 'प'),
    'प्रशासन': ('प्रशासन और शासन', '#0f766e', 'प्र'),
    'अर्थव्यवस्था': ('अर्थव्यवस्था', '#15803d', 'अ'),
    'रिपोर्ट/रैंकिंग': ('रिपोर्ट और रैंकिंग', '#0369a1', 'रि'),
    'पर्यावरण': ('पर्यावरण, वन और वन्यजीव', '#166534', 'प'),
    'पर्यटन/पर्यावरण': ('पर्यटन और पर्यावरण', '#0e7490', 'प'),
    'विज्ञान/शिक्षा': ('विज्ञान और शिक्षा', '#7c3aed', 'वि'),
    'संस्कृति/धर्म': ('संस्कृति, मेले और तीर्थ', '#be185d', 'सं'),
    'पुरस्कार/सम्मान': ('पुरस्कार और सम्मान', '#a16207', 'पु'),
    'नियुक्ति': ('नियुक्तियाँ', '#475569', 'नि'),
    'खेल': ('खेल', '#dc2626', 'खे'),
    'परीक्षा/भर्ती': ('परीक्षा और भर्ती', '#0e7490', 'भ'),
    'अन्य': ('अन्य', '#64748b', 'अ'),
}
ORDER = list(CATS)


def day(s):
    y, m, d = s.split('-')
    return f'{int(d)} {MON[int(m) - 1][:3] if len(MON[int(m)-1]) > 4 else MON[int(m)-1]}'


def full(s):
    y, m, d = s.split('-')
    return f'{int(d)} {MON[int(m) - 1]} {y}'


def qr_data_uri(url):
    import qrcode
    img = qrcode.make(url, border=1, box_size=8)
    buf = io.BytesIO(); img.save(buf, format='PNG')
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


def build(month):
    y, m = month.split('-')
    label = f'{MON[int(m) - 1]} {y}'
    digest = json.loads((ROOT / 'src/data/digest.json').read_text())
    pts = [p for p in digest['points'] if p['date'].startswith(month) and not any(s in p['fact'] for s in SKIP.get(month, []))]
    pts.sort(key=lambda p: p['date'])
    prac = json.loads((ROOT / 'src/data/ca-practice' / f'{month}.json').read_text())
    qs = prac['questions']
    # up to 25 for print: a UKPSC-like mix, about half statement or match based, in date order
    hard = [q for q in qs if q.get('st') or q.get('m')]
    easy = [q for q in qs if not (q.get('st') or q.get('m'))]
    pick = hard[::max(1, len(hard) // 12)][:12]
    pick += easy[::max(1, len(easy) // 13)][:25 - len(pick)]
    pick.sort(key=lambda q: q['date'])
    first, last = pts[0]['date'], pts[-1]['date']
    rng = prac.get('range') or f'{int(first[8:])} से {int(last[8:])} {MON[int(m) - 1]} {y}'

    groups = [(c, [p for p in pts if p['cat'] == c]) for c in ORDER]
    groups = [(c, l) for c, l in groups if l]
    short = len(pts) < 30  # short months: topics run on, no new page per topic
    # e375c049b9 (Swachh Survekshan, corrected later) stays out of the sample so the November top-12 page keeps its picks
    top = sorted([p for p in pts if p.get('imp') == 3 and p.get('id') != 'e375c049b9'], key=lambda p: p['date'])
    if len(top) > 12:  # spread the big stories across the whole month
        top = [top[round(i * (len(top) - 1) / 11)] for i in range(12)]

    # ---------- cover ----------
    toc = ''.join(f'<li><i style="background:{CATS[c][1]}"></i><span>{e(CATS[c][0])}</span><b>{len(l)}</b></li>' for c, l in groups)
    online = f'https://pahadpariksha.in/current-affairs/abhyas/{month}/'
    cover = f'''<section class="cover">
  <svg class="mtn" viewBox="0 0 800 260" preserveAspectRatio="none"><path d="M0 260 L0 170 L90 110 L150 150 L240 60 L320 140 L390 90 L470 160 L560 40 L640 130 L720 80 L800 140 L800 260 Z" fill="rgba(255,255,255,.10)"/><path d="M0 260 L0 210 L120 150 L200 190 L300 120 L380 185 L470 135 L560 195 L660 125 L740 175 L800 150 L800 260 Z" fill="rgba(255,255,255,.14)"/><path d="M548 52 L560 40 L573 55 L566 52 L560 58 Z M228 72 L240 60 L252 74 Z" fill="#fff" opacity=".9"/></svg>
  <div class="cv-top"><span class="brand">पहाड़ परीक्षा · pahadpariksha.in</span><span class="ed">मासिक संकलन</span></div>
  <div class="cv-mid">
    <p class="kick">UKPSC · UKSSSC · लोअर PCS · पुलिस · सभी राज्य परीक्षाओं के लिए</p>
    <h1>उत्तराखंड<br/>करेंट अफेयर्स</h1>
    <div class="month">{e(label)}</div>
    <p class="rng">{e(rng)} की हर परीक्षा-उपयोगी घटना, स्थैतिक तथ्यों के साथ</p>
  </div>
  <div class="cv-stats">
    <div><b>{len(pts)}</b><span>महत्वपूर्ण बिंदु</span></div>
    <div><b>{len(groups)}</b><span>विषय-खंड</span></div>
    <div><b>{len(top)}</b><span>बड़ी ख़बरें</span></div>
    <div><b>{len(pick)}</b><span>अभ्यास प्रश्न + कुंजी</span></div>
  </div>
</section>
<section class="toc-page">
  <h2 class="ph">इस अंक में</h2>
  <ul class="toc">
    <li class="hl"><i></i><span>महीने की बड़ी ख़बरें</span><b>{len(top)}</b></li>
    {toc}
    <li class="hl"><i></i><span>तालिकाओं में महीना (पुरस्कार, परियोजनाएँ, योजनाएँ, संख्याएँ)</span><b>4</b></li>
    <li class="hl"><i></i><span>अभ्यास प्रश्नोत्तरी (UKPSC पैटर्न) और उत्तर-कुंजी</span><b>{len(pick)}</b></li>
  </ul>
  <div class="how">
    <div><b>कैसे पढ़ें</b><p>हर बिंदु में पहले मुख्य घटना है, फिर उससे जुड़े परीक्षा-योग्य तथ्य। रंगीन पट्टी विषय बताती है और बाईं ओर तारीख़। पहले बड़ी ख़बरें पढ़ें, फिर विषयवार दोहराएँ, अंत में प्रश्न हल करें।</p></div>
    <div class="qr"><img src="{qr_data_uri(online)}" alt=""/><p><b>ऑनलाइन टेस्ट</b>इस महीने के {len(qs)} प्रश्न, टाइमर और UKPSC अंक-पद्धति (+1, −¼) के साथ। स्कैन करें या खोलें: pahadpariksha.in/current-affairs/abhyas/{month}/</p></div>
  </div>
  <div class="end"><b>स्रोत और भरोसा:</b> हर बिंदु सरकारी विज्ञप्तियों, राज्य और केंद्र के विभागों तथा प्रमुख समाचार स्रोतों से मिलाकर लिखा गया है। हर बिंदु का मूल स्रोत लिंक वेबसाइट के करेंट अफेयर्स पेज पर है। कोई त्रुटि दिखे तो pahadpariksha.in/contact/ पर बताएँ। रोज़ के बिंदु टेलीग्राम पर: t.me/pahadpariksha</div>
</section>'''

    # ---------- top stories ----------
    tops = ''.join(f'''<article class="top"><span class="tn">{n + 1:02d}</span><div><p class="td">{full(p['date'])} · {e(CATS.get(p['cat'], (p['cat'],))[0])}</p><p class="tf">{e(p['fact'])}</p></div></article>''' for n, p in enumerate(top))
    toppage = f'<section class="sec"><h2 class="ph">महीने की बड़ी ख़बरें</h2><p class="lead">परीक्षा की दृष्टि से इस महीने की सबसे अहम {len(top)} घटनाएँ। इन्हें सबसे पहले याद करें।</p><div class="tops">{tops}</div></section>'

    # ---------- category sections ----------
    body = []
    num = 0
    for c, l in groups:
        name, col, code = CATS.get(c, (c, '#475569', c[:1]))
        cards = []
        for p in l:
            num += 1
            det = p.get('details', [])[:5]
            rows = ''.join(f'<div class="kv"><dt>{e(x["k"])}</dt><dd>{e(x["v"])}</dd></div>' for x in det)
            cards.append(f'''<article class="pt" style="--c:{col}"><div class="pd"><b>{int(p['date'][8:])}</b><span>{MON[int(m) - 1]}</span></div>
<div class="pb"><p class="pf">{'<span class="star">बड़ी ख़बर</span>' if p.get('imp') == 3 else ''}{e(p['fact'])}</p>{f'<dl>{rows}</dl>' if rows else ''}</div></article>''')
        body.append(f'''<section class="cat{'' if body else ' first'}"><h2 class="ch" style="--c:{col}"><span class="cb">{e(code)}</span>{e(name)}<small>{len(l)} बिंदु</small></h2>{''.join(cards)}</section>''')

    # ---------- tables ----------
    def tbl(title, cats, cols):
        rows = [p for p in pts if p['cat'] in cats]
        if not rows: return ''
        trs = ''.join(f'<tr><td class="dt">{int(p["date"][8:])} {MON[int(m)-1][:3]}</td><td>{e(p["fact"])}</td></tr>' for p in rows)
        return f'<div class="tb"><h3>{e(title)}</h3><table><tbody>{trs}</tbody></table></div>'

    nums = NUMS.get(month, [])
    numgrid = ''.join(f'<div><b>{e(a)}</b><span>{e(b)}</span></div>' for a, b in nums)
    tables = f'''<section class="sec"><h2 class="ph">तालिकाओं में महीना</h2>
{f'<h3 class="sub">एक नज़र में संख्याएँ</h3><div class="nums">{numgrid}</div>' if nums else ''}
{tbl('पुरस्कार, सम्मान और नियुक्तियाँ', ['पुरस्कार/सम्मान', 'नियुक्ति'], 2)}
{tbl('योजनाएँ और नीतियाँ', ['योजना/नीति'], 2)}
</section>'''

    # ---------- quiz ----------
    L = 'ABCD'
    # 25 for print: a UKPSC-like mix, about half statement or match based, in date order
    def qhtml(n, q):
        st = ''.join(f'<li>{e(s)}</li>' for s in q.get('st', []))
        mm = ''
        if q.get('m'):
            mm = '<div class="mt"><div><b>सूची-I</b>' + ''.join(f'<span>{e(a)}</span>' for a in q['m']['a']) + '</div><div><b>सूची-II</b>' + ''.join(f'<span>{e(b)}</span>' for b in q['m']['b']) + '</div></div>'
        ask = '<p class="ask">उपर्युक्त में से कौन-सा/से कथन सही है/हैं?</p>' if st else ''
        opts = ''.join(f'<li><b>({L[k]})</b> {e(o)}</li>' for k, o in enumerate(q['options']))
        return f'<li class="q"><p>{e(q["q"])}</p>{f"<ol class=st>{st}</ol>" if st else ""}{ask}{mm}<ol class="opt">{opts}</ol></li>'
    qlist = ''.join(qhtml(n, q) for n, q in enumerate(pick))
    grid = ''.join(f'<span><i>{n + 1}</i>{L[q["answer"]]}</span>' for n, q in enumerate(pick))
    keys = ''.join(f'<li><b>{n + 1}. ({L[q["answer"]]})</b> {e(q["explain"])}</li>' for n, q in enumerate(pick))
    quiz = f'''<section class="sec"><h2 class="ph">अभ्यास प्रश्नोत्तरी: UKPSC पैटर्न</h2>
<p class="lead">{len(pick)} प्रश्न, सीधे तथ्य, कथन-आधारित और सुमेलन, जैसे आयोग पूछता है। समय: {round(len(pick) * 0.8)} मिनट। अंक: सही पर +1, गलत पर −¼। पूरा {len(qs)} प्रश्नों का ऑनलाइन टेस्ट: pahadpariksha.in/current-affairs/abhyas/{month}/</p>
<ol class="qs">{qlist}</ol></section>
<section class="sec"><h2 class="ph">उत्तर-कुंजी और व्याख्या</h2><div class="grid">{grid}</div><ol class="keys">{keys}</ol></section>'''

    css = f'''
@font-face {{ font-family: NSD; src: url("file://{FONTS}/NotoSansDevanagari-Regular.ttf"); font-weight: 400; }}
@font-face {{ font-family: NSD; src: url("file://{FONTS}/NotoSansDevanagari-SemiBold.ttf"); font-weight: 600; }}
@font-face {{ font-family: NSD; src: url("file://{FONTS}/NotoSansDevanagari-Bold.ttf"); font-weight: 700; }}
@font-face {{ font-family: NS; src: url("file://{FONTS}/NotoSans-Regular.ttf"); font-weight: 400; }}
@font-face {{ font-family: NS; src: url("file://{FONTS}/NotoSans-Bold.ttf"); font-weight: 700; }}
@page {{ size: A4; margin: 14mm 13mm 16mm; }}
@page :first {{ margin: 0; }}
:root {{ --ink: #14201a; --mut: #5b6b62; --line: #dfe7e2; --g: #14532d; --in: #3730a3; }}
* {{ box-sizing: border-box; }}
body {{ font-family: NS, NSD, sans-serif; font-size: 10.4pt; line-height: 1.58; color: var(--ink); margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
.cover {{ position: relative; height: 297mm; width: 210mm; overflow: hidden; color: #fff; padding: 16mm 15mm; display: flex; flex-direction: column;
  background: radial-gradient(120% 90% at 10% 0%, #3730a3 0%, #1e3a8a 38%, #14532d 100%); page-break-after: always; }}
.mtn {{ position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 120mm; }}
.cv-top {{ display: flex; justify-content: space-between; font-size: 10pt; font-weight: 700; letter-spacing: .3px; }}
.cv-top .ed {{ background: #fde68a; color: #713f12; border-radius: 99px; padding: 1mm 4mm; }}
.cv-mid {{ margin-top: 34mm; }}
.kick {{ color: #c7d2fe; font-weight: 600; font-size: 10.5pt; margin: 0 0 5mm; }}
.cover h1 {{ font-size: 46pt; line-height: 1.12; margin: 0; font-weight: 700; }}
.month {{ display: inline-block; margin-top: 7mm; font-size: 26pt; font-weight: 700; color: #fde68a; border-bottom: 3px solid #fde68a; padding-bottom: 1mm; }}
.rng {{ margin: 6mm 0 0; font-size: 12pt; color: #e0e7ff; max-width: 150mm; }}
.cv-stats {{ position: relative; margin-top: auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; }}
.cv-stats div {{ background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.3); border-radius: 12px; padding: 5mm 3mm; text-align: center; }}
.cv-stats b {{ display: block; font-size: 22pt; line-height: 1.1; color: #fde68a; }}
.cv-stats span {{ font-size: 9pt; color: #eef2ff; }}
.toc-page, .sec {{ page-break-before: always; }}
.toc-page {{ page-break-before: auto; }}
h2.ph {{ font-size: 19pt; margin: 0 0 4mm; color: var(--in); border-bottom: 3px solid #c7d2fe; padding-bottom: 2mm; }}
.lead {{ color: var(--mut); margin: 0 0 5mm; }}
.toc {{ list-style: none; padding: 0; margin: 2mm 0 8mm; }}
.toc li {{ display: flex; align-items: center; gap: 4mm; padding: 2mm 0; border-bottom: 1px dashed var(--line); font-size: 12pt; }}
.toc li i {{ width: 4mm; height: 4mm; border-radius: 50%; flex: none; background: var(--in); }}
.toc li.hl {{ font-weight: 700; }} .toc li.hl i {{ background: #f59e0b; }}
.toc li span {{ flex: 1; }} .toc li b {{ color: var(--in); }}
.how {{ display: grid; grid-template-columns: 1.2fr 1fr; gap: 6mm; }}
.how > div {{ border: 1px solid var(--line); border-radius: 12px; padding: 5mm; background: #f8fafc; }}
.how p {{ margin: 1mm 0 0; font-size: 10pt; color: #334155; }}
.qr {{ display: flex; gap: 4mm; align-items: center; }} .qr img {{ width: 30mm; height: 30mm; flex: none; }}
.qr b {{ display: block; color: var(--in); }}
.tops {{ display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }}
.top {{ display: flex; gap: 3mm; border: 1px solid var(--line); border-radius: 12px; padding: 3.5mm; break-inside: avoid; background: linear-gradient(180deg, #fff, #fafaff); }}
.tn {{ flex: none; width: 10mm; height: 10mm; border-radius: 8px; display: grid; place-items: center; font-weight: 700; color: #fff; background: linear-gradient(135deg, #4338ca, #15803d); font-size: 10pt; }}
.td {{ margin: 0; font-size: 8.4pt; color: var(--mut); font-weight: 600; }}
.tf {{ margin: .5mm 0 0; font-weight: 600; font-size: 10pt; line-height: 1.5; }}
.cat {{ page-break-before: always; }}
h2.ch {{ display: flex; align-items: center; gap: 3mm; color: #fff; background: var(--c); border-radius: 10px; padding: 3mm 4mm; font-size: 15pt; margin: 0 0 4mm; break-after: avoid; }}
h2.ch small {{ margin-left: auto; font-size: 9pt; font-weight: 600; opacity: .9; }}
.cb {{ width: 9mm; height: 9mm; border-radius: 50%; background: rgba(255,255,255,.22); display: grid; place-items: center; font-size: 10pt; }}
.pt {{ display: flex; gap: 3.5mm; border: 1px solid var(--line); border-left: 4px solid var(--c); border-radius: 10px; padding: 3mm 4mm; margin: 0 0 3.2mm; break-inside: avoid; }}
.pd {{ flex: none; width: 13mm; text-align: center; color: var(--c); line-height: 1.1; }}
.pd b {{ display: block; font-size: 17pt; }} .pd span {{ font-size: 7.6pt; font-weight: 600; }}
.pb {{ flex: 1; min-width: 0; }}
.pf {{ margin: 0; font-weight: 600; font-size: 10.6pt; line-height: 1.52; }}
.star {{ display: inline-block; background: #fef3c7; color: #92400e; border-radius: 4px; font-size: 7.6pt; padding: 0 1.6mm; margin-right: 1.6mm; vertical-align: 1px; }}
dl {{ margin: 1.6mm 0 0; display: grid; gap: .6mm; }}
.kv {{ display: grid; grid-template-columns: 30mm 1fr; gap: 2mm; font-size: 9pt; line-height: 1.45; }}
.kv dt {{ color: var(--c); font-weight: 700; }} .kv dd {{ margin: 0; color: #334155; }}
h3.sub {{ color: var(--in); margin: 2mm 0 3mm; font-size: 12.5pt; }}
.nums {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin-bottom: 6mm; }}
.nums div {{ border: 1px solid #c7d2fe; background: #eef2ff; border-radius: 10px; padding: 3mm; break-inside: avoid; }}
.nums b {{ display: block; color: var(--in); font-size: 14pt; line-height: 1.2; }} .nums span {{ font-size: 8.6pt; color: #334155; }}
.tb {{ margin: 0 0 6mm; }} .tb h3 {{ color: var(--g); font-size: 12.5pt; margin: 0 0 2mm; break-after: avoid; }}
table {{ width: 100%; border-collapse: collapse; font-size: 9.2pt; }}
td {{ border: 1px solid var(--line); padding: 1.8mm 2.6mm; vertical-align: top; }} tr {{ break-inside: avoid; }}
tr:nth-child(even) td {{ background: #f8fafc; }}
td.dt {{ width: 16mm; white-space: nowrap; color: var(--g); font-weight: 700; }}
ol.qs {{ padding-left: 6mm; margin: 0; }}
.q {{ break-inside: avoid; margin: 0 0 4mm; }} .q > p {{ margin: 0 0 1mm; font-weight: 700; }}
ol.st {{ margin: .5mm 0 1mm; padding-left: 6mm; font-size: 9.8pt; }} .ask {{ margin: 0 0 1mm; font-weight: 600; font-size: 9.6pt; }}
.mt {{ display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin: 1mm 0 1.5mm; font-size: 9.4pt; }}
.mt div {{ border: 1px solid var(--line); border-radius: 6px; padding: 1.5mm 2.5mm; display: grid; gap: .5mm; background: #f8fafc; }}
.mt b {{ color: var(--g); font-size: 8.6pt; }}
.opt {{ list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: .6mm 6mm; font-size: 9.8pt; }}
.grid {{ display: grid; grid-template-columns: repeat(10, 1fr); gap: 1.6mm; margin: 0 0 5mm; }}
.grid span {{ border: 1px solid #c7d2fe; background: #eef2ff; border-radius: 6px; text-align: center; font-weight: 700; padding: 1mm 0; color: var(--in); }}
.grid i {{ font-style: normal; color: var(--mut); font-weight: 600; margin-right: 1mm; font-size: 8pt; }}
.keys {{ list-style: none; padding: 0; margin: 0; }} .keys li {{ margin: 0 0 1.6mm; break-inside: avoid; font-size: 9.2pt; }}
.keys b {{ color: var(--in); }}
.end {{ margin-top: 5mm; font-size: 8.6pt; color: var(--mut); border-top: 1px solid var(--line); padding-top: 2.5mm; }}
'''
    return f'<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>उत्तराखंड करेंट अफेयर्स {e(label)}</title><style>{css}{'.cat { page-break-before: auto; margin-top: 7mm; } .cat.first { page-break-before: always; margin-top: 0; }' if short else ''}</style></head><body>{cover}{toppage}{"".join(body)}{tables}{quiz}</body></html>', label, len(pts)


def stamp(path, month):
    from pypdf import PdfReader, PdfWriter
    from reportlab.pdfgen import canvas
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    y, m = month.split('-')
    pdfmetrics.registerFont(TTFont('NS', str(FONTS / 'NotoSans-Regular.ttf')))
    r = PdfReader(str(path)); w = PdfWriter(); n = len(r.pages)
    for i, pg in enumerate(r.pages):
        if i:
            W = float(pg.mediabox.width)
            buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(W, float(pg.mediabox.height)))
            c.setFont('NS', 7.5); c.setFillColorRGB(.36, .42, .38); c.setStrokeColorRGB(.85, .89, .86); c.line(37, 30, W - 37, 30)
            c.drawString(37, 19, f'pahadpariksha.in  ·  Uttarakhand Current Affairs  ·  {EN[int(m) - 1]} {y}')
            c.drawRightString(W - 37, 19, f'{i + 1} / {n}'); c.save(); buf.seek(0)
            pg.merge_page(PdfReader(buf).pages[0])
        w.add_page(pg)
    w.add_metadata({'/Title': f'Uttarakhand Current Affairs {EN[int(m) - 1]} {y} — pahadpariksha.in', '/Author': 'pahadpariksha.in'})
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    for pg in w.pages: pg.compress_content_streams()
    with open(path, 'wb') as f: w.write(f)
    return n


def main():
    month = sys.argv[1]
    out = ROOT / 'public/pdf' / f'uttarakhand-ca-{month}.pdf'
    doc, label, npts = build(month)
    with tempfile.TemporaryDirectory() as td:
        page = pathlib.Path(td) / 'm.html'
        page.write_text(doc)
        if len(sys.argv) > 2: pathlib.Path(sys.argv[2]).write_text(doc)
        subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files',
                        '--no-pdf-header-footer', f'--print-to-pdf={out}', page.as_uri()], check=True, capture_output=True)
    n = stamp(out, month)
    print(out, out.stat().st_size, 'pages', n, 'points', npts)


if __name__ == '__main__':
    main()
