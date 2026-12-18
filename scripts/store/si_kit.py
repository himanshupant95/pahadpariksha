import pathlib
import sys, re, json, html, random, os
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import extract as X
from render import FONTCSS, to_pdf, footer
X.EXCL = re.compile(X.EXCL.pattern + r'|हर भाग में|मिश्रित क्विज़|सवाल-जवाब|सभी 13 भाग|इंटरैक्टिव')
R = str(pathlib.Path(__file__).resolve().parents[2]) + '/'
GK = [('gk/uttarakhand-pariksha-tathya', 'परीक्षा में बार-बार आने वाले तथ्य'), ('gk/districts', '13 ज़िले और 2 मंडल'),
      ('gk/uttarakhand-tulnatmak-talikayen', 'तुलनात्मक तालिकाएँ: सबसे बड़ा, सबसे छोटा'), ('gk/uttarakhand-pratham-sansthan-niti', 'उत्तराखंड के "पहले", संस्थान और दिवस'),
      ('gk/uttarakhand-history-timeline', 'इतिहास की 29 मुख्य घटनाएँ')]
HI = [('hindi/varn-vichar', 'वर्ण विचार और हिंदी भाषा'), ('hindi/shabd-sanrachna', 'शब्द रचना: संज्ञा से प्रत्यय तक'), ('hindi/shabd-bhandar', 'शब्द भंडार: तत्सम-तद्भव, पर्यायवाची, विलोम'),
      ('hindi/sandhi', 'संधि और संधि-विच्छेद'), ('hindi/samas', 'समास'), ('hindi/vartani-vakya-shuddhi', 'वर्तनी और वाक्य-शुद्धि'), ('hindi/vakya-parichay', 'वाक्य परिचय'),
      ('hindi/muhavare-lokoktiyan', 'मुहावरे और लोकोक्तियाँ'), ('hindi/patra-lekhan', 'कार्यालयी हिंदी और पत्र-लेखन')]
styles, chapters, n = {}, [], 0
def chap(page, name, part):
    global n
    t, st, b = X.extract(page); styles[st] = 1; n += 1
    chapters.append((part, n, name))
    return f'<section class="chap"><div class="cb"><span class="cn">अध्याय {n}</span><h1>{name}</h1><span class="cp">{part}</span></div>{b}</section>'
gk_html = ''.join(chap(p, nm, 'भाग 1 · उत्तराखंड GK') for p, nm in GK)
hi_html = ''.join(chap(p, nm, 'भाग 2 · सामान्य हिंदी') for p, nm in HI)
# practice sets from the verified chapter quizzes
src = open(R + 'scripts/exam-mocks-build.py').read()
SEC = eval(src[src.index('SEC = {') + 6: src.index('\nDROP')])
BAD = re.compile(r'^(?:सर्वेक्षण|रिपोर्ट|बजट) में|इस पेज|इस अध्याय|ऊपर दिए|इस क्विज़|विकल्प\s*[A-Dकखगघ1-4]\b')
pool = {}
for s, files in SEC.items():
    seen = set(); pool[s] = []
    for f in files:
        d = json.load(open(R + f'src/data/quizzes/{f}.json')); d = d if isinstance(d, list) else d['questions']
        for q in d:
            k = re.sub(r'\W+', '', q['q'])
            if BAD.search(q['q']) or k in seen or len(q['options']) != 4: continue
            seen.add(k); pool[s].append(q)
rnd = random.Random(2027)
for s in pool: rnd.shuffle(pool[s])
MIX = dict(itihas=13, bhugol=13, jile=9, sanskriti=10, rajvyavastha=8, arth=7, hindi=40)
e = lambda s: html.escape(str(s)); L = 'ABCD'
def pset(k):
    qs = []
    for s, c in MIX.items(): qs += [(s, q) for q in pool[s][k * c:(k + 1) * c]]
    assert len(qs) == 100, len(qs)
    body = ''.join(f'<div class="kq"><p><b>{i+1}.</b> {e(q["q"])}</p><ol>{"".join(f"<li><i>{L[j]}</i>{e(o)}</li>" for j, o in enumerate(q["options"]))}</ol></div>' for i, (s, q) in enumerate(qs))
    key = ''.join(f'<li><b>{i+1}. {L[q["answer"]]} · {e(q["options"][q["answer"]].rstrip("।. "))}</b> <span>{e(q.get("explain",""))}</span></li>' for i, (s, q) in enumerate(qs))
    grid = ''.join(f'<span><b>{i+1}</b>{L[q["answer"]]}</span>' for i, (s, q) in enumerate(qs))
    return (f'<section class="ps"><div class="cb"><span class="cn">अभ्यास सेट {k+1}</span><h1>100 प्रश्न · 60 उत्तराखंड GK + 40 सामान्य हिंदी</h1><span class="cp">समय: 75 मिनट · हर गलत उत्तर पर ¼ अंक कटेगा</span></div>'
            f'<p class="kin">घड़ी लगाकर एक बार में हल करें। प्रश्न 1–60 उत्तराखंड GK, 61–100 सामान्य हिंदी। उत्तर कुंजी अगले पेज से है।</p><div class="kc">{body}</div></section>'
            f'<section class="ak"><h2>अभ्यास सेट {k+1}: उत्तर कुंजी</h2><div class="kg">{grid}</div><h3>व्याख्या</h3><ol class="kx">{key}</ol></section>')
sets = pset(0) + pset(1)
toc = ''.join(f'<tr><td>{c}</td><td>{nm}</td><td>{pt.split(" · ")[1]}</td></tr>' for pt, c, nm in chapters) + '<tr><td>15–16</td><td>दो पूरे अभ्यास सेट (200 प्रश्न) उत्तर कुंजी और व्याख्या सहित</td><td>अभ्यास</td></tr>'
plan = [('सप्ताह 1–2 (22 दिसंबर–4 जनवरी)', 'अध्याय 1–2 (परीक्षा तथ्य, 13 ज़िले) और अध्याय 6–7 (वर्ण विचार, शब्द रचना)'),
        ('सप्ताह 3–4 (5–18 जनवरी)', 'अध्याय 3–5 (तालिकाएँ, "पहले", इतिहास) और अध्याय 8–9 (शब्द भंडार, संधि)'),
        ('सप्ताह 5–6 (19 जनवरी–1 फ़रवरी)', 'अध्याय 10–12 (समास, वर्तनी, वाक्य)। साथ में भाग 1 का पहला दोहराव'),
        ('सप्ताह 7–8 (2–15 फ़रवरी)', 'अध्याय 13–14 (मुहावरे, पत्र-लेखन)। फिर अभ्यास सेट 1, गलतियों की सूची बनाएँ'),
        ('सप्ताह 9–10 (16 फ़रवरी–1 मार्च)', 'गलतियों वाले अध्याय दोबारा। सप्ताह 10 के अंत में अभ्यास सेट 2'),
        ('मार्च', 'पूरी किट का दूसरा दोहराव, हर दिन 2 अध्याय। रेखांकित तथ्य और तालिकाएँ ज़ोर से पढ़ें'),
        ('परीक्षा से पहले के 10 दिन', 'केवल तालिकाएँ, "परीक्षा के जाल" वाले बॉक्स और दोनों सेटों की गलतियाँ। कांस्टेबल 4 अप्रैल, SI 18 अप्रैल 2027 (अनंतिम)')]
plan_html = ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in plan)
CSS = FONTCSS + ''.join(styles) + '''
@page{size:A4;margin:13mm 12mm 16mm}html,body{background:#fff!important}body{font-family:NS,NSD,sans-serif!important;font-size:10pt;-webkit-print-color-adjust:exact;print-color-adjust:exact;margin:0}
main{max-width:none!important;padding:0!important;margin:0!important;display:block!important}
.cover{height:268mm;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(150deg,#1e1b4b 0%,#1e3a8a 45%,#14532d 100%);color:#fff;border-radius:6mm;padding:16mm 14mm;break-after:page}
.cover .b{font-weight:700;color:#fde68a;font-size:11pt;margin:0}.cover h1{font-size:31pt;line-height:1.2;margin:9mm 0 3mm;color:#fff}.cover .s{font-size:12.5pt;color:#dbeafe;max-width:160mm}
.cover .stat{display:flex;gap:5mm;margin-top:8mm}.cover .stat div{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:4mm;padding:4mm 5mm}.cover .stat b{display:block;font-size:20pt}.cover .stat small{font-size:9pt;color:#e0e7ff}
.cover .in{background:rgba(0,0,0,.2);border-radius:4mm;padding:5mm 7mm;font-size:10.5pt}.cover .in p{margin:0 0 2mm;color:#fde68a;font-weight:700}.cover .in ul{margin:0;padding-left:5mm}.cover .ft{font-size:9.5pt;color:#c7d2fe;margin:0}
.fm{break-after:page}.fm h2{font-size:14pt;color:#fff;background:#1e3a8a;border-radius:2.5mm;padding:2mm 4mm;margin:0 0 3mm}.fm table{border-collapse:collapse;width:100%;margin:2mm 0 5mm;font-size:9.6pt}.fm td,.fm th{border:1px solid #d6dcef;padding:1.6mm 3mm;text-align:left;vertical-align:top}.fm th{background:#eef2ff}
.box{border:1px solid #d6dcef;background:#f5f7ff;border-radius:3mm;padding:3mm 4mm;margin:3mm 0;font-size:9.6pt}
.chap,.ps,.ak{break-before:page}.cb{background:linear-gradient(120deg,#1e3a8a,#14532d);color:#fff;border-radius:3.5mm;padding:6mm 7mm;margin:0 0 6mm}.cb h1{color:#fff!important;font-size:21pt;margin:1mm 0;line-height:1.25}.cn{font-weight:700;color:#fde68a;font-size:10pt}.cp{font-size:9.5pt;color:#dbeafe}
.kin{font-size:9.6pt;color:#334155;margin:0 0 4mm}.kc{columns:2;column-gap:7mm}.kq{break-inside:avoid;margin:0 0 3mm;font-size:9.4pt}.kq p{margin:0 0 1mm}.kq ol{list-style:none;margin:0;padding:0 0 0 4mm}.kq li{margin:0 0 .3mm}.kq i{font-style:normal;font-weight:700;color:#1e3a8a;display:inline-block;width:5mm}
.ak h2{font-size:14pt;color:#fff;background:#14532d;border-radius:2.5mm;padding:2mm 4mm;margin:0 0 3mm}.ak h3{font-size:11pt;margin:4mm 0 2mm;color:#14532d}.kg{display:grid;grid-template-columns:repeat(10,1fr);gap:1mm;font-size:9pt}.kg span{border:1px solid #d6e2da;border-radius:1.2mm;text-align:center;padding:.6mm}.kg b{color:#64748b;font-weight:600;margin-right:1.5mm}
.kx{display:block!important;columns:2;column-gap:7mm;font-size:8.6pt;padding-left:0;list-style:none}.kx b{display:inline}.kx li{break-inside:avoid;margin:0 0 1.6mm}.kx b{color:#14532d}.kx span{color:#334155}
a{color:inherit!important;text-decoration:none!important}h2{break-after:avoid}table,figure,.rule,.card{break-inside:avoid}
'''
nq = sum(len(v) for v in pool.values())
doc = f'''<!DOCTYPE html><html lang="hi"><meta charset="utf-8"><title>उत्तराखंड पुलिस SI और कांस्टेबल 2027 रिवीजन किट</title><style>{CSS}</style><body>
<div class="cover"><div><p class="b">पहाड़ परीक्षा · pahadpariksha.in</p><h1>उत्तराखंड पुलिस<br>SI और कांस्टेबल 2027</h1><p class="s">उत्तराखंड GK + सामान्य हिंदी: पूरी रिवीजन किट। 14 अध्याय, परीक्षा के जाल, तुलनात्मक तालिकाएँ और 200 प्रश्नों के दो अभ्यास सेट।</p>
<div class="stat"><div><b>14</b><small>अध्याय</small></div><div><b>200</b><small>अभ्यास प्रश्न + व्याख्या</small></div><div><b>1,884</b><small>पद (SI 200 + कांस्टेबल 1,684)</small></div></div></div>
<div class="in"><p>अंदर क्या है</p><ul><li>भाग 1: उत्तराखंड GK के 5 हाई-यील्ड अध्याय (ज़िले, तालिकाएँ, "पहले", इतिहास क्रम, बार-बार आए तथ्य)</li><li>भाग 2: सामान्य हिंदी के 9 पूरे अध्याय, नियम, उदाहरण और "परीक्षा के जाल" सहित</li><li>भाग 3: दो पूरे अभ्यास सेट (100-100 प्रश्न), उत्तर कुंजी और व्याख्या</li><li>16 सप्ताह की पढ़ाई योजना, परीक्षा तिथि तक</li></ul></div>
<p class="ft">UKSSSC विज्ञापन 85/2026 (SI) और 84/2026 (कांस्टेबल) के लिए · संस्करण: दिसंबर 2026</p></div>
<div class="fm"><h2>परीक्षा एक नज़र में</h2><table><tr><th></th><th>पुलिस SI (विज्ञापन 85/2026)</th><th>पुलिस कांस्टेबल (विज्ञापन 84/2026)</th></tr>
<tr><td>पद</td><td>200 (SI नागरिक पुलिस 93, प्लाटून कमांडर 81, SI अभिसूचना 19, अग्निशमन द्वितीय अधिकारी 5, उप आबकारी निरीक्षक 2)</td><td>1,684 (11 पदनाम)</td></tr>
<tr><td>लिखित परीक्षा (अनंतिम)</td><td>18 अप्रैल 2027</td><td>4 अप्रैल 2027</td></tr><tr><td>प्रश्नपत्र</td><td>200 अंक, वस्तुनिष्ठ, ऑफ़लाइन, हर गलत उत्तर पर ¼ अंक कटेगा</td><td>इंटरमीडिएट स्तर के प्रश्न</td></tr>
<tr><td>क्रम</td><td colspan="2">पहले शारीरिक मानक और दक्षता परीक्षा, फिर लिखित परीक्षा</td></tr></table>
<div class="box"><b>पाठ्यक्रम पर एक बात:</b> 18 दिसंबर 2026 तक आयोग ने दोनों परीक्षाओं का विस्तृत पाठ्यक्रम जारी नहीं किया है। उत्तराखंड GK और सामान्य हिंदी UKSSSC की लगभग हर परीक्षा का हिस्सा रहे हैं, इसलिए यह किट इन्हीं दो पर है। तर्कशक्ति, गणित और राष्ट्रीय GK इस किट में नहीं हैं। पाठ्यक्रम आने पर उसका मिलान pahadpariksha.in के SI और कांस्टेबल पेजों पर दिया जाएगा।</div>
<h2>16 सप्ताह की योजना</h2><table><tr><th>कब</th><th>क्या पढ़ें</th></tr>{plan_html}</table>
<h2>विषय-सूची</h2><table><tr><th>अध्याय</th><th>विषय</th><th>भाग</th></tr>{toc}</table>
<p style="font-size:8.6pt;color:#475569">तथ्य सरकारी स्रोतों (जनगणना 2011, ISFR 2023, बजट और आर्थिक सर्वेक्षण 2025-26, आयोग की उत्तर कुंजियाँ) और मानक पुस्तकों से। यह PDF आपके निजी अध्ययन के लिए है, कृपया इसे आगे शेयर न करें। फ़्री टेस्ट और रोज़ का करेंट: pahadpariksha.in · t.me/pahadpariksha</p></div>
<main>{gk_html}{hi_html}</main>{sets}</body></html>'''
out = str(pathlib.Path(__file__).resolve().parents[2] / 'store-out') + '/Uttarakhand-Police-SI-Constable-2027-Revision-Kit.pdf'
to_pdf(doc, out); N = footer(out, 'pahadpariksha.in  |  Uttarakhand Police SI & Constable 2027 Kit')
print(N, 'pages', os.path.getsize(out)//1024, 'KB', {k: len(v) for k, v in pool.items()})
